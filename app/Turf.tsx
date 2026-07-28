import * as turf from '@turf/turf';

export interface SafetyFacility {
  id: string;
  type: 'cctv' | 'lamp' | 'police';
  coords: [number, number]; // [longitude, latitude]
  radiusKm: number;
}

export interface RouteSegment {
  coords: [number, number][]; // LineString coords for this 10m segment
  overlapCount: number;
  densityFactor: number; // Density value from hex grid
  types: string[];
}

export interface TurfSafetyResult {
  averageScore: number;
  densityScore: number;
  distributionScore: number;
  segments: RouteSegment[];
  hexGridCells?: { coordinates: [number, number][]; densityCount: number }[];
}

// 1. Seoul Station mock safety facilities
export const SEOUL_STATION_FACILITIES: SafetyFacility[] = [
  // Cluster A (near Turn 2-3: [126.9715, 37.5544]) - High overlap (3x)
  { id: 'C_01', type: 'cctv', coords: [126.9714, 37.5544], radiusKm: 0.03 },
  { id: 'L_01', type: 'lamp', coords: [126.9716, 37.5545], radiusKm: 0.015 },
  { id: 'L_02', type: 'lamp', coords: [126.9715, 37.5543], radiusKm: 0.015 },

  // Cluster B (near Turn 5-6: [126.9728, 37.5543]) - Extreme overlap (5x)
  { id: 'C_02', type: 'cctv', coords: [126.9727, 37.5543], radiusKm: 0.03 },
  { id: 'C_03', type: 'cctv', coords: [126.9729, 37.5544], radiusKm: 0.03 },
  { id: 'L_03', type: 'lamp', coords: [126.9728, 37.5542], radiusKm: 0.015 },
  { id: 'L_04', type: 'lamp', coords: [126.9728, 37.5543], radiusKm: 0.015 },
  { id: 'P_01', type: 'police', coords: [126.9729, 37.5542], radiusKm: 0.06 }, // 60m radius

  // Cluster C (near Turn 9-10: [126.9718, 37.5534]) - Medium overlap (2x)
  { id: 'C_04', type: 'cctv', coords: [126.9719, 37.5534], radiusKm: 0.03 },
  { id: 'L_05', type: 'lamp', coords: [126.9717, 37.5533], radiusKm: 0.015 },

  // Other isolated facilities
  { id: 'L_06', type: 'lamp', coords: [126.9709, 37.5547], radiusKm: 0.015 },
  { id: 'C_05', type: 'cctv', coords: [126.9722, 37.5539], radiusKm: 0.03 },
  { id: 'L_07', type: 'lamp', coords: [126.9706, 37.5532], radiusKm: 0.015 },
];

// 2. Winding walk route near Seoul Station (12 turns, 13 points)
export const SEOUL_STATION_ROUTE_COORDS: [number, number][] = [
  [126.9708, 37.5546], // Start
  [126.9712, 37.5548], // Turn 1
  [126.9715, 37.5544], // Turn 2
  [126.972, 37.5545], // Turn 3
  [126.9723, 37.5541], // Turn 4
  [126.9728, 37.5543], // Turn 5
  [126.9731, 37.5539], // Turn 6
  [126.9726, 37.5536], // Turn 7
  [126.9722, 37.5538], // Turn 8
  [126.9718, 37.5534], // Turn 9
  [126.9713, 37.5535], // Turn 10
  [126.971, 37.5531], // Turn 11
  [126.9705, 37.5533], // End (Turn 12)
];

/**
 * Computes safety score factoring in:
 * 1. Overlap Score (boolean intersects buffer)
 * 2. Density Score (using Turf Hex Grid collection)
 * 3. Distribution Standard Deviation (penalizes unevenly spread facilities)
 */
export function calculateSafetyScore(
  routeCoordinates: [number, number][],
  facilities: SafetyFacility[],
): TurfSafetyResult {
  const route = turf.lineString(routeCoordinates);
  const segmentLengthKm = 0.01; // 10m segments
  const routeLengthKm = turf.length(route, { units: 'kilometers' });

  // ─── 1. Hex Grid Density Analysis ───
  // Calculate bounding box of the route to spawn hex grid
  const bbox = turf.bbox(route);
  // Expand bbox slightly to prevent edge cuts
  const bufferedBbox = [
    bbox[0] - 0.002,
    bbox[1] - 0.002,
    bbox[2] + 0.002,
    bbox[3] + 0.002,
  ] as [number, number, number, number];
  const cellSide = 0.03; // 30m hex cells
  const hexGrid = turf.hexGrid(bufferedBbox, cellSide, { units: 'kilometers' });

  // Count facilities inside each hex cell
  const facilityPoints = turf.featureCollection(
    facilities.map((f) => turf.point(f.coords, { type: f.type, id: f.id })),
  );

  // Tag hex cells with their facility counts
  const hexGridTagged = turf.collect(
    hexGrid,
    facilityPoints,
    'id',
    'facilityIds',
  );

  // Calculate facility counts per cell
  hexGridTagged.features.forEach((feat) => {
    const list = feat.properties?.facilityIds || [];
    feat.properties = { ...feat.properties, densityCount: list.length };
  });

  // ─── 2. Segment Splitting and Overlap ───
  const facilityBuffers = facilities.map((f) => {
    const point = turf.point(f.coords);
    return {
      id: f.id,
      type: f.type,
      bufferPolygon: turf.buffer(point, f.radiusKm, { units: 'kilometers' }),
    };
  });

  let totalOverlapScore = 0;
  const segments: RouteSegment[] = [];

  for (let i = 0; i < routeLengthKm; i += segmentLengthKm) {
    const start = turf.along(route, i, { units: 'kilometers' });
    const end = turf.along(
      route,
      Math.min(i + segmentLengthKm, routeLengthKm),
      { units: 'kilometers' },
    );
    const segment = turf.lineString([
      start.geometry.coordinates,
      end.geometry.coordinates,
    ]);

    // Overlap checks
    let overlapCount = 0;
    const overlappedTypes: string[] = [];
    facilityBuffers.forEach((fb) => {
      if (
        fb.bufferPolygon &&
        turf.booleanIntersects(segment, fb.bufferPolygon)
      ) {
        overlapCount++;
        overlappedTypes.push(fb.type);
      }
    });
    totalOverlapScore += overlapCount;

    // Density checks from hex grid
    let densityFactor = 0;
    const midPoint = turf.midpoint(start, end);
    for (const cell of hexGridTagged.features) {
      if (turf.booleanPointInPolygon(midPoint, cell)) {
        densityFactor = cell.properties?.densityCount || 0;
        break;
      }
    }

    segments.push({
      coords: [
        start.geometry.coordinates as [number, number],
        end.geometry.coordinates as [number, number],
      ],
      overlapCount,
      densityFactor,
      types: overlappedTypes,
    });
  }

  // ─── 3. Distribution & Gap Analysis ───
  // Find distance gaps between consecutive facilities along the route path
  const facilityIntersections: number[] = []; // along distance in km where facilities are closest
  facilities.forEach((fac) => {
    const facPt = turf.point(fac.coords);
    const snapped = turf.nearestPointOnLine(route, facPt);
    if (snapped.properties.dist && snapped.properties.dist < 0.05) {
      const locationKm = snapped.properties.location || 0;
      facilityIntersections.push(locationKm);
    }
  });

  // Sort locations to find consecutive gaps
  facilityIntersections.sort((a, b) => a - b);
  const gaps: number[] = [];
  for (let idx = 1; idx < facilityIntersections.length; idx++) {
    gaps.push(facilityIntersections[idx] - facilityIntersections[idx - 1]);
  }

  // Calculate standard deviation of gaps (unevenness of distribution)
  let distributionPenalty = 0;
  if (gaps.length > 0) {
    const avgGap = gaps.reduce((sum, val) => sum + val, 0) / gaps.length;
    const variance =
      gaps.reduce((sum, val) => sum + Math.pow(val - avgGap, 2), 0) /
      gaps.length;
    const stdDev = Math.sqrt(variance);
    // Standard deviation above 20 meters (0.02 km) creates a penalty
    distributionPenalty = Math.min(25, Math.round(stdDev * 1000));
  }

  // ─── 4. Scaled Final Score Calculation ───
  const baseOverlapAverage =
    segments.length > 0 ? totalOverlapScore / segments.length : 0;
  const overlapPart = Math.min(45, baseOverlapAverage * 25); // base overlap maps to 45 pts max

  // Calculate average hex grid density of segments
  const avgDensity =
    segments.reduce((sum, s) => sum + s.densityFactor, 0) /
    (segments.length || 1);
  const densityPart = Math.min(35, avgDensity * 12); // density maps to 35 pts max

  const rawScore = Math.round(
    overlapPart + densityPart + 30 - distributionPenalty,
  );
  const averageScore = Math.max(15, Math.min(100, rawScore));

  return {
    averageScore,
    densityScore: Math.round(densityPart),
    distributionScore: Math.max(0, 100 - Math.round(distributionPenalty * 4)),
    segments,
  };
}

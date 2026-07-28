import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Memory Cache to prevent loading/parsing big datasets on every request
let cachedCctv: { lat: number; lng: number }[] | null = null;
let cachedLights: { lat: number; lng: number }[] | null = null;
let cachedSmartLights: { lat: number; lng: number }[] | null = null;
let cachedSecurityLights: { lat: number; lng: number }[] | null = null;

// Haversine formula to compute distance in meters
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const SEJONG_LAT = 37.5514705;
const SEJONG_LNG = 127.073884;

export async function GET() {
  let cctvList: { lat: number; lng: number }[] = [];
  let lightList: { lat: number; lng: number }[] = [];
  let smartLightList: { lat: number; lng: number }[] = [];
  let securityLightList: { lat: number; lng: number }[] = [];

  // 1. Process CCTV CSV dataset
  if (cachedCctv) {
    cctvList = cachedCctv;
  } else {
    try {
      const csvPath = path.join(process.cwd(), 'CCTV정보_서울특별시.csv');
      if (fs.existsSync(csvPath)) {
        const fileContent = fs.readFileSync(csvPath, 'utf-8');
        const lines = fileContent.split('\n');

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
          const latStr = cols[12]?.replace(/"/g, '');
          const lngStr = cols[13]?.replace(/"/g, '');

          if (latStr && lngStr) {
            const lat = parseFloat(latStr);
            const lng = parseFloat(lngStr);
            if (!isNaN(lat) && !isNaN(lng)) {
              const dist = getDistance(SEJONG_LAT, SEJONG_LNG, lat, lng);
              if (dist <= 2500) {
                cctvList.push({ lat, lng });
              }
            }
          }
        }
        cachedCctv = cctvList;
      }
    } catch (err) {
      console.error('Error processing CCTV CSV:', err);
    }
  }

  // 2. Process Local General Street Lights CSV
  if (cachedLights) {
    lightList = cachedLights;
  } else {
    try {
      const lightCsvPath = path.join(process.cwd(), '서울특별시_가로등 위치 정보_20221108.csv');
      if (fs.existsSync(lightCsvPath)) {
        const fileContent = fs.readFileSync(lightCsvPath, 'utf-8');
        const lines = fileContent.split('\n');

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          const cols = line.split(',');
          const latStr = cols[1]?.trim();
          const lngStr = cols[2]?.trim();

          if (latStr && lngStr) {
            const lat = parseFloat(latStr);
            const lng = parseFloat(lngStr);
            if (!isNaN(lat) && !isNaN(lng)) {
              const dist = getDistance(SEJONG_LAT, SEJONG_LNG, lat, lng);
              if (dist <= 2500) {
                lightList.push({ lat, lng });
              }
            }
          }
        }
        cachedLights = lightList;
      }
    } catch (err) {
      console.error('Error processing Street Lights CSV:', err);
    }
  }

  // 3. Process Local Smart Street Lights CSV
  if (cachedSmartLights) {
    smartLightList = cachedSmartLights;
  } else {
    try {
      const smartLightCsvPath = path.join(process.cwd(), '전국스마트가로등표준데이터.csv');
      if (fs.existsSync(smartLightCsvPath)) {
        const fileContent = fs.readFileSync(smartLightCsvPath, 'utf-8');
        const lines = fileContent.split('\n');

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          const cols = line.split(',');
          const latStr = cols[6]?.trim();
          const lngStr = cols[7]?.trim();

          if (latStr && lngStr) {
            const lat = parseFloat(latStr);
            const lng = parseFloat(lngStr);
            if (!isNaN(lat) && !isNaN(lng)) {
              const dist = getDistance(SEJONG_LAT, SEJONG_LNG, lat, lng);
              if (dist <= 2500) {
                smartLightList.push({ lat, lng });
              }
            }
          }
        }
        cachedSmartLights = smartLightList;
      }
    } catch (err) {
      console.error('Error processing Smart Lights CSV:', err);
    }
  }

  // 4. Process Local Gwangjin-gu Security Lights CSV (2025-12-23 version)
  if (cachedSecurityLights) {
    securityLightList = cachedSecurityLights;
  } else {
    try {
      const securityCsvPath = path.join(process.cwd(), '서울특별시_광진구_보안등정보_20251223.csv');
      if (fs.existsSync(securityCsvPath)) {
        const fileContent = fs.readFileSync(securityCsvPath, 'utf-8');
        const lines = fileContent.split('\n');

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          const cols = line.split(',');
          // Index 4 is Latitude, Index 5 is Longitude
          const latStr = cols[4]?.trim();
          const lngStr = cols[5]?.trim();

          if (latStr && lngStr) {
            const lat = parseFloat(latStr);
            const lng = parseFloat(lngStr);
            if (!isNaN(lat) && !isNaN(lng)) {
              const dist = getDistance(SEJONG_LAT, SEJONG_LNG, lat, lng);
              if (dist <= 2500) {
                securityLightList.push({ lat, lng });
              }
            }
          }
        }
        cachedSecurityLights = securityLightList;
      }
    } catch (err) {
      console.error('Error processing Gwangjin Security Lights CSV:', err);
    }
  }

  // Tight 1.0km radius filter for response payload optimization
  const filteredCctv = cctvList.filter(
    (c) => getDistance(SEJONG_LAT, SEJONG_LNG, c.lat, c.lng) <= 1000
  );

  const filteredLights = lightList.filter(
    (l) => getDistance(SEJONG_LAT, SEJONG_LNG, l.lat, l.lng) <= 1000
  );

  const filteredSmartLights = smartLightList.filter(
    (sl) => getDistance(SEJONG_LAT, SEJONG_LNG, sl.lat, sl.lng) <= 1000
  );

  const filteredSecurityLights = securityLightList.filter(
    (scl) => getDistance(SEJONG_LAT, SEJONG_LNG, scl.lat, scl.lng) <= 1000
  );

  return NextResponse.json({
    cctv: filteredCctv,
    streetLights: filteredLights,
    smartLights: filteredSmartLights,
    securityLights: filteredSecurityLights,
  });
}

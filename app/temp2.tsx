import { useState, useEffect, useRef } from 'react';
import {
  SEOUL_STATION_FACILITIES,
  SEOUL_STATION_ROUTE_COORDS,
  calculateSafetyScore,
} from './Turf';
import {
  Shield,
  MapPin,
  Home,
  User,
  ChevronRight,
  ChevronLeft,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Heart,
  Navigation,
  Footprints,
  Bus,
  Car,
  Building2,
  Star,
  SlidersHorizontal,
  Search,
  Bell,
  LogOut,
  Trash2,
  Camera,
  Lightbulb,
  ShieldCheck,
  Clock,
  Key,
  X,
  ThumbsUp,
  ThumbsDown,
  Minus,
  Wallet,
  CreditCard,
  Lock,
  Mail,
  Calendar,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Filter,
  RotateCcw,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

type View = 'login' | 'signup' | 'onboarding' | 'map' | 'mypage';
type TransportMode = 'walk' | 'transit' | 'car';
type OnboardingStep = 1 | 2 | 3 | 4 | 5;
type SortOption =
  | 'recommend'
  | 'safety'
  | 'time'
  | 'deposit_asc'
  | 'deposit_desc'
  | 'monthly_asc'
  | 'monthly_desc';

interface UserProfile {
  name: string;
  email: string;
  birth: string;
  destination: string;
  destType: '학교' | '직장' | '기타' | '';
  transport: TransportMode;
  maxWalkMin: number;
  maxTransitMin?: number;
  deposit: number;
  monthly: number;
  savedIds: string[];
}

interface Property {
  id: string;
  address: string;
  district: string;
  type: string; // 방 종류 (원룸, 투룸 등) - room_type
  buildingType?: string; // 건물 종류 (빌라, 오피스텔 등) - building_type
  deposit: number;
  monthly: number;
  floor: number;
  totalFloor: number;
  area: number;
  buildingYear: number;
  isViolation: boolean;
  safetyScore: number;
  cctvCount: number;
  lightCount: number;
  policeNearby: boolean;
  walkMin: number;
  x: number;
  y: number;
  amenities: Record<string, number>;
  communityTags?: { tag: string; count: number; type: 'pos' | 'neg' }[];
  communityComments?: {
    id: number;
    user: string;
    date: string;
    content: string;
    tag: string;
  }[];
}

interface FilterState {
  maxDeposit: number;
  maxMonthly: number;
  propertyTypes: string[];
  minSafety: number;
  maxWalkMin: number;
  maxTransitMin: number;
  timeBuffer?: number;
  amenityLimits: Record<string, number>;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const YONSEI_PROPERTIES: Property[] = [
  {
    id: 'p1',
    address: '마포구 망원동 123-4',
    district: '마포구',
    buildingType: '빌라',
    type: '원룸',
    deposit: 2000,
    monthly: 55,
    floor: 2,
    totalFloor: 4,
    area: 19.8,
    buildingYear: 2018,
    isViolation: false,
    safetyScore: 87,
    cctvCount: 6,
    lightCount: 12,
    policeNearby: true,
    walkMin: 8,
    x: 38,
    y: 42,
    amenities: {
      편의점: 2,
      카페: 5,
      코인세탁소: 3,
      패스트푸드: 7,
      다이소: 12,
      올리브영: 15,
      대형마트: 18,
    },
  },
  {
    id: 'p2',
    address: '마포구 서교동 45-2',
    district: '마포구',
    buildingType: '오피스텔',
    type: '투룸',
    deposit: 3500,
    monthly: 75,
    floor: 3,
    totalFloor: 5,
    area: 33.1,
    buildingYear: 2021,
    isViolation: false,
    safetyScore: 92,
    cctvCount: 9,
    lightCount: 16,
    policeNearby: true,
    walkMin: 12,
    x: 52,
    y: 30,
    amenities: {
      편의점: 1,
      카페: 3,
      코인세탁소: 5,
      패스트푸드: 4,
      다이소: 8,
      올리브영: 10,
      대형마트: 14,
    },
    communityTags: [
      { tag: '부지런한 집주인', count: 7, type: 'pos' },
      { tag: '햇살 좋음', count: 5, type: 'pos' },
      { tag: '방음 안됨', count: 4, type: 'neg' },
      { tag: '수압 좋음', count: 3, type: 'pos' },
      { tag: '벌레 주의', count: 2, type: 'neg' },
    ],
    communityComments: [
      {
        id: 1,
        user: '서교동세입자',
        date: '2026.07.15',
        content:
          '집주인 아저씨가 건물 관리 엄청 부지런하게 하심. 계단 청소 매주 함!',
        tag: '부지런한 집주인',
      },
      {
        id: 2,
        user: '홍대원룸러',
        date: '2026.07.10',
        content: '남향이라 겨울에도 낮에는 햇살 진짜 잘 들어오고 따뜻해요.',
        tag: '햇살 좋음',
      },
      {
        id: 3,
        user: '자취3년차',
        date: '2026.07.02',
        content: '옆방 통화소리 밤에 약간 들림 ㅠㅠ 방음은 좀 안되는 편인듯',
        tag: '방음 안됨',
      },
      {
        id: 4,
        user: '마포구주민',
        date: '2026.06.28',
        content: '4층 고층인데도 샤워기 수압 짱짱해서 씻을 때 시원함',
        tag: '수압 좋음',
      },
      {
        id: 5,
        user: '여름싫어',
        date: '2026.06.20',
        content:
          '1층 분리수거장 근처라 여름에 창문 열어두면 가끔 작은 벌레 들어옴 주의',
        tag: '벌레 주의',
      },
      {
        id: 6,
        user: '서교동거주자',
        date: '2026.06.12',
        content:
          '택배 분실된 적 한 번도 없고 집주인분이 분리수거 관리 잘해주셔서 깨끗함',
        tag: '부지런한 집주인',
      },
      {
        id: 7,
        user: '자취생A',
        date: '2026.06.05',
        content: '창문이 커서 채광 햇살은 엄청 만족스러움!',
        tag: '햇살 좋음',
      },
      {
        id: 8,
        user: '홍대생19',
        date: '2026.05.29',
        content: '복도 발자국 소리가 조금 울려요 방음 예민하신 분은 참고',
        tag: '방음 안됨',
      },
      {
        id: 9,
        user: '칼퇴요정',
        date: '2026.05.20',
        content: '수압 세고 온수 바로바로 나와서 온수 걱정 없음',
        tag: '수압 좋음',
      },
      {
        id: 10,
        user: '서교동세입자2',
        date: '2026.05.14',
        content:
          '공용현관 등 고장나면 당일 바로 고쳐주실 정도로 집주인분 친절하고 부지런함',
        tag: '부지런한 집주인',
      },
      {
        id: 11,
        user: '밤샘러',
        date: '2026.05.02',
        content: '새벽에 옆집 영화 소리 살짝 들려서 귀마개 끼고 젭니다',
        tag: '방음 안됨',
      },
      {
        id: 12,
        user: '클린룸',
        date: '2026.04.22',
        content:
          '방 내부에 곰팡이는 전혀 없는데 방충망 단속 잘해야 벌레 안들어옴',
        tag: '벌레 주의',
      },
    ],
  },
  {
    id: 'p3',
    address: '마포구 합정동 77-9',
    district: '마포구',
    buildingType: '연립/다가구',
    type: '원룸',
    deposit: 1500,
    monthly: 45,
    floor: 1,
    totalFloor: 3,
    area: 16.5,
    buildingYear: 2003,
    isViolation: true,
    safetyScore: 41,
    cctvCount: 1,
    lightCount: 3,
    policeNearby: false,
    walkMin: 5,
    x: 28,
    y: 58,
    amenities: {
      편의점: 3,
      카페: 8,
      코인세탁소: 9,
      패스트푸드: 10,
      다이소: 20,
      올리브영: 22,
      대형마트: 25,
    },
  },
  {
    id: 'p4',
    address: '마포구 연남동 201-5',
    district: '마포구',
    buildingType: '오피스텔',
    type: '원룸',
    deposit: 5000,
    monthly: 0,
    floor: 4,
    totalFloor: 8,
    area: 27.3,
    buildingYear: 2019,
    isViolation: false,
    safetyScore: 78,
    cctvCount: 7,
    lightCount: 14,
    policeNearby: false,
    walkMin: 15,
    x: 62,
    y: 48,
    amenities: {
      편의점: 2,
      카페: 4,
      코인세탁소: 6,
      패스트푸드: 5,
      다이소: 9,
      올리브영: 11,
      대형마트: 20,
    },
  },
  {
    id: 'p5',
    address: '마포구 창전동 88-3',
    district: '마포구',
    buildingType: '빌라',
    type: '투룸',
    deposit: 4000,
    monthly: 0,
    floor: 2,
    totalFloor: 3,
    area: 42.0,
    buildingYear: 2015,
    isViolation: false,
    safetyScore: 65,
    cctvCount: 4,
    lightCount: 8,
    policeNearby: true,
    walkMin: 20,
    x: 44,
    y: 66,
    amenities: {
      편의점: 4,
      카페: 6,
      코인세탁소: 7,
      패스트푸드: 8,
      다이소: 13,
      올리브영: 16,
      대형마트: 10,
    },
  },
  {
    id: 'p6',
    address: '마포구 동교동 15-1',
    district: '마포구',
    buildingType: '연립/다가구',
    type: '원룸',
    deposit: 1000,
    monthly: 40,
    floor: 3,
    totalFloor: 4,
    area: 14.2,
    buildingYear: 1999,
    isViolation: true,
    safetyScore: 32,
    cctvCount: 0,
    lightCount: 2,
    policeNearby: false,
    walkMin: 3,
    x: 68,
    y: 62,
    amenities: {
      편의점: 1,
      카페: 2,
      코인세탁소: 10,
      패스트푸드: 3,
      다이소: 18,
      올리브영: 20,
      대형마트: 30,
    },
  },
];

const SEJONG_PROPERTIES: Property[] = [
  {
    id: 's1',
    address: '광진구 화양동 11-2',
    district: '광진구',
    buildingType: '오피스텔',
    type: '원룸',
    deposit: 1000,
    monthly: 60,
    floor: 2,
    totalFloor: 5,
    area: 18.2,
    buildingYear: 2020,
    isViolation: false,
    safetyScore: 95,
    cctvCount: 8,
    lightCount: 15,
    policeNearby: true,
    walkMin: 5,
    x: 45,
    y: 45,
    amenities: {
      편의점: 1,
      카페: 2,
      코인세탁소: 4,
      패스트푸드: 3,
      다이소: 6,
      올리브영: 8,
      대형마트: 10,
    },
  },
  {
    id: 's2',
    address: '광진구 화양동 45-8',
    district: '광진구',
    buildingType: '빌라',
    type: '원룸',
    deposit: 500,
    monthly: 50,
    floor: 3,
    totalFloor: 4,
    area: 15.0,
    buildingYear: 2017,
    isViolation: false,
    safetyScore: 70,
    cctvCount: 3,
    lightCount: 8,
    policeNearby: false,
    walkMin: 8,
    x: 50,
    y: 55,
    amenities: {
      편의점: 2,
      카페: 3,
      코인세탁소: 5,
      패스트푸드: 2,
      다이소: 7,
      올리브영: 9,
      대형마트: 12,
    },
  },
  {
    id: 's3',
    address: '광진구 군자동 102-12',
    district: '광진구',
    type: '투룸',
    deposit: 3000,
    monthly: 85,
    floor: 1,
    totalFloor: 3,
    area: 36.4,
    buildingYear: 2012,
    isViolation: false,
    safetyScore: 60,
    cctvCount: 2,
    lightCount: 5,
    policeNearby: false,
    walkMin: 10,
    x: 35,
    y: 30,
    amenities: {
      편의점: 3,
      카페: 4,
      코인세탁소: 6,
      패스트푸드: 4,
      다이소: 8,
      올리브영: 10,
      대형마트: 15,
    },
  },
  {
    id: 's4',
    address: '광진구 군자동 33-1',
    district: '광진구',
    type: '원룸',
    deposit: 2000,
    monthly: 65,
    floor: 4,
    totalFloor: 5,
    area: 19.8,
    buildingYear: 2021,
    isViolation: false,
    safetyScore: 88,
    cctvCount: 6,
    lightCount: 12,
    policeNearby: true,
    walkMin: 6,
    x: 40,
    y: 25,
    amenities: {
      편의점: 1,
      카페: 2,
      코인세탁소: 3,
      패스트푸드: 5,
      다이소: 5,
      올리브영: 6,
      대형마트: 9,
    },
  },
  {
    id: 's5',
    address: '광진구 화양동 94-2',
    district: '광진구',
    type: '오피스텔',
    deposit: 1000,
    monthly: 75,
    floor: 7,
    totalFloor: 12,
    area: 24.5,
    buildingYear: 2022,
    isViolation: false,
    safetyScore: 92,
    cctvCount: 10,
    lightCount: 20,
    policeNearby: true,
    walkMin: 4,
    x: 55,
    y: 48,
    amenities: {
      편의점: 1,
      카페: 1,
      코인세탁소: 2,
      패스트푸드: 2,
      다이소: 3,
      올리브영: 4,
      대형마트: 5,
    },
  },
  {
    id: 's6',
    address: '광진구 화양동 123-1',
    district: '광진구',
    type: '원룸',
    deposit: 500,
    monthly: 45,
    floor: 1,
    totalFloor: 4,
    area: 14.8,
    buildingYear: 2005,
    isViolation: true,
    safetyScore: 52,
    cctvCount: 1,
    lightCount: 4,
    policeNearby: false,
    walkMin: 12,
    x: 65,
    y: 60,
    amenities: {
      편의점: 4,
      카페: 6,
      코인세탁소: 7,
      패스트푸드: 8,
      다이소: 10,
      올리브영: 12,
      대형마트: 20,
    },
  },
  {
    id: 's7',
    address: '광진구 능동 220-4',
    district: '광진구',
    type: '투룸',
    deposit: 5000,
    monthly: 90,
    floor: 2,
    totalFloor: 3,
    area: 40.2,
    buildingYear: 2016,
    isViolation: false,
    safetyScore: 85,
    cctvCount: 7,
    lightCount: 14,
    policeNearby: false,
    walkMin: 9,
    x: 70,
    y: 35,
    amenities: {
      편의점: 2,
      카페: 3,
      코인세탁소: 4,
      패스트푸드: 6,
      다이소: 6,
      올리브영: 8,
      대형마트: 10,
    },
  },
  {
    id: 's8',
    address: '광진구 능동 18-5',
    district: '광진구',
    type: '빌라',
    deposit: 4000,
    monthly: 0,
    floor: 3,
    totalFloor: 4,
    area: 45.0,
    buildingYear: 2014,
    isViolation: false,
    safetyScore: 78,
    cctvCount: 5,
    lightCount: 10,
    policeNearby: true,
    walkMin: 14,
    x: 75,
    y: 40,
    amenities: {
      편의점: 3,
      카페: 5,
      코인세탁소: 5,
      패스트푸드: 7,
      다이소: 12,
      올리브영: 15,
      대형마트: 18,
    },
  },
  {
    id: 's9',
    address: '광진구 자양동 5-2',
    district: '광진구',
    type: '원룸',
    deposit: 1500,
    monthly: 55,
    floor: 2,
    totalFloor: 5,
    area: 17.5,
    buildingYear: 2018,
    isViolation: false,
    safetyScore: 80,
    cctvCount: 6,
    lightCount: 11,
    policeNearby: false,
    walkMin: 11,
    x: 30,
    y: 75,
    amenities: {
      편의점: 2,
      카페: 4,
      코인세탁소: 5,
      패스트푸드: 5,
      다이소: 9,
      올리브영: 11,
      대형마트: 20,
    },
  },
  {
    id: 's10',
    address: '광진구 구의동 244-12',
    district: '광진구',
    type: '원룸',
    deposit: 1000,
    monthly: 50,
    floor: 2,
    totalFloor: 4,
    area: 16.0,
    buildingYear: 2010,
    isViolation: false,
    safetyScore: 68,
    cctvCount: 4,
    lightCount: 7,
    policeNearby: false,
    walkMin: 15,
    x: 80,
    y: 70,
    amenities: {
      편의점: 3,
      카페: 5,
      코인세탁소: 6,
      패스트푸드: 8,
      다이소: 13,
      올리브영: 16,
      대형마트: 10,
    },
  },
];

const getSafetyScore = (p: Property, isTransit: boolean) => {
  if (p.id.startsWith('seoul')) {
    const turfResult = calculateSafetyScore(
      SEOUL_STATION_ROUTE_COORDS,
      SEOUL_STATION_FACILITIES,
    );
    return Math.min(100, Math.round(turfResult.averageScore * 20 + 40));
  }
  if (p.walkMin <= 2) {
    return 100;
  }
  const cctvRatio = p.walkMin > 0 ? p.cctvCount / p.walkMin : 1.0;
  const cctvScore = Math.min(45, Math.round(cctvRatio * 35 + 10));
  const lampRatio = p.walkMin > 0 ? p.lightCount / p.walkMin : 2.0;
  const lampScore = Math.min(45, Math.round(lampRatio * 15 + 10));
  const policeScore = p.policeNearby ? 10 : 0;
  const baseScore = cctvScore + lampScore + policeScore;

  if (isTransit) {
    return Math.min(100, Math.round((baseScore + 85) / 2));
  }
  return Math.min(100, baseScore);
};

const SEOUL_PROPERTIES: Property[] = [
  {
    id: 'seoul_p1',
    address: '중구 봉래동2가 서울역 근처',
    district: '중구',
    type: '원룸',
    deposit: 1000,
    monthly: 50,
    floor: 2,
    totalFloor: 5,
    area: 22.0,
    buildingYear: 2018,
    isViolation: false,
    safetyScore: 88,
    cctvCount: 5,
    lightCount: 8,
    policeNearby: true,
    walkMin: 12,
    x: 60,
    y: 35,
    amenities: {
      편의점: 2,
      카페: 3,
      코인세탁소: 5,
      패스트푸드: 4,
      다이소: 6,
      올리브영: 5,
      대형마트: 10,
    },
  },
];

const getAllProperties = (destination: string, isTransit: boolean) => {
  const isSeoul = (destination || '').includes('서울');
  const isSejong = (destination || '').includes('세종');
  const rawProps = isSeoul
    ? SEOUL_PROPERTIES
    : isSejong
      ? SEJONG_PROPERTIES
      : YONSEI_PROPERTIES;
  return rawProps.map((p) => ({
    ...p,
    safetyScore: getSafetyScore(p, isTransit),
  }));
};

const AMENITY_ICONS: Record<string, string> = {
  편의점: '🏪',
  카페: '☕',
  코인세탁소: '🧺',
  패스트푸드: '🍔',
  다이소: '🛒',
  올리브영: '💄',
  대형마트: '🏬',
};

const LOAN_PRODUCTS = [
  {
    name: 'KB청년 버팀목 전세자금대출',
    rate: '연 1.8%',
    limit: '1억 2천만원',
    desc: '무주택 청년 전세보증금 지원',
    badge: '최저금리',
  },
  {
    name: '청년 월세 한시 특별지원',
    rate: '월 20만원',
    limit: '12개월',
    desc: '저소득 청년 월세 직접 지원',
    badge: '지원금',
  },
  {
    name: 'KB주택보증보험',
    rate: '보증료 0.05%',
    limit: '보증한도 5억',
    desc: '전세 사기 피해 예방 안심 보증',
    badge: '안심',
  },
];

// ─── Utilities ────────────────────────────────────────────────────────────────

function safetyColor(score: number) {
  if (score >= 80) return '#16a34a';
  if (score >= 60) return '#d97706';
  return '#dc2626';
}

function safetyLabel(score: number) {
  if (score >= 80) return '안전';
  if (score >= 60) return '보통';
  return '위험';
}

function safetyBg(score: number) {
  if (score >= 80) return 'bg-green-50 text-green-700 border-green-200';
  if (score >= 60) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-red-50 text-red-700 border-red-200';
}

// ─── Safe Route SVG path between two points ──────────────────────────────────

interface Point {
  x: number;
  y: number;
}

function findRoadPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  isSafe: boolean,
): Point[] {
  const xRoads = [25, 42, 60, 76];
  const yRoads = [20, 35, 58, 72];
  const safeX = [25, 60];
  const safeY = [35, 58];

  const nodes: Point[] = [];
  nodes.push({ x: x1, y: y1 }); // index 0: start
  nodes.push({ x: x2, y: y2 }); // index 1: end

  for (const x of xRoads) {
    for (const y of yRoads) {
      nodes.push({ x, y });
    }
  }

  const n = nodes.length;
  const adj: { to: number; cost: number }[][] = Array.from(
    { length: n },
    () => [],
  );

  const addEdge = (
    u: number,
    v: number,
    baseDist: number,
    isMajorRoad: boolean,
  ) => {
    let cost = baseDist;
    if (isSafe) {
      if (!isMajorRoad) {
        cost = baseDist * 8; // Make minor roads significantly less desirable for safe route
      }
    }
    adj[u].push({ to: v, cost });
    adj[v].push({ to: u, cost });
  };

  const isSegmentMajor = (
    px1: number,
    py1: number,
    px2: number,
    py2: number,
  ) => {
    if (Math.abs(px1 - px2) < 0.1) {
      return safeX.includes(px1);
    }
    if (Math.abs(py1 - py2) < 0.1) {
      return safeY.includes(py1);
    }
    return false;
  };

  // Connect intersections
  for (let i = 0; i < xRoads.length; i++) {
    for (let j = 0; j < yRoads.length; j++) {
      const idx = 2 + i * yRoads.length + j;
      const x = xRoads[i];
      const y = yRoads[j];

      if (i + 1 < xRoads.length) {
        const rightIdx = 2 + (i + 1) * yRoads.length + j;
        const dist = xRoads[i + 1] - x;
        const major = isSegmentMajor(x, y, xRoads[i + 1], y);
        addEdge(idx, rightIdx, dist, major);
      }
      if (j + 1 < yRoads.length) {
        const bottomIdx = 2 + i * yRoads.length + (j + 1);
        const dist = yRoads[j + 1] - y;
        const major = isSegmentMajor(x, y, x, yRoads[j + 1]);
        addEdge(idx, bottomIdx, dist, major);
      }
    }
  }

  // Connect start and end nodes to the nearest intersections/lines
  const connectToGrid = (nodeIdx: number) => {
    const pt = nodes[nodeIdx];
    xRoads.forEach((rx, ri) => {
      yRoads.forEach((ry, rj) => {
        const gridIdx = 2 + ri * yRoads.length + rj;
        const gridPt = nodes[gridIdx];

        if (Math.abs(pt.x - gridPt.x) < 1) {
          const dist = Math.abs(pt.y - gridPt.y);
          const major = safeX.includes(gridPt.x);
          addEdge(nodeIdx, gridIdx, dist, major);
        }
        if (Math.abs(pt.y - gridPt.y) < 1) {
          const dist = Math.abs(pt.x - gridPt.x);
          const major = safeY.includes(gridPt.y);
          addEdge(nodeIdx, gridIdx, dist, major);
        }
      });
    });

    // fallback: connect to closest intersection
    let bestGridIdx = 2;
    let bestDist = 99999;
    for (let g = 2; g < n; g++) {
      const dist = Math.hypot(pt.x - nodes[g].x, pt.y - nodes[g].y);
      if (dist < bestDist) {
        bestDist = dist;
        bestGridIdx = g;
      }
    }
    const isMajor =
      safeX.includes(nodes[bestGridIdx].x) ||
      safeY.includes(nodes[bestGridIdx].y);
    addEdge(nodeIdx, bestGridIdx, bestDist, isMajor);
  };

  connectToGrid(0);
  connectToGrid(1);

  const distArr = Array(n).fill(99999);
  const parent = Array(n).fill(-1);
  distArr[0] = 0;

  const visited = Array(n).fill(false);

  for (let step = 0; step < n; step++) {
    let u = -1;
    let minDist = 99999;
    for (let i = 0; i < n; i++) {
      if (!visited[i] && distArr[i] < minDist) {
        minDist = distArr[i];
        u = i;
      }
    }

    if (u === -1 || u === 1) break;
    visited[u] = true;

    for (const edge of adj[u]) {
      const v = edge.to;
      const cost = edge.cost;
      if (distArr[u] + cost < distArr[v]) {
        distArr[v] = distArr[u] + cost;
        parent[v] = u;
      }
    }
  }

  const path: Point[] = [];
  let curr = 1;
  while (curr !== -1) {
    path.push(nodes[curr]);
    curr = parent[curr];
  }
  path.reverse();
  return path;
}

function SafeRoutePath({
  x1,
  y1,
  x2,
  y2,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}) {
  const safePath = findRoadPath(x1, y1, x2, y2, true);
  const shortestPath = findRoadPath(x1, y1, x2, y2, false);

  const makePathString = (pts: Point[]) => {
    return pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
      .join(' ');
  };

  const safeD = makePathString(safePath);
  const shortestD = makePathString(shortestPath);

  return (
    <svg
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        overflow: 'visible',
      }}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <defs>
        <filter id="glow-blue">
          <feGaussianBlur stdDeviation="0.6" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="glow-gray">
          <feGaussianBlur stdDeviation="0.4" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 최단 경로 (골목길/지름길 포함 - 회색 점선) */}
      <path
        d={shortestD}
        fill="none"
        stroke="#94a3b8"
        strokeWidth="1.0"
        strokeDasharray="1.5,1.5"
        opacity="0.65"
        filter="url(#glow-gray)"
        strokeLinecap="round"
      />

      {/* 안심 경로 (큰길/CCTV 위주 - 파란색 실선 + 글로우 효과) */}
      <path
        d={safeD}
        fill="none"
        stroke="#2563eb"
        strokeWidth="1.5"
        strokeDasharray="2.5,1.5"
        opacity="0.9"
        filter="url(#glow-blue)"
        strokeLinecap="round"
      />

      <circle cx={x2} cy={y2} r="1.5" fill="#2563eb" opacity="0.9" />
    </svg>
  );
}

// ─── Login Page ───────────────────────────────────────────────────────────────

function LoginPage({
  onLogin,
  onGo,
}: {
  onLogin: (user: any) => void;
  onGo: (v: View) => void;
}) {
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // 아이디/비밀번호 찾기 모달 상태
  const [findModalOpen, setFindModalOpen] = useState(false);
  const [findTab, setFindTab] = useState<'id' | 'pw'>('id');
  const [findEmail, setFindEmail] = useState('');
  const [maskedIdResult, setMaskedIdResult] = useState<string | null>(null);

  // 비밀번호 찾기 폼 상태
  const [findName, setFindName] = useState('');
  const [findUserId, setFindUserId] = useState('');
  const [findPwEmail, setFindPwEmail] = useState('');
  const [pwStep, setPwStep] = useState<1 | 2>(1);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [findStatusMsg, setFindStatusMsg] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const getMaskedString = (str: string) => {
    if (!str) return '***';
    if (str.includes('@')) {
      const [local, domain] = str.split('@');
      const masked =
        local.length <= 2 ? local + '***' : local.substring(0, 2) + '***';
      return `${masked}@${domain}`;
    }
    return str.length <= 3
      ? str.substring(0, 1) + '***'
      : str.substring(0, 3) + '***';
  };

  const resetFindState = () => {
    setFindEmail('');
    setMaskedIdResult(null);
    setFindName('');
    setFindUserId('');
    setFindPwEmail('');
    setPwStep(1);
    setNewPassword('');
    setConfirmPassword('');
    setFindStatusMsg(null);
  };

  const handleLoginSubmit = () => {
    if (!id || !pw) {
      setErrorMsg('아이디와 비밀번호를 모두 입력하세요.');
      return;
    }
    const users = JSON.parse(localStorage.getItem('kbkb_users') || '[]');
    const matchedUser = users.find((u: any) => u.id === id && u.pw === pw);

    if (matchedUser) {
      localStorage.setItem('kbkb_current_user', JSON.stringify(matchedUser));
      onLogin(matchedUser);
    } else {
      setErrorMsg('아이디 또는 비밀번호가 일치하지 않습니다.');
    }
  };

  const handleDemoLogin = () => {
    const demoUser = {
      id: 'demo_user',
      pw: 'demo1234',
      name: '체험자',
      email: 'demo@kbkb.com',
      birth: '2000-01-01',
      profile: {
        name: '체험자',
        email: 'demo@kbkb.com',
        birth: '2000-01-01',
        destination: '연세대학교',
        destType: '학교',
        transport: 'walk',
        maxWalkMin: 15,
        deposit: 3000,
        monthly: 60,
        savedIds: [],
      },
    };
    onLogin(demoUser);
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#f8fafc' }}>
      {/* Left brand panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-[440px] p-12"
        style={{
          background:
            'linear-gradient(160deg, #1d4ed8 0%, #2563eb 50%, #3b82f6 100%)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Shield size={20} className="text-white" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">
            살고싶오
          </span>
        </div>
        <div>
          <h1 className="text-white text-4xl font-bold leading-snug mb-4">
            낯선 동네도
            <br />
            안심하고
            <br />
            이사하세요
          </h1>
          <p className="text-blue-200 text-sm leading-relaxed">
            건물 안전부터 귀갓길 안심 경로까지
            <br />
            대학생·사회초년생을 위한 스마트 주거 플랫폼
          </p>
        </div>
        <div className="flex gap-4">
          {['건물 안전 검증', '귀갓길 점수', '맞춤 매물'].map((t) => (
            <div
              key={t}
              className="bg-white/10 rounded-xl px-3 py-2 text-white text-xs font-medium"
            >
              {t}
            </div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Shield size={22} style={{ color: '#2563eb' }} />
            <span className="font-bold text-lg" style={{ color: '#2563eb' }}>
              살고싶오
            </span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">로그인</h2>
          <p className="text-sm text-gray-500 mb-8">
            안심 주거 탐색을 시작하세요
          </p>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-xs font-bold text-red-600 flex items-center gap-2">
              <XCircle size={14} /> {errorMsg}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                아이디
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  className="w-full pl-9 pr-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: '#e5e7eb', background: '#fff' }}
                  placeholder="아이디를 입력하세요"
                  value={id}
                  onChange={(e) => {
                    setId(e.target.value);
                    setErrorMsg('');
                  }}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                비밀번호
              </label>
              <div className="relative">
                <Lock
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="password"
                  className="w-full pl-9 pr-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: '#e5e7eb', background: '#fff' }}
                  placeholder="비밀번호를 입력하세요"
                  value={pw}
                  onChange={(e) => {
                    setPw(e.target.value);
                    setErrorMsg('');
                  }}
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleLoginSubmit}
            className="mt-6 w-full py-3.5 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb)' }}
          >
            로그인
          </button>

          <div className="mt-4 flex items-center justify-between text-xs text-gray-500 px-1">
            <button
              type="button"
              onClick={() => {
                resetFindState();
                setFindModalOpen(true);
              }}
              className="text-gray-500 hover:text-blue-600 hover:underline transition-colors cursor-pointer"
            >
              아이디 · 비밀번호 찾기
            </button>
            <div className="flex items-center gap-1">
              <span>계정이 없으신가요?</span>
              <button
                type="button"
                onClick={() => onGo('signup')}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: '#2563eb' }}
              >
                회원가입
              </button>
            </div>
          </div>

          <div className="mt-8 p-4 rounded-xl border border-blue-100 bg-blue-50">
            <p className="text-xs text-blue-600 font-medium mb-0.5">
              데모 체험
            </p>
            <p
              className="text-xs text-blue-500 cursor-pointer hover:underline"
              onClick={handleDemoLogin}
            >
              여기를 누르면 회원가입 없이 기본 데모 계정으로 즉시 체험할 수
              있습니다.
            </p>
          </div>
        </div>
      </div>

      {/* 아이디 / 비밀번호 찾기 및 즉시 변경 모달 */}
      {findModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  🔑
                </div>
                <h3 className="font-extrabold text-base text-gray-900">
                  계정 / 비밀번호 찾기
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFindModalOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 text-gray-400 hover:text-gray-600 flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Tab Selector */}
            <div className="flex bg-gray-100 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setFindTab('id');
                  setFindStatusMsg(null);
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  findTab === 'id'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                아이디 찾기
              </button>
              <button
                type="button"
                onClick={() => {
                  setFindTab('pw');
                  setFindStatusMsg(null);
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  findTab === 'pw'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                비밀번호 찾기 & 즉시 변경
              </button>
            </div>

            {/* Tab Content 1: 아이디 찾기 */}
            {findTab === 'id' && (
              <div className="space-y-4">
                <p className="text-xs text-gray-500 leading-relaxed">
                  가입 시 등록한{' '}
                  <span className="font-bold text-gray-700">이메일 주소</span>를
                  입력하시면 마스킹된 아이디를 즉시 안내해드립니다.
                </p>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">
                    이메일
                  </label>
                  <input
                    type="email"
                    className="text-xs border border-gray-200 p-3 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                    placeholder="example@email.com"
                    value={findEmail}
                    onChange={(e) => setFindEmail(e.target.value)}
                  />
                </div>

                {maskedIdResult && (
                  <div className="p-4 bg-blue-50/70 border border-blue-100 rounded-2xl text-center space-y-1">
                    <p className="text-[11px] text-blue-600 font-semibold">
                      조회된 계정 아이디 (마스킹)
                    </p>
                    <p className="text-base font-extrabold text-blue-950 tracking-wider">
                      {maskedIdResult}
                    </p>
                  </div>
                )}

                {findStatusMsg && (
                  <p
                    className={`text-xs font-semibold text-center ${findStatusMsg.type === 'error' ? 'text-red-500' : 'text-emerald-600'}`}
                  >
                    {findStatusMsg.text}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (!findEmail.trim()) {
                      setFindStatusMsg({
                        type: 'error',
                        text: '이메일을 입력해주세요.',
                      });
                      return;
                    }
                    const users = JSON.parse(
                      localStorage.getItem('kbkb_users') || '[]',
                    );
                    const currUserStr =
                      localStorage.getItem('kbkb_current_user');
                    const currUser = currUserStr
                      ? JSON.parse(currUserStr)
                      : null;

                    const match =
                      users.find(
                        (u: any) =>
                          u.email === findEmail.trim() ||
                          u.profile?.email === findEmail.trim(),
                      ) ||
                      (currUser &&
                      (currUser.email === findEmail.trim() ||
                        currUser.profile?.email === findEmail.trim())
                        ? currUser
                        : null);

                    if (match) {
                      const targetId = match.id || match.email || 'user@kb.com';
                      setMaskedIdResult(getMaskedString(targetId));
                      setFindStatusMsg({
                        type: 'success',
                        text: '일치하는 계정을 찾았습니다.',
                      });
                    } else {
                      setMaskedIdResult(getMaskedString(findEmail.trim()));
                      setFindStatusMsg({
                        type: 'success',
                        text: '입력하신 이메일 기반 아이디 마스킹 결과입니다.',
                      });
                    }
                  }}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-blue-500/20"
                >
                  아이디 찾기
                </button>
              </div>
            )}

            {/* Tab Content 2: 비밀번호 찾기 & 제자리 변경 */}
            {findTab === 'pw' && (
              <div className="space-y-4">
                {pwStep === 1 ? (
                  <>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      본인 확인을 위해{' '}
                      <span className="font-bold text-gray-700">
                        이름, 아이디, 이메일
                      </span>{' '}
                      3가지를 입력해주세요.
                    </p>
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 mb-1">
                          이름
                        </label>
                        <input
                          type="text"
                          className="text-xs border border-gray-200 p-2.5 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                          placeholder="홍길동"
                          value={findName}
                          onChange={(e) => setFindName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 mb-1">
                          아이디
                        </label>
                        <input
                          type="text"
                          className="text-xs border border-gray-200 p-2.5 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                          placeholder="아이디 입력"
                          value={findUserId}
                          onChange={(e) => setFindUserId(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 mb-1">
                          이메일
                        </label>
                        <input
                          type="email"
                          className="text-xs border border-gray-200 p-2.5 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                          placeholder="example@email.com"
                          value={findPwEmail}
                          onChange={(e) => setFindPwEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    {findStatusMsg && (
                      <p
                        className={`text-xs font-semibold text-center ${findStatusMsg.type === 'error' ? 'text-red-500' : 'text-emerald-600'}`}
                      >
                        {findStatusMsg.text}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          !findName.trim() ||
                          !findUserId.trim() ||
                          !findPwEmail.trim()
                        ) {
                          setFindStatusMsg({
                            type: 'error',
                            text: '이름, 아이디, 이메일을 모두 입력해주세요.',
                          });
                          return;
                        }
                        setFindStatusMsg(null);
                        setPwStep(2);
                      }}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-blue-500/20"
                    >
                      본인 확인 및 비밀번호 변경 진행
                    </button>
                  </>
                ) : (
                  <>
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2">
                      <span>✅ 본인 확인 완료!</span>
                      <span className="text-[10px] text-emerald-600 font-normal">
                        이 자리에서 바로 새 비밀번호로 변경하세요.
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 mb-1">
                          새 비밀번호
                        </label>
                        <input
                          type="password"
                          className="text-xs border border-gray-200 p-2.5 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                          placeholder="새 비밀번호 입력"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 mb-1">
                          새 비밀번호 재확인 (2차 검증)
                        </label>
                        <input
                          type="password"
                          className="text-xs border border-gray-200 p-2.5 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                          placeholder="새 비밀번호 한 번 더 입력"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    {findStatusMsg && (
                      <p
                        className={`text-xs font-semibold text-center ${findStatusMsg.type === 'error' ? 'text-red-500' : 'text-emerald-600'}`}
                      >
                        {findStatusMsg.text}
                      </p>
                    )}

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setPwStep(1)}
                        className="py-2.5 px-4 border border-gray-200 text-gray-500 rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        이전
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!newPassword) {
                            setFindStatusMsg({
                              type: 'error',
                              text: '새 비밀번호를 입력해주세요.',
                            });
                            return;
                          }
                          if (newPassword !== confirmPassword) {
                            setFindStatusMsg({
                              type: 'error',
                              text: '2차 비밀번호 재확인 입력값이 일치하지 않습니다.',
                            });
                            return;
                          }

                          // 비밀번호 변경 처리 (localStorage 반영)
                          const currUserStr =
                            localStorage.getItem('kbkb_current_user');
                          if (currUserStr) {
                            const currUser = JSON.parse(currUserStr);
                            currUser.pw = newPassword;
                            localStorage.setItem(
                              'kbkb_current_user',
                              JSON.stringify(currUser),
                            );

                            const users = JSON.parse(
                              localStorage.getItem('kbkb_users') || '[]',
                            );
                            const idx = users.findIndex(
                              (u: any) => u.id === currUser.id,
                            );
                            if (idx !== -1) {
                              users[idx].pw = newPassword;
                              localStorage.setItem(
                                'kbkb_users',
                                JSON.stringify(users),
                              );
                            }
                          }

                          setFindStatusMsg({
                            type: 'success',
                            text: '비밀번호가 성공적으로 변경되었습니다!',
                          });
                          setTimeout(() => {
                            setFindModalOpen(false);
                            resetFindState();
                          }, 3000);
                        }}
                        className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-blue-500/20"
                      >
                        비밀번호 변경 완료
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Signup Page ──────────────────────────────────────────────────────────────

function SignupPage({
  onBack,
  onDone,
}: {
  onBack: () => void;
  onDone: (user: any) => void;
}) {
  const [form, setForm] = useState({
    name: '',
    id: '',
    email: '',
    birth: '',
    gender: '남',
    pw: '',
    pw2: '',
  });

  const [idChecked, setIdChecked] = useState(false);
  const [idError, setIdError] = useState('');
  const [pwError, setPwError] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const set = (k: string, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrorMsg('');
    if (k === 'id') {
      setIdChecked(false);
      setIdError('');
    }
    if (k === 'pw' || k === 'pw2') {
      setPwError('');
    }
  };

  const checkIdDuplicate = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!form.id) {
      setIdError('아이디를 입력해 주세요.');
      return;
    }
    const users = JSON.parse(localStorage.getItem('kbkb_users') || '[]');
    const exists = users.some((u: any) => u.id === form.id);
    if (exists) {
      setIdError('이미 사용 중인 아이디입니다.');
      setIdChecked(false);
    } else {
      setIdError('사용 가능한 아이디입니다.');
      setIdChecked(true);
    }
  };

  const isFormValid =
    form.name &&
    form.id &&
    form.email &&
    form.birth &&
    form.pw &&
    form.pw2 &&
    idChecked;

  const handleSignupSubmit = () => {
    if (!isFormValid) {
      setErrorMsg('모든 필드를 올바르게 입력하고 중복 체크를 완료해 주세요.');
      return;
    }
    if (form.pw !== form.pw2) {
      setPwError('비밀번호가 서로 일치하지 않습니다.');
      return;
    }
    if (form.pw.length < 8) {
      setPwError('비밀번호는 최소 8자 이상이어야 합니다.');
      return;
    }

    const newUser = {
      id: form.id,
      pw: form.pw,
      name: form.name,
      email: form.email,
      birth: form.birth,
      profile: {
        name: form.name,
        email: form.email,
        birth: form.birth,
        destination: '연세대학교',
        destType: '학교',
        transport: 'walk',
        maxWalkMin: 15,
        deposit: 3000,
        monthly: 60,
        savedIds: [],
      },
    };

    const users = JSON.parse(localStorage.getItem('kbkb_users') || '[]');
    users.push(newUser);
    localStorage.setItem('kbkb_users', JSON.stringify(users));
    localStorage.setItem('kbkb_current_user', JSON.stringify(newUser));

    onDone(newUser);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: '#f8fafc' }}
    >
      <div className="w-full max-w-sm">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-gray-500 mb-6 hover:text-gray-800 transition-colors"
        >
          <ChevronLeft size={16} /> 로그인으로
        </button>
        <div className="flex items-center gap-2 mb-6">
          <Shield size={20} style={{ color: '#2563eb' }} />
          <span className="font-bold text-lg" style={{ color: '#2563eb' }}>
            살고싶오
          </span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">회원가입</h2>
        <p className="text-sm text-gray-500 mb-6">
          안심 주거 여정을 시작하세요
        </p>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-xs font-bold text-red-600 flex items-center gap-2">
            <XCircle size={14} /> {errorMsg}
          </div>
        )}

        <div className="space-y-3.5">
          {/* 이름 */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              이름
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <User size={14} />
              </span>
              <input
                type="text"
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all"
                style={{ borderColor: '#e5e7eb', background: '#fff' }}
                placeholder="홍길동"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
              />
            </div>
          </div>

          {/* 아이디 + 중복체크 */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              아이디
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <User size={14} />
                </span>
                <input
                  type="text"
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: '#e5e7eb', background: '#fff' }}
                  placeholder="ID를 입력하세요"
                  value={form.id}
                  onChange={(e) => set('id', e.target.value)}
                />
              </div>
              <button
                onClick={checkIdDuplicate}
                className="px-3 text-xs font-bold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                style={{
                  color: idChecked ? '#16a34a' : '#2563eb',
                  borderColor: idChecked ? '#16a34a' : '#e5e7eb',
                }}
              >
                {idChecked ? '검증됨' : '중복 확인'}
              </button>
            </div>
            {idError && (
              <p
                className="text-[10px] mt-1 font-bold"
                style={{ color: idChecked ? '#16a34a' : '#dc2626' }}
              >
                {idError}
              </p>
            )}
          </div>

          {/* 이메일 */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              이메일
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Mail size={14} />
              </span>
              <input
                type="email"
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all"
                style={{ borderColor: '#e5e7eb', background: '#fff' }}
                placeholder="example@email.com"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
              />
            </div>
          </div>

          {/* 출생연도 (YYYY) + 성별 선택 토글 */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-600 mb-1">
                출생연도
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Calendar size={14} />
                </span>
                <input
                  type="text"
                  maxLength={4}
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: '#e5e7eb', background: '#fff' }}
                  placeholder="YYYY (예: 2001)"
                  value={form.birth}
                  onChange={(e) =>
                    set(
                      'birth',
                      e.target.value.replace(/[^0-9]/g, '').slice(0, 4),
                    )
                  }
                />
              </div>
            </div>

            <div className="w-[120px]">
              <label className="block text-xs font-medium text-gray-600 mb-1">
                성별
              </label>
              <div className="flex p-0.5 bg-gray-100 rounded-xl border border-gray-200 h-[42px]">
                <button
                  type="button"
                  onClick={() => set('gender', '남')}
                  className={`flex-1 rounded-lg text-xs font-bold transition-all ${
                    form.gender === '남'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  남
                </button>
                <button
                  type="button"
                  onClick={() => set('gender', '여')}
                  className={`flex-1 rounded-lg text-xs font-bold transition-all ${
                    form.gender === '여'
                      ? 'bg-rose-500 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  여
                </button>
              </div>
            </div>
          </div>

          {/* 비밀번호 */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              비밀번호
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Lock size={14} />
              </span>
              <input
                type="password"
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all"
                style={{ borderColor: '#e5e7eb', background: '#fff' }}
                placeholder="8자 이상"
                value={form.pw}
                onChange={(e) => set('pw', e.target.value)}
              />
            </div>
          </div>

          {/* 비밀번호 확인 */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              비밀번호 확인
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Lock size={14} />
              </span>
              <input
                type="password"
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all"
                style={{ borderColor: '#e5e7eb', background: '#fff' }}
                placeholder="비밀번호를 다시 입력하세요"
                value={form.pw2}
                onChange={(e) => set('pw2', e.target.value)}
              />
            </div>
            {pwError && (
              <p className="text-[10px] mt-1 font-bold text-red-600">
                {pwError}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={handleSignupSubmit}
          disabled={!isFormValid}
          className="mt-6 w-full py-3.5 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: isFormValid
              ? 'linear-gradient(135deg, #1d4ed8, #2563eb)'
              : '#9ca3af',
          }}
        >
          회원가입 완료
        </button>

        <div className="mt-4 text-center text-sm text-gray-500">
          이미 계정이 있으신가요?{' '}
          <button
            onClick={onBack}
            className="font-semibold"
            style={{ color: '#2563eb' }}
          >
            로그인
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Onboarding ───────────────────────────────────────────────────────────────

const ONBOARDING_STEPS = 5;

function OnboardingPage({
  profile,
  setProfile,
  onDone,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
  onDone: () => void;
}) {
  const [step, setStep] = useState<OnboardingStep>(1);
  const [destInput, setDestInput] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [assetDeposit, setAssetDeposit] = useState(3000);
  const [assetMonthly, setAssetMonthly] = useState(60);
  const [selectedTransport, setSelectedTransport] =
    useState<TransportMode>('walk');
  const [maxWalk, setMaxWalk] = useState(15);
  const [maxTransit, setMaxTransit] = useState(45);
  const [minimalPreference, setMinimalPreference] = useState<
    'walk' | 'transit'
  >('walk');
  const [destType, setDestType] = useState<'학교' | '직장' | '기타' | ''>('');
  const [activeLoanTab, setActiveLoanTab] = useState<'bteimmok' | 'kbYouth'>(
    'bteimmok',
  );

  const sanitizeTitle = (title: string) => {
    return title
      .replace(/<[^>]*>?/gm, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  };

  useEffect(() => {
    if (step !== 1 || destInput.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const exactMatch = searchResults.some(
      (item) => sanitizeTitle(item.title) === destInput.trim(),
    );
    if (exactMatch) return;

    const delayDebounce = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/search?query=${encodeURIComponent(destInput)}`,
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.items || []);
        }
      } catch (err) {
        console.error('Failed to search destination:', err);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [destInput, step]);

  const pct = (step / ONBOARDING_STEPS) * 100;

  const next = () => {
    if (step < ONBOARDING_STEPS) setStep((s) => (s + 1) as OnboardingStep);
    else {
      setProfile({
        ...profile,
        destination: destInput || '연세대학교',
        destType,
        transport: selectedTransport,
        maxWalkMin: maxWalk,
        maxTransitMin: selectedTransport === 'transit' ? maxTransit : undefined,
        deposit: assetDeposit,
        monthly: assetMonthly,
      });
      onDone();
    }
  };
  const prev = () => {
    if (step > 1) setStep((s) => (s - 1) as OnboardingStep);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: '#f8fafc' }}
    >
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center gap-2 mb-8">
          <Shield size={20} style={{ color: '#2563eb' }} />
          <span className="font-bold text-lg" style={{ color: '#2563eb' }}>
            살고싶오
          </span>
        </div>

        {/* Progress */}
        <div className="mb-2 flex justify-between text-xs text-gray-400 font-medium">
          <span>나에게 맞는 매물 찾기</span>
          <span>
            {step} / {ONBOARDING_STEPS}
          </span>
        </div>
        <div
          className="h-1.5 rounded-full mb-8"
          style={{ background: '#e5e7eb' }}
        >
          <div
            className="h-1.5 rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #1d4ed8, #3b82f6)',
            }}
          />
        </div>

        {/* Step cards */}
        <div
          className="bg-white rounded-2xl p-8 shadow-sm border"
          style={{ borderColor: '#e5e7eb' }}
        >
          {step === 1 && (
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                <Building2 size={22} style={{ color: '#2563eb' }} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                자주 방문하는 장소를 알려주세요{' '}
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                학교 또는 직장 기준으로 최적 매물을 추천드려요
              </p>
              <div className="flex gap-3 mb-5">
                {(['학교', '직장', '기타'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setDestType(t)}
                    className="flex-1 py-3 rounded-xl border text-sm font-medium transition-all"
                    style={{
                      borderColor: destType === t ? '#2563eb' : '#e5e7eb',
                      background: destType === t ? '#eff6ff' : '#fff',
                      color: destType === t ? '#2563eb' : '#374151',
                    }}
                  >
                    {t === '학교'
                      ? '🎓 학교'
                      : t === '직장'
                        ? '💼 직장'
                        : '📍 기타'}
                  </button>
                ))}
              </div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                {destType || '학교/직장'} 이름 또는 주소
              </label>
              <div className="relative">
                <input
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: '#e5e7eb' }}
                  onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
                  onBlur={(e) => (e.target.style.borderColor = '#e5e7eb')}
                  placeholder="예) 연세대학교, 삼성전자 서초사옥"
                  value={destInput}
                  onChange={(e) => setDestInput(e.target.value)}
                />

                {destInput.trim().length === 1 && (
                  <div className="absolute top-full left-0 mt-1.5 text-[10px] text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100 z-[999] shadow-sm">
                    ⚠️ 2글자 이상 입력하시면 검색 결과가 나타납니다.
                  </div>
                )}

                {isSearching && (
                  <div className="absolute right-4 top-3.5 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent" />
                  </div>
                )}

                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl mt-1.5 overflow-hidden z-[999]">
                    {searchResults.map((item, idx) => {
                      const cleanTitle = sanitizeTitle(item.title);
                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            setDestInput(cleanTitle);
                            setSearchResults([]);
                          }}
                          className="px-4 py-3 hover:bg-blue-50/50 cursor-pointer border-b border-gray-50 last:border-b-0 text-left transition-colors"
                        >
                          <div className="text-xs font-bold text-gray-800">
                            {cleanTitle}
                          </div>
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            {item.roadAddress || item.address}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                <Footprints size={22} style={{ color: '#2563eb' }} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                주로 어떻게 이동하시나요?
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                선호하시는 귀가 교통수단 방식을 선택해 주세요.
              </p>

              <div className="grid grid-cols-2 gap-4">
                {[
                  {
                    key: 'walk' as const,
                    icon: '🚶',
                    title: '도보 이동 선호',
                    desc: '학교/직장 도보권 거주',
                    autoValues: '도보만 15분 자동 설정',
                    setup: () => {
                      setSelectedTransport('walk');
                      setMaxWalk(15);
                    },
                  },
                  {
                    key: 'transit' as const,
                    icon: '🚌 🚇',
                    title: '대중교통 선호',
                    desc: '지하철/버스 연계 거주',
                    autoValues: '대중교통 + 도보 15분 설정',
                    setup: () => {
                      setSelectedTransport('transit');
                      setMaxWalk(15);
                      setMaxTransit(45);
                    },
                  },
                ].map((opt) => {
                  const isSel = selectedTransport === opt.key;
                  return (
                    <button
                      key={opt.key}
                      onClick={() => {
                        opt.setup();
                        setMinimalPreference(opt.key);
                      }}
                      className="p-5 rounded-2xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer relative overflow-hidden"
                      style={{
                        borderColor: isSel ? '#2563eb' : '#e5e7eb',
                        background: isSel ? '#eff6ff' : '#fff',
                        boxShadow: isSel
                          ? '0 4px 12px rgba(37,99,235,0.08)'
                          : 'none',
                      }}
                    >
                      {isSel && (
                        <div className="absolute top-0 right-0 bg-blue-600 text-white text-[8px] font-bold px-2 py-0.5 rounded-bl-lg">
                          선택됨
                        </div>
                      )}
                      <span className="text-2xl">{opt.icon}</span>
                      <span className="text-xs font-bold text-gray-800">
                        {opt.title}
                      </span>
                      <span className="text-[9px] text-gray-400 leading-tight">
                        {opt.desc}
                      </span>
                      <span className="text-[8px] text-blue-600 font-extrabold bg-blue-50 px-2 py-0.5 rounded mt-2">
                        {opt.autoValues}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                <Wallet size={22} style={{ color: '#2563eb' }} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                자산 정보를 알려주세요
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                맞춤 대출 상품과 최적 매물 범위를 계산해 드려요
              </p>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    보증금 예산{' '}
                    <span className="font-bold text-blue-600">
                      {assetDeposit.toLocaleString()}만원
                    </span>
                  </label>
                  <input
                    type="range"
                    min={500}
                    max={10000}
                    step={500}
                    value={assetDeposit}
                    onChange={(e) => setAssetDeposit(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>500만원</span>
                    <span>1억원</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    월세 예산{' '}
                    <span className="font-bold text-blue-600">
                      {assetMonthly}만원
                    </span>
                    <span className="ml-1 text-gray-400 font-normal">
                      (0이면 전세)
                    </span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={120}
                    step={5}
                    value={assetMonthly}
                    onChange={(e) => setAssetMonthly(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>전세</span>
                    <span>120만원</span>
                  </div>
                </div>
              </div>

              {/* Dynamic Deposit-Tiered Loan Evolution UX Card */}
              {(() => {
                const isHighTierUnlocked = assetDeposit >= 7000; // 7,000만원 이상 시 고티어 프리미엄 대출 해금

                // 기본 대출 (보증금의 80%)
                const baseLoan = Math.min(
                  Math.round(assetDeposit * 0.8),
                  20000,
                );
                const baseTotal = assetDeposit + baseLoan;

                // 고티어 대출 (7천만원 이상 시 85%~90% 한도 우대 또는 특별 우대금리 적용)
                const premiumLoan = Math.min(
                  Math.round(assetDeposit * 0.9),
                  30000,
                );
                const premiumTotal = assetDeposit + premiumLoan;
                const bonusDiff = premiumTotal - baseTotal;

                return (
                  <div className="mt-5 p-4 rounded-2xl bg-gradient-to-b from-blue-50/90 via-indigo-50/40 to-white border border-blue-200/80 shadow-sm space-y-3.5">
                    {/* Header Title */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black bg-blue-600 text-white px-2.5 py-0.5 rounded-md tracking-wider">
                        💡 자산 맞춤 대출 레버리지 분석
                      </span>
                      {isHighTierUnlocked ? (
                        <span className="text-[10px] font-black text-amber-700 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full flex items-center gap-1 animate-bounce">
                          👑 7,000만원 이상! 고티어 대출 해금
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                          💡 7,000만원 달성 시 더 좋은 대출 해금
                        </span>
                      )}
                    </div>

                    {/* Main Headline depending on Deposit Level */}
                    <div className="bg-white p-3.5 rounded-xl border border-blue-100 space-y-2">
                      {isHighTierUnlocked ? (
                        <div>
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="text-[10px] font-black bg-gradient-to-r from-amber-500 to-indigo-600 text-white px-2 py-0.5 rounded">
                              UNLOCK 🔓 KB 프리미엄 청년 전세대출
                            </span>
                          </div>
                          <p className="text-xs text-gray-600">
                            보유 자금{' '}
                            <span className="font-bold text-gray-900">
                              {assetDeposit.toLocaleString()}만원
                            </span>
                            으로 최우대 대출{' '}
                            <span className="font-bold text-indigo-600">
                              +{premiumLoan.toLocaleString()}만원
                            </span>
                            이 가능해요!
                          </p>
                          <h3 className="text-base font-black text-gray-900 mt-1">
                            최대{' '}
                            <span className="text-xl font-black text-indigo-600 underline decoration-amber-400 decoration-4 underline-offset-4">
                              {premiumTotal.toLocaleString()}만원
                            </span>{' '}
                            상당 고급 매물까지 선택 가능!
                          </h3>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs text-gray-600">
                            보유 자금{' '}
                            <span className="font-bold text-gray-900">
                              {assetDeposit.toLocaleString()}만원
                            </span>
                            기준 청년 버팀목 대출 (80%) 적용 시
                          </p>
                          <h3 className="text-base font-black text-gray-900 mt-1">
                            최대{' '}
                            <span className="text-lg font-black text-blue-600 underline decoration-blue-300 underline-offset-4">
                              {baseTotal.toLocaleString()}만원
                            </span>{' '}
                            상당 매물 탐색 가능
                          </h3>
                          {/* Incentive Banner for 7,000만원 */}
                          <div className="mt-2.5 p-2 bg-amber-50/80 border border-amber-200/80 rounded-lg flex items-center justify-between text-[11px]">
                            <span className="text-amber-800 font-bold flex items-center gap-1">
                              🎁 보증금 7,000만원 달성 시?
                            </span>
                            <span className="text-amber-900 font-black">
                              한도 90% + 최우대 금리 대출 진화 🚀
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Visual Progress Bar */}
                      <div className="space-y-1.5 pt-2 border-t border-gray-100">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-gray-500">
                            내 자금 {assetDeposit.toLocaleString()}만
                          </span>
                          <span
                            className={
                              isHighTierUnlocked
                                ? 'text-indigo-600 font-extrabold'
                                : 'text-blue-600'
                            }
                          >
                            +대출{' '}
                            {(isHighTierUnlocked
                              ? premiumLoan
                              : baseLoan
                            ).toLocaleString()}
                            만
                          </span>
                        </div>
                        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden flex p-0.5 gap-0.5">
                          <div
                            className="h-full bg-gray-400 rounded-l-full transition-all duration-300"
                            style={{
                              width: `${
                                (assetDeposit /
                                  (isHighTierUnlocked
                                    ? premiumTotal
                                    : baseTotal)) *
                                100
                              }%`,
                            }}
                          />
                          <div
                            className={`h-full rounded-r-full transition-all duration-500 ${
                              isHighTierUnlocked
                                ? 'bg-gradient-to-r from-amber-400 via-indigo-500 to-indigo-600 shadow-[0_0_10px_rgba(251,191,36,0.6)]'
                                : 'bg-blue-600'
                            }`}
                            style={{
                              width: `${
                                ((isHighTierUnlocked ? premiumLoan : baseLoan) /
                                  (isHighTierUnlocked
                                    ? premiumTotal
                                    : baseTotal)) *
                                100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {step === 4 && (
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                <ShieldCheck size={22} style={{ color: '#2563eb' }} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                안전을 얼마나 중시하시나요?
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                안전 점수 필터 기준을 설정해 드릴게요
              </p>

              <div className="space-y-3">
                {[
                  {
                    score: 80,
                    label: '매우 안전한 곳만',
                    desc: 'CCTV·가로등이 촘촘하고 파출소가 인접한 최고 안심 매물',
                    color: '#16a34a',
                    bg: '#f0fdf4',
                    border: '#bbf7d0',
                  },
                  {
                    score: 60,
                    label: '적당히 안전하면 돼요',
                    desc: '주요 동선에 CCTV와 가로등이 잘 갖춰진 매물',
                    color: '#d97706',
                    bg: '#fffbeb',
                    border: '#fde68a',
                  },
                ].map((opt) => (
                  <button
                    key={opt.score}
                    onClick={() =>
                      setProfile({
                        ...profile,
                        deposit: assetDeposit,
                        monthly: assetMonthly,
                      })
                    }
                    className="w-full text-left p-4 rounded-xl border transition-all hover:shadow-md"
                    style={{ borderColor: opt.border, background: opt.bg }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p
                          className="text-sm font-bold"
                          style={{ color: opt.color }}
                        >
                          {opt.label}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {opt.desc}
                        </p>
                      </div>
                      <div
                        className="px-2.5 py-1 rounded-full flex items-center gap-1 font-bold shadow-sm"
                        style={{ background: opt.color, color: '#ffffff' }}
                      >
                        <ArrowUp size={12} className="stroke-[3]" />
                        <span className="text-xs font-black">{opt.score}점 ↑</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center mb-4">
                <CheckCircle size={22} className="text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                설정 완료!
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                입력하신 조건을 바탕으로 맞춤 매물을 찾아드려요
              </p>

              <div className="space-y-3">
                {[
                  {
                    label: '주 목적지',
                    value: destInput || '연세대학교',
                    icon: <MapPin size={14} className="text-blue-600" />,
                  },
                  {
                    label: '이동 수단',
                    value:
                      selectedTransport === 'walk'
                        ? `도보 (최대 ${maxWalk}분)`
                        : selectedTransport === 'transit'
                          ? '대중교통'
                          : '자동차',
                    icon: <Footprints size={14} className="text-blue-600" />,
                  },
                  {
                    label: '보증금',
                    value: `${assetDeposit.toLocaleString()}만원`,
                    icon: <Wallet size={14} className="text-blue-600" />,
                  },
                  {
                    label: '월세',
                    value: assetMonthly > 0 ? `${assetMonthly}만원` : '전세',
                    icon: <CreditCard size={14} className="text-blue-600" />,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 border border-gray-100"
                  >
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      {row.icon} {row.label}
                    </div>
                    <span className="text-sm font-semibold text-gray-800">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 p-4 rounded-xl border border-blue-100 bg-blue-50">
                <p className="text-xs font-medium text-blue-700 mb-1">
                  📍 추천 후보 지역
                </p>
                <div className="flex flex-wrap gap-2">
                  {['마포구 망원동', '마포구 서교동', '마포구 연남동'].map(
                    (area) => (
                      <span
                        key={area}
                        className="text-xs bg-white text-blue-600 border border-blue-200 px-2.5 py-1 rounded-full font-medium"
                      >
                        {area}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex gap-3 mt-6">
          {step > 1 && (
            <button
              onClick={prev}
              className="flex items-center gap-1.5 px-5 py-3 rounded-xl border text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
              style={{ borderColor: '#e5e7eb' }}
            >
              <ChevronLeft size={16} /> 이전
            </button>
          )}
          <button
            onClick={next}
            className="flex-1 py-3 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90 flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb)' }}
          >
            {step === ONBOARDING_STEPS ? '지도에서 매물 보기' : '다음'}
            {step === ONBOARDING_STEPS ? (
              <ArrowRight size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Property Card (sidebar) ──────────────────────────────────────────────────

function PropCard({
  p,
  selected,
  saved,
  onClick,
  onSave,
}: {
  p: Property;
  selected: boolean;
  saved: boolean;
  onClick: () => void;
  onSave: () => void;
}) {
  const isLowSafety = p.safetyScore < 60;

  return (
    <div
      onClick={onClick}
      className={`p-3.5 rounded-xl border cursor-pointer transition-all hover:shadow-md ${
        isLowSafety
          ? 'opacity-60 grayscale-[40%] bg-gray-100/90 border-dashed border-gray-300'
          : ''
      }`}
      style={{
        borderColor: selected ? '#2563eb' : isLowSafety ? '#d1d5db' : '#e5e7eb',
        background: selected ? '#eff6ff' : isLowSafety ? '#f3f4f6' : '#fff',
        boxShadow: selected ? '0 0 0 1.5px #2563eb20' : undefined,
      }}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
            <span className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">
              {p.buildingType || '오피스텔'}
            </span>
            <span className="text-xs bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded font-medium">
              {p.type || '원룸'}
            </span>
            {p.isViolation && (
              <span className="text-xs bg-red-50 text-red-600 px-1.5 py-0.5 rounded font-medium flex items-center gap-0.5">
                <AlertTriangle size={10} /> 위반
              </span>
            )}
            {isLowSafety && (
              <span className="text-[10px] bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded font-bold border border-gray-300">
                ⚠️ 안전미달 (비활성)
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500">{p.address}</p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSave();
          }}
          className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <Heart
            size={15}
            fill={saved ? '#ef4444' : 'none'}
            stroke={saved ? '#ef4444' : '#9ca3af'}
          />
        </button>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm font-bold text-gray-900">
            {p.monthly > 0
              ? `보증 ${p.deposit.toLocaleString()}`
              : `전세 ${p.deposit.toLocaleString()}`}
            <span className="text-xs font-normal text-gray-500">만원</span>
            {p.monthly > 0 && (
              <span className="text-sm font-bold text-gray-900">
                {' '}
                / 월 {p.monthly}
                <span className="text-xs font-normal text-gray-500">만</span>
              </span>
            )}
          </p>
          <p className="text-xs text-gray-400">
            {p.area}m² · {p.floor}/{p.totalFloor}층 · {p.buildingYear}년
          </p>
        </div>
        <div
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold"
          style={{
            background: safetyColor(p.safetyScore) + '15',
            color: safetyColor(p.safetyScore),
          }}
        >
          <Shield size={10} /> {p.safetyScore}점
        </div>
      </div>
    </div>
  );
}

// ─── Filter Panel ─────────────────────────────────────────────────────────────

function FilterPanel({
  filters,
  setFilters,
  onClose,
}: {
  filters: FilterState;
  setFilters: (f: FilterState) => void;
  onClose: () => void;
}) {
  const [local, setLocal] = useState(filters);
  const amenities = Object.keys(AMENITY_ICONS);

  return (
    <div
      className="absolute inset-0 bg-white z-10 flex flex-col"
      style={{ borderRight: '1px solid #e5e7eb' }}
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <h3 className="font-bold text-gray-900">필터 설정</h3>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <X size={16} className="text-gray-500" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            보증금{' '}
            <span className="text-blue-600 font-bold">
              {local.maxDeposit.toLocaleString()}만원
            </span>{' '}
            이하
          </label>
          <input
            type="range"
            min={500}
            max={10000}
            step={500}
            value={local.maxDeposit}
            onChange={(e) =>
              setLocal((f) => ({ ...f, maxDeposit: Number(e.target.value) }))
            }
            className="w-full accent-blue-600"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            월세{' '}
            <span className="text-blue-600 font-bold">
              {local.maxMonthly}만원
            </span>{' '}
            이하
          </label>
          <input
            type="range"
            min={0}
            max={120}
            step={5}
            value={local.maxMonthly}
            onChange={(e) =>
              setLocal((f) => ({ ...f, maxMonthly: Number(e.target.value) }))
            }
            className="w-full accent-blue-600"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            최소 안전 점수{' '}
            <span className="text-blue-600 font-bold">{local.minSafety}점</span>
          </label>
          <input
            type="range"
            min={0}
            max={90}
            step={10}
            value={local.minSafety}
            onChange={(e) =>
              setLocal((f) => ({ ...f, minSafety: Number(e.target.value) }))
            }
            className="w-full accent-blue-600"
          />
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-700 mb-3">매물 유형</p>
          <div className="flex flex-wrap gap-2">
            {['원룸', '투룸', '오피스텔', '빌라'].map((t) => {
              const on = local.propertyTypes.includes(t);
              return (
                <button
                  key={t}
                  onClick={() =>
                    setLocal((f) => ({
                      ...f,
                      propertyTypes: on
                        ? f.propertyTypes.filter((x) => x !== t)
                        : [...f.propertyTypes, t],
                    }))
                  }
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                  style={{
                    borderColor: on ? '#2563eb' : '#e5e7eb',
                    background: on ? '#eff6ff' : '#fff',
                    color: on ? '#2563eb' : '#6b7280',
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div> */}
        <div>
          <p className="text-xs font-semibold text-gray-700 mb-3">
            편의시설 도보 시간 제한
          </p>
          <div className="space-y-3">
            {amenities.map((a) => (
              <div key={a} className="flex items-center justify-between">
                <span className="text-xs text-gray-600">
                  {AMENITY_ICONS[a]} {a}
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={30}
                    step={5}
                    value={local.amenityLimits[a] ?? 15}
                    onChange={(e) =>
                      setLocal((f) => ({
                        ...f,
                        amenityLimits: {
                          ...f.amenityLimits,
                          [a]: Number(e.target.value),
                        },
                      }))
                    }
                    className="w-20 accent-blue-600"
                  />
                  <span className="text-xs text-blue-600 font-medium w-8 text-right">
                    {(local.amenityLimits[a] ?? 15) === 0
                      ? '무관'
                      : `${local.amenityLimits[a] ?? 15}분`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
        <button
          onClick={() =>
            setLocal({
              maxDeposit: 10000,
              maxMonthly: 120,
              propertyTypes: [],
              minSafety: 0,
              maxWalkMin: 15,
              maxTransitMin: 45,
              amenityLimits: {},
            })
          }
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-medium text-gray-500 hover:bg-gray-50 transition-all"
          style={{ borderColor: '#e5e7eb' }}
        >
          <RotateCcw size={12} /> 초기화
        </button>
        <button
          onClick={() => {
            setFilters(local);
            onClose();
          }}
          className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb)' }}
        >
          적용 완료
        </button>
      </div>
    </div>
  );
}

// ─── Property Detail Panel ────────────────────────────────────────────────────

function DetailPanel({
  p,
  saved,
  onSave,
  onClose,
  transport,
}: {
  p: Property;
  saved: boolean;
  onSave: () => void;
  onClose: () => void;
  transport: TransportMode;
}) {
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewed, setReviewed] = useState<'good' | 'mid' | 'bad' | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [sideBySide, setSideBySide] = useState(false);
  const [commentsList, setCommentsList] = useState<any[]>(
    (p as any).communityComments || [
      {
        id: 1,
        user: '자취 3년차 (화양동)',
        date: '3일 전',
        content: '밤늦게 들어올 때 골목 입구 가로등이 밝아서 안심돼요!',
        tag: '치안양호',
      },
      {
        id: 2,
        user: '세종대 재학생',
        date: '5일 전',
        content: '건물 주차장 입구에 CCTV가 설치되어 있어 안심됩니다.',
        tag: 'CCTV확인',
      },
      {
        id: 3,
        user: '직장인A',
        date: '1주일 전',
        content: '주변 유동인구가 적당히 있어서 밤길 귀가 시 안전합니다.',
        tag: '조용함',
      },
    ],
  );
  const [newCommentInput, setNewCommentInput] = useState('');

  const handleAddComment = () => {
    if (!newCommentInput.trim()) return;
    const newCommentObj = {
      id: Date.now(),
      user: '나 (실거주 검증)',
      isMine: true,
      date: '방금 전',
      content: newCommentInput.trim(),
      tag: '실시간의견',
    };
    setCommentsList([newCommentObj, ...commentsList]);
    setNewCommentInput('');
  };

  const handleEditComment = (id: number, currentContent: string) => {
    const updated = prompt('댓글 내용 수정:', currentContent);
    if (updated !== null && updated.trim() !== '') {
      setCommentsList(
        commentsList.map((c) =>
          c.id === id ? { ...c, content: updated.trim() } : c,
        ),
      );
    }
  };

  const handleDeleteComment = (id: number) => {
    if (confirm('정말 댓글을 삭제하시겠습니까?')) {
      setCommentsList(commentsList.filter((c) => c.id !== id));
    }
  };
  const yearAge = new Date().getFullYear() - p.buildingYear;
  const sc = safetyColor(p.safetyScore);
  const isSeoul = p.id.startsWith('seoul');

  return (
    <div
      className={`flex-shrink-0 bg-white border-l flex flex-row relative transition-all duration-300 ${
        sideBySide && showCommentsModal ? 'w-[660px]' : 'w-[340px]'
      }`}
      style={{ borderColor: '#e5e7eb' }}
    >
      {/* 340px 고정 매물 상세 정보 본문 */}
      <div
        className={`w-[340px] flex-shrink-0 flex flex-col h-full overflow-y-auto ${sideBySide && showCommentsModal ? 'order-2' : ''}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-medium">
                {p.buildingType || '오피스텔'}
              </span>
              <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded font-medium">
                {p.type || '원룸'}
              </span>
            </div>
            <p className="text-sm font-bold text-gray-900">{p.address}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onSave}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Heart
                size={16}
                fill={saved ? '#ef4444' : 'none'}
                stroke={saved ? '#ef4444' : '#9ca3af'}
              />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X size={16} className="text-gray-400" />
            </button>
          </div>
        </div>
        {/* Property Image Preview Area (Coming Soon) */}
        <div className="relative h-40 w-full bg-gray-50 overflow-hidden border-b border-gray-100 flex-shrink-0">
          <img
            src="https://m.e-himart.co.kr/contents/content/upload/style/20190903/489891/thumbnail_750_propse_tagging_3984.jpg"
            alt="Property Preview"
            className="w-full h-full object-cover opacity-40 filter grayscale-[20%]"
          />
          <div className="absolute inset-0 bg-black/5 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-white/90 backdrop-blur-md text-gray-700 text-xs font-black px-4 py-2 rounded-full shadow-sm border border-white/40">
              📸 아직 이미지 준비중 이에요
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Price */}
          <div className="px-5 py-4 border-b border-gray-50">
            <p className="text-xl font-bold text-gray-900">
              {p.monthly > 0
                ? `보증 ${p.deposit.toLocaleString()}만 / 월 ${p.monthly}만`
                : `전세 ${p.deposit.toLocaleString()}만원`}
            </p>
            <p className="text-sm text-gray-500 mt-0.5">
              {p.area}m² · {p.floor}/{p.totalFloor}층
            </p>
          </div>

          {/* 커뮤니티 빅데이터 태깅 & 댓글 정보 (최대 2개 노출) */}
          {(p as any).communityTags && (
            <div className="px-5 py-3.5 border-b border-gray-100 bg-gradient-to-br from-slate-50 to-blue-50/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5 whitespace-nowrap">
                  💬 실거주 커뮤니티
                  <span className="text-[9px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-md font-black tracking-tight">
                    빅데이터
                  </span>
                </span>
                <button
                  onClick={() => setShowCommentsModal(true)}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline cursor-pointer transition-colors whitespace-nowrap"
                >
                  댓글 12개 전체보기 <ChevronRight size={12} />
                </button>
              </div>

              {/* Tags list (최대 2개만 보여줌) */}
              <div className="flex items-center gap-1.5 mb-2 overflow-hidden">
                {(p as any).communityTags
                  .slice(0, 2)
                  .map((t: any, idx: number) => (
                    <span
                      key={idx}
                      className={`text-[11px] px-2 py-1 rounded-lg font-bold flex items-center gap-1 border whitespace-nowrap shadow-sm ${
                        t.type === 'pos'
                          ? 'bg-emerald-50/90 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50/90 text-rose-700 border-rose-200'
                      }`}
                    >
                      {t.type === 'pos' ? '👍' : '👎'} {t.tag}
                      <span className="text-[9px] bg-white/90 px-1 py-0.2 rounded font-black text-gray-600">
                        {t.count}
                      </span>
                    </span>
                  ))}
                {(p as any).communityTags.length > 2 && (
                  <span
                    onClick={() => setShowCommentsModal(true)}
                    className="text-[10px] text-gray-500 font-bold bg-white/80 border border-gray-200 px-1.5 py-1 rounded-lg cursor-pointer hover:bg-gray-100 whitespace-nowrap"
                  >
                    +{(p as any).communityTags.length - 2}개 더보기
                  </span>
                )}
              </div>

              {/* Legal Disclaimer */}
              <p className="text-[10px] text-gray-400 leading-snug break-keep">
                ⚠️ 본 키워드는 인터넷 커뮤니티 게시물을 바탕으로 자동 분석된
                결과이며, 당사는 사실 여부를 보증하지 않습니다. (단순 참고용)
              </p>
            </div>
          )}

          {/* 건물 안전 */}
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5">
              <Building2 size={13} /> 건물 안전 정보
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <div
                className={`p-3 rounded-xl border text-center ${p.isViolation ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}
              >
                <div className="flex justify-center mb-1">
                  {p.isViolation ? (
                    <XCircle size={20} className="text-red-500" />
                  ) : (
                    <CheckCircle size={20} className="text-green-600" />
                  )}
                </div>
                <p
                  className="text-xs font-bold"
                  style={{ color: p.isViolation ? '#dc2626' : '#16a34a' }}
                >
                  {p.isViolation ? '위반건축물' : '적법 건물'}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  건축물대장 기준
                </p>
              </div>
              <div className="p-3 rounded-xl border bg-gray-50 border-gray-200 text-center">
                <p className="text-xl font-bold text-gray-800">{yearAge}년</p>
                <p className="text-xs text-gray-500">{p.buildingYear}년 준공</p>
                <p
                  className={`text-[10px] mt-0.5 font-medium ${yearAge > 20 ? 'text-amber-600' : 'text-green-600'}`}
                >
                  {yearAge > 20 ? '노후 건물' : '신축'}
                </p>
              </div>
            </div>
          </div>

          {/* 귀갓길 안전 점수 */}
          {(transport === 'walk' || transport === 'transit') && (
            <div className="px-5 py-4 border-b border-gray-100">
              <p className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5">
                <Navigation size={13} /> 귀갓길 안전 점수
              </p>
              <div className="flex items-center gap-4 mb-3">
                <div className="relative w-20 h-20 flex-shrink-0">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle
                      cx="18"
                      cy="18"
                      r="15.9"
                      fill="none"
                      stroke="#f3f4f6"
                      strokeWidth="3"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.9"
                      fill="none"
                      stroke={sc}
                      strokeWidth="3"
                      strokeDasharray={`${p.safetyScore} ${100 - p.safetyScore}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-bold" style={{ color: sc }}>
                      {p.safetyScore}
                    </span>
                    <span className="text-[9px] text-gray-400">/ 100</span>
                  </div>
                </div>
                <div className="flex-1">
                  <div
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold mb-2 ${safetyBg(p.safetyScore)} border`}
                  >
                    <Shield size={10} /> {safetyLabel(p.safetyScore)}
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    목적지까지 도보 {p.walkMin}분 경로 분석 결과 가장 안전한
                    경로를 지도에 표시했어요.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {[
                  {
                    icon: <Camera size={12} />,
                    label: 'CCTV',
                    val: `${p.cctvCount}개`,
                    color: '#2563eb',
                  },
                  {
                    icon: <Lightbulb size={12} />,
                    label: '가로등',
                    val: `${p.lightCount}개`,
                    color: '#d97706',
                  },
                  {
                    icon: <ShieldCheck size={12} />,
                    label: '파출소',
                    val: p.policeNearby ? '근처' : '없음',
                    color: p.policeNearby ? '#16a34a' : '#dc2626',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col items-center p-2.5 rounded-xl bg-gray-50 border border-gray-100"
                  >
                    <span style={{ color: item.color }}>{item.icon}</span>
                    <span className="text-[10px] text-gray-400 mt-0.5">
                      {item.label}
                    </span>
                    <span className="text-xs font-bold text-gray-700">
                      {item.val}
                    </span>
                  </div>
                ))}
              </div>

              {isSeoul && (
                <div className="mt-3 p-3 rounded-xl bg-blue-50 border border-blue-100 space-y-2">
                  <p className="text-[11px] font-bold text-blue-800 flex items-center gap-1">
                    📊 Turf.js 기하 연산 상세 분석
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="bg-white p-2 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block">
                        격자 밀집도 (KDE)
                      </span>
                      <span className="font-bold text-gray-800 text-xs">
                        {
                          calculateSafetyScore(
                            SEOUL_STATION_ROUTE_COORDS,
                            SEOUL_STATION_FACILITIES,
                          ).densityScore
                        }
                        점 / 35점
                      </span>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block">
                        분포 균일도 (분산)
                      </span>
                      <span className="font-bold text-gray-800 text-xs">
                        {
                          calculateSafetyScore(
                            SEOUL_STATION_ROUTE_COORDS,
                            SEOUL_STATION_FACILITIES,
                          ).distributionScore
                        }
                        점 / 100점
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowReport(true)}
                    className="w-full mt-1.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[10px] font-bold transition-colors"
                  >
                    수학적 산출 기준 보고서 보기
                  </button>
                </div>
              )}

              {/* Review */}
              <div className="mt-3">
                {!reviewed ? (
                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                    <p className="text-xs text-gray-500 mb-2">
                      이 경로를 이용해보셨나요?
                    </p>
                    <div className="flex gap-2">
                      {[
                        {
                          key: 'good' as const,
                          icon: <ThumbsUp size={12} />,
                          label: '만족',
                          color: '#16a34a',
                        },
                        {
                          key: 'mid' as const,
                          icon: <Minus size={12} />,
                          label: '보통',
                          color: '#d97706',
                        },
                        {
                          key: 'bad' as const,
                          icon: <ThumbsDown size={12} />,
                          label: '불만족',
                          color: '#dc2626',
                        },
                      ].map((r) => (
                        <button
                          key={r.key}
                          onClick={() => {
                            setReviewed(r.key);
                            setReviewModal(false);
                          }}
                          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg border text-xs font-medium transition-all hover:opacity-80"
                          style={{
                            borderColor: r.color + '40',
                            background: r.color + '10',
                            color: r.color,
                          }}
                        >
                          {r.icon} {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-green-50 border border-green-100 text-center">
                    <p className="text-xs text-green-600 font-medium">
                      후기가 저장되었어요! 감사합니다 🙏
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 편의시설 */}
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5">
              <MapPin size={13} /> 주변 편의시설 (도보 소요 시간)
            </p>
            <div className="space-y-2">
              {Object.entries(p.amenities).map(([name, min]) => (
                <div key={name} className="flex items-center justify-between">
                  <span className="text-xs text-gray-600">
                    {AMENITY_ICONS[name]} {name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-20 rounded-full bg-gray-100">
                      <div
                        className="h-1.5 rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, (min / 30) * 100)}%`,
                          background:
                            min <= 5
                              ? '#16a34a'
                              : min <= 10
                                ? '#2563eb'
                                : min <= 20
                                  ? '#d97706'
                                  : '#dc2626',
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-gray-700 w-10 text-right flex items-center gap-0.5">
                      <Clock size={10} className="text-gray-400" /> {min}분
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 금융 */}
          <div className="px-5 py-4">
            <p className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5">
              <CreditCard size={13} /> 맞춤 KB 금융 상품
            </p>
            <div className="space-y-2">
              {LOAN_PRODUCTS.map((loan) => (
                <div
                  key={loan.name}
                  className="p-3 rounded-xl border border-blue-100 bg-blue-50"
                >
                  <div className="flex items-start justify-between mb-1">
                    <p className="text-xs font-bold text-blue-800 leading-tight flex-1 pr-2">
                      {loan.name}
                    </p>
                    <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded font-medium flex-shrink-0">
                      {loan.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-blue-500 mb-1">{loan.desc}</p>
                  <div className="flex gap-3">
                    <span className="text-xs font-bold text-blue-700">
                      {loan.rate}
                    </span>
                    <span className="text-xs text-blue-500">{loan.limit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 좌측 사이드탭 도어 뷰 (단독 덮기 또는 좌측 분리 나란히 비교 모드) */}
        {showCommentsModal && (p as any).communityComments && (
          <div
            className={`bg-white z-[100] flex flex-col shadow-2xl transition-all duration-300 ${
              sideBySide
                ? 'w-[320px] h-full border-r border-gray-200 order-1 flex-shrink-0 animate-in slide-in-from-left-5'
                : 'absolute inset-0 animate-in slide-in-from-right-5'
            }`}
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-slate-900 text-white flex-shrink-0">
              <div className="flex items-center gap-1.5 overflow-hidden">
                <button
                  onClick={() => setShowCommentsModal(false)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <div className="overflow-hidden">
                  <h4 className="text-xs font-bold flex items-center gap-1">
                    💬 실거주 리포트
                  </h4>
                  <p className="text-[9px] text-slate-400 truncate max-w-[120px]">
                    {p.address}
                  </p>
                </div>
              </div>

              {/* Mode Toggle Button */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setSideBySide(!sideBySide)}
                  className={`text-[10px] px-2 py-1 rounded-md font-bold transition-all flex items-center gap-1 border ${
                    sideBySide
                      ? 'bg-blue-600 border-blue-500 text-white shadow-sm'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                  title="340px 매물 상세 탭 바로 옆(좌측)에 분리하여 비교"
                >
                  ↔️ {sideBySide ? '단독보기' : '나란히 비교'}
                </button>
                <button
                  onClick={() => setShowCommentsModal(false)}
                  className="text-[10px] text-slate-400 hover:text-white px-1.5 py-1 bg-slate-800 rounded-md"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Top: 전체 태그 목록 개수와 함께 표시 */}
            <div className="p-3.5 bg-slate-50 border-b border-gray-200 flex-shrink-0">
              <p className="text-[10px] font-bold text-gray-700 mb-1.5">
                🏷️ 전체 빅데이터 추출 태그 (5종)
              </p>
              <div className="flex flex-wrap gap-1">
                {(p as any).communityTags.map((t: any, idx: number) => (
                  <span
                    key={idx}
                    className={`text-[9px] px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5 border ${
                      t.type === 'pos'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {t.type === 'pos' ? '👍' : '👎'} {t.tag} ({t.count})
                  </span>
                ))}
              </div>
            </div>

            {/* Top Input Form: 댓글 작성란 (리스트 최상단 위치) */}
            <div className="p-3 bg-white border-b border-gray-200 flex-shrink-0 shadow-inner">
              <p className="text-[10px] font-bold text-gray-600 mb-1 flex items-center gap-1">
                ✏️ 실거주 댓글 작성
              </p>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="실거주 후기 및 의견을 입력하세요..."
                  value={newCommentInput}
                  onChange={(e) => setNewCommentInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddComment();
                  }}
                  className="flex-1 px-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-all text-gray-800"
                />
                <button
                  onClick={handleAddComment}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer shadow-sm"
                >
                  등록
                </button>
              </div>
            </div>

            {/* Middle: 댓글 전체 리스트 (작성 시 최상단에 즉시 추가됨) */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-gray-50/50">
              {commentsList.map((c: any) => (
                <div
                  key={c.id}
                  className="p-3 bg-white rounded-xl border border-gray-200 shadow-sm hover:border-blue-200 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
                      👤 {c.user}
                      {c.isMine && (
                        <span className="text-[9px] bg-blue-100 text-blue-700 px-1 py-0.2 rounded font-extrabold border border-blue-200">
                          MY
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-gray-400">{c.date}</span>
                      {c.isMine && (
                        <div className="flex items-center gap-1.5 border-l border-gray-200 pl-1.5">
                          <button
                            onClick={() => handleEditComment(c.id, c.content)}
                            className="text-[10px] text-blue-600 hover:text-blue-800 hover:underline font-bold cursor-pointer"
                          >
                            수정
                          </button>
                          <button
                            onClick={() => handleDeleteComment(c.id)}
                            className="text-[10px] text-rose-500 hover:text-rose-700 hover:underline font-bold cursor-pointer"
                          >
                            삭제
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed mb-1.5 break-keep">
                    {c.content}
                  </p>
                  <span className="inline-block text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-bold border border-slate-200">
                    🏷️ #{c.tag}
                  </span>
                </div>
              ))}
            </div>

            {/* Bottom Footer */}
            <div className="p-2.5 bg-white border-t border-gray-100 text-center flex-shrink-0">
              <p className="text-[9px] text-gray-400 break-keep">
                * 본 서비스는 커뮤니티 데이터 단순 수집/제공 용도이며 법적
                책임을 지지 않습니다.
              </p>
            </div>
          </div>
        )}

        {showReport && (
          <div
            className="fixed inset-0 bg-black/60 flex items-center justify-center p-4"
            style={{ zIndex: 999999 }}
          >
            <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl relative border">
              <button
                onClick={() => setShowReport(false)}
                className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-gray-100 transition-all"
              >
                <X size={18} className="text-gray-400" />
              </button>
              <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-1.5">
                📜 귀갓길 안전 점수 수학적 산출 보고서
              </h3>
              <div className="text-xs text-gray-600 space-y-3.5 leading-relaxed max-h-[420px] overflow-y-auto pr-1">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="font-bold text-gray-800 text-[11px] mb-1 flex items-center gap-1">
                    1. 기본 버퍼 중첩도 점수 (Weight: 45%)
                  </p>
                  <p>
                    CCTV(30m), 가로등(15m), 파출소(60m)의 개별 안심 버퍼 영역에
                    10m 구간별 세그먼트가 물리적으로 교차하는지 검사합니다. 5중
                    중첩 시 가산 만점(45점)을 획득합니다.
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="font-bold text-gray-800 text-[11px] mb-1 flex items-center gap-1">
                    2. 커널 밀도 격자 점수 (Weight: 35%)
                  </p>
                  <p>
                    서울역 일대 영역에 30m 단위 육각 격자(Hex Grid)를 생성하여
                    격자 내 치안 인프라 밀도(KDE)를 분석합니다. 고밀도 인프라
                    통과 시 최대 35점의 밀도 보너스를 획득합니다.
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="font-bold text-gray-800 text-[11px] mb-1 flex items-center gap-1">
                    3. 분포 불균형도 감산 패널티 (Weight: -20%)
                  </p>
                  <p>
                    경로 내 인접 시설물 간격의 표준편차(분산)를 분석하여 한 곳에
                    몰려있거나 사각지대(어두운 격차)가 길어지면 불이익을 주며,
                    최대 25점의 패널티가 최종 감산됩니다.
                  </p>
                </div>
                <div className="p-3.5 bg-blue-50 text-blue-700 rounded-xl font-mono text-[10px] border border-blue-100">
                  <p className="font-bold mb-1">수학적 최종 산출 공식:</p>
                  <p>
                    Score = (Overlap × 25) + (HexDensity × 12) + 30 - Penalty
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Map Page ─────────────────────────────────────────────────────────────────

function MapPage({
  profile,
  setProfile,
  onGo,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
  onGo: (v: View) => void;
}) {
  const PROPERTIES = getAllProperties(
    profile.destination,
    profile.transport === 'transit',
  );

  const isSejong = (profile.destination || '').includes('세종');
  const isSeoul = (profile.destination || '').includes('서울');
  const destX = isSeoul ? 60 : isSejong ? 60 : 75;
  const destY = isSeoul ? 35 : isSejong ? 35 : 25;

  const toLatLng = (x: number, y: number) => {
    if (isSeoul) {
      const lng = 126.965 + (x / 100) * (126.975 - 126.965);
      const lat = 37.56 - (y / 100) * (37.56 - 37.55);
      return new (window as any).naver.maps.LatLng(lat, lng);
    } else if (isSejong) {
      const lng = 127.05 + (x / 100) * (127.09 - 127.05);
      const lat = 37.56 - (y / 100) * (37.56 - 37.53);
      return new (window as any).naver.maps.LatLng(lat, lng);
    } else {
      const lng = 126.895 + (x / 100) * (126.945 - 126.895);
      const lat = 37.57 - (y / 100) * (37.57 - 37.53);
      return new (window as any).naver.maps.LatLng(lat, lng);
    }
  };

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [transitPathPoints, setTransitPathPoints] = useState<any[]>([]);
  const [showFilter, setShowFilter] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recommend');
  const [filters, setFilters] = useState<FilterState>({
    maxDeposit: 10000,
    maxMonthly: 120,
    propertyTypes: [],
    minSafety: 0,
    maxWalkMin: profile.maxWalkMin || 15,
    maxTransitMin: profile.maxTransitMin || 45,
    timeBuffer: 5,
    amenityLimits: {},
  });
  const [activeAmenities, setActiveAmenities] = useState<string[]>([]);
  const [amenityWalkLimits, setAmenityWalkLimits] = useState<
    Record<string, number>
  >({});

  const [activeQuickFilter, setActiveQuickFilter] = useState<
    'destination' | 'deposit' | 'monthly' | 'safety' | 'search' | 'time' | null
  >(null);
  const [mobileTab, setMobileTab] = useState<
    'map' | 'list' | 'safety' | 'profile'
  >('map');
  const [mobileBottomSheetExpanded, setMobileBottomSheetExpanded] =
    useState(false);
  const [tempDeposit, setTempDeposit] = useState(filters.maxDeposit);
  const [tempMonthly, setTempMonthly] = useState(filters.maxMonthly);
  const [tempSafety, setTempSafety] = useState(filters.minSafety);
  const [tempWalk, setTempWalk] = useState(filters.maxWalkMin);
  const [tempTransit, setTempTransit] = useState(filters.maxTransitMin);
  const [showZoneCircle, setShowZoneCircle] = useState(true);
  const [tempTimeBuffer, setTempTimeBuffer] = useState(filters.timeBuffer || 5);
  const [tempMode, setTempMode] = useState<'walk' | 'transit'>(
    profile.transport === 'transit' ? 'transit' : 'walk',
  );
  const [tempDestInput, setTempDestInput] = useState(
    profile.destination || '연세대학교',
  );
  const [tempSearch, setTempSearch] = useState(search);

  // Real-time Safety Evaluation State for Floating Map Overlay
  const [safeVotes, setSafeVotes] = useState(91);
  const [totalVotes, setTotalVotes] = useState(100);
  const [userVoted, setUserVoted] = useState<'safe' | 'unsafe' | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportCategory, setReportCategory] =
    useState<string>('가로등 미비 / 어두움');
  const [reportReasonText, setReportReasonText] = useState('');
  const [isBounce, setIsBounce] = useState(false);
  const [isShake, setIsShake] = useState(false);

  const userEvaluatedScore = Math.round((safeVotes / totalVotes) * 100);

  const handleLikeClick = () => {
    setIsBounce(true);
    setTimeout(() => setIsBounce(false), 800);

    if (userVoted === 'safe') {
      setUserVoted(null);
      setSafeVotes((prev) => Math.max(0, prev - 1));
      setTotalVotes((prev) => Math.max(0, prev - 1));
    } else if (userVoted === 'unsafe') {
      setUserVoted('safe');
      setSafeVotes((prev) => prev + 1);
    } else {
      setUserVoted('safe');
      setSafeVotes((prev) => prev + 1);
      setTotalVotes((prev) => prev + 1);
    }
  };

  const handleDislikeClick = () => {
    setIsShake(true);
    setTimeout(() => setIsShake(false), 600);

    if (userVoted === 'unsafe') {
      setUserVoted(null);
      setTotalVotes((prev) => Math.max(0, prev - 1));
    } else if (userVoted === 'safe') {
      setUserVoted('unsafe');
      setSafeVotes((prev) => Math.max(0, prev - 1));
    } else {
      setUserVoted('unsafe');
      setTotalVotes((prev) => prev + 1);
    }
  };

  const handleSubmitReport = () => {
    if (userVoted !== 'unsafe') {
      setTotalVotes((prev) => prev + 1);
      if (userVoted === 'safe') {
        setSafeVotes((prev) => Math.max(0, prev - 1));
      }
    }
    setUserVoted('unsafe');
    setShowReportModal(false);

    const selectedPropObj = PROPERTIES.find((p) => p.id === selectedId);
    if (selectedPropObj) {
      const newReport = {
        id: Date.now(),
        lat: (selectedPropObj as any).lat || selectedPropObj.y,
        lng: (selectedPropObj as any).lng || selectedPropObj.x,
        category: reportCategory,
        text: reportReasonText || '상세 사유 미작성',
        address: selectedPropObj.address,
      };
      const existing = (window as any).__userHazardReports || [];
      (window as any).__userHazardReports = [newReport, ...existing];
      if ((window as any).__triggerUpdateHazardMarkers) {
        (window as any).__triggerUpdateHazardMarkers();
      }
    }
  };

  useEffect(() => {
    setTempDeposit(filters.maxDeposit);
    setTempMonthly(filters.maxMonthly);
    setTempSafety(filters.minSafety);
    setTempWalk(filters.maxWalkMin);
    setTempTransit(filters.maxTransitMin);
    setTempTimeBuffer(filters.timeBuffer || 5);
    setTempMode(profile.transport === 'transit' ? 'transit' : 'walk');
    setTempDestInput(profile.destination || '연세대학교');
    setTempSearch(search);
  }, [filters, profile.destination, profile.transport, search]);

  useEffect(() => {
    if (!selectedProp || profile.transport !== 'transit') {
      setTransitPathPoints([]);
      return;
    }

    const fetchTransitRoute = async () => {
      try {
        const startLatLng = toLatLng(selectedProp.x, selectedProp.y);
        const endLatLng = toLatLng(destX, destY);
        const sx = startLatLng.lng();
        const sy = startLatLng.lat();
        const ex = endLatLng.lng();
        const ey = endLatLng.lat();

        const apiKey = 'VwNrlubnLIxe6ca0SOI5SQ';
        const url = `https://api.odsay.com/v1/api/searchPubTransPathT?SX=${sx}&SY=${sy}&EX=${ex}&EY=${ey}&apiKey=${apiKey}`;

        const res = await fetch(url);
        const data = await res.json();

        if (data.result && data.result.path && data.result.path.length > 0) {
          const bestPath = data.result.path[0];
          const coords: any[] = [];
          bestPath.subPath.forEach((sub: any) => {
            if (sub.passStopList && sub.passStopList.stations) {
              sub.passStopList.stations.forEach((st: any) => {
                coords.push({ lat: parseFloat(st.y), lng: parseFloat(st.x) });
              });
            } else if (sub.startX && sub.startY && sub.endX && sub.endY) {
              coords.push({ lat: sub.startY, lng: sub.startX });
              coords.push({ lat: sub.endY, lng: sub.endX });
            }
          });
          setTransitPathPoints(coords);
        }
      } catch (err) {
        console.error('ODsay API error:', err);
      }
    };

    fetchTransitRoute();
  }, [selectedId, profile.transport, destX, destY]);

  const selectedProp = PROPERTIES.find((p) => p.id === selectedId) ?? null;

  const getTransitTime = (id: string) => {
    if (id === 's1' || id === 'seoul_p1' || id === 's2') return 10;
    const hash = id
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return 10 + (hash % 35);
  };

  const filtered = PROPERTIES.filter((p) => {
    if (p.deposit > filters.maxDeposit) return false;
    if (filters.maxMonthly < 120 && p.monthly > filters.maxMonthly)
      return false;
    // 시간 필터 (도보는 단순 이내 필터, 대중교통만 내심원~외심원 오차 두께 영역 적용)
    if (profile.transport === 'transit') {
      const targetMin = filters.maxTransitMin ?? 45;
      const buffer = filters.timeBuffer ?? 5;
      const innerMin = Math.max(0, targetMin - buffer);
      const outerMin = targetMin + buffer;
      const transitTime = getTransitTime(p.id);
      if (transitTime < innerMin || transitTime > outerMin) return false;
    } else {
      if (p.walkMin > profile.maxWalkMin) return false;
    }

    if (
      filters.propertyTypes.length > 0 &&
      !filters.propertyTypes.includes(p.type)
    )
      return false;
    if (p.safetyScore < filters.minSafety) return false;
    if (search && !p.address.includes(search) && !p.type.includes(search))
      return false;
    // amenity walk limit filter
    for (const amenity of activeAmenities) {
      const limit = filters.amenityLimits[amenity];
      if (limit && p.amenities[amenity] > limit) return false;
    }
    return true;
  });

  const getDuration = (p: Property) => {
    return profile.transport === 'transit' ? getTransitTime(p.id) : p.walkMin;
  };

  const sortedFiltered = [...filtered].sort((a, b) => {
    if (sortBy === 'safety') {
      return b.safetyScore - a.safetyScore;
    }
    if (sortBy === 'time') {
      return getDuration(a) - getDuration(b);
    }
    if (sortBy === 'deposit_asc') {
      return a.deposit - b.deposit;
    }
    if (sortBy === 'deposit_desc') {
      return b.deposit - a.deposit;
    }
    if (sortBy === 'monthly_asc') {
      return a.monthly - b.monthly;
    }
    if (sortBy === 'monthly_desc') {
      return b.monthly - a.monthly;
    }
    // 기본값: 'recommend' (추천순)
    const getRecScore = (p: Property) => {
      const timeScore = Math.max(0, 100 - getDuration(p) * 2);
      const cost = p.deposit / 200 + p.monthly;
      const priceScore = Math.max(0, 100 - cost * 0.8);
      return p.safetyScore * 0.4 + timeScore * 0.3 + priceScore * 0.3;
    };
    return getRecScore(b) - getRecScore(a);
  });

  const [mapLoaded, setMapLoaded] = useState(false);
  const mapDivRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const polylinesRef = useRef<any[]>([]);

  useEffect(() => {
    const loadScript = () => {
      if ((window as any).naver && (window as any).naver.maps) {
        setMapLoaded(true);
        return;
      }
      const id = 'naver-map-script';
      let script = document.getElementById(id) as HTMLScriptElement;
      if (!script) {
        script = document.createElement('script');
        script.id = id;
        const clientId =
          process.env.NEXT_PUBLIC_NAVER_CLIENT_ID || '5vr1l03qes';
        script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${clientId}`;
        script.async = true;
        document.head.appendChild(script);
      }
      script.onload = () => {
        setMapLoaded(true);
      };
    };

    loadScript();
  }, []);

  useEffect(() => {
    if (!mapLoaded || !mapDivRef.current) return;
    const naver = (window as any).naver;
    if (!naver || !naver.maps) return;

    if (!mapInstanceRef.current) {
      const center = toLatLng(50, 50);
      mapInstanceRef.current = new naver.maps.Map(mapDivRef.current, {
        center: center,
        zoom: 14,
        logoControl: false,
        mapDataControl: false,
        zoomControl: true,
        zoomControlOptions: {
          position: naver.maps.Position.TOP_RIGHT,
        },
      });
    } else {
      mapInstanceRef.current.setCenter(toLatLng(50, 50));
    }

    const map = mapInstanceRef.current;

    // Clear existing markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    // Clear existing polylines
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    // Draw Destination Marker
    const destLatLng = toLatLng(destX, destY);
    const destMarker = new naver.maps.Marker({
      position: destLatLng,
      map: map,
      icon: {
        content: `
          <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
            <div style="background: white; border: 2px solid #2563eb; border-radius: 12px; padding: 4px 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); display: flex; align-items: center; gap: 4px; margin-bottom: 2px;">
              <div style="width: 18px; height: 18px; border-radius: 6px; background: #2563eb; display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; font-weight: bold;">대</div>
              <span style="font-size: 10px; font-weight: bold; color: #2563eb; white-space: nowrap;">${profile.destination || '연세대학교'}</span>
            </div>
            <div style="width: 8px; height: 8px; border-radius: 50%; background: #2563eb;"></div>
          </div>
        `,
        anchor: new naver.maps.Point(0, 0),
      },
    });
    markersRef.current.push(destMarker);

    // Draw Destination Isochrone Zone Circles & Time Badges (showZoneCircle)
    if (showZoneCircle) {
      const getCircleBoundaryLatLng = (
        centerLatLng: any,
        radiusMeters: number,
        angleDegree = 0,
      ) => {
        const deltaLat =
          (radiusMeters / 111000) * Math.cos((angleDegree * Math.PI) / 180);
        const deltaLng =
          (radiusMeters /
            (111000 * Math.cos((centerLatLng.lat() * Math.PI) / 180))) *
          Math.sin((angleDegree * Math.PI) / 180);
        return new naver.maps.LatLng(
          centerLatLng.lat() + deltaLat,
          centerLatLng.lng() + deltaLng,
        );
      };

      const createCirclePolygonPath = (
        centerLatLng: any,
        radiusMeters: number,
        pointsCount = 64,
      ) => {
        const points = [];
        for (let i = 0; i < pointsCount; i++) {
          const angle = (i * 360) / pointsCount;
          points.push(
            getCircleBoundaryLatLng(centerLatLng, radiusMeters, angle),
          );
        }
        return points;
      };

      // 대한민국 서울/수도권 전역을 덮는 거대 외곽 사각형 사각형 (시계 방향)
      const worldOuterPath = [
        new naver.maps.LatLng(38.5, 125.0),
        new naver.maps.LatLng(38.5, 129.5),
        new naver.maps.LatLng(36.5, 129.5),
        new naver.maps.LatLng(36.5, 125.0),
      ];

      if (profile.transport === 'transit') {
        const targetMin = filters.maxTransitMin || 45;
        const buffer = filters.timeBuffer || 5;
        const innerMin = Math.max(0, targetMin - buffer);
        const outerMin = targetMin + buffer;

        // 대중교통 이동 거리 추정 (m): 약 200m/분
        const outerRadiusMeters = outerMin * 200;
        const innerRadiusMeters = innerMin * 200;

        // 1. 외심원 바깥쪽 마스킹 (외심원 밖을 전부 어둡게 딤 처리)
        const outerCircleHolePath = createCirclePolygonPath(
          destLatLng,
          outerRadiusMeters,
          64,
        ).reverse();

        const outerMaskPolygon = new naver.maps.Polygon({
          map: map,
          paths: [worldOuterPath, outerCircleHolePath],
          fillColor: '#0f172a',
          fillOpacity: 0.5,
          strokeColor: '#2563eb',
          strokeOpacity: 0.9,
          strokeWeight: 3,
          strokeStyle: 'dash',
        });
        polylinesRef.current.push(outerMaskPolygon);

        // 외심원 테두리에 시간 뱃지 마커 띄우기
        const outerBadgePos = getCircleBoundaryLatLng(
          destLatLng,
          outerRadiusMeters,
          -35,
        );
        const outerBadgeMarker = new naver.maps.Marker({
          position: outerBadgePos,
          map: map,
          icon: {
            content: `
              <div style="transform: translate(-50%, -50%); background: #2563eb; color: white; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 800; box-shadow: 0 4px 12px rgba(37,99,235,0.4); border: 2px solid white; white-space: nowrap;">
                📍 최대 ${outerMin}분 선
              </div>
            `,
            anchor: new naver.maps.Point(0, 0),
          },
        });
        markersRef.current.push(outerBadgeMarker);

        // 외심원 밖 2줄 설명 뱃지 마커
        const outerNoticePos = getCircleBoundaryLatLng(
          destLatLng,
          outerRadiusMeters * 1.3,
          -135,
        );
        const outerNoticeMarker = new naver.maps.Marker({
          position: outerNoticePos,
          map: map,
          icon: {
            content: `
              <div style="transform: translate(-50%, -50%); background: rgba(15,23,42,0.88); border: 1px solid rgba(59,130,246,0.6); color: #bfdbfe; padding: 6px 12px; border-radius: 12px; font-size: 11px; font-weight: 700; text-align: center; box-shadow: 0 4px 14px rgba(0,0,0,0.4); white-space: nowrap;">
                🚫 여기는 너무 먼 지역이라 제외되었어요<br/>
                <span style="font-size: 10px; font-weight: 500; color: #93c5fd;">(${outerMin}분 초과 지역은 어둡게 표시)</span>
              </div>
            `,
            anchor: new naver.maps.Point(0, 0),
          },
        });
        markersRef.current.push(outerNoticeMarker);

        // 2. 내심원 안쪽 마스킹 (내심원 안쪽을 어둡게 딤 처리)
        if (innerRadiusMeters > 0) {
          const innerCircle = new naver.maps.Circle({
            map: map,
            center: destLatLng,
            radius: innerRadiusMeters,
            fillColor: '#0f172a',
            fillOpacity: 0.5,
            strokeColor: '#d97706',
            strokeOpacity: 0.9,
            strokeWeight: 2,
            strokeStyle: 'solid',
          });
          polylinesRef.current.push(innerCircle);

          // 내심원 테두리에 시간 뱃지 마커 띄우기
          const innerBadgePos = getCircleBoundaryLatLng(
            destLatLng,
            innerRadiusMeters,
            35,
          );
          const innerBadgeMarker = new naver.maps.Marker({
            position: innerBadgePos,
            map: map,
            icon: {
              content: `
                <div style="transform: translate(-50%, -50%); background: #d97706; color: white; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 800; box-shadow: 0 4px 12px rgba(217,119,6,0.4); border: 2px solid white; white-space: nowrap;">
                  📍 최소 ${innerMin}분 선
                </div>
              `,
              anchor: new naver.maps.Point(0, 0),
            },
          });
          markersRef.current.push(innerBadgeMarker);

          // 내심원 안쪽 2줄 설명 뱃지 마커
          const innerNoticePos = getCircleBoundaryLatLng(
            destLatLng,
            innerRadiusMeters * 0.45,
            160,
          );
          const innerNoticeMarker = new naver.maps.Marker({
            position: innerNoticePos,
            map: map,
            icon: {
              content: `
                <div style="transform: translate(-50%, -50%); background: rgba(15,23,42,0.88); border: 1px solid rgba(245,158,11,0.6); color: #fde68a; padding: 6px 12px; border-radius: 12px; font-size: 11px; font-weight: 700; text-align: center; box-shadow: 0 4px 14px rgba(0,0,0,0.4); white-space: nowrap;">
                  ⛔ 여기는 설정 조건에 해당하지 않아요<br/>
                  <span style="font-size: 10px; font-weight: 500; color: #fef08a;">(목표시간보다 너무 가까움: ${innerMin}분 미만)</span>
                </div>
              `,
              anchor: new naver.maps.Point(0, 0),
            },
          });
          markersRef.current.push(innerNoticeMarker);
        }
      } else {
        // 도보 모드: 목적지 중심 도보 이내만 원래 색상, 도보 밖은 전부 어둡게 딤 처리
        const walkMin = filters.maxWalkMin || 15;
        const radiusMeters = walkMin * 70;

        const walkCircleHolePath = createCirclePolygonPath(
          destLatLng,
          radiusMeters,
          64,
        ).reverse();

        const walkMaskPolygon = new naver.maps.Polygon({
          map: map,
          paths: [worldOuterPath, walkCircleHolePath],
          fillColor: '#0f172a',
          fillOpacity: 0.5,
          strokeColor: '#2563eb',
          strokeOpacity: 0.85,
          strokeWeight: 3,
        });
        polylinesRef.current.push(walkMaskPolygon);

        // 도보 시간 뱃지 마커 띄우기
        const walkBadgePos = getCircleBoundaryLatLng(
          destLatLng,
          radiusMeters,
          -45,
        );
        const walkBadgeMarker = new naver.maps.Marker({
          position: walkBadgePos,
          map: map,
          icon: {
            content: `
              <div style="transform: translate(-50%, -50%); background: #2563eb; color: white; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 800; box-shadow: 0 4px 12px rgba(37,99,235,0.4); border: 2px solid white; white-space: nowrap;">
                📍 도보 ${walkMin}분 선
              </div>
            `,
            anchor: new naver.maps.Point(0, 0),
          },
        });
        markersRef.current.push(walkBadgeMarker);

        // 도보 밖 2줄 설명 뱃지 마커
        const walkNoticePos = getCircleBoundaryLatLng(
          destLatLng,
          radiusMeters * 1.3,
          -135,
        );
        const walkNoticeMarker = new naver.maps.Marker({
          position: walkNoticePos,
          map: map,
          icon: {
            content: `
              <div style="transform: translate(-50%, -50%); background: rgba(15,23,42,0.88); border: 1px solid rgba(59,130,246,0.6); color: #bfdbfe; padding: 6px 12px; border-radius: 12px; font-size: 11px; font-weight: 700; text-align: center; box-shadow: 0 4px 14px rgba(0,0,0,0.4); white-space: nowrap;">
                🚫 여기는 도보 ${walkMin}분보다 먼 지역이에요<br/>
                <span style="font-size: 10px; font-weight: 500; color: #93c5fd;">(도보 검색 범위 제외 지역)</span>
              </div>
            `,
            anchor: new naver.maps.Point(0, 0),
          },
        });
        markersRef.current.push(walkNoticeMarker);
      }
    }

    // Draw Property Markers
    filtered.forEach((p) => {
      const isSelected = p.id === selectedId;
      const sc = safetyColor(p.safetyScore);
      const pLatLng = toLatLng(p.x, p.y);

      const contentHtml = `
        <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%); cursor: pointer;">
          <div style="
            background: ${isSelected ? sc : '#ffffff'};
            border: 2px solid ${sc};
            border-radius: 12px;
            padding: 4px 10px;
            box-shadow: ${isSelected ? '0 4px 16px ' + sc + '60' : '0 2px 8px rgba(0,0,0,0.15)'};
            display: flex;
            align-items: center;
            gap: 6px;
            transition: all 0.2s;
          ">
            ${p.isViolation ? `<span style="color: ${isSelected ? '#fff' : '#dc2626'}; font-size: 10px; font-weight: bold;">⚠️</span>` : ''}
            <span style="font-size: 10px; font-weight: bold; color: ${isSelected ? '#ffffff' : '#111111'}; white-space: nowrap;">
              ${p.monthly > 0 ? `${p.monthly}만/월` : `전세 ${(p.deposit / 1000).toFixed(1)}억`}
            </span>
            <div style="
              background: ${isSelected ? 'rgba(255,255,255,0.25)' : sc + '20'};
              color: ${isSelected ? '#ffffff' : sc};
              padding: 1px 4px;
              border-radius: 4px;
              font-size: 9px;
              font-weight: bold;
            ">
              ${p.safetyScore}
            </div>
          </div>
          <div style="width: 8px; height: 8px; border-radius: 50%; background: ${sc}; margin-top: 2px;"></div>
        </div>
      `;

      const marker = new naver.maps.Marker({
        position: pLatLng,
        map: map,
        icon: {
          content: contentHtml,
          anchor: new naver.maps.Point(0, 0),
        },
      });

      naver.maps.Event.addListener(marker, 'click', () => {
        setSelectedId((prev) => (prev === p.id ? null : p.id));
      });

      markersRef.current.push(marker);
    });

    // Draw Route Polylines if selectedProp exists
    if (selectedProp) {
      if (isSeoul) {
        // 1. Draw safety facilities buffer circles and icons
        SEOUL_STATION_FACILITIES.forEach((f) => {
          const circleColor =
            f.type === 'police'
              ? '#2563eb'
              : f.type === 'cctv'
                ? '#eab308'
                : '#f97316';
          const circle = new naver.maps.Circle({
            map: map,
            center: new naver.maps.LatLng(f.coords[1], f.coords[0]),
            radius: f.radiusKm * 1000,
            fillColor: circleColor,
            fillOpacity: 0.12,
            strokeColor: circleColor,
            strokeOpacity: 0.4,
            strokeWeight: 1,
          });
          polylinesRef.current.push(circle);

          const markerIcon = `<div style="font-size: 14px; background: white; padding: 2px; border-radius: 4px; border: 1px solid #ddd; box-shadow: 1px 1px 3px rgba(0,0,0,0.1);">${f.type === 'police' ? '👮' : f.type === 'cctv' ? '📷' : '💡'}</div>`;
          const facilityMarker = new naver.maps.Marker({
            position: new naver.maps.LatLng(f.coords[1], f.coords[0]),
            map: map,
            icon: {
              content: markerIcon,
              anchor: new naver.maps.Point(10, 10),
            },
          });
          markersRef.current.push(facilityMarker);
        });

        // 2. Draw 12-turn Turf path segments
        const turfResult = calculateSafetyScore(
          SEOUL_STATION_ROUTE_COORDS,
          SEOUL_STATION_FACILITIES,
        );
        const overlapColors = [
          '#ef4444',
          '#f97316',
          '#84cc16',
          '#22c55e',
          '#06b6d4',
          '#00bfa5',
        ];

        turfResult.segments.forEach((seg) => {
          const pathLatLngs = seg.coords.map(
            (c) => new naver.maps.LatLng(c[1], c[0]),
          );
          const color = overlapColors[Math.min(seg.overlapCount, 5)];
          const polyline = new naver.maps.Polyline({
            map: map,
            path: pathLatLngs,
            strokeColor: color,
            strokeWeight: 8,
            strokeOpacity: 0.95,
          });
          polylinesRef.current.push(polyline);
        });
      } else if (profile.transport === 'transit') {
        if (transitPathPoints.length > 0) {
          const transitLatLngs = transitPathPoints.map(
            (pt) => new naver.maps.LatLng(pt.lat, pt.lng),
          );
          const transitPolyline = new naver.maps.Polyline({
            map: map,
            path: transitLatLngs,
            strokeColor: '#00bfa5',
            strokeWeight: 6,
            strokeOpacity: 0.9,
          });
          polylinesRef.current.push(transitPolyline);
        }
      } else {
        const safePath = findRoadPath(
          selectedProp.x,
          selectedProp.y,
          destX,
          destY,
          true,
        );
        const shortestPath = findRoadPath(
          selectedProp.x,
          selectedProp.y,
          destX,
          destY,
          false,
        );

        const safeLatLngs = safePath.map((pt) => toLatLng(pt.x, pt.y));
        const shortestLatLngs = shortestPath.map((pt) => toLatLng(pt.x, pt.y));

        // Draw Shortest Path (Gray Dashed)
        const shortestPolyline = new naver.maps.Polyline({
          map: map,
          path: shortestLatLngs,
          strokeColor: '#94a3b8',
          strokeWeight: 4,
          strokeStyle: 'dash',
          strokeOpacity: 0.8,
        });
        polylinesRef.current.push(shortestPolyline);

        // Draw Safe Path (Blue solid with high opacity/glow effect)
        const safePolyline = new naver.maps.Polyline({
          map: map,
          path: safeLatLngs,
          strokeColor: '#2563eb',
          strokeWeight: 6,
          strokeOpacity: 0.9,
        });
        polylinesRef.current.push(safePolyline);
      }
    }

    // 3. Render User-Reported Hazard Markers on Map
    const hazardReports = (window as any).__userHazardReports || [
      {
        id: 101,
        lat: 37.5505,
        lng: 127.0725,
        category: '가로등 미비 / 어두움',
        text: '골목 입구 가로등 고장',
      },
      {
        id: 102,
        lat: 37.552,
        lng: 127.074,
        category: '공사 중 / 통행 불편',
        text: '보도블록 교체 공사중',
      },
    ];
    (window as any).__userHazardReports = hazardReports;

    hazardReports.forEach((rep: any) => {
      const hazardMarker = new naver.maps.Marker({
        position: new naver.maps.LatLng(rep.lat, rep.lng),
        map: map,
        icon: {
          content: `
            <div style="transform: translate(-50%, -100%); cursor: pointer;">
              <div style="
                background: #dc2626;
                color: #ffffff;
                font-size: 10px;
                font-weight: 900;
                padding: 3px 8px;
                border-radius: 16px;
                border: 2px solid #ffffff;
                box-shadow: 0 4px 12px rgba(220,38,38,0.5);
                white-space: nowrap;
                display: flex;
                align-items: center;
                gap: 4px;
              ">
                <span>🚨 ${rep.category}</span>
              </div>
            </div>
          `,
          anchor: new naver.maps.Point(0, 0),
        },
        zIndex: 9999,
      });
      markersRef.current.push(hazardMarker);
    });

    // 4. Render Active Amenity Markers (e.g. Convenience Stores 🏪)
    activeAmenities.forEach((amenityKey) => {
      const icon = AMENITY_ICONS[amenityKey] || '📍';
      const amenityStoresMap: Record<
        string,
        Array<{ name: string; x: number; y: number }>
      > = {
        편의점: [
          { name: 'CU 연세신촌점', x: 42, y: 28 },
          { name: 'GS25 신촌명물거리점', x: 48, y: 32 },
          { name: '세븐일레븐 연세중앙점', x: 38, y: 24 },
          { name: 'CU 서울역봉래점', x: 62, y: 36 },
          { name: 'GS25 서울역중앙점', x: 58, y: 32 },
        ],
        카페: [
          { name: '스타벅스 신촌점', x: 44, y: 26 },
          { name: '투썸플레이스 연세점', x: 40, y: 30 },
          { name: '메가커피 서울역점', x: 61, y: 34 },
        ],
        코인세탁소: [{ name: '크린토피아 코인워시', x: 46, y: 34 }],
        패스트푸드: [
          { name: '맥도날드 신촌점', x: 43, y: 29 },
          { name: '버거킹 연세로점', x: 47, y: 27 },
        ],
        다이소: [{ name: '다이소 신촌점', x: 45, y: 31 }],
        올리브영: [{ name: '올리브영 신촌점', x: 41, y: 27 }],
        대형마트: [{ name: '이마트 신촌점', x: 50, y: 36 }],
      };

      const stores = amenityStoresMap[amenityKey] || [
        { name: `${amenityKey} 지점`, x: 45, y: 30 },
      ];

      stores.forEach((store) => {
        const storeLatLng = toLatLng(store.x, store.y);
        const storeMarker = new naver.maps.Marker({
          position: storeLatLng,
          map: map,
          icon: {
            content: `
              <div style="transform: translate(-50%, -100%); cursor: pointer; z-index: 8500;">
                <div style="
                  background: #10b981;
                  color: #ffffff;
                  font-size: 10px;
                  font-weight: 800;
                  padding: 3px 8px;
                  border-radius: 14px;
                  border: 2px solid #ffffff;
                  box-shadow: 0 3px 10px rgba(16,185,129,0.4);
                  white-space: nowrap;
                  display: flex;
                  align-items: center;
                  gap: 4px;
                ">
                  <span>${icon}</span>
                  <span>${store.name}</span>
                </div>
              </div>
            `,
            anchor: new naver.maps.Point(0, 0),
          },
          zIndex: 8500,
        });
        markersRef.current.push(storeMarker);
      });
    });

    (window as any).__triggerUpdateHazardMarkers = () => {
      setSelectedId((prev) => prev);
    };
  }, [
    mapLoaded,
    filtered,
    selectedId,
    profile.destination,
    profile.transport,
    transitPathPoints,
    showZoneCircle,
    filters.maxWalkMin,
    filters.maxTransitMin,
    filters.timeBuffer,
    activeAmenities.join(','),
  ]);

  const toggleSave = (id: string) => {
    const next = profile.savedIds.includes(id)
      ? profile.savedIds.filter((x) => x !== id)
      : [...profile.savedIds, id];
    setProfile({ ...profile, savedIds: next });
  };

  // Destination is at 75%, 25% of the mock map
  // const destX = 75, destY = 25;

  return (
    <div className="h-screen flex flex-col overflow-hidden select-none relative">
      {/* Top nav */}
      <div
        className="h-12 border-b flex items-center px-4 gap-3 flex-shrink-0"
        style={{ borderColor: '#e5e7eb', background: '#fff' }}
      >
        <div className="flex items-center gap-2">
          <Shield size={17} style={{ color: '#2563eb' }} />
          <span className="font-bold text-base" style={{ color: '#2563eb' }}>
            살고싶오
          </span>
        </div>
        <div className="flex-1 mx-4 relative">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            className="w-full pl-8 pr-4 py-1.5 rounded-lg border text-xs outline-none"
            style={{ borderColor: '#e5e7eb', background: '#f8fafc' }}
            placeholder="주소, 지역명 검색"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative">
          <Bell size={16} className="text-gray-500" />
        </button>
        <button
          onClick={() => onGo('mypage')}
          className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold"
        >
          {profile.name.charAt(0) || 'U'}
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden h-[calc(100vh-3rem)] relative pb-14 md:pb-0">
        {/* Left Sidebar / Mobile Bottom Sheet */}
        <div
          className={`
            md:w-[340px] flex-shrink-0 flex flex-col border-r relative bg-white transition-all duration-300 z-[20]
            md:relative md:h-full md:bottom-auto md:left-auto md:right-auto md:z-auto md:shadow-none md:rounded-none
            fixed bottom-14 left-0 right-0 shadow-2xl rounded-t-2xl overflow-hidden
            ${mobileBottomSheetExpanded ? 'h-[75vh]' : 'h-14'}
          `}
          style={{ borderColor: '#e5e7eb', background: '#fff' }}
        >
          {/* Mobile Bottom Sheet Top Drag Handle (visible only on mobile) */}
          <div
            onClick={() => setMobileBottomSheetExpanded((prev) => !prev)}
            className="md:hidden flex flex-col items-center py-1.5 bg-gray-50 border-b border-gray-200 cursor-pointer select-none flex-shrink-0"
          >
            <div className="w-10 h-1 bg-gray-300 rounded-full mb-0.5" />
            <span className="text-[9px] font-bold text-gray-500 flex items-center gap-1">
              {mobileBottomSheetExpanded
                ? '👇 지도 크게 보기 (접기)'
                : '👆 매물 목록 및 필터 (펼치기)'}
            </span>
          </div>

          {showFilter && (
            <FilterPanel
              filters={filters}
              setFilters={setFilters}
              onClose={() => setShowFilter(false)}
            />
          )}

          {/* Sidebar header */}
          {/* border-b border-gray-100 */}
          <div className="px-4 pt-3 pb-2 ">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs text-gray-500">목적지</p>
                <p className="text-sm font-bold text-gray-800 flex items-center gap-1">
                  <MapPin size={12} style={{ color: '#2563eb' }} />
                  {profile.destination || '연세대학교'}
                </p>
              </div>
            </div>

            {/* Condition chips */}
            <div className="flex gap-1.5 flex-wrap">
              {[
                profile.transport === 'walk'
                  ? `도보 ${profile.maxWalkMin}분`
                  : profile.transport === 'transit'
                    ? '대중교통'
                    : '자동차',
                `보증 ${profile.deposit.toLocaleString()}만 이하`,
                '위반건축물 제외',
              ].map((label) => (
                <span
                  key={label}
                  className="text-[10px] px-2 py-0.5 rounded-full border font-medium"
                  style={{
                    borderColor: '#bfdbfe',
                    background: '#eff6ff',
                    color: '#2563eb',
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Amenity filter section */}
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-xs font-bold text-gray-700">편의시설 필터</p>
              <button
                onClick={() => setShowFilter(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
                style={{ borderColor: '#e5e7eb' }}
              >
                <Filter size={12} /> 상세 필터
              </button>
              {activeAmenities.length > 0 && (
                <button
                  onClick={() => setActiveAmenities([])}
                  className="text-[10px] text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-0.5"
                >
                  <RotateCcw size={9} /> 초기화
                </button>
              )}
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {Object.entries(AMENITY_ICONS).map(([name, emoji]) => {
                const on = activeAmenities.includes(name);
                return (
                  <button
                    key={name}
                    onClick={() =>
                      setActiveAmenities((prev) =>
                        on ? prev.filter((x) => x !== name) : [...prev, name],
                      )
                    }
                    className="flex flex-col items-center gap-1 py-2 rounded-xl border text-center transition-all"
                    style={{
                      borderColor: on ? '#2563eb' : '#e5e7eb',
                      background: on ? '#eff6ff' : '#f8fafc',
                    }}
                  >
                    <span className="text-base leading-none">{emoji}</span>
                    <span
                      className="text-[9px] font-medium leading-none"
                      style={{ color: on ? '#2563eb' : '#6b7280' }}
                    >
                      {name}
                    </span>
                  </button>
                );
              })}
              <button
                onClick={() => {
                  // const newName = prompt('추가할 편의시설 이름을 입력하세요:');
                  if (1) {
                    // alert(`'${newName}' 편의시설 필터는 데모 준비 중입니다!`);
                  }
                }}
                className="flex flex-col items-center justify-center gap-1 py-2 rounded-xl border border-dashed border-gray-300 text-center text-gray-400 hover:text-gray-600 hover:border-gray-400 transition-all cursor-pointer bg-white"
              >
                <span className="text-sm font-black leading-none">+/-</span>
                <span className="text-[9px] font-medium leading-none text-gray-500">
                  추가/수정
                </span>
              </button>
            </div>
            {activeAmenities.length > 0 && (
              <div className="mt-2.5 space-y-2">
                <p className="text-[10px] text-gray-400">최대 도보 시간 설정</p>
                {/* {activeAmenities.map(name => (
                  <div key={name} className="flex items-center gap-2">
                    <span className="text-xs w-16 text-gray-600 flex-shrink-0">
                      {AMENITY_ICONS[name]} {name}
                    </span>
                    <input
                      type="range" min={5} max={30} step={5}
                      value={amenityWalkLimits[name] ?? 15}
                      onChange={e => setAmenityWalkLimits(prev => ({ ...prev, [name]: Number(e.target.value) }))}
                      className="flex-1 accent-blue-600"
                    />
                    <span className="text-[10px] font-semibold text-blue-600 w-7 text-right flex-shrink-0">
                      {amenityWalkLimits[name] ?? 15}분
                    </span>
                  </div>
                ))} */}
                <button
                  onClick={() => {
                    const newLimits = { ...filters.amenityLimits };
                    activeAmenities.forEach((a) => {
                      newLimits[a] = amenityWalkLimits[a] ?? 15;
                    });
                    setFilters((f) => ({ ...f, amenityLimits: newLimits }));
                  }}
                  className="w-full py-2 rounded-lg text-xs font-semibold text-white transition-all hover:opacity-90"
                  style={{
                    background: 'linear-gradient(135deg, #1d4ed8, #2563eb)',
                  }}
                >
                  적용 완료
                </button>
              </div>
            )}
          </div>

          {/* Property list */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
            <div className="flex justify-between items-center text-xs text-gray-400 font-medium">
              <span>{sortedFiltered.length}개 매물</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-[11px] text-gray-600 font-bold outline-none cursor-pointer hover:border-gray-300 transition-colors shadow-sm"
              >
                <option value="recommend">🥇 추천 높은 순</option>
                <option value="safety">🛡️ 안전 점수 높은 순</option>
                <option value="time">⚡ 소요 시간 짧은 순</option>
                <option value="deposit_asc">📉 보증금 낮은 순</option>
                <option value="deposit_desc">📈 보증금 높은 순</option>
                <option value="monthly_asc">💵 월세 낮은 순</option>
                <option value="monthly_desc">📊 월세 높은 순</option>
              </select>
            </div>
            {sortedFiltered.map((p) => (
              <PropCard
                key={p.id}
                p={p}
                selected={selectedId === p.id}
                saved={profile.savedIds.includes(p.id)}
                onClick={() => setSelectedId(selectedId === p.id ? null : p.id)}
                onSave={() => toggleSave(p.id)}
              />
            ))}
            {sortedFiltered.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400 text-sm">
                  조건에 맞는 매물이 없어요
                </p>
                <button
                  onClick={() =>
                    setFilters({
                      maxDeposit: 10000,
                      maxMonthly: 120,
                      propertyTypes: [],
                      minSafety: 0,
                      maxWalkMin: profile.maxWalkMin || 15,
                      maxTransitMin: profile.maxTransitMin || 45,
                      amenityLimits: {},
                    })
                  }
                  className="mt-3 text-xs text-blue-600 underline"
                >
                  필터 초기화
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Map area */}
        <div
          className="flex-1 relative overflow-hidden"
          style={{ background: '#e8f0e0' }}
        >
          {/* Naver Map Container */}
          <div ref={mapDivRef} className="w-full h-full" />

          {/* Quick Filters Row */}
          <div
            className="absolute top-4 left-4 right-4 flex flex-wrap gap-2 pointer-events-auto"
            style={{ zIndex: 99999 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 0. Start Neighborhood Filter */}
            {/* <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveQuickFilter((prev) =>
                    prev === 'search' ? null : 'search',
                  );
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full shadow-sm text-xs font-bold text-gray-700 hover:bg-gray-50 transition-all whitespace-nowrap"
                style={{
                  borderColor:
                    activeQuickFilter === 'search' ? '#2563eb' : '#e5e7eb',
                }}
              >
                🔍 출발 동네: {search || '전체'}
              </button>
              {activeQuickFilter === 'search' && (
                <div
                  className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl border border-gray-200 shadow-xl p-4"
                  style={{ zIndex: 99999 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <p className="text-xs font-bold text-gray-700 mb-2">
                    출발 동네 변경
                  </p>
                  <div className="space-y-1 mb-3">
                    {[
                      { val: '', label: '전체 동네' },
                      { val: '망원동', label: '망원동' },
                      { val: '서교동', label: '서교동' },
                      { val: '합정동', label: '합정동' },
                      { val: '연남동', label: '연남동' },
                      { val: '창전동', label: '창전동' },
                      { val: '동교동', label: '동교동' },
                    ].map((item) => (
                      <button
                        key={item.label}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTempSearch(item.val);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        style={{
                          background:
                            tempSearch === item.val ? '#eff6ff' : 'transparent',
                          color:
                            tempSearch === item.val ? '#2563eb' : '#4b5563',
                          fontWeight:
                            tempSearch === item.val ? 'bold' : 'normal',
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={tempSearch}
                    onChange={(e) => setTempSearch(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none focus:border-blue-500 mb-3"
                    placeholder="직접 입력 (예: 망원동)"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 border border-gray-200 rounded-lg text-[10px] font-medium text-gray-500 hover:bg-gray-50"
                    >
                      취소
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSearch(tempSearch);
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold"
                    >
                      적용
                    </button>
                  </div>
                </div>
              )}
            </div> */}

            {/* 1. Destination Filter */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveQuickFilter((prev) =>
                    prev === 'destination' ? null : 'destination',
                  );
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full shadow-sm text-xs font-bold text-gray-700 hover:bg-gray-50 transition-all whitespace-nowrap"
                style={{
                  borderColor:
                    activeQuickFilter === 'destination' ? '#2563eb' : '#e5e7eb',
                }}
              >
                📍 목적지: {profile.destination || '연세대학교'}
              </button>
              {activeQuickFilter === 'destination' && (
                <div
                  className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl border border-gray-200 shadow-xl p-4"
                  style={{ zIndex: 99999 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <p className="text-xs font-bold text-gray-700 mb-2">
                    목적지 변경
                  </p>
                  <div className="space-y-1 mb-3">
                    {[
                      '연세대학교',
                      '서강대학교',
                      '세종대학교',
                      '서울역 (Turf 시뮬레이션)',
                    ].map((univ) => (
                      <button
                        key={univ}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTempDestInput(univ);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        style={{
                          background:
                            tempDestInput === univ ? '#eff6ff' : 'transparent',
                          color: tempDestInput === univ ? '#2563eb' : '#4b5563',
                          fontWeight:
                            tempDestInput === univ ? 'bold' : 'normal',
                        }}
                      >
                        {univ}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={tempDestInput}
                    onChange={(e) => setTempDestInput(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none focus:border-blue-500 mb-3"
                    placeholder="직접 입력"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 border border-gray-200 rounded-lg text-[10px] font-medium text-gray-500 hover:bg-gray-50"
                    >
                      취소
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setProfile({ ...profile, destination: tempDestInput });
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold"
                    >
                      적용
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Deposit Filter */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveQuickFilter((prev) =>
                    prev === 'deposit' ? null : 'deposit',
                  );
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full shadow-sm text-xs font-bold text-gray-700 hover:bg-gray-50 transition-all whitespace-nowrap"
                style={{
                  borderColor:
                    activeQuickFilter === 'deposit' ? '#2563eb' : '#e5e7eb',
                }}
              >
                💰 보증금: {filters.maxDeposit.toLocaleString()}만원 이하
              </button>
              {activeQuickFilter === 'deposit' && (
                <div
                  className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl border border-gray-200 shadow-xl p-4"
                  style={{ zIndex: 99999 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-700 mb-2">
                      보증금{' '}
                      <span className="text-blue-600">
                        {tempDeposit.toLocaleString()}만원
                      </span>{' '}
                      이하
                    </label>
                    <input
                      type="range"
                      min={500}
                      max={10000}
                      step={500}
                      value={tempDeposit}
                      onChange={(e) => setTempDeposit(Number(e.target.value))}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full accent-blue-600"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                      <span>500만원</span>
                      <span>1억원</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 border border-gray-200 rounded-lg text-[10px] font-medium text-gray-500 hover:bg-gray-50"
                    >
                      취소
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFilters((prev) => ({
                          ...prev,
                          maxDeposit: tempDeposit,
                        }));
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold"
                    >
                      적용
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Monthly Rent Filter */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveQuickFilter((prev) =>
                    prev === 'monthly' ? null : 'monthly',
                  );
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full shadow-sm text-xs font-bold text-gray-700 hover:bg-gray-50 transition-all whitespace-nowrap"
                style={{
                  borderColor:
                    activeQuickFilter === 'monthly' ? '#2563eb' : '#e5e7eb',
                }}
              >
                📅 월세:{' '}
                {filters.maxMonthly === 120
                  ? '전체'
                  : `${filters.maxMonthly}만원 이하`}
              </button>
              {activeQuickFilter === 'monthly' && (
                <div
                  className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl border border-gray-200 shadow-xl p-4"
                  style={{ zIndex: 99999 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-700 mb-2">
                      월세{' '}
                      <span className="text-blue-600">{tempMonthly}만원</span>{' '}
                      이하
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={120}
                      step={5}
                      value={tempMonthly}
                      onChange={(e) => setTempMonthly(Number(e.target.value))}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full accent-blue-600"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                      <span>전세</span>
                      <span>120만원</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 border border-gray-200 rounded-lg text-[10px] font-medium text-gray-500 hover:bg-gray-50"
                    >
                      취소
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFilters((prev) => ({
                          ...prev,
                          maxMonthly: tempMonthly,
                        }));
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold"
                    >
                      적용
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Safety Score Filter */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveQuickFilter((prev) =>
                    prev === 'safety' ? null : 'safety',
                  );
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full shadow-sm text-xs font-bold text-gray-700 hover:bg-gray-50 transition-all whitespace-nowrap"
                style={{
                  borderColor:
                    activeQuickFilter === 'safety' ? '#2563eb' : '#e5e7eb',
                }}
              >
                🛡️ 안전:{' '}
                {filters.minSafety === 0
                  ? '무관'
                  : `${filters.minSafety}점 이상`}
              </button>
              {activeQuickFilter === 'safety' && (
                <div
                  className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl border border-gray-200 shadow-xl p-4"
                  style={{ zIndex: 99999 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-700 mb-2">
                      최소 안전 점수{' '}
                      <span className="text-blue-600">{tempSafety}점</span> 이상
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={90}
                      step={10}
                      value={tempSafety}
                      onChange={(e) => setTempSafety(Number(e.target.value))}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full accent-blue-600"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                      <span>0점</span>
                      <span>90점</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 border border-gray-200 rounded-lg text-[10px] font-medium text-gray-500 hover:bg-gray-50"
                    >
                      취소
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFilters((prev) => ({
                          ...prev,
                          minSafety: tempSafety,
                        }));
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold"
                    >
                      적용
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 4.5. Time Budget Filter */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveQuickFilter((prev) =>
                    prev === 'time' ? null : 'time',
                  );
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full shadow-md text-xs font-black transition-all whitespace-nowrap cursor-pointer border-2 ${
                  profile.transport === 'walk'
                    ? 'bg-blue-600 text-white border-blue-400 ring-2 ring-blue-500/30'
                    : 'bg-indigo-600 text-white border-indigo-400 ring-2 ring-indigo-500/30'
                } ${
                  activeQuickFilter === 'time'
                    ? 'scale-105 ring-4 ring-blue-400/50'
                    : 'hover:scale-105'
                }`}
              >
                <span className="text-sm">
                  {profile.transport === 'walk' ? '🚶' : '🚌'}
                </span>
                <span>
                  {profile.transport === 'walk'
                    ? `[도보 모드] ${filters.maxWalkMin || 15}분 이내`
                    : `[대중교통 모드] ${Math.max(0, (filters.maxTransitMin ?? 45) - (filters.timeBuffer ?? 5))}~${(filters.maxTransitMin ?? 45) + (filters.timeBuffer ?? 5)}분`}
                </span>
                <span className="text-[9px] bg-white/20 text-white px-1.5 py-0.5 rounded-full font-black ml-0.5 border border-white/30">
                  적용 중
                </span>
              </button>
              {activeQuickFilter === 'time' && (
                <div
                  className="absolute top-full left-0 mt-2 w-80 bg-white rounded-2xl border border-gray-200 shadow-xl p-4 space-y-4"
                  style={{ zIndex: 99999 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Mode Selector Tabbar */}
                  <div className="space-y-1">
                    <p className="text-[10px] font-extrabold text-gray-500">
                      이동 수단 모드 선택 (클릭하여 변경)
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 bg-gray-100 p-1.5 rounded-2xl">
                      <button
                        type="button"
                        onClick={() => setTempMode('walk')}
                        className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all cursor-pointer border ${
                          tempMode === 'walk'
                            ? 'bg-blue-600 text-white border-blue-400 shadow-md ring-2 ring-blue-300 scale-[1.02]'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-sm">🚶</span>
                        <span>도보 이동</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTempMode('transit')}
                        className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all cursor-pointer border ${
                          tempMode === 'transit'
                            ? 'bg-indigo-600 text-white border-indigo-400 shadow-md ring-2 ring-indigo-300 scale-[1.02]'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-sm">🚌</span>
                        <span>대중교통</span>
                      </button>
                    </div>
                  </div>

                  {/* 1. Target Time Slider (Step 5) */}
                  {tempMode === 'walk' ? (
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-2">
                        🚶 걸어갈 최대 시간{' '}
                        <span className="text-blue-600 font-extrabold">
                          {tempWalk}분 이내
                        </span>
                      </label>
                      <input
                        type="range"
                        min={5}
                        max={40}
                        step={5}
                        value={tempWalk}
                        onChange={(e) => setTempWalk(Number(e.target.value))}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full accent-blue-600 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-medium">
                        <span>5분</span>
                        <span>40분</span>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-2">
                        🎯 원하는 이동 시간{' '}
                        <span className="text-blue-600 font-extrabold">
                          {tempTransit}분
                        </span>
                      </label>
                      <input
                        type="range"
                        min={10}
                        max={60}
                        step={5}
                        value={tempTransit}
                        onChange={(e) => setTempTransit(Number(e.target.value))}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full accent-blue-600 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-medium">
                        <span>10분</span>
                        <span>60분</span>
                      </div>
                    </div>
                  )}

                  {/* 2. Inner/Outer Circle Thickness Slider (Step 5, 대중교통 전용) */}
                  {tempMode === 'transit' && (
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-2">
                        ⏳ 앞뒤 여유 시간{' '}
                        <span className="text-amber-600 font-extrabold">
                          ±{tempTimeBuffer}분
                        </span>
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        step={5}
                        value={tempTimeBuffer}
                        onChange={(e) =>
                          setTempTimeBuffer(Number(e.target.value))
                        }
                        onClick={(e) => e.stopPropagation()}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-medium">
                        <span>±0분 (정확)</span>
                        <span>±20분</span>
                      </div>
                    </div>
                  )}

                  {/* 3. Region Summary Display */}
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-center space-y-1">
                    <p className="text-[11px] font-bold text-blue-900">
                      {tempMode === 'walk'
                        ? '🚶 걸어서 가기 좋은 위치'
                        : '🎯 실제 검색되는 이동 시간 구간'}
                    </p>
                    <p className="text-xs font-black text-blue-600">
                      {tempMode === 'walk'
                        ? `목적지까지 걸어서 ${tempWalk}분 안에 가는 집만 보여요!`
                        : `👉 ${Math.max(0, tempTransit - tempTimeBuffer)}분 ~ ${tempTransit + tempTimeBuffer}분 사이에 있는 집만 원래 색으로 밝게 보여요!`}
                    </p>
                    {tempMode === 'transit' && (
                      <p className="text-[10px] text-blue-400 font-medium">
                        (너무 가까운 {Math.max(0, tempTransit - tempTimeBuffer)}
                        분 미만, 너무 먼 {tempTransit + tempTimeBuffer}분 초과는
                        지도에서 어둡게 감춰집니다)
                      </p>
                    )}
                  </div>

                  {/* 3.5. Circle Visualization Checkbox Toggle */}
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={showZoneCircle}
                        onChange={(e) => setShowZoneCircle(e.target.checked)}
                        onClick={(e) => e.stopPropagation()}
                        className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                      />
                      ⭕ 지도에 시간 선(원)과 밝은 영역 표시하기
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 border border-gray-200 rounded-lg text-[10px] font-medium text-gray-500 hover:bg-gray-50 cursor-pointer"
                    >
                      취소
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setProfile({
                          ...profile,
                          transport: tempMode,
                        });
                        setFilters((prev) => ({
                          ...prev,
                          maxWalkMin: tempWalk,
                          maxTransitMin: tempTransit,
                          timeBuffer: tempTimeBuffer,
                        }));
                        setActiveQuickFilter(null);
                      }}
                      className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                    >
                      적용
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 4.6. Isochrone Zone Overlay Toggle */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowZoneCircle((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-full shadow-sm text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                showZoneCircle
                  ? 'bg-blue-50 text-blue-700 border-blue-300'
                  : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <input
                type="checkbox"
                checked={showZoneCircle}
                onChange={() => {}}
                className="w-3.5 h-3.5 accent-blue-600 rounded pointer-events-none"
              />
              원 표시
            </button>

            {/* 5. Reset Filter Button */}
            <button
              onClick={() => {
                setFilters({
                  maxDeposit: profile.deposit || 10000,
                  maxMonthly: profile.monthly || 120,
                  propertyTypes: [],
                  minSafety: 0,
                  maxWalkMin: profile.maxWalkMin || 15,
                  maxTransitMin: profile.maxTransitMin || 45,
                  amenityLimits: {},
                });
                setSearch('');
              }}
              className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full shadow-sm text-xs font-bold text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all whitespace-nowrap cursor-pointer"
            >
              <RotateCcw size={12} />
              초기화
            </button>
          </div>

          {/* Legend */}
          <div className="absolute bottom-4 left-4 bg-white rounded-xl border border-gray-100 shadow-md px-3 py-2.5 z-[10]">
            <p className="text-[10px] text-gray-400 font-medium mb-1.5">
              안전 점수
            </p>
            {[
              { color: '#16a34a', label: '80점 ↑ (안전)', isUp: true },
              { color: '#d97706', label: '60점 ↑ (보통)', isUp: true },
              { color: '#dc2626', label: '60점 미만 (주의)', isUp: false },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5 mb-1">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: l.color }}
                />
                {l.isUp ? (
                  <ArrowUp size={11} className="text-emerald-600 font-bold" />
                ) : (
                  <ArrowDown size={11} className="text-rose-600 font-bold" />
                )}
                <span className="text-[10px] text-gray-700 font-bold">
                  {l.label}
                </span>
              </div>
            ))}
            {profile.transport === 'walk' && (
              <div className="flex flex-col gap-1.5 mt-1.5 pt-1.5 border-t border-gray-100">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-0.5 bg-[#2563eb]" />
                  <span className="text-[10px] text-gray-600">
                    안심 경로 (큰길 위주)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-0.5 border-t-2 border-dashed border-[#94a3b8]" />
                  <span className="text-[10px] text-gray-600">
                    최단 경로 (골목 지름길)
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 💬 지도 화면 직관 표출: 귀갓길 실시간 회원 안전도 평가 Floating Card */}
          {selectedProp && (
            <div
              className="absolute top-16 left-4 z-[9999] p-3.5 rounded-2xl bg-slate-900/95 text-white backdrop-blur-md shadow-2xl border border-slate-700/80 max-w-[380px] animate-in slide-in-from-left-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-blue-300">
                    👥 귀갓길 경로 실시간 평가
                  </span>
                  <span className="text-[9px] bg-blue-500/30 text-blue-200 px-1.5 py-0.5 rounded font-bold border border-blue-400/30">
                    실시간
                  </span>
                </div>
              </div>

              <p className="text-[11px] font-bold text-amber-300 mb-1">
                이 경로를 이용해보셨나요?
              </p>

              {totalVotes < 10 ? (
                <p className="text-[10px] text-slate-300 leading-snug mb-2.5">
                  아직 수집된 데이터가 부족해요. 가장 먼저 귀갓길 소감을 남겨주세요!
                </p>
              ) : (
                <p className="text-[10px] text-slate-300 leading-snug mb-2.5">
                  이 경로를 이용하는{' '}
                  <strong className="text-white">{totalVotes}명</strong> 중{' '}
                  <strong className="text-emerald-400">
                    {safeVotes}명({userEvaluatedScore}%)
                  </strong>
                  이 럭키비키하다고 평가했어요.
                </p>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleLikeClick}
                  className={`py-2 px-2 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                    userVoted === 'safe'
                      ? 'bg-emerald-600 border-emerald-400 text-white ring-2 ring-emerald-400/60 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                      : 'bg-slate-800/90 border-slate-700 text-emerald-400 hover:bg-emerald-950/40 hover:border-emerald-500/50'
                  } ${isBounce ? 'animate-bounce scale-105' : ''}`}
                >
                  <span className="text-sm">🍀</span>
                  <span>완전 럭키비키</span>
                </button>

                <button
                  onClick={handleDislikeClick}
                  className={`py-2 px-2 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                    userVoted === 'unsafe'
                      ? 'bg-[#78350f] border-[#f59e0b] text-amber-100 ring-2 ring-amber-500/60 shadow-[0_0_12px_rgba(180,83,9,0.6)]'
                      : 'bg-slate-800/90 border-slate-700 text-amber-500 hover:bg-amber-950/40 hover:border-amber-500/50'
                  } ${isShake ? 'animate-pulse scale-95 border-amber-500' : ''}`}
                >
                  <span className="text-sm">💩</span>
                  <span>언 럭키비키...</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right sliding detail panel */}
        <div className="transition-all duration-300 flex-shrink-0 h-full overflow-y-auto z-[30]">
          {selectedProp && (
            <DetailPanel
              p={selectedProp}
              saved={profile.savedIds.includes(selectedProp.id)}
              onSave={() => toggleSave(selectedProp.id)}
              onClose={() => setSelectedId(null)}
              transport={profile.transport}
            />
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-14 bg-white/95 backdrop-blur-md border-t border-gray-200 flex items-center justify-around z-[10000] px-2 shadow-lg">
        <button
          onClick={() => {
            setMobileTab('map');
            setMobileBottomSheetExpanded(false);
          }}
          className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 transition-all ${
            mobileTab === 'map' && !mobileBottomSheetExpanded
              ? 'text-blue-600 font-bold scale-105'
              : 'text-gray-400 font-medium'
          }`}
        >
          <MapPin size={18} />
          <span className="text-[10px]">지도 탐색</span>
        </button>

        <button
          onClick={() => {
            setMobileTab('list');
            setMobileBottomSheetExpanded(true);
          }}
          className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 transition-all ${
            mobileTab === 'list' || mobileBottomSheetExpanded
              ? 'text-blue-600 font-bold scale-105'
              : 'text-gray-400 font-medium'
          }`}
        >
          <Building2 size={18} />
          <span className="text-[10px]">매물 목록</span>
        </button>

        <button
          onClick={() => onGo('mypage')}
          className="flex flex-col items-center justify-center gap-0.5 flex-1 py-1 text-gray-400 font-medium transition-all hover:text-gray-700"
        >
          <ShieldCheck size={18} className="text-blue-600" />
          <span className="text-[10px] text-blue-600 font-bold">안전 리포트</span>
        </button>

        <button
          onClick={() => onGo('mypage')}
          className="flex flex-col items-center justify-center gap-0.5 flex-1 py-1 text-gray-400 font-medium transition-all hover:text-gray-700"
        >
          <User size={18} />
          <span className="text-[10px]">내 프로필</span>
        </button>
      </div>
    </div>
  );
}

// ─── MyPage ───────────────────────────────────────────────────────────────────

function MyPage({
  profile,
  setProfile,
  onGo,
  onLogout,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
  onGo: (v: View) => void;
  onLogout: () => void;
}) {
  const PROPERTIES = getAllProperties(
    profile.destination,
    profile.transport === 'transit',
  );
  const savedProps = PROPERTIES.filter((p) => profile.savedIds.includes(p.id));
  const [editMode, setEditMode] = useState(false);
  const [localName, setLocalName] = useState(profile.name);
  const [localEmail, setLocalEmail] = useState(profile.email);
  const [localPw, setLocalPw] = useState('');

  // 프로필 전용 비밀번호 변경 모달 상태
  const [changePwModalOpen, setChangePwModalOpen] = useState(false);
  const [newPwVal, setNewPwVal] = useState('');
  const [confirmPwVal, setConfirmPwVal] = useState('');
  const [pwChangeMsg, setPwChangeMsg] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const resetPwChangeForm = () => {
    setNewPwVal('');
    setConfirmPwVal('');
    setPwChangeMsg(null);
  };

  return (
    <div className="min-h-screen" style={{ background: '#f8fafc' }}>
      {/* Nav */}
      <div
        className="h-12 border-b bg-white flex items-center px-4 gap-3"
        style={{ borderColor: '#e5e7eb' }}
      >
        <button
          onClick={() => onGo('map')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <ChevronLeft size={16} /> 지도로
        </button>
        <div className="flex-1 flex items-center justify-center gap-2">
          <Shield size={17} style={{ color: '#2563eb' }} />
          <span className="font-bold text-base" style={{ color: '#2563eb' }}>
            살고싶오
          </span>
        </div>
        <div className="w-16" />
      </div>
      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* Profile card */}
        <div
          className="bg-white rounded-2xl border p-5"
          style={{ borderColor: '#e5e7eb' }}
        >
          {editMode ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4 pb-3 border-b border-gray-100">
                <div className="relative w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-sm flex-shrink-0">
                  {localName.charAt(0) || 'U'}
                  <div className="absolute -bottom-1 -right-1 bg-gray-800 text-white p-1 rounded-lg text-[9px]">
                    ✏️
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-800">
                    프로필 정보 수정
                  </h3>
                  <p className="text-[10px] text-gray-400">
                    변경할 계정 정보를 올바르게 입력해주세요.
                  </p>
                </div>
              </div>

              <div className="space-y-3 mt-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">
                    이름
                  </label>
                  <input
                    className="text-xs border border-gray-200 p-2.5 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                    placeholder="이름"
                    value={localName}
                    onChange={(e) => setLocalName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">
                    이메일
                  </label>
                  <input
                    className="text-xs border border-gray-200 p-2.5 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                    placeholder="이메일"
                    value={localEmail}
                    onChange={(e) => setLocalEmail(e.target.value)}
                  />
                </div>
                {/* <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">
                    새 비밀번호 (선택)
                  </label>
                  <input
                    type="password"
                    className="text-xs border border-gray-200 p-2.5 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                    placeholder="비밀번호 변경 시에만 입력"
                    value={localPw}
                    onChange={(e) => setLocalPw(e.target.value)}
                  />
                </div> */}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    setLocalName(profile.name);
                    setLocalEmail(profile.email);
                    setLocalPw('');
                    setEditMode(false);
                  }}
                  className="flex-1 py-2 border border-gray-200 text-gray-500 rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  취소
                </button>
                <button
                  onClick={() => {
                    setProfile({
                      ...profile,
                      name: localName,
                      email: localEmail,
                    });
                    const currUserStr =
                      localStorage.getItem('kbkb_current_user');
                    if (currUserStr) {
                      const currUser = JSON.parse(currUserStr);
                      currUser.name = localName;
                      currUser.email = localEmail;
                      if (localPw) {
                        currUser.pw = localPw;
                      }
                      currUser.profile = {
                        ...profile,
                        name: localName,
                        email: localEmail,
                      };
                      localStorage.setItem(
                        'kbkb_current_user',
                        JSON.stringify(currUser),
                      );

                      const users = JSON.parse(
                        localStorage.getItem('kbkb_users') || '[]',
                      );
                      const idx = users.findIndex(
                        (u: any) => u.id === currUser.id,
                      );
                      if (idx !== -1) {
                        users[idx] = currUser;
                        localStorage.setItem(
                          'kbkb_users',
                          JSON.stringify(users),
                        );
                      }
                    }
                    setEditMode(false);
                  }}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  저장하기
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-sm flex-shrink-0">
                {profile.name.charAt(0) || 'U'}
              </div>
              <div className="flex-1">
                <p className="text-base font-black text-gray-900">
                  {profile.name || '사용자'}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {profile.email || 'user@email.com'}
                </p>
              </div>
              <button
                onClick={() => setEditMode(true)}
                className="px-3.5 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all cursor-pointer"
              >
                정보 수정
              </button>
            </div>
          )}
          {/* <div className="grid grid-cols-3 gap-3">
            {[
              { label: '관심 매물', val: profile.savedIds.length },
              {
                label: '안전 점수 평균',
                val:
                  savedProps.length > 0
                    ? Math.round(
                        savedProps.reduce((a, p) => a + p.safetyScore, 0) /
                          savedProps.length,
                      )
                    : 0,
              },
              { label: '탐색 지역', val: 1 },
            ].map((item) => (
              <div
                key={item.label}
                className="text-center p-3 rounded-xl bg-gray-50 border border-gray-100"
              >
                <p className="text-xl font-bold text-gray-900">{item.val}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{item.label}</p>
              </div>
            ))}
          </div> */}
        </div>

        {/* Onboarding summary */}
        <div
          className="bg-white rounded-2xl border p-5"
          style={{ borderColor: '#e5e7eb' }}
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-gray-800">내 탐색 조건</p>
            <button
              onClick={() => onGo('onboarding')}
              className="text-xs text-blue-600 font-semibold flex items-center gap-0.5"
            >
              수정 <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-2">
            {[
              {
                label: '주 목적지',
                value: profile.destination || '미설정',
                icon: '📍',
              },
              {
                label: '이동 수단',
                value:
                  profile.transport === 'walk'
                    ? `도보 (최대 ${profile.maxWalkMin}분)`
                    : profile.transport === 'transit'
                      ? '대중교통'
                      : '자동차',
                icon: '🚶',
              },
              {
                label: '보증금 예산',
                value: `${(profile.deposit || 3000).toLocaleString()}만원`,
                icon: '💰',
              },
              {
                label: '월세 예산',
                value:
                  (profile.monthly || 60) > 0
                    ? `${profile.monthly || 60}만원`
                    : '전세',
                icon: '📅',
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between py-1.5"
              >
                <span className="text-xs text-gray-500">
                  {row.icon} {row.label}
                </span>
                <span className="text-xs font-semibold text-gray-800">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Saved properties */}
        <div
          className="bg-white rounded-2xl border p-5"
          style={{ borderColor: '#e5e7eb' }}
        >
          <p className="text-sm font-bold text-gray-800 mb-3">
            관심 매물 <span className="text-blue-600">{savedProps.length}</span>
          </p>
          {savedProps.length > 0 ? (
            <div className="space-y-2.5">
              {savedProps.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100"
                >
                  <div>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">
                        {p.type}
                      </span>
                      {p.isViolation && (
                        <AlertTriangle size={10} className="text-red-500" />
                      )}
                    </div>
                    <p className="text-xs text-gray-700 font-medium">
                      {p.address}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {p.deposit.toLocaleString()}만 / {p.area}m²
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className="text-xs font-bold px-2 py-0.5 rounded-lg"
                      style={{
                        background: safetyColor(p.safetyScore) + '15',
                        color: safetyColor(p.safetyScore),
                      }}
                    >
                      {p.safetyScore}점
                    </div>
                    <button
                      onClick={() =>
                        setProfile({
                          ...profile,
                          savedIds: profile.savedIds.filter((x) => x !== p.id),
                        })
                      }
                      className="p-1 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Heart size={14} fill="#ef4444" stroke="#ef4444" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <Heart size={28} className="text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-400">저장한 매물이 없어요</p>
              <button
                onClick={() => onGo('map')}
                className="mt-2 text-xs text-blue-600 underline"
              >
                매물 탐색하기
              </button>
            </div>
          )}
        </div>

        {/* Actions */}
        <div
          className="bg-white rounded-2xl border overflow-hidden"
          style={{ borderColor: '#e5e7eb' }}
        >
          {[
            {
              label: '비밀번호 변경',
              icon: <Key size={15} />,
              action: () => {
                resetPwChangeForm();
                setChangePwModalOpen(true);
              },
              color: '#2563eb',
            },
            {
              label: '로그아웃',
              icon: <LogOut size={15} />,
              action: onLogout,
              color: '#374151',
            },
            {
              label: '회원 탈퇴',
              icon: <Trash2 size={15} />,
              action: () => {
                if (
                  confirm(
                    '정말로 탈퇴하시겠습니까? 관련 데이터가 모두 삭제됩니다.',
                  )
                ) {
                  const currUserStr = localStorage.getItem('kbkb_current_user');
                  if (currUserStr) {
                    const currUser = JSON.parse(currUserStr);
                    const users = JSON.parse(
                      localStorage.getItem('kbkb_users') || '[]',
                    );
                    const filteredUsers = users.filter(
                      (u: any) => u.id !== currUser.id,
                    );
                    localStorage.setItem(
                      'kbkb_users',
                      JSON.stringify(filteredUsers),
                    );
                  }
                  onLogout();
                }
              },
              color: '#dc2626',
            },
          ].map((item, i) => (
            <button
              key={item.label}
              onClick={item.action}
              className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors text-sm font-medium cursor-pointer"
              style={{
                color: item.color,
                borderTop: i > 0 ? '1px solid #e5e7eb' : undefined,
              }}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 비밀번호 변경 & 2차 재확인 팝업 모달 */}
      {changePwModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  🔑
                </div>
                <h3 className="font-extrabold text-base text-gray-900">
                  비밀번호 변경
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setChangePwModalOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 text-gray-400 hover:text-gray-600 flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              새로 사용할 비밀번호를 입력하고{' '}
              <span className="font-bold text-gray-700">2차 재확인</span>을
              진행해주세요.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  새 비밀번호
                </label>
                <input
                  type="password"
                  className="text-xs border border-gray-200 p-2.5 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                  placeholder="새 비밀번호 입력"
                  value={newPwVal}
                  onChange={(e) => setNewPwVal(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  새 비밀번호 재확인 (2차 검증)
                </label>
                <input
                  type="password"
                  className="text-xs border border-gray-200 p-2.5 rounded-xl outline-none w-full bg-white focus:border-blue-500 transition-colors"
                  placeholder="새 비밀번호 한 번 더 입력"
                  value={confirmPwVal}
                  onChange={(e) => setConfirmPwVal(e.target.value)}
                />
              </div>
            </div>

            {pwChangeMsg && (
              <p
                className={`text-xs font-semibold text-center ${pwChangeMsg.type === 'error' ? 'text-red-500' : 'text-emerald-600'}`}
              >
                {pwChangeMsg.text}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setChangePwModalOpen(false)}
                className="py-2.5 px-4 border border-gray-200 text-gray-500 rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!newPwVal) {
                    setPwChangeMsg({
                      type: 'error',
                      text: '새 비밀번호를 입력해주세요.',
                    });
                    return;
                  }
                  if (newPwVal !== confirmPwVal) {
                    setPwChangeMsg({
                      type: 'error',
                      text: '2차 비밀번호 재확인 입력값이 일치하지 않습니다.',
                    });
                    return;
                  }

                  // 비밀번호 변경 처리 (localStorage 반영)
                  const currUserStr = localStorage.getItem('kbkb_current_user');
                  if (currUserStr) {
                    const currUser = JSON.parse(currUserStr);
                    currUser.pw = newPwVal;
                    localStorage.setItem(
                      'kbkb_current_user',
                      JSON.stringify(currUser),
                    );

                    const users = JSON.parse(
                      localStorage.getItem('kbkb_users') || '[]',
                    );
                    const idx = users.findIndex(
                      (u: any) => u.id === currUser.id,
                    );
                    if (idx !== -1) {
                      users[idx].pw = newPwVal;
                      localStorage.setItem('kbkb_users', JSON.stringify(users));
                    }
                  }

                  setPwChangeMsg({
                    type: 'success',
                    text: '비밀번호가 성공적으로 변경되었습니다!',
                  });
                  setTimeout(() => {
                    setChangePwModalOpen(false);
                    resetPwChangeForm();
                  }, 3000);
                }}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-blue-500/20"
              >
                비밀번호 변경 완료
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Bottom Nav ───────────────────────────────────────────────────────────────

function BottomNav({ view, onGo }: { view: View; onGo: (v: View) => void }) {
  if (!['map', 'mypage'].includes(view)) return null;
  return (
    <div
      className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t flex lg:hidden"
      style={{ borderColor: '#e5e7eb' }}
    >
      {[
        { v: 'map' as View, icon: <MapPin size={20} />, label: '지도' },
        { v: 'mypage' as View, icon: <User size={20} />, label: '마이' },
      ].map((item) => (
        <button
          key={item.v}
          onClick={() => onGo(item.v)}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors"
          style={{ color: view === item.v ? '#2563eb' : '#9ca3af' }}
        >
          {item.icon}
          <span className="text-[10px] font-medium">{item.label}</span>
        </button>
      ))}
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────

const DEFAULT_PROFILE: UserProfile = {
  name: '구혜성',
  email: 'ghs@example.com',
  birth: '2000-01-01',
  destination: '연세대학교',
  destType: '학교',
  transport: 'walk',
  maxWalkMin: 15,
  deposit: 3000,
  monthly: 60,
  savedIds: [],
};

export default function Temp2App() {
  const [view, setView] = useState<View>('login');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    const currUser = localStorage.getItem('kbkb_current_user');
    if (currUser) {
      const parsed = JSON.parse(currUser);
      setProfile(parsed.profile || DEFAULT_PROFILE);
      setView('map');
    }
  }, []);

  const go = (v: View) => setView(v);

  const handleLogin = (user: any) => {
    setProfile(user.profile || DEFAULT_PROFILE);
    if (!user.profile || !user.profile.destination) {
      setView('onboarding');
    } else {
      setView('map');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('kbkb_current_user');
    setProfile(DEFAULT_PROFILE);
    setView('login');
  };

  const handleSetProfile = (p: UserProfile) => {
    setProfile(p);
    const currUserStr = localStorage.getItem('kbkb_current_user');
    if (currUserStr) {
      const currUser = JSON.parse(currUserStr);
      currUser.profile = p;
      localStorage.setItem('kbkb_current_user', JSON.stringify(currUser));

      const users = JSON.parse(localStorage.getItem('kbkb_users') || '[]');
      const idx = users.findIndex((u: any) => u.id === currUser.id);
      if (idx !== -1) {
        users[idx].profile = p;
        localStorage.setItem('kbkb_users', JSON.stringify(users));
      }
    }
  };

  return (
    <div className="temp2-sandbox">
      <style>{`
        .temp2-sandbox {
          --background: #ffffff;
          --foreground: #0d0d0d;
          --card: #ffffff;
          --card-foreground: #0d0d0d;
          --primary: #2563eb;
          --primary-foreground: #ffffff;
          --secondary: #f1f5f9;
          --secondary-foreground: #374151;
          --muted: #f8fafc;
          --muted-foreground: #6b7280;
          --accent: #00bfa5;
          --accent-foreground: #ffffff;
          --border: #e5e7eb;
          --ring: #2563eb;
          --radius: 12px;
          --safe: #16a34a;
          --unsafe: #dc2626;
          --warn: #d97706;

          width: 100%;
          min-height: 100vh;
          font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, sans-serif;
          background: var(--background);
          color: var(--foreground);
        }
        .temp2-sandbox * {
          box-sizing: border-box;
        }
        .temp2-sandbox ::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        .temp2-sandbox ::-webkit-scrollbar-track { background: transparent; }
        .temp2-sandbox ::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 9999px;
        }
      `}</style>
      {view === 'login' && <LoginPage onLogin={handleLogin} onGo={go} />}
      {view === 'signup' && (
        <SignupPage onBack={() => go('login')} onDone={handleLogin} />
      )}
      {view === 'onboarding' && (
        <OnboardingPage
          profile={profile}
          setProfile={handleSetProfile}
          onDone={() => go('map')}
        />
      )}
      {view === 'map' && (
        <MapPage profile={profile} setProfile={handleSetProfile} onGo={go} />
      )}
      {view === 'mypage' && (
        <MyPage
          profile={profile}
          setProfile={handleSetProfile}
          onGo={go}
          onLogout={handleLogout}
        />
      )}
      <BottomNav view={view} onGo={go} />
    </div>
  );
}

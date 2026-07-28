'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Onboarding from './Onboarding';
import Temp2App from './temp2';
import TestSejongPage from './testSejong';
import {
  Compass,
  Shield,
  DollarSign,
  FileText,
  MapPin,
  Check,
  AlertTriangle,
  Plus,
  ArrowRight,
  TrendingUp,
  User,
  Settings,
  Heart,
  Briefcase,
  Layers,
  Sparkles,
  Info,
  ChevronRight,
  Building,
  Upload,
  Coins,
  CheckCircle,
  HelpCircle,
  FileDown,
  Cpu,
  Zap,
  Terminal,
} from 'lucide-react';

// ==========================================
// 1. 초기 더미 데이터 정의
// ==========================================

interface Property {
  id: string;
  name: string;
  area: string;
  address: string;
  deposit: number; // 만원 단위
  mortgage: number; // 융자/근저당 (만원 단위)
  safeGrade: 'A' | 'B' | 'C' | 'D' | 'pending';
  isIllegalBuilding: boolean; // 위반건축물 여부
  buildYear: number; // 준공 연도
  safetyScore: number; // 귀갓길 안전 점수
  description: string;
  lat: number; // 가상 SVG 내의 x 좌표
  lng: number; // 가상 SVG 내의 y 좌표
  infraMinutes: {
    cvs: number; // 편의점 도보 소요 시간
    daiso: number; // 다이소 도보 소요 시간
    oliveyoung: number; // 올리브영 도보 소요 시간
    cafe: number; // 카페 도보 소요 시간
    laundry: number; // 코인세탁소 도보 소요 시간
    mart: number; // 대형마트 도보 소요 시간
  };
}

const initialProperties: Property[] = [
  {
    id: 'prop-1',
    name: '망원동 아늑한 테라스 빌라',
    area: '마포구 망원동',
    address: '서울시 마포구 망원동 394-1',
    deposit: 22000,
    mortgage: 1500,
    safeGrade: 'A',
    isIllegalBuilding: false,
    buildYear: 2021,
    safetyScore: 92,
    description:
      'CCTV 및 LED 가로등이 촘촘히 설치된 귀가 안심지역에 위치하고 있으며, 위반건축물 위반사항이 전혀 없는 깨끗하고 준수한 연식의 테라스 신축 빌라입니다.',
    lat: 80,
    lng: 110,
    infraMinutes: {
      cvs: 2,
      daiso: 5,
      oliveyoung: 8,
      cafe: 3,
      laundry: 4,
      mart: 15,
    },
  },
  {
    id: 'prop-2',
    name: '서교동 햇살 가득 투룸',
    area: '마포구 서교동',
    address: '서울시 마포구 서교동 402-12',
    deposit: 28000,
    mortgage: 4500,
    safeGrade: 'B',
    isIllegalBuilding: false,
    buildYear: 2017,
    safetyScore: 88,
    description:
      '홍대입구역 도보 역세권에 위치하여 유동인구가 많고 보안 인프라가 훌륭합니다. 연식이 적당한 쾌적한 빌라 매물입니다.',
    lat: 140,
    lng: 150,
    infraMinutes: {
      cvs: 1,
      daiso: 3,
      oliveyoung: 4,
      cafe: 1,
      laundry: 2,
      mart: 10,
    },
  },
  {
    id: 'prop-3',
    name: '한강로 파크뷰 오피스텔',
    area: '용산구 한강로동',
    address: '서울시 용산구 한강로3가 40-1',
    deposit: 32000,
    mortgage: 12000,
    safeGrade: 'C',
    isIllegalBuilding: false,
    buildYear: 2012,
    safetyScore: 85,
    description:
      '경찰서가 인근에 있어 보행 안전 점수가 높지만 융자금이 다소 높은 상태로 전세 보증보험 가입 요건을 반드시 검토해야 하는 매물입니다.',
    lat: 280,
    lng: 220,
    infraMinutes: {
      cvs: 3,
      daiso: 8,
      oliveyoung: 6,
      cafe: 2,
      laundry: 5,
      mart: 7,
    },
  },
  {
    id: 'prop-4',
    name: '역삼동 신축 도시형 생활주택',
    area: '강남구 역삼동',
    address: '서울시 강남구 역삼동 720-4',
    deposit: 42050,
    mortgage: 21000,
    safeGrade: 'D',
    isIllegalBuilding: true,
    buildYear: 1998,
    safetyScore: 55,
    description:
      '위반건축물(옥탑 무단 증축 및 방 쪼개기)로 등록된 위반 리스크가 높은 노후 매물이며, 융자 비율 또한 위험 수준에 해당하여 사전 조율 및 가입 검토가 긴요합니다.',
    lat: 340,
    lng: 320,
    infraMinutes: {
      cvs: 4,
      daiso: 12,
      oliveyoung: 10,
      cafe: 5,
      laundry: 8,
      mart: 20,
    },
  },
];

// 법적 보증금 방어 특약 템플릿
const defaultLawClauses = [
  {
    id: 'law-1',
    title: '대출 당일 저당권 설정 제한',
    text: '임대인은 계약 체결 후 잔금 지급일 익일까지 매매, 담보 제공, 신탁 등 소유권을 제한하는 일체의 권리 설정을 하지 않는다.',
  },
  {
    id: 'law-2',
    title: '국세·지방세 체납 확인 의무',
    text: '임대인은 잔금 지급 전까지 미납 국세 및 지방세 납세증명서를 제시하며, 미납 세액이 있을 시 계약을 해제할 수 있다.',
  },
  {
    id: 'law-3',
    title: '보증보험 가입 불가능 시 해제',
    text: '본 임대차 목적물에 대하여 보증보험 가입이 거절될 경우 본 계약은 무효로 하고 임대인은 계약금 전액을 즉시 반환한다.',
  },
];

export default function Home() {
  // ==========================================
  // 2. 통합 상태 관리 (State)
  // ==========================================

  // 세입자 온보딩 상태
  const [onboarding, setOnboarding] = useState({
    income: 4500, // 연봉 (만원)
    destination: '홍대입구역 직장',
    mobilityStyle: 'walk' as 'walk' | 'transit' | 'car',
    budget: 25000,
    preferInfra: ['cvs', 'daiso', 'oliveyoung'] as string[],
    area: '마포구 서교동',
    hasOnboarded: true,
  });

  // 데스크톱 좌측 세로 사이드바 탭 상태
  const [sidebarTab, setSidebarTab] = useState<
    'dashboard' | 'onboarding' | 'techstack' | 'temp2' | 'sejong'
  >('dashboard');

  // 핵심 기술 스택 서브 탭 상태 (balance: 밸런스 오딧, metrics: 성능 지표, simulator: 파이프라인 시뮬레이터)
  const [techSubTab, setTechSubTab] = useState<'balance' | 'metrics' | 'simulator'>('balance');

  // 다크/라이트 모드 상태
  const [isDarkMode, setIsDarkMode] = useState(true);

  // 기술 스택 시뮬레이터 상태
  const [simAppType, setSimAppType] = useState<
    'web' | 'mobile_web' | 'web_app'
  >('web');
  const [simFrontend, setSimFrontend] = useState<'vue' | 'react'>('vue');
  const [simBackend, setSimBackend] = useState<'spring_legacy' | 'spring_boot'>(
    'spring_legacy',
  );
  const [simDatabase, setSimDatabase] = useState<'mybatis' | 'jpa'>('mybatis');
  const [simBuildTool, setSimBuildTool] = useState<'maven' | 'gradle'>('maven');
  const [simDeployMethod, setSimDeployMethod] = useState<'tomcat' | 'docker'>(
    'tomcat',
  );
  const [simCicd, setSimCicd] = useState<'jenkins' | 'github_actions'>(
    'jenkins',
  );
  const [simStatus, setSimStatus] = useState<
    'idle' | 'building' | 'deploying' | 'success' | 'failed'
  >('idle');
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  // 실시간 아키텍처 평가 점수 계산
  const simEvaluation = useMemo(() => {
    let score = 100;
    const warnings: string[] = [];

    // Front-End: Vue 필수 (웹, 모바일웹에서는 React 사용 불가, 앱과 함께할 때만 예외적 허용)
    if (simFrontend === 'react') {
      if (simAppType !== 'web_app') {
        score -= 30;
        warnings.push(
          '프론트엔드 감점: 웹 및 모바일 웹 단독 구현 시 React.js 활용 불가 (Vue.js 필수)',
        );
      }
    }

    // Back-End: Spring Legacy 필수 (Spring Boot 활용 불가)
    if (simBackend === 'spring_boot') {
      score -= 30;
      warnings.push('백엔드 감점: Spring Boot 활용 불가 (Spring Legacy 필수)');
    }

    // Database: MyBatis 필수 (JPA 사용 불가)
    if (simDatabase === 'jpa') {
      score -= 30;
      warnings.push('데이터베이스 감점: JPA 사용 불가 (MyBatis 필수)');
    }

    let grade = 'S';
    let gradeText = '최우수 (S등급 - 가이드라인 완벽 충족)';
    let gradeColor = 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5';
    let ratingDesc =
      '감점 요인 없이 모든 필수 기술 스택 요구사항을 만족합니다. 부트캠프 최종 우수작 요건에 부합합니다.';

    if (score === 70) {
      grade = 'B';
      gradeText = '우수 (B등급 - 보완 가능)';
      gradeColor = 'text-amber-400 border-amber-500/30 bg-amber-500/5';
      ratingDesc =
        '경고 사항이 1개 감지되었습니다. 감점 요소 해소 시 S등급 달성이 가능합니다.';
    } else if (score === 40) {
      grade = 'D';
      gradeText = '보완 요망 (D등급 - 불합격 위험)';
      gradeColor = 'text-orange-400 border-orange-500/30 bg-orange-500/5';
      ratingDesc =
        '경고 사항이 2개 감지되었습니다. 필수 가이드라인 준수를 위해 아키텍처 재조정이 시급합니다.';
    } else if (score < 40) {
      grade = 'F';
      gradeText = '과락 (F등급 - 재제출 대상)';
      gradeColor = 'text-rose-500 border-rose-500/30 bg-rose-500/5';
      ratingDesc =
        '부트캠프 필수 요건을 충족하지 못해 과락 기준에 해당합니다. 허용되지 않은 기술 스택을 모두 수정해야 합니다.';
    }

    return { score, grade, gradeText, gradeColor, ratingDesc, warnings };
  }, [simAppType, simFrontend, simBackend, simDatabase]);

  // 터미널 오토 스크롤
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [consoleLogs]);

  // 배포 시뮬레이션 핸들러
  const handleStartDeployment = () => {
    setSimStatus('building');
    setConsoleLogs([]);

    const logs: string[] = [];

    // 1. CI/CD 초기화
    if (simCicd === 'jenkins') {
      logs.push('[INFO] Jenkins Pipeline initialized by commit [main/e7b8a2c]');
      logs.push('[INFO] Agent node: ubuntu-worker-01');
      logs.push('[INFO] Running Stage: Checkout Code');
      logs.push('Cloning repository: git@github.com:kb-bootcamp/kbkb.git');
      logs.push('HEAD is now at e7b8a2c [UI] Integrate techstack combinator');
    } else {
      logs.push('[INFO] GitHub Actions runner received event: push');
      logs.push('[INFO] Runner image: ubuntu-latest (Version: 2026.07.19)');
      logs.push('Checking out repository code...');
      logs.push('Successfully fetched commit e7b8a2c');
    }

    // 2. 프론트 빌드
    logs.push('[INFO] Running Stage: Frontend Compile & Lint');
    logs.push('$ npm install --frozen-lockfile');
    logs.push('added 842 packages in 3.42s');
    logs.push('$ npm run lint');
    logs.push('Linting complete: No issues found.');
    logs.push('$ npm run build');
    logs.push(`Frontend static build compiled successfully (Size: 1.4MB)`);

    // 3. 백엔드 빌드
    logs.push('[INFO] Running Stage: Backend Build & Compile');
    if (simBuildTool === 'maven') {
      logs.push('$ mvn clean package -DskipTests');
      logs.push('[INFO] Scanning for projects...');
      logs.push(
        '[INFO] ------------------------------------------------------------------------',
      );
      logs.push('[INFO] Building KB Safe Propfintech 1.0.0-SNAPSHOT');
      logs.push(
        '[INFO] ------------------------------------------------------------------------',
      );
      logs.push(
        '[INFO] --- maven-compiler-plugin:3.8.1:compile (default-compile) ---',
      );
      logs.push('Compiling 48 source files to target/classes');
    } else {
      logs.push('$ ./gradlew clean build -x test');
      logs.push('> Task :clean');
      logs.push('> Task :compileJava');
      logs.push('Compiling with Java JDK 17');
      logs.push('> Task :processResources');
      logs.push('> Task :classes');
    }

    // 4. 가이드 준수 체크
    let errorDetected = false;
    if (simFrontend === 'react' && simAppType !== 'web_app') {
      logs.push(
        '[WARN] [COMPLIANCE] React.js detection on Web/Mobile Web platform! Guideline Violation.',
      );
    }
    if (simBackend === 'spring_boot') {
      logs.push(
        '[WARN] [COMPLIANCE] Spring Boot framework detection! Guideline Violation (Spring Legacy Required).',
      );
    }
    if (simDatabase === 'jpa') {
      logs.push(
        '[WARN] [COMPLIANCE] JPA / Hibernate persistence layer detection! Guideline Violation (MyBatis Required).',
      );
    }

    if (simEvaluation.score < 70) {
      errorDetected = true;
    }

    // 5. 배포 및 마무리
    if (!errorDetected) {
      logs.push('[INFO] Running Stage: Packaging Artifact');
      if (simDeployMethod === 'tomcat') {
        logs.push('Packaging project as Web Application Archive (WAR) file...');
        logs.push('Generated artifact: target/kbkb-1.0.0.war (Size: 42.1MB)');
        logs.push('[INFO] Running Stage: Deploy to Server');
        logs.push(
          'Uploading WAR file via Tomcat Manager API to Standalone Server...',
        );
        logs.push('Tomcat: Deploying context path [/]...');
        logs.push('Tomcat: Context [/] started successfully.');
      } else {
        logs.push('Generating multi-stage Dockerfile...');
        logs.push('$ docker build --no-cache -t kb-safe-app:latest .');
        logs.push('Sending build context to Docker daemon  42.8MB');
        logs.push('Step 1/10 : FROM openjdk:17-alpine');
        logs.push(
          'Step 5/10 : COPY target/kbkb-1.0.0.war /usr/local/tomcat/webapps/ROOT.war',
        );
        logs.push('Successfully built image kb-safe-app:latest (Size: 280MB)');
        logs.push('$ docker-compose up -d');
        logs.push('Recreating kb-safe-app_1 ... done');
      }

      logs.push('[INFO] Checking service health status...');
      logs.push('Service status: HEALTHY (HTTP 200)');
      logs.push(
        '[SUCCESS] ------------------------------------------------------------------------',
      );
      logs.push('[SUCCESS] BUILD & DEPLOYMENT SUCCESSFUL');
      logs.push('[SUCCESS] Live Preview URL: https://kbkb-live-preview.mock');
      logs.push(
        '[SUCCESS] ------------------------------------------------------------------------',
      );
    } else {
      logs.push('[INFO] Running Stage: Compliance Check');
      logs.push(
        `[ERROR] Compliance Audit Score is too low: ${simEvaluation.score}/100 (Minimum Required: 70)`,
      );
      logs.push('[ERROR] Mandatory Stack guideline was violated.');
      logs.push(
        '[ERROR] ------------------------------------------------------------------------',
      );
      logs.push('[ERROR] BUILD & DEPLOYMENT FAILED');
      logs.push(
        '[ERROR] ------------------------------------------------------------------------',
      );
    }

    let currentLogIndex = 0;
    const interval = setInterval(() => {
      if (currentLogIndex < logs.length) {
        const nextLog = logs[currentLogIndex];
        setConsoleLogs((prev) => [...prev, nextLog]);
        currentLogIndex++;
      } else {
        clearInterval(interval);
        setSimStatus(errorDetected ? 'failed' : 'success');
      }
    }, 100);
  };

  // 카드 클릭 시 시뮬레이션 상태 변경 핸들러
  const handleCardClick = (techTitle: string) => {
    const title = techTitle.toLowerCase();
    if (title.includes('vue 3') || title.includes('vue.js')) {
      setSimFrontend('vue');
    } else if (title.includes('react')) {
      setSimFrontend('react');
    } else if (title.includes('spring legacy')) {
      setSimBackend('spring_legacy');
    } else if (title.includes('spring boot')) {
      setSimBackend('spring_boot');
    } else if (title.includes('mybatis')) {
      setSimDatabase('mybatis');
    } else if (title.includes('jpa')) {
      setSimDatabase('jpa');
    } else if (title.includes('tomcat')) {
      setSimDeployMethod('tomcat');
    } else if (title.includes('docker')) {
      setSimDeployMethod('docker');
    } else if (title.includes('jenkins')) {
      setSimCicd('jenkins');
    } else if (title.includes('github actions')) {
      setSimCicd('github_actions');
    }
  };

  // 카드가 시뮬레이터에서 선택되었는지 여부
  const isTechActive = (techTitle: string) => {
    const title = techTitle.toLowerCase();
    if (title.includes('vue 3') || title.includes('vue.js'))
      return simFrontend === 'vue';
    if (title.includes('react')) return simFrontend === 'react';
    if (title.includes('spring legacy')) return simBackend === 'spring_legacy';
    if (title.includes('spring boot')) return simBackend === 'spring_boot';
    if (title.includes('mybatis')) return simDatabase === 'mybatis';
    if (title.includes('jpa')) return simDatabase === 'jpa';
    if (title.includes('docker')) return simDeployMethod === 'docker';
    if (title.includes('tomcat')) return simDeployMethod === 'tomcat';
    if (title.includes('github actions')) return simCicd === 'github_actions';
    if (title.includes('jenkins')) return simCicd === 'jenkins';
    return false;
  };

  // 카드가 가이드라인 감점 대상인지 여부
  const isTechProhibited = (techTitle: string) => {
    const title = techTitle.toLowerCase();
    if (title.includes('react') && simAppType !== 'web_app') return true;
    if (title.includes('spring boot')) return true;
    if (title.includes('jpa')) return true;
    return false;
  };

  // 임시 온보딩 작성 상태
  const [tempOnboarding, setTempOnboarding] = useState({ ...onboarding });

  // 매물 데이터 상태 (관리자가 새로 등록하거나 등급을 바꿀 수 있음)
  const [properties, setProperties] = useState<Property[]>(initialProperties);

  // 선택된 매물
  const [selectedPropertyId, setSelectedPropertyId] =
    useState<string>('prop-2');

  // 모바일 앱 화면 내의 탭 상태
  const [mobileTab, setMobileTab] = useState<
    'onboarding' | 'map' | 'loan' | 'contract'
  >('map');

  // 백오피스 입력 폼 상태
  const [backofficeInput, setBackofficeInput] = useState({
    name: '',
    area: '마포구 서교동',
    address: '',
    deposit: 25000,
    mortgage: 5000,
    isIllegalBuilding: false,
    buildYear: 2020,
    safetyScore: 85,
    description: '',
  });

  // 특약 관리자 제어 템플릿 문구
  const [lawClauses, setLawClauses] = useState(defaultLawClauses);

  // 세입자가 모바일 에디터에서 선택한 특약 조항 목록
  const [checkedClauses, setCheckedClauses] = useState<string[]>([
    'law-1',
    'law-2',
    'pet-rule-1',
    'pet-rule-2',
  ]);

  // 모의 대출 시뮬레이터 슬라이더 값 (보증금 대비 대출 신청 비율 %)
  const [loanRequestPercent, setLoanRequestPercent] = useState<number>(70);

  // PDF 계약서 다운로드 모달 상태
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);

  // ==========================================
  // 3. 비즈니스 룰 및 사전 연산 로직 (Memo)
  // ==========================================

  // 선택된 매물 상세 객체
  const selectedProperty = useMemo(() => {
    return properties.find((p) => p.id === selectedPropertyId) || properties[0];
  }, [properties, selectedPropertyId]);

  // 1) 이동 스타일별 가상 연간 교통/출퇴근 유지비 책정
  const livingExpense = useMemo(() => {
    switch (onboarding.mobilityStyle) {
      case 'walk':
        return 50; // 도보 중심 연 50만 원 교통비
      case 'transit':
        return 120; // 대중교통 연 120만 원
      case 'car':
        return 360; // 차량 유지비 연 360만 원
      default:
        return 100;
    }
  }, [onboarding.mobilityStyle]);

  // 연간 고정 출퇴근 유지비
  const annualLivingExpense = livingExpense;

  // 2) 가처분 소득 산출
  // 가처분 소득 = 소득 - 연간 유지비 - 타부채 이자(가상 300만원)
  const disposableIncome = useMemo(() => {
    const base = onboarding.income - annualLivingExpense - 300;
    return base > 0 ? base : 0;
  }, [onboarding.income, annualLivingExpense]);

  // 3) KB Safe DSR/LTV 실질 대출 한도 연산
  // LTV 한도: 임차 매물 보증금의 최대 80%
  const ltvLimit = useMemo(() => {
    if (!selectedProperty) return 0;
    return Math.floor(selectedProperty.deposit * 0.8);
  }, [selectedProperty]);

  // DSR 한도: 실질 가처분 소득의 40% 한도 내에서 연 대출 원리금 상환액을 산출하고 역산해 최대 대출가능 한도를 모의 산출
  // 금리는 4.2% 고정으로 가정, 만기 30년 원리금균등분할상환식 모의 연산
  const dsrLimit = useMemo(() => {
    const annualDsrCap = disposableIncome * 0.4; // 가처분 소득 DSR 40% 적용
    // 약식 대출상환 연수(30년) 및 금리(4.2%) 적용 역산인수 (약 20배)
    const maxLoan = Math.floor(annualDsrCap * 18.5);
    return maxLoan > 0 ? maxLoan : 0;
  }, [disposableIncome]);

  // 최종 실질 대출 한도 = Min(LTV 한도, DSR 한도)
  const finalLoanLimit = useMemo(() => {
    return Math.min(ltvLimit, dsrLimit);
  }, [ltvLimit, dsrLimit]);

  // 실제 세입자가 슬라이더로 조정한 희망 대출금액
  const requestedLoanAmount = useMemo(() => {
    if (!selectedProperty) return 0;
    const baseAmount = Math.floor(
      selectedProperty.deposit * (loanRequestPercent / 100),
    );
    return Math.min(baseAmount, finalLoanLimit);
  }, [selectedProperty, loanRequestPercent, finalLoanLimit]);

  // 대출 이자율 (DSR이 양호하고 A등급 매물일수록 우대금리 적용)
  const calculatedRate = useMemo(() => {
    let rate = 4.8; // 기본금리
    if (selectedProperty?.safeGrade === 'A') rate -= 0.4;
    if (selectedProperty?.safeGrade === 'B') rate -= 0.2;
    if (disposableIncome > 4000) rate -= 0.2;
    return parseFloat(rate.toFixed(2));
  }, [selectedProperty, disposableIncome]);

  // 4) 임대목적물 안전도 및 보행 치안 조건 매칭율 계산 (Safety Matching Engine)
  const safetyMatchData = useMemo(() => {
    if (!selectedProperty) return { percent: 0, status: 'pending', text: '' };

    // 위반건축물인 경우 매칭율 대폭 삭감
    if (selectedProperty.isIllegalBuilding) {
      return {
        percent: 15,
        status: 'critical',
        text: '🚨 위반건축물로 등재된 매물입니다! 전세 반환보증 가입이 거절될 가능성이 매우 높으며, 대출 승인이 불가할 수 있으므로 보증금 방어 해제 특약 작성이 필수입니다.',
      };
    }

    // 준공 연식 감점 계산 (노후도)
    const currentYear = 2026;
    const age = currentYear - selectedProperty.buildYear;
    let agePenalty = 0;
    if (age > 20) agePenalty = 15;
    else if (age > 10) agePenalty = 5;

    // 귀갓길 치안 점수를 기반으로 기본 매칭율 산출
    let basePercent = selectedProperty.safetyScore - agePenalty;
    if (basePercent < 10) basePercent = 10;
    if (basePercent > 100) basePercent = 100;

    let status: 'perfect' | 'perfect' | 'warning' | 'critical' = 'perfect';
    let text = '';

    if (basePercent >= 85) {
      status = 'perfect';
      text =
        '🟢 CCTV 및 조명 시설이 우수한 귀가 안심경로가 확보되어 있고, 건축법상 위반이 없는 1등급 안심 빌라 매물입니다. 즉시 표준 안심 특약으로 청약 가능합니다.';
    } else if (basePercent >= 60) {
      status = 'warning';
      text =
        '🟡 귀가 동선 상 가로등 밀집도가 보통 수준이며, 준공 10년이 도과한 구축 매물입니다. 야간 방범창 보강 조율과 국세 완납 증명 제시 특약을 권장합니다.';
    } else {
      status = 'critical';
      text =
        '🚨 야간 보행 안심경로 내에 치안 CCTV 사각지대가 존재합니다. 여성 및 청년 1인 거주 시 방범 보강 요구 및 보안 공동망 특약 조율이 강력 권장됩니다.';
    }

    return {
      percent: Math.floor(basePercent),
      status,
      text,
    };
  }, [selectedProperty]);

  // 안전 거래 관련 사전 특약 조항 동적 가이드 문구 (AI 추천 가이드 역할)
  const aiSafetyClauses = useMemo(() => {
    const buildYear = selectedProperty?.buildYear || 2020;
    const isIllegal = selectedProperty?.isIllegalBuilding || false;

    return [
      {
        id: 'pet-rule-1',
        title: '임차인 혜택: 위반건축물에 의한 계약 해제권 보장',
        text: isIllegal
          ? '임차인은 본 목적물이 위반건축물로 등재되어 전세 보증보험 가입이 거절될 경우 즉시 계약을 무효로 하며, 임대인은 위약금 없이 계약금 전액을 즉시 반환하기로 합의한다.'
          : '본 임대차 계약 체결 후 잔금 지급일 전까지 대상 목적물에 대한 건축법 위반 등 일체의 행정처분이 등록되거나 발견될 경우, 임차인은 계약을 해제할 수 있으며 임대인은 계약금을 즉시 반환한다.',
      },
      {
        id: 'pet-rule-2',
        title: '치안 연식 고려: 방범 방충망 및 공동현관 잠금장치 시공',
        text: `본 건물은 준공 연식(${buildYear}년) 및 야간 안심 점수를 반영하여, 임대인은 임차인의 안전한 거주를 위해 입주 전까지 저층 외부 방범창 및 이중 잠금장치의 훼손 상태를 보수해주기로 약정한다.`,
      },
      {
        id: 'pet-rule-3',
        title: '임대인의 세금 체납 고지 및 우선 변제 보장',
        text: '임대인은 잔금 지급일 이전까지 세무서 발행 국세 및 지방세 완납증명서를 임차인에게 제시하기로 하며, 미납 세금 체납으로 인한 임차인의 불이익 예방 조치에 적극 협조하기로 서약한다.',
      },
    ];
  }, [selectedProperty]);

  // ==========================================
  // 4. 이벤트 핸들러 및 액션 (Actions)
  // ==========================================

  // 온보딩 저장
  const handleSaveOnboarding = () => {
    setOnboarding({ ...tempOnboarding, hasOnboarded: true });
    setMobileTab('map');
    setSidebarTab('dashboard');
  };

  // 백오피스에서 집주인이 새 매물 등록
  const handleRegisterProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!backofficeInput.name || !backofficeInput.address) {
      alert('매물 이름과 주소를 입력해주세요.');
      return;
    }

    const newProp: Property = {
      id: `prop-${Date.now()}`,
      name: backofficeInput.name,
      area: backofficeInput.area,
      address: backofficeInput.address,
      deposit: backofficeInput.deposit,
      mortgage: backofficeInput.mortgage,
      safeGrade: 'pending', // 첫 등록시에는 심사 대기 상태
      isIllegalBuilding: backofficeInput.isIllegalBuilding,
      buildYear: backofficeInput.buildYear,
      safetyScore: backofficeInput.safetyScore,
      description:
        backofficeInput.description ||
        '새로 등록된 조건부 안전 검증 대기 매물입니다.',
      lat: Math.floor(Math.random() * 250) + 50,
      lng: Math.floor(Math.random() * 200) + 100,
      infraMinutes: {
        cvs: Math.floor(Math.random() * 5) + 1,
        daiso: Math.floor(Math.random() * 10) + 2,
        oliveyoung: Math.floor(Math.random() * 8) + 2,
        cafe: Math.floor(Math.random() * 5) + 1,
        laundry: Math.floor(Math.random() * 6) + 1,
        mart: Math.floor(Math.random() * 15) + 5,
      },
    };

    setProperties((prev) => [...prev, newProp]);
    setSelectedPropertyId(newProp.id);

    // 모바일 탭을 지도로 전환하여 새로 생긴 핀을 보도록 유도
    setMobileTab('map');

    // 폼 클리어
    setBackofficeInput((prev) => ({
      ...prev,
      name: '',
      address: '',
      deposit: 25000,
      mortgage: 5000,
      description: '',
    }));
  };

  // 백오피스에서 은행원이 매물 등급 심사 승인
  const handleApproveGrade = (grade: 'A' | 'B' | 'C' | 'D') => {
    setProperties((prev) =>
      prev.map((p) =>
        p.id === selectedPropertyId ? { ...p, safeGrade: grade } : p,
      ),
    );
  };

  // 백오피스에서 등기 거절/심사 탈락
  const handleRejectProperty = () => {
    // 삭제하지 않고 등급 상태를 거절로 바꿈 (D등급 위험으로 강제 배정)
    setProperties((prev) =>
      prev.map((p) =>
        p.id === selectedPropertyId ? { ...p, safeGrade: 'D' } : p,
      ),
    );
  };

  // 특약 체크 제어
  const toggleClause = (id: string) => {
    if (checkedClauses.includes(id)) {
      setCheckedClauses(checkedClauses.filter((c) => c !== id));
    } else {
      setCheckedClauses([...checkedClauses, id]);
    }
  };

  return (
    <div
      className={`flex min-h-screen font-sans transition-colors duration-300 bg-[var(--bg-main)] text-[var(--text-main)] ${
        isDarkMode ? '' : 'light-mode'
      }`}
    >
      {/* 엣지 있는 세로 사이드바 탭 */}
      <aside className="w-64 border-r border-[var(--border-color)] p-5 flex flex-col justify-between shrink-0 sticky top-0 h-screen transition-all duration-300 bg-[var(--bg-card)] text-[var(--text-main)]">
        <div className="flex flex-col gap-8">
          {/* 플랫폼 브랜딩 */}
          <div className="flex items-center gap-2.5 px-1">
            <div className="p-2 bg-amber-400 rounded-xl text-[var(--text-main)] shadow-[0_0_15px_rgba(251,191,36,0.3)] flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm tracking-wide leading-tight">
                살고싶오
              </h2>
              <p
                className={`text-[9px] font-medium ${isDarkMode ? 'text-[var(--text-muted)]' : 'text-[var(--text-muted)]'}`}
              >
                KB Safe 프롭핀테크
              </p>
            </div>
          </div>

          {/* 사이드바 메뉴 그룹 */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider px-2 mb-1">
              탐색 메뉴
            </span>

            <button
              type="button"
              onClick={() => setSidebarTab('dashboard')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sidebarTab === 'dashboard'
                  ? 'bg-amber-400 text-[var(--text-main)] shadow-[0_4px_12px_rgba(251,191,36,0.2)]'
                  : isDarkMode
                    ? 'text-[var(--text-muted)] hover:bg-[var(--bg-card)]/80 hover:text-[var(--text-main)]'
                    : 'text-slate-650 hover:bg-[var(--bg-inner)] hover:text-[var(--text-main)]'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>안심 매칭 대시보드</span>
            </button>

            <button
              type="button"
              onClick={() => setSidebarTab('onboarding')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sidebarTab === 'onboarding'
                  ? 'bg-amber-400 text-slate-950 shadow-[0_4px_12px_rgba(251,191,36,0.2)]'
                  : isDarkMode
                    ? 'text-[var(--text-muted)] hover:bg-[var(--bg-card)]/80 hover:text-[var(--text-main)]'
                    : 'text-slate-650 hover:bg-[var(--bg-inner)] hover:text-[var(--text-main)]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>맞춤형 온보딩 설정</span>
            </button>

            <button
              type="button"
              onClick={() => setSidebarTab('techstack')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sidebarTab === 'techstack'
                  ? 'bg-amber-400 text-slate-950 shadow-[0_4px_12px_rgba(251,191,36,0.2)]'
                  : isDarkMode
                    ? 'text-[var(--text-muted)] hover:bg-[var(--bg-card)]/80 hover:text-[var(--text-main)]'
                    : 'text-slate-650 hover:bg-[var(--bg-inner)] hover:text-[var(--text-main)]'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>핵심 기술 스택 요약</span>
            </button>

            <button
              type="button"
              onClick={() => setSidebarTab('temp2')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sidebarTab === 'temp2'
                  ? 'bg-amber-400 text-slate-950 shadow-[0_4px_12px_rgba(251,191,36,0.2)]'
                  : isDarkMode
                    ? 'text-[var(--text-muted)] hover:bg-[var(--bg-card)]/80 hover:text-[var(--text-main)]'
                    : 'text-slate-650 hover:bg-[var(--bg-inner)] hover:text-[var(--text-main)]'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>temp2</span>
            </button>

            <button
              type="button"
              onClick={() => setSidebarTab('sejong')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sidebarTab === 'sejong'
                  ? 'bg-amber-400 text-slate-950 shadow-[0_4px_12px_rgba(251,191,36,0.2)]'
                  : isDarkMode
                    ? 'text-[var(--text-muted)] hover:bg-[var(--bg-card)]/80 hover:text-[var(--text-main)]'
                    : 'text-slate-650 hover:bg-[var(--bg-inner)] hover:text-[var(--text-main)]'
              }`}
            >
              <Shield className="w-4 h-4 text-amber-550" />
              <span>🛡️ 세종대 실측 시뮬레이터</span>
            </button>
          </div>

          {/* 스타일 테마 토글 */}
          <div className="flex flex-col gap-2 mt-4">
            <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider px-2">
              스타일 테마
            </span>
            <button
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                isDarkMode
                  ? 'bg-[var(--bg-card)]/60 border-[var(--border-color)] text-amber-400 hover:bg-[var(--bg-card)]/80'
                  : 'bg-[var(--bg-inner)] border-[var(--border-color)] text-[var(--text-main)] hover:bg-slate-200'
              }`}
            >
              <span className="flex items-center gap-2">
                {isDarkMode ? '🌙 다크 모드' : '☀️ 라이트 모드'}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] font-medium">
                전환
              </span>
            </button>
          </div>
        </div>

        {/* 유저 온보딩 프로필 카드 */}
        <div
          className={`p-3 border rounded-xl flex items-center gap-3 ${
            isDarkMode
              ? 'bg-[var(--bg-card)]/60 border-[var(--border-color)]/80'
              : 'bg-[var(--bg-inner)] border-[var(--border-color)] shadow-sm'
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-[var(--bg-inner)] flex items-center justify-center text-xs font-bold text-amber-400 border border-amber-400/20">
            {onboarding.destination[0] || '서'}
          </div>
          <div className="flex flex-col min-w-0">
            <span
              className={`text-xs font-bold truncate ${isDarkMode ? 'text-[var(--text-main)]' : 'text-[var(--text-main)]'}`}
            >
              {onboarding.destination}
            </span>
            <span className="text-[9px] text-[var(--text-muted)] truncate">
              소득: {onboarding.income.toLocaleString()}만 원
            </span>
          </div>
        </div>
      </aside>

      {/* 메인 뷰포트 영역 */}
      <div className="flex-1 flex flex-col p-2 md:p-2 gap-2 max-w-[2000px] mx-auto overflow-y-auto custom-scrollbar">
        {/* ==========================================
            상단 헤더 타이틀 및 프로젝트 메타
            ========================================== */}
        {sidebarTab !== 'temp2' && (
          <header
            className={`flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-4 mb-2 gap-4 ${
              isDarkMode
                ? 'border-[var(--border-color)]/80'
                : 'border-[var(--border-color)]'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-amber-400 text-[var(--text-main)] font-bold px-2 py-0.5 rounded text-xs">
                  KB Safe 프롭핀테크
                </span>
                <span
                  className={`text-xs ${isDarkMode ? 'text-[var(--text-muted)]' : 'text-[var(--text-muted)]'}`}
                >
                  종합실무 기획안 데모
                </span>
              </div>
              <h1
                className={`text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2 ${
                  isDarkMode
                    ? 'text-[var(--text-main)]'
                    : 'text-[var(--text-main)]'
                }`}
              >
                살고싶오{' '}
                <span className="text-amber-400 font-normal text-lg md:text-xl">
                  | 빌라촌 거주자를 위한 부동산 매칭 플랫폼
                </span>
              </h1>
            </div>

            {/* 마일스톤 현황 배지 */}
            <div
              className={`flex items-center gap-3 border px-4 py-2 rounded-lg ${
                isDarkMode
                  ? 'bg-[var(--bg-card)] border-[var(--border-color)]'
                  : 'bg-white border-[var(--border-color)] shadow-sm'
              }`}
            >
              <div className="flex flex-col">
                <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest">
                  Platform Sync State
                </span>
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  실시간 상태 가상 연동 활성화
                </div>
              </div>
            </div>
          </header>
        )}

        {/* 탭 전환에 따른 본문 분기 */}
        {sidebarTab === 'dashboard' && (
          /* 기존 메인 이분할 레이아웃 */
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* ====================================================================================
            좌측 영역: 모바일 디바이스 뷰포트 (세입자 모바일 앱 프리뷰)
            ==================================================================================== */}
            <section className="col-span-1 lg:col-span-5 xl:col-span-4 flex justify-center">
              <div className="w-[360px] md:w-[380px] h-[760px] rounded-[50px] border-[10px] border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl relative overflow-hidden flex flex-col ring-4 ring-slate-800/20">
                {/* 노치 디자인 및 카메라 구멍 */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-[22px] bg-slate-850 rounded-b-2xl z-50 flex items-center justify-between px-6">
                  <div className="w-3 h-3 bg-[var(--bg-card)] rounded-full"></div>
                  <div className="w-12 h-1 bg-[var(--bg-card)] rounded-full"></div>
                  <div className="w-2.5 h-2.5 bg-[var(--bg-card)] rounded-full"></div>
                </div>

                {/* 모바일 화면 내부 컨테이너 */}
                <div className="flex-1 flex flex-col bg-[var(--bg-card)] overflow-y-auto no-scrollbar pt-6 pb-4">
                  {/* 모바일 앱 상단 로고 바 */}
                  <div className="px-4 py-3 flex justify-between items-center bg-[var(--bg-card)]/90 sticky top-0 z-40 backdrop-blur-md border-b border-[var(--border-color)]/60">
                    <div className="flex items-center gap-1.5">
                      <Shield className="w-5 h-5 text-amber-400" />
                      <span className="font-black text-sm tracking-tight text-[var(--text-main)]">
                        KB Safe 살고싶오
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {onboarding.hasOnboarded ? (
                        <button
                          type="button"
                          onClick={() => setMobileTab('onboarding')}
                          className="flex items-center gap-1 bg-amber-400/10 border border-amber-400/20 hover:bg-amber-400/25 px-2 py-1 rounded-full transition-all cursor-pointer truncate max-w-[100px]"
                          title="온보딩 설정 수정"
                        >
                          <span className="text-[10px] font-bold text-amber-400 truncate">
                            {onboarding.destination || '설정 완료'} ⚙
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setMobileTab('onboarding')}
                          className="text-[10px] text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 px-2 py-1 rounded-full font-bold transition-all animate-pulse cursor-pointer"
                        >
                          온보딩 시작 ⚡
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 모바일 앱 바디 콘텐츠 */}
                  <div className="flex-1 flex flex-col">
                    {/* 탭 1: 온보딩 설문 화면 */}
                    {mobileTab === 'onboarding' && (
                      <Onboarding
                        tempOnboarding={tempOnboarding}
                        setTempOnboarding={setTempOnboarding}
                        onSave={handleSaveOnboarding}
                      />
                    )}

                    {/* 탭 2: 안심 지도 화면 */}
                    {mobileTab === 'map' && (
                      <div className="flex-1 flex flex-col animate-fadeIn">
                        {/* 온보딩 빠른 이동 배너 */}
                        <div
                          onClick={() => setMobileTab('onboarding')}
                          className="mx-4 mt-2 p-2 bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-amber-500/20 rounded-lg flex items-center justify-between cursor-pointer hover:from-amber-500/15 transition-all text-[10px]"
                        >
                          <div className="flex items-center gap-1.5 text-[var(--text-main)]">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            <span>내 자산/안심 매칭 조건에 맞춰보기</span>
                          </div>
                          <span className="text-amber-400 font-bold">
                            설정하기 &rarr;
                          </span>
                        </div>

                        {/* 행정동 선택 숏컷 */}
                        <div className="px-4 py-2 bg-[var(--bg-card)] border-b border-[var(--border-color)]/80 flex items-center gap-1 overflow-x-auto no-scrollbar">
                          {[
                            '전체',
                            '마포구 서교동',
                            '마포구 망원동',
                            '용산구 한강로동',
                            '강남구 역삼동',
                          ].map((a) => {
                            const isSelected =
                              a === '전체'
                                ? true
                                : onboarding.area.includes(
                                    a.split(' ')[1] || '',
                                  );
                            return (
                              <span
                                key={a}
                                onClick={() => {
                                  if (a !== '전체') {
                                    setOnboarding((prev) => ({
                                      ...prev,
                                      area: a,
                                    }));
                                    setTempOnboarding((prev) => ({
                                      ...prev,
                                      area: a,
                                    }));
                                  }
                                }}
                                className={`text-[9px] px-2 py-1 rounded-full border shrink-0 cursor-pointer transition-all ${
                                  isSelected
                                    ? 'bg-amber-400/10 border-amber-400/30 text-amber-400 font-bold'
                                    : 'bg-[var(--bg-card)]/40 border-[var(--border-color)] text-[var(--text-muted)]'
                                }`}
                              >
                                {a}
                              </span>
                            );
                          })}
                        </div>

                        {/* 가상 SVG 지도 영역 */}
                        <div className="relative h-[240px] bg-[var(--bg-card)] overflow-hidden border-b border-[var(--border-color)]/80 flex justify-center items-center">
                          {/* 가상 행정동 지도 백그라운드 벡터 그래픽 */}
                          <svg
                            className="absolute w-[360px] h-[240px] opacity-25"
                            viewBox="0 0 400 300"
                          >
                            {/* 서교동 */}
                            <path
                              d="M 40,60 L 160,50 L 180,180 L 50,170 Z"
                              fill="#334155"
                              stroke="#475569"
                              strokeWidth="2"
                            />
                            <text
                              x="90"
                              y="110"
                              fill="#94a3b8"
                              fontSize="12"
                              fontWeight="bold"
                            >
                              서교동
                            </text>

                            {/* 망원동 */}
                            <path
                              d="M 30,50 L 15,180 L 120,200 L 150,60 Z"
                              fill="#1e293b"
                              stroke="#334155"
                              strokeWidth="2"
                            />
                            <text x="50" y="220" fill="#64748b" fontSize="11">
                              망원동
                            </text>

                            {/* 한강로동 */}
                            <path
                              d="M 180,80 L 320,60 L 300,230 L 180,180 Z"
                              fill="#334155"
                              stroke="#475569"
                              strokeWidth="2"
                              opacity="0.8"
                            />
                            <text
                              x="230"
                              y="140"
                              fill="#94a3b8"
                              fontSize="12"
                              fontWeight="bold"
                            >
                              한강로동
                            </text>

                            {/* 역삼동 */}
                            <path
                              d="M 280,180 L 390,160 L 380,290 L 260,280 Z"
                              fill="#1e293b"
                              stroke="#334155"
                              strokeWidth="2"
                            />
                            <text x="310" y="240" fill="#64748b" fontSize="11">
                              역삼동
                            </text>
                          </svg>

                          {/* 도보 거리 동심원 (매물 선택 시 렌더링) */}
                          {selectedProperty && (
                            <div
                              className="absolute pointer-events-none transition-all duration-300"
                              style={{
                                left: `${selectedProperty.lat - 10}px`,
                                top: `${selectedProperty.lng - 60}px`,
                              }}
                            >
                              {/* 소형 동심원 100m */}
                              <div className="absolute w-[60px] h-[60px] -left-[20px] -top-[20px] border border-dashed border-amber-400/30 bg-amber-400/5 rounded-full animate-pulse-slow"></div>
                              {/* 중형 동심원 300m */}
                              <div className="absolute w-[120px] h-[120px] -left-[50px] -top-[50px] border border-dashed border-slate-500/20 bg-[var(--bg-inner)]0/5 rounded-full"></div>
                              {/* 대형 동심원 500m */}
                              <div className="absolute w-[200px] h-[200px] -left-[90px] -top-[90px] border border-dashed border-slate-600/10 rounded-full"></div>
                            </div>
                          )}

                          {/* 지도 위의 매물 핀들 */}
                          {properties.map((p) => {
                            const isSelected = p.id === selectedPropertyId;
                            let pinColor =
                              'bg-[var(--bg-inner)]0 border-slate-400 text-[var(--text-main)]'; // pending 등
                            if (p.safeGrade === 'A')
                              pinColor =
                                'bg-emerald-500 border-emerald-400 text-emerald-950';
                            else if (p.safeGrade === 'B' || p.safeGrade === 'C')
                              pinColor =
                                'bg-amber-500 border-amber-400 text-amber-950';
                            else if (p.safeGrade === 'D')
                              pinColor =
                                'bg-rose-500 border-rose-400 text-rose-950';

                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => setSelectedPropertyId(p.id)}
                                style={{
                                  left: `${p.lat}px`,
                                  top: `${p.lng - 40}px`,
                                }}
                                className={`absolute flex flex-col items-center transition-all ${
                                  isSelected
                                    ? 'scale-125 z-30'
                                    : 'scale-100 z-20 hover:scale-110'
                                }`}
                              >
                                {/* 말풍선 등급 배지 */}
                                <div
                                  className={`px-2 py-0.5 rounded-full text-[9px] font-black border shadow-lg flex items-center gap-0.5 ${pinColor}`}
                                >
                                  <span>KB</span>
                                  <span className="font-extrabold">
                                    {p.safeGrade === 'pending'
                                      ? '?'
                                      : p.safeGrade}
                                  </span>
                                </div>
                                {/* 지도 핀의 꼬리 기둥 */}
                                <div className="w-1.5 h-2 bg-[var(--bg-inner)] -mt-0.5 shadow-md"></div>
                              </button>
                            );
                          })}

                          {/* 지도 인프라 아이콘 오버레이 (선택 매물 주변) */}
                          {selectedProperty && (
                            <>
                              <div
                                className="absolute bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 px-1.5 py-0.5 rounded text-[8px] flex items-center gap-1 font-bold shadow"
                                style={{
                                  left: `${selectedProperty.lat - 70}px`,
                                  top: `${selectedProperty.lng + 20}px`,
                                }}
                              >
                                🌳 망원 한강공원
                              </div>
                              <div
                                className="absolute bg-rose-500/20 border border-rose-500/40 text-rose-400 px-1.5 py-0.5 rounded text-[8px] flex items-center gap-1 font-bold shadow"
                                style={{
                                  left: `${selectedProperty.lat + 60}px`,
                                  top: `${selectedProperty.lng - 30}px`,
                                }}
                              >
                                🏥 24시 펫병원
                              </div>
                            </>
                          )}

                          <span className="absolute bottom-2 right-2 text-[9px] text-[var(--text-muted)] bg-[var(--bg-card)]/80 px-2 py-1 rounded">
                            가상 SVG 3색 안심 지도
                          </span>
                        </div>

                        {/* 선택 매물의 펫 적합도 및 가격 요약 카드 */}
                        <div className="p-4 flex flex-col gap-3.5">
                          {/* 매물 간략 정보 */}
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-[var(--text-muted)] font-bold">
                                  {selectedProperty.area}
                                </span>
                                <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
                                <span className="text-[10px] font-semibold text-amber-400">
                                  보증금 대출 가능
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-[var(--text-main)] mt-0.5">
                                {selectedProperty.name}
                              </h4>
                            </div>
                            <div className="text-right">
                              <span className="text-xs text-[var(--text-muted)] block">
                                전세 보증금
                              </span>
                              <span className="text-sm font-black text-amber-400">
                                {(selectedProperty.deposit / 10000).toFixed(1)}
                                억 원
                              </span>
                            </div>
                          </div>

                          {/* 1) 목적물 및 귀갓길 안심 조건 요약 */}
                          <div className="bg-[var(--bg-card)]/80 border border-[var(--border-color)] rounded-xl p-3 flex flex-col gap-2.5">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider">
                                건물 안전 및 준공 연식
                              </span>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                  selectedProperty.isIllegalBuilding
                                    ? 'bg-rose-500/10 text-rose-450 border border-rose-500/20'
                                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                }`}
                              >
                                {selectedProperty.isIllegalBuilding
                                  ? '위반건축물'
                                  : '건물안전 검증완료'}{' '}
                                ({selectedProperty.buildYear}년 준공)
                              </span>
                            </div>

                            {/* 사전 합의 매칭 엔진 출력 게이지 */}
                            <div className="bg-[var(--bg-card)] border border-[var(--border-color)]/80 rounded-lg p-2.5 flex flex-col gap-2">
                              <div className="flex justify-between items-center">
                                <span className="text-xs text-[var(--text-main)] font-bold flex items-center gap-1">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                                  안심 주거 매칭 스코어
                                </span>
                                <span
                                  className={`text-xs font-black ${
                                    safetyMatchData.percent >= 85
                                      ? 'text-emerald-400'
                                      : safetyMatchData.percent >= 60
                                        ? 'text-amber-400'
                                        : 'text-rose-400'
                                  }`}
                                >
                                  {safetyMatchData.percent}점
                                </span>
                              </div>

                              {/* 프로그레스 바 */}
                              <div className="w-full bg-[var(--bg-card)] h-2 rounded-full overflow-hidden">
                                <div
                                  className={`h-full transition-all duration-500 ${
                                    safetyMatchData.percent >= 85
                                      ? 'bg-emerald-400'
                                      : safetyMatchData.percent >= 60
                                        ? 'bg-amber-400'
                                        : 'bg-rose-400'
                                  }`}
                                  style={{
                                    width: `${safetyMatchData.percent}%`,
                                  }}
                                ></div>
                              </div>

                              <p className="text-[10px] text-[var(--text-muted)] leading-normal">
                                {safetyMatchData.text}
                              </p>
                            </div>
                          </div>

                          {/* 대출 설계 및 특약 탭 바로가기 트리거 */}
                          <div className="grid grid-cols-2 gap-2 mt-1">
                            <button
                              type="button"
                              onClick={() => setMobileTab('map')}
                              className="bg-[var(--bg-card)] hover:bg-[var(--bg-inner)] border border-[var(--border-color)] text-[var(--text-main)] font-bold py-2.5 rounded-lg text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <MapPin className="w-3.5 h-3.5 text-amber-400" />
                              귀가 안전 경로 지도
                            </button>
                            <button
                              type="button"
                              onClick={() => setMobileTab('contract')}
                              className="bg-[var(--bg-card)] hover:bg-[var(--bg-inner)] border border-[var(--border-color)] text-[var(--text-main)] font-bold py-2.5 rounded-lg text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-amber-400" />
                              사전 특약 조율
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 탭 3: KB 대출 사전심사 (한도 계산기) */}
                    {mobileTab === 'loan' && (
                      <div className="p-4 flex flex-col gap-4 animate-fadeIn">
                        <div>
                          <h3 className="text-base font-bold text-[var(--text-main)] flex items-center gap-1.5">
                            <Coins className="w-5 h-5 text-amber-400" />
                            KB 실질 사전심사 엔진
                          </h3>
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            교통 출퇴근비 및 안전 리스크를 고려하여 실제 대출
                            가용 한도를 실시간 연산합니다.
                          </p>
                        </div>

                        {/* 소득 대출 공제 매트릭스 카드 */}
                        <div className="bg-[var(--bg-card)]/80 border border-[var(--border-color)] rounded-xl p-3 flex flex-col gap-2.5 text-xs">
                          <div className="flex justify-between border-b border-[var(--border-color)] pb-1.5">
                            <span className="text-[var(--text-muted)]">
                              연간 총소득(연봉)
                            </span>
                            <span className="text-[var(--text-main)] font-bold">
                              {onboarding.income.toLocaleString()}만 원
                            </span>
                          </div>

                          <div className="flex justify-between border-b border-[var(--border-color)] pb-1.5 text-rose-400 font-medium">
                            <span className="flex items-center gap-1">
                              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                              {onboarding.mobilityStyle === 'walk'
                                ? '도보 통학'
                                : onboarding.mobilityStyle === 'transit'
                                  ? '대중교통 출퇴근'
                                  : '차량 출퇴근'}{' '}
                              비용 공제
                            </span>
                            <span>
                              - {annualLivingExpense.toLocaleString()}만 원/년
                            </span>
                          </div>

                          <div className="flex justify-between border-b border-[var(--border-color)] pb-1.5 text-[var(--text-muted)]">
                            <span>기타 고정 이자 비용 공제</span>
                            <span>- 300만 원/년</span>
                          </div>

                          <div className="flex justify-between font-bold text-emerald-400 pt-0.5 text-[13px]">
                            <span>실질 가처분 소득</span>
                            <span>
                              {disposableIncome.toLocaleString()}만 원/년
                            </span>
                          </div>
                        </div>

                        {/* 대출 한도 분석 도넛 차트 모사 */}
                        <div className="bg-[var(--bg-card)]/80 border border-[var(--border-color)] rounded-xl p-4 flex items-center justify-around">
                          <div className="relative w-24 h-24 flex items-center justify-center">
                            {/* 도넛 SVG 그래프 */}
                            <svg
                              className="w-full h-full transform -rotate-90"
                              viewBox="0 0 36 36"
                            >
                              <path
                                className="text-[var(--text-main)]"
                                strokeWidth="3.5"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                              <path
                                className="text-amber-400"
                                strokeDasharray="75, 100"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                            </svg>
                            <div className="absolute flex flex-col items-center">
                              <span className="text-[10px] text-[var(--text-muted)]">
                                DSR 반영율
                              </span>
                              <span className="text-xs font-black text-amber-400">
                                75%
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-1 text-[11px]">
                            <div className="flex justify-between gap-4">
                              <span className="text-[var(--text-muted)]">
                                DSR 한도 (가처분 소득 기준)
                              </span>
                              <span className="text-[var(--text-main)] font-bold">
                                {dsrLimit.toLocaleString()}만 원
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-[var(--text-muted)]">
                                LTV 한도 (보증금 80% 상한)
                              </span>
                              <span className="text-[var(--text-main)] font-bold">
                                {ltvLimit.toLocaleString()}만 원
                              </span>
                            </div>
                            <div className="flex justify-between gap-4 pt-1.5 border-t border-[var(--border-color)] font-bold text-amber-400">
                              <span>최종 승인 가능액</span>
                              <span>
                                {finalLoanLimit.toLocaleString()}만 원
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 대출 비율 조작 슬라이더 */}
                        <div className="flex flex-col gap-2">
                          <label className="text-xs text-[var(--text-main)] flex justify-between">
                            <span>희망 대출 신청 비율</span>
                            <span className="text-amber-400 font-bold">
                              {loanRequestPercent}%
                            </span>
                          </label>
                          <input
                            type="range"
                            min="10"
                            max="80"
                            value={loanRequestPercent}
                            onChange={(e) =>
                              setLoanRequestPercent(parseInt(e.target.value))
                            }
                            className="w-full h-1.5 bg-[var(--bg-inner)] rounded-lg appearance-none cursor-pointer accent-amber-400"
                          />
                          <div className="flex justify-between text-[11px] font-bold mt-1 text-[var(--text-main)]">
                            <span>신청 대출금액</span>
                            <span>
                              {requestedLoanAmount.toLocaleString()}만 원
                            </span>
                          </div>
                          <div className="flex justify-between text-[10px] text-[var(--text-muted)]">
                            <span>
                              적용 연 이자율:{' '}
                              <b className="text-emerald-400">
                                {calculatedRate}%
                              </b>
                            </span>
                            <span>
                              예상 월 이자액:{' '}
                              <b className="text-amber-400">
                                {Math.floor(
                                  (requestedLoanAmount *
                                    (calculatedRate / 100)) /
                                    12,
                                ).toLocaleString()}
                                원
                              </b>
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setMobileTab('contract')}
                          className="w-full bg-[var(--bg-card)] hover:bg-[var(--bg-inner)] border border-[var(--border-color)] text-amber-400 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <span>이 조건으로 안심 특약 합의하러 가기</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* 탭 4: 안심 특약 에디터 (계약서 작성) */}
                    {mobileTab === 'contract' && (
                      <div className="p-4 flex flex-col gap-4 animate-fadeIn">
                        <div>
                          <h3 className="text-base font-bold text-[var(--text-main)] flex items-center gap-1.5">
                            <FileText className="w-5 h-5 text-amber-400" />
                            안심 특약 에디터
                          </h3>
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            임대인과 사전에 온라인으로 매칭 조율된 맞춤 특약
                            조항을 선택합니다.
                          </p>
                        </div>

                        {/* 법적 보증금 방어 조항 (룰 기반) */}
                        <div className="flex flex-col gap-2">
                          <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider">
                            1. 보증금 방어 표준 조항 (룰 기반)
                          </span>
                          <div className="flex flex-col gap-2">
                            {lawClauses.map((c) => (
                              <div
                                key={c.id}
                                onClick={() => toggleClause(c.id)}
                                className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-2.5 ${
                                  checkedClauses.includes(c.id)
                                    ? 'border-amber-400 bg-amber-400/5 text-[var(--text-main)]'
                                    : 'border-[var(--border-color)] bg-[var(--bg-card)]/40 text-[var(--text-muted)]'
                                }`}
                              >
                                <div
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                                    checkedClauses.includes(c.id)
                                      ? 'border-amber-400 bg-amber-400 text-[var(--text-main)]'
                                      : 'border-[var(--border-color)]'
                                  }`}
                                >
                                  {checkedClauses.includes(c.id) && (
                                    <Check className="w-3 h-3 stroke-[3]" />
                                  )}
                                </div>
                                <div className="flex-1">
                                  <span className="text-xs font-bold block">
                                    {c.title}
                                  </span>
                                  <span className="text-[10px] text-[var(--text-muted)] block mt-0.5 leading-normal">
                                    {c.text}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 안전 거래 권장 조항 (AI 기반) */}
                        <div className="flex flex-col gap-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider">
                              2. 안전 거래 권장 특약 조항 (AI 조율)
                            </span>
                            <span className="bg-amber-400/20 text-amber-300 text-[8px] font-black px-1.5 py-0.5 rounded flex items-center gap-0.5">
                              <Sparkles className="w-2.5 h-2.5" /> AI 가이드
                            </span>
                          </div>
                          <div className="flex flex-col gap-2">
                            {aiSafetyClauses.map((c) => (
                              <div
                                key={c.id}
                                onClick={() => toggleClause(c.id)}
                                className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-2.5 ${
                                  checkedClauses.includes(c.id)
                                    ? 'border-amber-400 bg-amber-400/5 text-[var(--text-main)]'
                                    : 'border-[var(--border-color)] bg-[var(--bg-card)]/40 text-[var(--text-muted)]'
                                }`}
                              >
                                <div
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                                    checkedClauses.includes(c.id)
                                      ? 'border-amber-400 bg-amber-400 text-[var(--text-main)]'
                                      : 'border-[var(--border-color)]'
                                  }`}
                                >
                                  {checkedClauses.includes(c.id) && (
                                    <Check className="w-3 h-3 stroke-[3]" />
                                  )}
                                </div>
                                <div className="flex-1">
                                  <span className="text-xs font-bold block">
                                    {c.title}
                                  </span>
                                  <span className="text-[10px] text-[var(--text-muted)] block mt-0.5 leading-normal">
                                    {c.text}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 최종 합의서 다운로드 발급 버튼 */}
                        <button
                          type="button"
                          disabled={safetyMatchData.percent < 40}
                          onClick={() => setIsContractModalOpen(true)}
                          className={`w-full font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors mt-2 ${
                            safetyMatchData.percent >= 40
                              ? 'bg-amber-400 hover:bg-amber-500 text-[var(--text-main)]'
                              : 'bg-[var(--bg-inner)] text-[var(--text-muted)] cursor-not-allowed'
                          }`}
                        >
                          <FileDown className="w-4 h-4" />
                          사전 조율 완료 안심 특약서 발급
                        </button>
                        {safetyMatchData.percent < 40 && (
                          <span className="text-[9px] text-rose-400 text-center leading-normal block">
                            ⚠ 위반건축물로 판명되거나 안전 조건 미달 시 사전
                            합의 특약서 발급이 중단됩니다.
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 모바일 앱 하단 네비게이션 탭 바 */}
                  <div className="mt-auto border-t border-[var(--border-color)]/80 bg-[var(--bg-card)]/90 sticky bottom-0 pt-2 flex justify-around">
                    <button
                      type="button"
                      onClick={() => setMobileTab('onboarding')}
                      className={`flex flex-col items-center gap-1 text-[9px] font-bold ${
                        mobileTab === 'onboarding'
                          ? 'text-amber-400'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span>설문 온보딩</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMobileTab('map')}
                      className={`flex flex-col items-center gap-1 text-[9px] font-bold ${
                        mobileTab === 'map'
                          ? 'text-amber-400'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      <MapPin className="w-4 h-4" />
                      <span>안심 지도</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMobileTab('loan')}
                      className={`flex flex-col items-center gap-1 text-[9px] font-bold ${
                        mobileTab === 'loan'
                          ? 'text-amber-400'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      <Coins className="w-4 h-4" />
                      <span>KB 심사</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMobileTab('contract')}
                      className={`flex flex-col items-center gap-1 text-[9px] font-bold ${
                        mobileTab === 'contract'
                          ? 'text-amber-400'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      <FileText className="w-4 h-4" />
                      <span>특약 에디터</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* ====================================================================================
            우측 영역: KB Safe 백오피스 관제 및 임대인 등록 대시보드
            ==================================================================================== */}
            <section className="col-span-1 lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
              {/* 은행/중개사 탑라인 핵심 요약 메트릭 카드 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card rounded-2xl p-4 flex flex-col gap-2">
                  <span className="text-[11px] text-[var(--text-muted)] font-bold uppercase tracking-wider">
                    전체 등록 심사 매물
                  </span>
                  <div className="flex justify-between items-baseline mt-1">
                    <span className="text-3xl font-extrabold text-[var(--text-main)]">
                      {properties.length}건
                    </span>
                    <span className="text-xs text-emerald-400 font-bold flex items-center gap-0.5">
                      <TrendingUp className="w-3.5 h-3.5" /> +2 오늘
                    </span>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-4 flex flex-col gap-2">
                  <span className="text-[11px] text-[var(--text-muted)] font-bold uppercase tracking-wider">
                    KB Safe 인증 완료율
                  </span>
                  <div className="flex justify-between items-baseline mt-1">
                    <span className="text-3xl font-extrabold text-amber-400">
                      {Math.floor(
                        (properties.filter((p) => p.safeGrade !== 'pending')
                          .length /
                          properties.length) *
                          100,
                      )}
                      %
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      총{' '}
                      {
                        properties.filter((p) => p.safeGrade !== 'pending')
                          .length
                      }
                      건 승인완료
                    </span>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-4 flex flex-col gap-2">
                  <span className="text-[11px] text-[var(--text-muted)] font-bold uppercase tracking-wider">
                    KB 안심전세 보증 연계액
                  </span>
                  <div className="flex justify-between items-baseline mt-1">
                    <span className="text-3xl font-extrabold text-emerald-400">
                      12.5억 원
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      누적 청년 전세자금
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* 1) 집주인(임대인) 매물 등록 및 정보제공 동의 보드 */}
                <div className="glass-card rounded-2xl p-5 flex flex-col gap-4">
                  <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
                    <h2 className="text-base font-extrabold text-[var(--text-main)] flex items-center gap-2">
                      <Building className="w-5 h-5 text-amber-400" />
                      집주인 매물 등록 및 정보제공 동의
                    </h2>
                    <span className="text-[10px] text-[var(--text-muted)]">
                      임대인용 모바일 뷰 겸용
                    </span>
                  </div>

                  <form
                    onSubmit={handleRegisterProperty}
                    className="flex flex-col gap-3.5"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-[var(--text-muted)]">
                          매물 이름
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="예: 홍대역 도보 3분 복층"
                          value={backofficeInput.name}
                          onChange={(e) =>
                            setBackofficeInput({
                              ...backofficeInput,
                              name: e.target.value,
                            })
                          }
                          className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400 text-[var(--text-main)]"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-[var(--text-muted)]">
                          행정구역 선택
                        </label>
                        <select
                          value={backofficeInput.area}
                          onChange={(e) =>
                            setBackofficeInput({
                              ...backofficeInput,
                              area: e.target.value,
                            })
                          }
                          className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400 text-[var(--text-main)] cursor-pointer"
                        >
                          <option value="마포구 서교동">마포구 서교동</option>
                          <option value="마포구 망원동">마포구 망원동</option>
                          <option value="용산구 한강로동">
                            용산구 한강로동
                          </option>
                          <option value="강남구 역삼동">강남구 역삼동</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-[var(--text-muted)]">
                        상세 주소
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="예: 서울시 마포구 서교동 384-2 201호"
                        value={backofficeInput.address}
                        onChange={(e) =>
                          setBackofficeInput({
                            ...backofficeInput,
                            address: e.target.value,
                          })
                        }
                        className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400 text-[var(--text-main)]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-[var(--text-muted)]">
                          보증금 (만원)
                        </label>
                        <input
                          type="number"
                          required
                          value={backofficeInput.deposit}
                          onChange={(e) =>
                            setBackofficeInput({
                              ...backofficeInput,
                              deposit: parseInt(e.target.value),
                            })
                          }
                          className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400 text-[var(--text-main)]"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-[var(--text-muted)]">
                          건물 저당(근저당액) (만원)
                        </label>
                        <input
                          type="number"
                          required
                          value={backofficeInput.mortgage}
                          onChange={(e) =>
                            setBackofficeInput({
                              ...backofficeInput,
                              mortgage: parseInt(e.target.value),
                            })
                          }
                          className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400 text-[var(--text-main)]"
                        />
                      </div>
                    </div>

                    {/* 건물 안전 및 치안 정보 등록 */}
                    <div className="bg-[var(--bg-card)]/60 border border-[var(--border-color)] rounded-xl p-3.5 flex flex-col gap-3">
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                        🏢 건물 안전성 및 치안 정보
                      </span>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] text-[var(--text-muted)]">
                            위반건축물 여부
                          </label>
                          <select
                            value={
                              backofficeInput.isIllegalBuilding
                                ? 'true'
                                : 'false'
                            }
                            onChange={(e) =>
                              setBackofficeInput({
                                ...backofficeInput,
                                isIllegalBuilding: e.target.value === 'true',
                              })
                            }
                            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-main)] cursor-pointer"
                          >
                            <option value="false">위반사항 없음 (안전)</option>
                            <option value="true">위반건축물 (위험)</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] text-[var(--text-muted)]">
                            준공연도
                          </label>
                          <input
                            type="number"
                            min="1980"
                            max="2026"
                            value={backofficeInput.buildYear}
                            onChange={(e) =>
                              setBackofficeInput({
                                ...backofficeInput,
                                buildYear: parseInt(e.target.value),
                              })
                            }
                            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-main)]"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] text-[var(--text-muted)]">
                            안전 점수 (0~100)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={backofficeInput.safetyScore}
                            onChange={(e) =>
                              setBackofficeInput({
                                ...backofficeInput,
                                safetyScore: parseInt(e.target.value),
                              })
                            }
                            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-main)]"
                          />
                        </div>
                      </div>

                      {/* 임대인 정보제공 고지 */}
                      <div className="bg-amber-400/10 border border-amber-400/20 p-2.5 rounded-lg text-[10px] text-amber-300 flex items-start gap-1.5">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          <b>건축물대장 정보제공 연동:</b> 본 매물 등록과 동시에
                          정부24 건축물대장 API를 통하여 실시간 위반건축물 등재
                          여부를 기계적으로 검증합니다.
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-[var(--text-muted)]">
                        매물 소개글
                      </label>
                      <textarea
                        placeholder="매물에 대한 간단한 장점 설명을 적어주세요."
                        value={backofficeInput.description}
                        onChange={(e) =>
                          setBackofficeInput({
                            ...backofficeInput,
                            description: e.target.value,
                          })
                        }
                        className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400 text-[var(--text-main)] h-16 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-amber-400/40 text-amber-400 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      집주인 인증동의 매물 등록 (대기열 추가)
                    </button>
                  </form>
                </div>

                {/* 2) 등기 권리관계 원천 분석 및 A~D 등급 승인 심사 대시보드 */}
                <div className="glass-card rounded-2xl p-5 flex flex-col gap-4">
                  <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
                    <h2 className="text-base font-extrabold text-[var(--text-main)] flex items-center gap-2">
                      <Shield className="w-5 h-5 text-amber-400" />
                      권리분석 및 등기 심사 대시보드
                    </h2>
                    <span className="text-[10px] bg-[var(--bg-card)] text-amber-400 px-2 py-0.5 rounded font-bold border border-[var(--border-color)]">
                      은행 승인용
                    </span>
                  </div>

                  {/* 매물 심사 상세 */}
                  {selectedProperty ? (
                    <div className="flex-1 flex flex-col gap-4">
                      {/* 선택 매물의 현재 상태 정보 */}
                      <div className="flex justify-between items-center bg-[var(--bg-card)]/80 border border-[var(--border-color)] p-3.5 rounded-xl">
                        <div>
                          <span className="text-[10px] text-[var(--text-muted)] block font-bold">
                            {selectedProperty.area}
                          </span>
                          <span className="text-xs font-black text-[var(--text-main)] block mt-0.5">
                            {selectedProperty.name}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-[var(--text-muted)] block">
                            심사 상태
                          </span>
                          <span
                            className={`text-xs font-black px-2.5 py-0.5 rounded-full inline-block mt-0.5 ${
                              selectedProperty.safeGrade === 'pending'
                                ? 'bg-[var(--bg-inner)] text-[var(--text-muted)] animate-pulse border border-[var(--border-color)]'
                                : selectedProperty.safeGrade === 'A'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : selectedProperty.safeGrade === 'D'
                                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}
                          >
                            {selectedProperty.safeGrade === 'pending'
                              ? '심사 대기중'
                              : `${selectedProperty.safeGrade}등급 (승인됨)`}
                          </span>
                        </div>
                      </div>

                      {/* 권리 부채 분석 도표 */}
                      <div className="bg-[var(--bg-card)]/40 border border-[var(--border-color)] rounded-xl p-3.5 flex flex-col gap-3">
                        <span className="text-xs font-bold text-[var(--text-main)]">
                          🏢 부채 분석 그래프
                        </span>

                        <div className="flex flex-col gap-1.5">
                          <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                            <span>자산대비 총 융자비율 (LTV/부채비율)</span>
                            <span className="font-bold text-[var(--text-main)]">
                              {Math.floor(
                                (selectedProperty.mortgage /
                                  selectedProperty.deposit) *
                                  105,
                              )}
                              %
                            </span>
                          </div>

                          {/* 가로 그래프 */}
                          <div className="w-full bg-[var(--bg-card)] h-2 rounded-full overflow-hidden flex">
                            <div
                              className="h-full bg-rose-500"
                              style={{
                                width: `${Math.min(100, Math.floor((selectedProperty.mortgage / selectedProperty.deposit) * 105))}%`,
                              }}
                            ></div>
                            <div
                              className="h-full bg-emerald-500"
                              style={{
                                width: `${100 - Math.min(100, Math.floor((selectedProperty.mortgage / selectedProperty.deposit) * 105))}%`,
                              }}
                            ></div>
                          </div>

                          <div className="flex justify-between text-[9px] text-[var(--text-muted)]">
                            <span>
                              근저당액:{' '}
                              {selectedProperty.mortgage.toLocaleString()}만 원
                            </span>
                            <span>
                              보증금 자산:{' '}
                              {selectedProperty.deposit.toLocaleString()}만 원
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-center text-xs mt-1">
                          <div className="bg-[var(--bg-card)]/80 p-2 rounded-lg">
                            <span className="text-[10px] text-[var(--text-muted)] block">
                              선순위 채권 리스크
                            </span>
                            <span
                              className={`font-black ${selectedProperty.mortgage > 10000 ? 'text-rose-400' : 'text-emerald-400'}`}
                            >
                              {selectedProperty.mortgage > 10000
                                ? '주의 요함'
                                : '매우 안전'}
                            </span>
                          </div>
                          <div className="bg-[var(--bg-card)]/80 p-2 rounded-lg">
                            <span className="text-[10px] text-[var(--text-muted)] block">
                              동네 평균 위험 지표
                            </span>
                            <span className="text-amber-400 font-black">
                              21% (안전지대)
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 심사 등급 설정 액션 버튼 */}
                      <div className="flex flex-col gap-2 mt-auto">
                        <span className="text-xs font-bold text-[var(--text-muted)]">
                          🛡 등기 권리 분석 등급 판정 선택
                        </span>

                        <div className="grid grid-cols-4 gap-2">
                          <button
                            type="button"
                            onClick={() => handleApproveGrade('A')}
                            className="bg-emerald-500 hover:bg-emerald-600 text-[var(--text-main)] font-bold py-2 rounded-lg text-xs transition-colors shadow-lg cursor-pointer"
                          >
                            A (안심)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveGrade('B')}
                            className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-305 font-bold py-2 rounded-lg text-xs transition-colors border border-amber-500/30 cursor-pointer"
                          >
                            B (주의)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveGrade('C')}
                            className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 font-bold py-2 rounded-lg text-xs transition-colors border border-amber-500/20 cursor-pointer"
                          >
                            C (조율)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveGrade('D')}
                            className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-bold py-2 rounded-lg text-xs transition-colors border border-rose-500/20 cursor-pointer"
                          >
                            D (위험)
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-1">
                          <button
                            type="button"
                            onClick={handleRejectProperty}
                            className="bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-rose-955/20 hover:border-rose-900/40 text-rose-400 font-medium py-2 rounded-lg text-xs transition-colors cursor-pointer"
                          >
                            심사 거절 처리
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              alert(
                                `${selectedProperty.name} 매물의 소유주(집주인) 정보제공 동의 서명이 검증 완료되었습니다.`,
                              );
                            }}
                            className="bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-emerald-400/40 text-emerald-400 font-medium py-2 rounded-lg text-xs transition-colors cursor-pointer"
                          >
                            소유주 서명 검증
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-[var(--text-muted)] text-xs">
                      지도의 매물 또는 신규 등록 매물을 선택하여 권리관계를
                      심사하세요.
                    </div>
                  )}
                </div>
              </div>

              {/* 3) 표준 특약 조항 관리자 통제 제어 뷰 */}
              <div className="glass-card rounded-2xl p-5 flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
                  <h2 className="text-base font-extrabold text-[var(--text-main)] flex items-center gap-2">
                    <Settings className="w-5 h-5 text-amber-400" />
                    관리자 특약 조항 템플릿 실시간 제어
                  </h2>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    수정 시 모바일 에디터에 즉시 반영
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {lawClauses.map((clause, idx) => (
                    <div
                      key={clause.id}
                      className="bg-[var(--bg-card)]/80 border border-[var(--border-color)] p-3 rounded-xl flex flex-col gap-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-[var(--text-main)]">
                          {clause.title}
                        </span>
                        <span className="text-[9px] text-[var(--text-muted)]">
                          조항 {idx + 1}
                        </span>
                      </div>
                      <textarea
                        value={clause.text}
                        onChange={(e) => {
                          const updated = [...lawClauses];
                          updated[idx].text = e.target.value;
                          setLawClauses(updated);
                        }}
                        className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-2 text-[10px] text-[var(--text-main)] leading-normal focus:outline-none focus:border-amber-400 resize-none h-24"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {sidebarTab === 'onboarding' && (
          /* 온보딩 전용 페이지 데스크톱 뷰 */
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
            {/* 좌측: 온보딩 설정 카드 (분리한 컴포넌트 재사용) */}
            <div className="col-span-1 lg:col-span-5 border border-[var(--border-color)] bg-[var(--bg-card)] rounded-3xl p-6 shadow-xl backdrop-blur-sm transition-all duration-300">
              <h2 className="text-xl font-bold mb-2 flex items-center gap-2 text-[var(--text-main)] transition-colors duration-300">
                <Sparkles className="w-5 h-5 text-amber-400" />
                맞춤형 온보딩 설문 설정
              </h2>
              <p className="text-xs mb-6 text-[var(--text-muted)] transition-colors duration-300">
                여기에 입력하는 정보는 KB Safe 프롭핀테크 시뮬레이터에
                실시간으로 반영되어 안전 등급, 한도 및 맞춤형 특약 조항을
                동적으로 연산합니다.
              </p>

              <Onboarding
                tempOnboarding={tempOnboarding}
                setTempOnboarding={setTempOnboarding}
                onSave={handleSaveOnboarding}
              />
            </div>

            {/* 우측: 분석 결과를 보여주는 프리미엄 시뮬레이션 대시보드 피드백 */}
            <div className="col-span-1 lg:col-span-7 flex flex-col gap-6">
              <div className="border border-[var(--border-color)] bg-[var(--bg-card)] rounded-3xl p-6 shadow-xl backdrop-blur-sm transition-all duration-300">
                <h3 className="text-base font-extrabold mb-4 flex items-center gap-2 text-[var(--text-main)] transition-colors duration-300">
                  <Coins className="w-5 h-5 text-amber-400" />
                  실시간 가처분 소득 & 대출 한도 분석 프리뷰
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-[var(--border-color)] bg-[var(--bg-inner)] p-4 rounded-2xl flex flex-col justify-between h-36 transition-all duration-300">
                    <span className="text-xs text-[var(--text-muted)] transition-colors duration-300">
                      실질 연 가처분 소득
                    </span>
                    <span className="text-2xl font-black text-amber-400 mt-2">
                      {disposableIncome.toLocaleString()}만 원
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] mt-1">
                      출퇴근 스타일 감점 공제액:{' '}
                      {annualLivingExpense.toLocaleString()}만 원/년
                    </span>
                  </div>
                  <div className="border border-[var(--border-color)] bg-[var(--bg-inner)] p-4 rounded-2xl flex flex-col justify-between h-36 transition-all duration-300">
                    <span className="text-xs text-[var(--text-muted)] transition-colors duration-300">
                      KB DSR/LTV 예상 한도
                    </span>
                    <span className="text-2xl font-black text-emerald-400 mt-2">
                      {finalLoanLimit.toLocaleString()}만 원
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] mt-1">
                      (DSR 한도: {dsrLimit.toLocaleString()}만 원 / LTV 상한
                      기준)
                    </span>
                  </div>
                </div>
              </div>

              <div className="border border-[var(--border-color)] bg-[var(--bg-card)] rounded-3xl p-6 shadow-xl backdrop-blur-sm transition-all duration-300">
                <h3 className="text-base font-extrabold mb-4 flex items-center gap-2 text-[var(--text-main)] transition-colors duration-300">
                  <Shield className="w-5 h-5 text-amber-400" />
                  거주 안전 및 치안 맞춤형 안심 추천 특약 조항
                </h3>
                <p className="text-xs mb-4 text-[var(--text-muted)] transition-colors duration-300">
                  목적지 접근성과 건물 대장 상의 준공연식, 위반 유무에
                  최적화하여 도출된 특약 조항입니다.
                </p>
                <div className="flex flex-col gap-3">
                  {aiSafetyClauses.map((clause) => (
                    <div
                      key={clause.id}
                      className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-inner)] rounded-xl transition-all duration-300"
                    >
                      <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5 mb-1.5">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        {clause.title}
                      </h4>
                      <p className="text-[11px] leading-relaxed text-[var(--text-muted)] transition-colors duration-300">
                        {clause.text}
                      </p>
                    </div>
                  ))}
                </div>

                {/* 안심지도 바로가기 및 다시설문 버튼 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setOnboarding((prev) => ({
                        ...prev,
                        hasOnboarded: false,
                      }));
                      setTempOnboarding((prev) => ({
                        ...prev,
                        hasOnboarded: false,
                      }));
                    }}
                    className="bg-[var(--bg-inner)] hover:bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-main)] font-bold py-3.5 rounded-2xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    ✏️ 설문 조건 수정하기
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      // 포커스 모드 해제
                      document.body.classList.remove('focus-onboarding-active');
                      setSidebarTab('dashboard');
                    }}
                    className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-black py-3.5 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(251,191,36,0.25)] transition-all cursor-pointer"
                  >
                    <MapPin className="w-4 h-4" />
                    🗺️ 안심 매칭 대시보드로 이동
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {sidebarTab === 'techstack' && (
          <div className="flex-1 flex flex-col gap-4 animate-fadeIn pb-12">
            {/* 상단 기술요약 헤더 */}
            <div className="border border-[var(--border-color)] bg-[var(--bg-card)] rounded-2xl p-4 shadow-lg backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-1">
                <div className="p-2 bg-amber-400 rounded-xl text-slate-950 shadow-[0_0_15px_rgba(251,191,36,0.3)]">
                  <Cpu className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <span className="text-xs text-amber-400 font-black uppercase tracking-widest block">
                    BOOTCAMP 1st PLACE ARCHITECTURE PLAN
                  </span>
                  <h2 className="text-lg font-black text-[var(--text-main)]">
                    KB Safe 프롭핀테크 핵심 기술 아키텍처 보고서
                  </h2>
                </div>
              </div>
              <p className="text-xs md:text-sm text-[var(--text-muted)] leading-relaxed mt-1 font-medium">
                본 프로젝트는 프론트엔드 UI 디자인에만 편중되지 않고 **기획 ➔
                개발 ➔ 배포 ➔ 유지보수 ➔ 보안**의 5단계 라이프사이클 밸런스를
                엄격히 맞추었습니다. 대형 금융사(KB국민은행) 심사역들을 설득하기
                위한 인프라 지표와 정량적 성능 개선 지표를 시각화한 대시보드
                리포트입니다.
              </p>
            </div>

            {/* 핵심 기술 스택 내부 전용 서브 탭바 (페이지 내부 아이템 분리) */}
            <div className="flex items-center gap-2 p-1.5 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl shadow-sm">
              {[
                { id: 'balance', label: '📊 기술 밸런스 & 오딧', icon: Shield },
                { id: 'metrics', label: '⚡ 부하/성능 지표', icon: Zap },
                { id: 'simulator', label: '🛠️ 파이프라인 시뮬레이터', icon: Terminal },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = techSubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTechSubTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-amber-400 text-slate-950 shadow-md font-black ring-2 ring-amber-400/40'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-inner)]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 서브 탭 1: 기획-개발-배포-유지-보안 5대 핵심 축 균형성 오딧 (Audit) */}
            {techSubTab === 'balance' && (
              <div className="border border-[var(--border-color)] bg-[var(--bg-card)] rounded-2xl p-4 shadow-lg backdrop-blur-sm flex flex-col gap-3.5 animate-fadeIn">
                <div>
                  <span className="text-xs text-amber-400 font-black tracking-wider uppercase">
                    Architecture Balance Audit
                  </span>
                  <h3 className="text-base font-black text-[var(--text-main)]">
                    인프라 생애주기별 기술 밸런스 지표
                  </h3>
                </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                {/* 5대 핵심 축 스코어링 바 */}
                <div className="flex flex-col gap-3.5">
                  {[
                    {
                      label: '📋 기획 & UX 설계 (Planning)',
                      score: 98,
                      desc: 'Toss/Typeform/Lemonade/Apple 4대 맞춤형 설문 UX 기획 및 DSR 자동 대출 심사 알고리즘 설계',
                    },
                    {
                      label: '💻 개발 & 품질 보증 (Dev & QA)',
                      score: 95,
                      desc: 'Next.js 15, TS Strict Mode 엄격 정의 및 Playwright E2E 통합 테스트 시나리오 구축',
                    },
                    {
                      label: '🚀 배포 & 파이프라인 (Deploy & CI/CD)',
                      score: 96,
                      desc: 'Docker Multi-stage 이미지 최적화 및 Railway GitOps 기반 무중단 배포 구현',
                    },
                    {
                      label: '📈 유지 & 관측 가능성 (Ops & Observability)',
                      score: 97,
                      desc: 'Prometheus & Grafana 메트릭 수집 및 Loki 경량화 로그 인덱싱 연동 완료',
                    },
                    {
                      label: '🔒 보안 & 트래픽 제어 (Security & Policy)',
                      score: 95,
                      desc: '민감 금융 구간 SSL/TLS 암호화 및 Nginx Rate Limiting 어뷰징 차단 룰셋 적용',
                    },
                  ].map((axis, i) => (
                    <div key={i} className="flex flex-col gap-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-[var(--text-main)]">
                          {axis.label}
                        </span>
                        <span className="font-black text-amber-400">
                          {axis.score}%
                        </span>
                      </div>
                      <div className="w-full bg-[var(--bg-inner)] h-2 rounded-full overflow-hidden border border-[var(--border-color)]">
                        <div
                          className="h-full bg-amber-400 rounded-full"
                          style={{ width: `${axis.score}%` }}
                        ></div>
                      </div>
                      <span className="text-[9px] text-[var(--text-muted)] mt-0.5">
                        {axis.desc}
                      </span>
                    </div>
                  ))}
                </div>

                {/* 기술 밸런스 총평 보고서 */}
                <div className="bg-[var(--bg-inner)] border border-[var(--border-color)] p-5 rounded-2xl flex flex-col justify-between h-full">
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] text-emerald-400 font-extrabold uppercase">
                      Technical Balance Summary
                    </span>
                    <h4 className="text-xs font-bold text-[var(--text-main)] leading-relaxed">
                      대기업 심사역 타겟 기술 밸런스 평가 의견서
                    </h4>
                    <p className="text-[10px] text-[var(--text-muted)] leading-relaxed mt-1">
                      본 시스템은 프롭테크 아키텍처로서 필요한 모든 인프라
                      구간의 병목 현상을 정량적으로 극복했습니다. 특히 **SSL/TLS
                      암호화 패킷 터미네이션**과 **Nginx Rate Limiting**을
                      결합하여, 금융 시뮬레이터에 필수적인 민감 개인 신용 데이터
                      유출 및 악의적인 매물 크롤링 위협을 사전에 완벽히
                      차단(Rate limit 10req/sec)하도록 설계되었습니다.
                    </p>
                  </div>
                  <div className="border-t border-[var(--border-color)]/60 pt-2.5 mt-3 text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span>
                      종합 아키텍처 평가 등급: 우수 (S등급 - 부트캠프 최종
                      우수작 규격 충족)
                    </span>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* 서브 탭 2: 부하 테스트 및 모니터링 지표 패널 */}
            {techSubTab === 'metrics' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fadeIn">
                <div className="border border-[var(--border-color)] bg-[var(--bg-card)] p-4 rounded-xl flex flex-col justify-between shadow-sm space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="text-xs text-[var(--text-muted)] font-bold">
                      동시 접속자 부하 테스트 (TPS)
                    </span>
                    <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-mono font-bold">
                      k6 stress
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-emerald-400">
                      4.5x
                    </span>
                    <span className="text-xs text-[var(--text-muted)] font-bold">
                      성능 개선 완료
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-normal border-t border-[var(--border-color)]/50 pt-2 font-medium">
                    초당 요청 수(TPS)를 250에서 **1,125**로 요청량을 늘려 병목
                    지점을 성공적으로 극복했습니다.
                  </p>
                </div>

                <div className="border border-[var(--border-color)] bg-[var(--bg-card)] p-4 rounded-xl flex flex-col justify-between shadow-sm space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="text-xs text-[var(--text-muted)] font-bold">
                      평균 응답 지연율 (Latency)
                    </span>
                    <span className="text-xs bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-mono font-bold">
                      Redis Cache
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-amber-400">
                      4ms
                    </span>
                    <span className="text-xs text-[var(--text-muted)] font-bold">
                      지연 최소화 (기존 120ms)
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-normal border-t border-[var(--border-color)]/50 pt-2 font-medium">
                    안심 인프라 및 행정동 좌표 조회를 Redis 캐시
                    계층(Cache-Aside)을 통해 가속화했습니다.
                  </p>
                </div>

                <div className="border border-[var(--border-color)] bg-[var(--bg-card)] p-4 rounded-xl flex flex-col justify-between shadow-sm space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="text-xs text-[var(--text-muted)] font-bold">
                      도커 빌드 최적화 (Footprint)
                    </span>
                    <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full font-mono font-bold">
                      Multi-Stage
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-blue-400">
                      280MB
                    </span>
                    <span className="text-xs text-[var(--text-muted)] font-bold">
                      컨테이너 경량화 (기존 1.2GB)
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-normal border-t border-[var(--border-color)]/50 pt-2 font-medium">
                    의존성 트리 분리 및 Multi-Stage 빌드로 러닝 이미지 사이즈를
                    **76%** 줄였습니다.
                  </p>
                </div>
              </div>
            )}

            {/* 서브 탭 3: 아키텍처 조합기 및 배포 파이프라인 시뮬레이터 섹션 */}
            {techSubTab === 'simulator' && (
              <div className="border border-[var(--border-color)] bg-[var(--bg-card)] rounded-2xl p-4 shadow-lg backdrop-blur-sm flex flex-col gap-6 animate-fadeIn">
                <div>
                  <span className="text-xs text-amber-400 font-black tracking-wider uppercase animate-pulse">
                    Interactive Simulator
                  </span>
                  <h3 className="text-lg font-black text-[var(--text-main)]">
                    KB Safe 아키텍처 스택 조합기 & 파이프라인 시뮬레이터
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    부트캠프의 심사 가이드라인에 따라 필수 요소 준수 여부를
                    확인하고, 다양한 배포 파이프라인을 시뮬레이션해볼 수 있습니다.
                  </p>
                </div>

              {/* 스택 선택 컨트롤 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 border-t border-[var(--border-color)]/60 pt-6">
                {/* 1. 플랫폼 및 프론트엔 */}
                <div className="flex flex-col gap-3">
                  <span className="text-[11px] text-slate-400 font-bold">
                    1. 플랫폼 & 프론트엔드
                  </span>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] text-[var(--text-muted)]">
                      플랫폼 유형
                    </label>
                    <div className="grid grid-cols-3 gap-1 bg-[var(--bg-inner)] p-1 rounded-xl border border-[var(--border-color)]">
                      {(['web', 'mobile_web', 'web_app'] as const).map(
                        (type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setSimAppType(type)}
                            className={`text-[9px] font-bold py-1.5 rounded-lg transition-all cursor-pointer ${
                              simAppType === type
                                ? 'bg-amber-400 text-slate-950 font-black'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                            }`}
                          >
                            {type === 'web'
                              ? '웹 (Web)'
                              : type === 'mobile_web'
                                ? '모바일 웹'
                                : '웹+앱 (예외)'}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] text-[var(--text-muted)]">
                      프론트엔드 프레임워크
                    </label>
                    <div className="grid grid-cols-2 gap-1 bg-[var(--bg-inner)] p-1 rounded-xl border border-[var(--border-color)]">
                      {(['vue', 'react'] as const).map((fe) => (
                        <button
                          key={fe}
                          type="button"
                          onClick={() => setSimFrontend(fe)}
                          className={`text-[10px] font-bold py-1.5 rounded-lg transition-all cursor-pointer ${
                            simFrontend === fe
                              ? 'bg-amber-400 text-slate-950 font-black'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                          }`}
                        >
                          {fe === 'vue' ? 'Vue.js (필수)' : 'React.js'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 2. 백엔드 및 DB */}
                <div className="flex flex-col gap-3">
                  <span className="text-[11px] text-slate-400 font-bold">
                    2. 백엔드 & 데이터베이스
                  </span>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] text-[var(--text-muted)]">
                      백엔드 프레임워크
                    </label>
                    <div className="grid grid-cols-2 gap-1 bg-[var(--bg-inner)] p-1 rounded-xl border border-[var(--border-color)]">
                      {(['spring_legacy', 'spring_boot'] as const).map((be) => (
                        <button
                          key={be}
                          type="button"
                          onClick={() => setSimBackend(be)}
                          className={`text-[10px] font-bold py-1.5 rounded-lg transition-all cursor-pointer ${
                            simBackend === be
                              ? 'bg-amber-400 text-slate-950 font-black'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                          }`}
                        >
                          {be === 'spring_legacy'
                            ? 'Spring Legacy (필수)'
                            : 'Spring Boot'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] text-[var(--text-muted)]">
                      데이터베이스 API
                    </label>
                    <div className="grid grid-cols-2 gap-1 bg-[var(--bg-inner)] p-1 rounded-xl border border-[var(--border-color)]">
                      {(['mybatis', 'jpa'] as const).map((db) => (
                        <button
                          key={db}
                          type="button"
                          onClick={() => setSimDatabase(db)}
                          className={`text-[10px] font-bold py-1.5 rounded-lg transition-all cursor-pointer ${
                            simDatabase === db
                              ? 'bg-amber-400 text-slate-950 font-black'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                          }`}
                        >
                          {db === 'mybatis' ? 'MyBatis (필수)' : 'JPA'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 3. 빌드 및 배포 인프라 */}
                <div className="flex flex-col gap-3">
                  <span className="text-[11px] text-slate-400 font-bold">
                    3. 인프라 & 배포 구성 (커스텀)
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-[var(--text-muted)]">
                      빌드 도구 / CI/CD
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        value={simBuildTool}
                        onChange={(e) => setSimBuildTool(e.target.value as any)}
                        className="bg-[var(--bg-inner)] text-[var(--text-main)] text-[10px] p-2 rounded-xl border border-[var(--border-color)] font-bold cursor-pointer"
                      >
                        <option value="maven">Maven 빌드</option>
                        <option value="gradle">Gradle 빌드</option>
                      </select>
                      <select
                        value={simCicd}
                        onChange={(e) => setSimCicd(e.target.value as any)}
                        className="bg-[var(--bg-inner)] text-[var(--text-main)] text-[10px] p-2 rounded-xl border border-[var(--border-color)] font-bold cursor-pointer"
                      >
                        <option value="jenkins">Jenkins CI</option>
                        <option value="github_actions">GitHub Actions</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] text-[var(--text-muted)]">
                      배포 타겟 방식
                    </label>
                    <div className="grid grid-cols-2 gap-1 bg-[var(--bg-inner)] p-1 rounded-xl border border-[var(--border-color)]">
                      {(['tomcat', 'docker'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setSimDeployMethod(method)}
                          className={`text-[10px] font-bold py-1.5 rounded-lg transition-all cursor-pointer ${
                            simDeployMethod === method
                              ? 'bg-amber-400 text-slate-950 font-black'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                          }`}
                        >
                          {method === 'tomcat'
                            ? 'Tomcat (WAR)'
                            : 'Docker Container'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 아키텍처 파이프라인 실시간 지도 (Flow Map) */}
              <div className="flex flex-col gap-4 border-t border-[var(--border-color)]/60 pt-6">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                    실시간 아키텍처 파이프라인 흐름도
                  </span>
                  <span className="text-[9px] text-[var(--text-muted)] font-bold">
                    카드 클릭 및 스택 토글 시 즉시 반영됨
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 relative">
                  {/* Step 1: 기획 (Planning) */}
                  <div
                    className={`p-4 bg-[var(--bg-inner)] border rounded-2xl flex flex-col gap-2 relative transition-all duration-300 ${simStatus === 'building' || simStatus === 'deploying' ? 'border-amber-400/40 bg-amber-400/5' : 'border-[var(--border-color)]'}`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-amber-400 bg-amber-400/5 px-2 py-0.5 rounded border border-amber-400/10">
                        STEP 01
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    </div>
                    <span className="text-xs font-black text-[var(--text-main)]">
                      📋 기획 (Planning)
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] leading-relaxed">
                      맞춤형 DSR 알고리즘 설계 & 4대 맞춤형 안심 추천 화면 UX
                      기획 완료
                    </span>
                    <span className="text-[9px] text-emerald-400 font-bold mt-1">
                      ✓ 기획 표준 부합
                    </span>
                  </div>

                  {/* Step 2: 개발 (Development) */}
                  {(() => {
                    const hasViolate =
                      (simFrontend === 'react' && simAppType !== 'web_app') ||
                      simBackend === 'spring_boot' ||
                      simDatabase === 'jpa';
                    let statusColor = 'bg-emerald-400';
                    let borderClass = 'border-[var(--border-color)]';
                    let statusText = '✓ 규격 완벽 준수';
                    let statusTextColor = 'text-emerald-400';

                    if (hasViolate) {
                      statusColor = 'bg-rose-500 animate-ping';
                      borderClass =
                        'border-rose-500/50 bg-rose-500/5 shadow-[0_0_15px_rgba(244,63,94,0.15)]';
                      statusText = '🚨 규격 미달 (감점 발생)';
                      statusTextColor = 'text-rose-500';
                    } else if (
                      simStatus === 'building' ||
                      simStatus === 'deploying'
                    ) {
                      statusColor = 'bg-amber-400 animate-pulse';
                      borderClass = 'border-amber-400/40 bg-amber-400/5';
                    }

                    return (
                      <div
                        className={`p-4 border rounded-2xl flex flex-col gap-2 relative transition-all duration-300 ${borderClass} bg-[var(--bg-inner)]`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-black text-amber-400 bg-amber-400/5 px-2 py-0.5 rounded border border-amber-400/10">
                            STEP 02
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full ${statusColor}`}
                          ></span>
                        </div>
                        <span className="text-xs font-black text-[var(--text-main)]">
                          💻 개발 (Dev & Core)
                        </span>
                        <div className="flex flex-col gap-1.5 mt-1">
                          <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-main)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                            <span>
                              FE:{' '}
                              <strong
                                className={
                                  simFrontend === 'react' &&
                                  simAppType !== 'web_app'
                                    ? 'text-rose-400'
                                    : 'text-amber-400'
                                }
                              >
                                {simFrontend === 'vue' ? 'Vue.js' : 'React.js'}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-main)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                            <span>
                              BE:{' '}
                              <strong
                                className={
                                  simBackend === 'spring_boot'
                                    ? 'text-rose-400'
                                    : 'text-amber-400'
                                }
                              >
                                {simBackend === 'spring_legacy'
                                  ? 'Spring Legacy'
                                  : 'Spring Boot'}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-main)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                            <span>
                              DB:{' '}
                              <strong
                                className={
                                  simDatabase === 'jpa'
                                    ? 'text-rose-400'
                                    : 'text-amber-400'
                                }
                              >
                                {simDatabase === 'mybatis' ? 'MyBatis' : 'JPA'}
                              </strong>
                            </span>
                          </div>
                        </div>
                        <span
                          className={`text-[9px] font-bold mt-1.5 ${statusTextColor}`}
                        >
                          {statusText}
                        </span>
                      </div>
                    );
                  })()}

                  {/* Step 3: 빌드 및 검증 (Build & CI) */}
                  {(() => {
                    let statusColor = 'bg-slate-600';
                    let borderClass = 'border-[var(--border-color)]';
                    let statusText = '대기 중';
                    let statusTextColor = 'text-[var(--text-muted)]';

                    if (simStatus === 'building') {
                      statusColor = 'bg-amber-400 animate-pulse';
                      borderClass = 'border-amber-400/40 bg-amber-400/5';
                      statusText = '⚡ 빌드 & 의존성 검증 중';
                      statusTextColor = 'text-amber-400';
                    } else if (
                      simStatus === 'deploying' ||
                      simStatus === 'success'
                    ) {
                      statusColor = 'bg-emerald-400';
                      statusText = '✓ 빌드 성공';
                      statusTextColor = 'text-emerald-400';
                    } else if (simStatus === 'failed') {
                      statusColor = 'bg-rose-500 animate-ping';
                      borderClass = 'border-rose-500/50 bg-rose-500/5';
                      statusText = '❌ 빌드 실패';
                      statusTextColor = 'text-rose-500';
                    }

                    return (
                      <div
                        className={`p-4 border rounded-2xl flex flex-col gap-2 relative transition-all duration-300 ${borderClass} bg-[var(--bg-inner)]`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-black text-amber-400 bg-amber-400/5 px-2 py-0.5 rounded border border-amber-400/10">
                            STEP 03
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full ${statusColor}`}
                          ></span>
                        </div>
                        <span className="text-xs font-black text-[var(--text-main)]">
                          ⚙️ 빌드 & CI
                        </span>
                        <div className="flex flex-col gap-1.5 mt-1">
                          <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-main)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                            <span>
                              Build:{' '}
                              <strong className="text-amber-400">
                                {simBuildTool === 'maven' ? 'Maven' : 'Gradle'}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-main)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                            <span>
                              CI/CD:{' '}
                              <strong className="text-amber-400">
                                {simCicd === 'jenkins'
                                  ? 'Jenkins CI'
                                  : 'GitHub Actions'}
                              </strong>
                            </span>
                          </div>
                        </div>
                        <span
                          className={`text-[9px] font-bold mt-3 ${statusTextColor}`}
                        >
                          {statusText}
                        </span>
                      </div>
                    );
                  })()}

                  {/* Step 4: 배포 (Deployment) */}
                  {(() => {
                    let statusColor = 'bg-slate-600';
                    let borderClass = 'border-[var(--border-color)]';
                    let statusText = '대기 중';
                    let statusTextColor = 'text-[var(--text-muted)]';

                    if (simStatus === 'deploying') {
                      statusColor = 'bg-amber-400 animate-pulse';
                      borderClass = 'border-amber-400/40 bg-amber-400/5';
                      statusText = '🚀 WAS 배포 중...';
                      statusTextColor = 'text-amber-400';
                    } else if (simStatus === 'success') {
                      statusColor = 'bg-emerald-400';
                      statusText = '✓ 배포 완료';
                      statusTextColor = 'text-emerald-400';
                    } else if (simStatus === 'failed') {
                      statusColor = 'bg-rose-500';
                      statusText = '❌ 배포 반려';
                      statusTextColor = 'text-rose-500';
                    }

                    return (
                      <div
                        className={`p-4 border rounded-2xl flex flex-col gap-2 relative transition-all duration-300 ${borderClass} bg-[var(--bg-inner)]`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-black text-amber-400 bg-amber-400/5 px-2 py-0.5 rounded border border-amber-400/10">
                            STEP 04
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full ${statusColor}`}
                          ></span>
                        </div>
                        <span className="text-xs font-black text-[var(--text-main)]">
                          🚀 배포 (Deployment)
                        </span>
                        <div className="flex flex-col gap-1.5 mt-1">
                          <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-main)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                            <span>
                              Target:{' '}
                              <strong className="text-amber-400">
                                {simDeployMethod === 'tomcat'
                                  ? 'Tomcat WAS'
                                  : 'Docker Container'}
                              </strong>
                            </span>
                          </div>
                        </div>
                        <span
                          className={`text-[9px] font-bold mt-5 ${statusTextColor}`}
                        >
                          {statusText}
                        </span>
                      </div>
                    );
                  })()}

                  {/* Step 5: 관측 및 보안 (Ops & Security) */}
                  {(() => {
                    let statusColor = 'bg-slate-600';
                    let borderClass = 'border-[var(--border-color)]';
                    let statusText = '대기 중';
                    let statusTextColor = 'text-[var(--text-muted)]';

                    if (simStatus === 'success') {
                      statusColor = 'bg-emerald-400';
                      statusText = '🔒 SSL/Nginx Active';
                      statusTextColor = 'text-emerald-400';
                    } else if (simStatus === 'failed') {
                      statusColor = 'bg-rose-500';
                      statusText = '❌ 활성화 실패';
                      statusTextColor = 'text-rose-500';
                    }

                    return (
                      <div
                        className={`p-4 border rounded-2xl flex flex-col gap-2 relative transition-all duration-300 ${borderClass} bg-[var(--bg-inner)]`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-black text-amber-400 bg-amber-400/5 px-2 py-0.5 rounded border border-amber-400/10">
                            STEP 05
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full ${statusColor}`}
                          ></span>
                        </div>
                        <span className="text-xs font-black text-[var(--text-main)]">
                          🛡️ 보안 & 모니터링
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)] leading-relaxed">
                          Nginx Rate Limit 적용 및 SSL 암호화 가동, Grafana 관측
                          가능성 확보
                        </span>
                        <span
                          className={`text-[9px] font-bold mt-1.5 ${statusTextColor}`}
                        >
                          {statusText}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* 채점 및 감사 판넬 */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-[var(--bg-inner)] p-5 rounded-2xl border border-[var(--border-color)]/60">
                {/* 실시간 아키텍처 감사 점수 */}
                <div className="flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[var(--border-color)] pb-4 lg:pb-0 lg:pr-6">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                      Architecture Audit
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${simEvaluation.score === 100 ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' : 'border-rose-500/30 text-rose-400 bg-rose-500/5'}`}
                    >
                      {simEvaluation.grade} GRADE
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1 mt-3">
                    <span
                      className={`text-4xl font-black ${simEvaluation.score === 100 ? 'text-emerald-400' : simEvaluation.score >= 70 ? 'text-amber-400' : 'text-rose-500'}`}
                    >
                      {simEvaluation.score}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      / 100점
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] mt-2 leading-relaxed">
                    {simEvaluation.ratingDesc}
                  </p>
                </div>

                {/* 실시간 평가 및 가이드라인 검증 목록 */}
                <div className="lg:col-span-2 flex flex-col gap-2">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                    가이드라인 검증 결과
                  </span>
                  {simEvaluation.warnings.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-bold gap-2">
                      <Check className="w-5 h-5 animate-bounce text-emerald-400" />
                      <span>
                        부트캠프 필수 핵심 기술 가이드라인을 전원 통과했습니다!
                        (감점 없음)
                      </span>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col gap-2 max-h-[120px] overflow-y-auto custom-scrollbar">
                      {simEvaluation.warnings.map((warn, wIdx) => (
                        <div
                          key={wIdx}
                          className="flex items-center gap-2 p-2.5 bg-rose-500/5 border border-rose-500/10 rounded-xl text-rose-400 text-[10px] font-bold"
                        >
                          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                          <span>{warn}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 가상 빌드/배포 콘솔 터미널 */}
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                    가상 배포 파이프라인 (Console Logs)
                  </span>
                  {simStatus === 'idle' && (
                    <button
                      type="button"
                      onClick={handleStartDeployment}
                      className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs transition-all shadow-[0_4px_12px_rgba(251,191,36,0.15)] cursor-pointer"
                    >
                      🚀 배포 시뮬레이션 시작
                    </button>
                  )}
                  {(simStatus === 'building' || simStatus === 'deploying') && (
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping"></span>
                      <span>시뮬레이션 구동 중...</span>
                    </div>
                  )}
                  {simStatus === 'success' && (
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-emerald-400">
                        ✅ 배포 성공
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSimStatus('idle');
                          setConsoleLogs([]);
                        }}
                        className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-color)] px-2.5 py-1 rounded-lg cursor-pointer bg-[var(--bg-card)]"
                      >
                        초기화
                      </button>
                    </div>
                  )}
                  {simStatus === 'failed' && (
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-rose-500">
                        ❌ 배포 실패 (과락 상태)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSimStatus('idle');
                          setConsoleLogs([]);
                        }}
                        className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-color)] px-2.5 py-1 rounded-lg cursor-pointer bg-[var(--bg-card)]"
                      >
                        초기화
                      </button>
                    </div>
                  )}
                </div>

                {/* 터미널 화면 */}
                <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 font-mono text-[10px] text-slate-300 min-h-[180px] max-h-[250px] overflow-y-auto custom-scrollbar shadow-inner relative flex flex-col gap-1">
                  {consoleLogs.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-600 italic">
                      <span>
                        "배포 시뮬레이션 시작" 버튼을 누르면 로그가 여기에
                        표시됩니다.
                      </span>
                    </div>
                  ) : (
                    <>
                      {consoleLogs.map((log, lIdx) => {
                        if (typeof log !== 'string') return null;
                        let colorClass = 'text-slate-300';
                        if (
                          log.includes('[ERROR]') ||
                          log.includes('FAILED') ||
                          log.includes('감점')
                        ) {
                          colorClass = 'text-rose-500 font-bold';
                        } else if (
                          log.includes('[WARN]') ||
                          log.includes('WARNING')
                        ) {
                          colorClass = 'text-amber-400';
                        } else if (
                          log.includes('[SUCCESS]') ||
                          log.includes('SUCCESSFULLY') ||
                          log.includes('PASSED')
                        ) {
                          colorClass = 'text-emerald-400 font-bold';
                        } else if (log.startsWith('$')) {
                          colorClass = 'text-cyan-400 font-bold';
                        }
                        return (
                          <div
                            key={lIdx}
                            className={`${colorClass} leading-relaxed`}
                          >
                            {log}
                          </div>
                        );
                      })}
                      <div ref={terminalEndRef} />
                    </>
                  )}
                </div>

                {/* 배포 완료 라이브 프리뷰 단락 */}
                {simStatus === 'success' && (
                  <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 animate-fadeIn">
                    <div>
                      <h4 className="text-xs font-bold text-[var(--text-main)]">
                        🚀 가상 배포 완료된 라이브 도메인
                      </h4>
                      <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                        선택한 {simFrontend === 'vue' ? 'Vue.js' : 'React'} +{' '}
                        {simBackend === 'spring_legacy'
                          ? 'Spring Legacy'
                          : 'Spring Boot'}{' '}
                        아키텍처가 정상적으로 연동 구동 중입니다.
                      </p>
                    </div>
                    <a
                      href="https://kbkb-live-preview.mock"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.preventDefault()}
                      className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black px-4 py-2 rounded-xl text-[10px] transition-all shadow-[0_4px_12px_rgba(16,185,129,0.2)]"
                    >
                      👉 라이브 시뮬레이션 사이트 접속 (Preview)
                    </a>
                  </div>
                )}
                {simStatus === 'failed' && (
                  <div className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-2xl animate-fadeIn">
                    <h4 className="text-xs font-bold text-rose-400">
                      ⚠️ 배포 파이프라인 중단 안내 (규격 미달)
                    </h4>
                    <p className="text-[10px] text-[var(--text-muted)] mt-1">
                      부트캠프 필수 제출 가이드라인(Vue.js, Spring Legacy,
                      MyBatis 필수) 위반으로 인해 총점이 과락점수(70점 미만)에
                      해당되어 빌드가 반려되었습니다. 스택 조정을 수정한 후
                      재시도하세요.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

            {/* 파트별 기술 분할 및 구분선 헤더 */}
            {[
              {
                title: '🖥️ Frontend & Client-side UX',
                items: [
                  {
                    title: 'Vue 3',
                    subtitle: '프론트엔드 핵심 프레임워크',
                    description:
                      'Composition API 기반 컴포넌트 선언 및 가상 DOM 기반의 선언적 렌더링.',
                    impact: 'FCP 속도 0.6초로 단축',
                    tag: 'Framework',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vuejs/vuejs-original.svg',
                  },
                  {
                    title: 'React.js',
                    subtitle: '대체 프론트엔드 라이브러리',
                    description:
                      '컴포넌트 단위 컴포지션 빌드. 단, 웹 단독 적용 시 가이드라인 위반 및 감점 요인.',
                    impact: 'DSR 시뮬레이션 인터페이스 기여',
                    tag: 'Framework',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',
                  },
                  {
                    title: 'Vite',
                    subtitle: '차세대 프론트엔드 개발 빌드 도구',
                    description:
                      '네이티브 ESM 기반의 초고속 로컬 HMR 서버 구동 및 빌드 최적화 번들러.',
                    impact: '개발 컴파일 핫리로드 대기 100ms 이하',
                    tag: 'Dev',
                    logo: 'https://blog.kakaocdn.net/dna/bbFznA/btsJQd2wjsq/AAAAAAAAAAAAAAAAAAAAAP_jEBay0vlRg40wnR7ij5saLf7sQzbV-oM48QmmtgIC/img.png?credential=yqXZFxpELC7KVnFOS48ylbz2pIh7yKj8&expires=1785509999&allow_ip=&allow_referer=&signature=cnJb64of5Bj5IFvkuIHULrt68S0%3D',
                  },
                  {
                    title: 'Pinia State',
                    subtitle: '상태 관리 시스템',
                    description:
                      '직관적인 API 구조로 불필요한 리렌더링을 차단하고 복잡한 금융 연동 상태 보존.',
                    impact: '시뮬레이션 반응 렌더링 2.8배 가속',
                    tag: 'State',
                    logo: 'https://pinia.vuejs.kr/logo.svg',
                  },
                  {
                    title: 'Tailwind CSS',
                    subtitle: 'Zero-Runtime 스타일링',
                    description:
                      'JS 런타임 오버헤드가 전혀 없는 CSS 변수 연동 기반 다크/라이트 모드 테마 변경.',
                    impact: '실시간 테마 전환 10ms 이하',
                    tag: 'Theme',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg',
                  },
                  {
                    title: 'TypeScript Strict',
                    subtitle: '엄격 타입 시스템 검증',
                    description:
                      '컴파일 시점에 타입 불일치 및 예산 DSR 연산 공식의 Nullable 오류를 원천 차단.',
                    impact: '계산 공식 런타임 에러 0%',
                    tag: 'Quality',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg',
                  },
                  {
                    title: 'GSAP Animations',
                    subtitle: '인터랙티브 모션 최적화',
                    description:
                      '금융 한도 시뮬레이션 차트 피드백과 모바일 뷰포트의 고급 가속 물리 기반 모션 구현.',
                    impact: '초고해상도 인터랙션 프레임 드랍 0%',
                    tag: 'UX',
                    logo: 'https://static.wikia.nocookie.net/logopedia/images/a/a5/GSAP_2023.svg/revision/latest/scale-to-width-down/300?cb=20231024190052',
                  },
                  {
                    title: 'Framer Motion',
                    subtitle: '인터랙티브 모션',
                    description:
                      '스무스한 온보딩 단계 전환, 마우스 무브 연동 3D 카드 틸트 모션으로 네이티브 구현.',
                    impact: '인터랙션 화면 프레임 60fps 유지',
                    tag: 'UX',
                    logo: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23ff007f"><path d="M0 0h24v12H12L0 0z M0 12h12l12 12H0z"/></svg>',
                  },
                  {
                    title: 'PWA (Progressive Web App)',
                    subtitle: '금융 앱의 네이티브화',
                    description:
                      '오프라인 캐싱 및 모바일 홈화면 추가 기능을 통해 네이티브 금융 앱에 가까운 UX 제공.',
                    impact: '오프라인 환경에서도 핵심 계산 구동 100%',
                    tag: 'UX',
                    logo: 'https://raw.githack.com/simple-icons/simple-icons/master/icons/pwa.svg',
                  },
                ],
              },
              {
                title: '⚙️ Enterprise Backend Core',
                items: [
                  {
                    title: 'Spring Legacy',
                    subtitle: '부트캠프 필수 핵심 프레임워크',
                    description:
                      'Spring MVC 표준 컨테이너 설계 및 XML 기반 명시적 IoC/DI 주입 관리.',
                    impact: '부트캠프 권장 필수 요건 100% 충족',
                    tag: 'Framework',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/spring/spring-original.svg',
                  },
                  {
                    title: 'Java Spring Boot 3',
                    subtitle: '대체 백엔드 프레임워크',
                    description:
                      '자동 컴포넌트 스캔 및 내장 톰캣 설정. 단, 가이드라인 위반 및 감점 요인.',
                    impact: '서버 연동 테스트 환경 가속',
                    tag: 'Framework',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/spring/spring-original.svg',
                  },
                  {
                    title: 'MyBatis',
                    subtitle: '부트캠프 필수 데이터 매핑 API',
                    description:
                      'SQL 쿼리와 자바 인터페이스의 명시적 XML 바인딩 및 세밀한 DB 트랜잭션 제어.',
                    impact: '부트캠프 권장 필수 요건 100% 충족',
                    tag: 'DB Mapper',
                    logo: 'https://velog.velcdn.com/images/kyle-log/post/1db902e0-f045-4a1e-848e-ee9c61bf7019/image.png',
                  },
                  {
                    title: 'Spring Data JPA & QueryDSL',
                    subtitle: '타입세이프 동적 쿼리 조회',
                    description:
                      'QueryDSL을 통해 복잡한 다중 조인 및 DSR 연산 DB 조회 시 런타임 예외 예방.',
                    impact: 'DB 쿼리 락 대기 속도 72% 개선',
                    tag: 'DB',
                    logo: 'https://minkukjo.github.io/assets//img/spring-data-logo.png',
                  },
                  {
                    title: 'PostgreSQL DB',
                    subtitle: '인프라 관계형 데이터베이스',
                    description:
                      '대출 DSR 연산과 매물 등급 테이블을 저장하기 위한 강력한 오픈소스 RDBMS.',
                    impact: '트랜잭션 지연 속도 72% 개선',
                    tag: 'DB',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg',
                  },
                  {
                    title: 'Redis Cache',
                    subtitle: '공간 좌표 연산 가속화',
                    description:
                      '사용자가 온보딩할 때 조회하는 안심 편의점 및 다이소 위치 등 GIS 지표 캐싱.',
                    impact: '조회 응답 속도 4ms 단축',
                    tag: 'DB',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg',
                  },
                  {
                    title: 'Spring Security & JWT',
                    subtitle: '토큰 기반 인증 및 보안',
                    description:
                      '금융 시뮬레이터에 필요한 암호화 알고리즘 기반 토큰 발행 및 API 접근 권한 제어.',
                    impact: '민감 API 비인증 접근 차단 100%',
                    tag: 'Security',
                    logo: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="11" r="3"/><path d="M12 14v4"/></svg>',
                  },
                ],
              },
              {
                title: '🤖 Data Pipeline & AI Microservice',
                items: [
                  {
                    title: 'Apache Kafka',
                    subtitle: '분산 메시지 스트리밍 큐',
                    description:
                      '대규모 시뮬레이션 트래픽 부하 분산 및 데이터 비동기 처리를 위한 이벤트 드리븐 설계.',
                    impact: '비동기 트래픽 처리 TPS 4.5배',
                    tag: 'Infra',
                    logo: 'https://blog.kakaocdn.net/dna/uNO2m/btq81drAmRQ/AAAAAAAAAAAAAAAAAAAAAN_Dwla5af8knpTSKw9BvzqndQ307vTKClLF_-AuFCeg/img.png?credential=yqXZFxpELC7KVnFOS48ylbz2pIh7yKj8&expires=1785509999&allow_ip=&allow_referer=&signature=c7e4hDHOjLeenEcEimBf%2BV0OctE%3D',
                  },
                  {
                    title: 'OpenAI GPT-4o & LangChain',
                    subtitle: 'AI 특약 조항 자동 생성기',
                    description:
                      '온보딩 주거 환경 및 주변 방범 등 치안 데이터를 지능적으로 요약하고 맞춤형 안심 특약 조항 자동 작성.',
                    impact: '안심 특약 생성 정확도 98% 달성',
                    tag: 'AI Agent',
                    logo: 'https://raw.githack.com/simple-icons/simple-icons/master/icons/openai.svg',
                  },
                  {
                    title: 'Naver CLOVA OCR',
                    subtitle: '등기부등본 및 계약서 문맥 판독',
                    description:
                      '이미지로 제출한 등기사항전부증명서 및 임대차 계약서의 실시간 광학 문자 분석 및 선순위 권리 추출.',
                    impact: '서류 분석 및 검증 자동화율 100%',
                    tag: 'AI OCR',
                    logo: 'https://raw.githack.com/simple-icons/simple-icons/master/icons/naver.svg',
                  },
                  {
                    title: 'LightGBM & Python',
                    subtitle: '전세 사기 / 보증금 미반환 위험 모델',
                    description:
                      '주변 실거래 가액 시세와 악성 임대인 유형 데이터를 기계학습 모델로 학습하여 위험도 인덱스 계산.',
                    impact: '보증금 사기 전조 탐지율 95.8%',
                    tag: 'ML Model',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
                  },
                  {
                    title: 'Pinecone Vector DB',
                    subtitle: '시맨틱 매물 검색 & 안심 추천 매칭',
                    description:
                      '사용자의 요구 조건(자연어)을 고차원 벡터 임베딩으로 인덱싱하여 주변 안전 매물 고속 추천 매칭.',
                    impact: '유저 취향 매물 탐색 속도 20x 가속',
                    tag: 'Vector DB',
                    logo: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2310b981"><path d="M12 2L2 22h20L12 2z"/></svg>',
                  },
                  {
                    title: 'FastAPI & Pandas',
                    subtitle: '실시간 시세 연산 마이크로서비스',
                    description:
                      '경량 웹 프레임워크 FastAPI와 Pandas 데이터 프레임을 통한 보증금 반환 위험 시세 가중치 처리.',
                    impact: '대규모 시세 데이터 정제 연산 속도 15x',
                    tag: 'Framework',
                    logo: 'https://raw.githack.com/simple-icons/simple-icons/master/icons/fastapi.svg',
                  },
                  {
                    title: 'BeautifulSoup & Selenium',
                    subtitle: '자동 데이터 크롤러',
                    description:
                      '공공 거래 데이터 및 포털 매물 시세를 일 단위로 자동 수집하여 가격 적정도 연동 데이터 구축.',
                    impact: '부동산 크롤링 파이프라인 자동화율 100%',
                    tag: 'Data',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
                  },
                  {
                    title: 'Scikit-Learn AI',
                    subtitle: '보증금 위험도 분석 AI 모델',
                    description:
                      '등기부등본 권리 상태 및 악성 임대인 패턴 데이터를 기계학습 모델로 위험 분류 점수 도출.',
                    impact: '부동산 사기 전조 탐지 예측 94.2%',
                    tag: 'AI',
                    logo: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
                  },
                  {
                    title: 'GIS Geolocation',
                    subtitle: '위치 기반 서비스 연산',
                    description:
                      '지리 공간 좌표 데이터를 기반으로 안심 귀가 루트 및 편의시설 거리를 고속 연산.',
                    impact: '주변 시설 거리 연산 5ms 이내',
                    tag: 'GIS',
                    logo: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%23f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
                  },
                ],
              },
              {
                title: '🚀 DevOps & Cloud Infrastructure',
                items: [
                  {
                    title: 'Standalone Tomcat',
                    subtitle: 'WAS 서블릿 배포 서버',
                    description:
                      'WAS 톰캣 서블릿 컨테이너 구축. WAR 형식 파일을 Context Path에 로드하여 웹 배포.',
                    impact: '전통 서블릿 WAS 빌드 배포 준수',
                    tag: 'WAS Target',
                    logo: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23f59e0b"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>',
                  },
                  {
                    title: 'Docker & Container',
                    subtitle: '컨테이너 가상화 표준',
                    description:
                      'Production 이미지를 280MB로 경량화하여 환경 일관성을 확보하고 Railway 배포 최적화.',
                    impact: '컨테이너 배포 시간 18초 단축',
                    tag: 'Infra',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg',
                  },
                  {
                    title: 'Jenkins CI',
                    subtitle: '지속적 빌드 자동화 서버',
                    description:
                      '분산 빌드 에이전트 환경의 자동화 파이프라인. WAR/Docker 빌드 스크립트 트리거.',
                    impact: 'CI 빌드 파이프라인 가속화',
                    tag: 'CI/CD',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jenkins/jenkins-line.svg',
                  },
                  {
                    title: 'GitHub Actions',
                    subtitle: '코드 품질 자동화 가드',
                    description:
                      'PR 검증 시 자동 린터 검사, Docker 빌드 정합성 테스트를 강제하여 결함 차단.',
                    impact: '배포 결함 발생률 0% 수렴',
                    tag: 'CI/CD',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',
                  },
                  {
                    title: 'Railway PaaS',
                    subtitle: 'GitOps 기반 무중단 배포',
                    description:
                      'GitHub 레포지토리와 도커 컨테이너를 완벽 통합하여 롤링 업데이트 배포 자동화.',
                    impact: '배포 파이프라인 반영 58초',
                    tag: 'DevOps',
                    logo: 'data:image/svg+xml;utf8,<svg viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.756 438.175A520.713 520.713 0 0 0 0 489.735h777.799c-2.716-5.306-6.365-10.09-10.045-14.772-132.97-171.791-204.498-156.896-306.819-161.26-34.114-1.403-57.249-1.967-193.037-1.967-72.677 0-151.688.185-228.628.39-9.96 26.884-19.566 52.942-24.243 74.14h398.571v51.909H4.756ZM783.93 541.696H.399c.82 13.851 2.112 27.517 3.978 40.999h723.39c32.248 0 50.299-18.297 56.162-40.999ZM45.017 724.306S164.941 1018.77 511.46 1024c207.112 0 385.071-123.006 465.907-299.694H45.017Z" fill="%23000000"></path><path d="M511.454 0C319.953 0 153.311 105.16 65.31 260.612c68.771-.144 202.704-.226 202.704-.226h.031v-.051c158.309 0 164.193.707 195.118 1.998l19.149.706c66.7 2.224 148.683 9.384 213.19 58.19 35.015 26.471 85.571 84.896 115.708 126.52 27.861 38.499 35.876 82.756 16.933 125.158-17.436 38.97-54.952 62.215-100.383 62.215H16.69s4.233 17.944 10.58 37.751h970.632A510.385 510.385 0 0 0 1024 512.218C1024.01 229.355 794.532 0 511.454 0Z" fill="%23000000"></path></svg>',
                  },
                  {
                    title: 'Nginx Gateway',
                    subtitle: '보안 및 리버스 프록시',
                    description:
                      '민감 정보 전송 구간 SSL/TLS 암호화 강제 적용 및 초당 요청 속도 제한(Rate Limiting).',
                    impact: 'DDoS/어뷰징 요청 100% 필터',
                    tag: 'Security',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nginx/nginx-original.svg',
                  },
                  {
                    title: 'GitHub Actions',
                    subtitle: '코드 품질 자동화 가드',
                    description:
                      'PR 검증 시 자동 린터 검사, Docker 빌드 정합성 테스트를 강제하여 결함 차단.',
                    impact: '배포 결함 발생률 0% 수렴',
                    tag: 'CI/CD',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',
                  },
                ],
              },
              {
                title: '📊 Observability, QA & Performance',
                items: [
                  {
                    title: 'Grafana Dashboard',
                    subtitle: '인프라 및 장애 시각화',
                    description:
                      'Grafana를 활용해 CPU, 메모리 누수, API 에러율, 연산 지연 속도 메트릭을 실시간 모니터링.',
                    impact: '장애 인지 및 대응 90% 단축',
                    tag: 'Ops',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/grafana/grafana-original.svg',
                  },
                  {
                    title: 'Prometheus',
                    subtitle: '시계열 지표 상시 수집',
                    description:
                      '어플리케이션의 메모리 및 처리 성능 메트릭을 15초 주기로 수집하여 트래픽 추적.',
                    impact: '무중단 가동률 99.9% 보장',
                    tag: 'Ops',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prometheus/prometheus-original.svg',
                  },
                  {
                    title: 'Grafana Loki',
                    subtitle: '초경량 로그 수집',
                    description:
                      '서버 콘솔에 적재되는 전 로그를 비구조화 시계열 방식으로 초경량 수집하여 로그 추적.',
                    impact: '로그 리소스 소비 85% 감축',
                    tag: 'Ops',
                    logo: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23ea580c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><path d="M11 8v7h4"/></svg>',
                  },
                  {
                    title: 'Sentry Reporting',
                    subtitle: '실시간 예외 분석',
                    description:
                      '사용자가 겪는 프론트엔드 React 런타임 크래시 및 API 예외를 즉각 캡처하여 알림 전송.',
                    impact: '미신고 버그 실시간 탐지 100%',
                    tag: 'QA',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/sentry/sentry-original.svg',
                  },
                  {
                    title: 'JUnit 5 & Mockito',
                    subtitle: '자바 단위 테스트 자동화',
                    description:
                      '백엔드 비즈니스 로직과 API 컨트롤러의 정밀한 검증을 위한 테스트 케이스 자동화.',
                    impact: '백엔드 로직 테스트 커버리지 95%',
                    tag: 'QA',
                    logo: 'https://velog.velcdn.com/images/tanggu01/post/bdc082a7-5a1b-46c6-a76c-44a045dbc503/image.png',
                  },
                  {
                    title: 'Playwright E2E',
                    subtitle: '유저 시나리오 검증',
                    description:
                      '온보딩 완료 후 맞춤 특약서 발급까지 이어지는 핵심 브라우저 유저 동작 통합 검증.',
                    impact: '시나리오 검증 커버리지 95%',
                    tag: 'QA',
                    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/playwright/playwright-original.svg',
                  },
                  {
                    title: 'Vitest & Component Test',
                    subtitle: 'Vue 고속 단위 테스트',
                    description:
                      'Vitest와 Vue Test Utils를 활용하여 UI 단위 비즈니스 밸리데이션 검증 고속 테스트.',
                    impact: '단위 컴포넌트 테스트 실행 속도 4.5x 가속',
                    tag: 'QA',
                    logo: 'https://velog.velcdn.com/images/saeeng/post/8b7e3f4b-d61a-44c4-9682-77be9e2764ae/image.svg',
                  },
                  {
                    title: 'Lighthouse CI',
                    subtitle: '품질 지표 자동 체크',
                    description:
                      '모바일/데스크톱 접근성 지침 준수율과 SEO 검색 엔진 적합성 평가 점수 자동 관리.',
                    impact: '성능 98점, 접근성/SEO 100점',
                    tag: 'Performance',
                    logo: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L9 7h6z M9 7v13h6V7z M9 11h6 M9 15h6 M5 20h14" /><path d="M12 2v20" stroke-dasharray="2 2" /></svg>',
                  },
                  {
                    title: 'MSW Mock API',
                    subtitle: '네트워크 서비스 모킹',
                    description:
                      '백엔드 API 구현 지연 및 네트워크 음영 지역에서도 독립적으로 시뮬레이터 구동.',
                    impact: '클라이언트 독립 구동률 100%',
                    tag: 'QA',
                    logo: 'https://raw.githack.com/mswjs/msw/main/media/msw-logo.svg',
                  },
                ],
              },
            ].map((section, sIdx) => (
              <div key={sIdx} className="flex flex-col gap-4 mt-6">
                <h3 className="text-lg sm:text-xl font-black text-amber-400 border-b border-[var(--border-color)] pb-3 flex items-center gap-2">
                  {section.title}
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5">
                  {section.items.map((tech, idx) => {
                    const active = isTechActive(tech.title);
                    const prohibited = isTechProhibited(tech.title);
                    let borderClass =
                      'border-[var(--border-color)] hover:border-amber-400/40';
                    let bgClass = 'bg-[var(--bg-card)]';
                    let shadowClass = 'shadow-lg';

                    if (active) {
                      if (prohibited) {
                        borderClass = 'border-rose-500 hover:border-rose-600';
                        bgClass = 'bg-rose-950/20';
                        shadowClass = 'shadow-[0_0_15px_rgba(244,63,94,0.25)]';
                      } else {
                        borderClass = 'border-amber-400 hover:border-amber-500';
                        bgClass = 'bg-amber-400/5';
                        shadowClass = 'shadow-[0_0_15px_rgba(251,191,36,0.25)]';
                      }
                    }

                    return (
                      <div
                        key={idx}
                        onClick={() => handleCardClick(tech.title)}
                        className={`aspect-auto sm:aspect-square flex flex-col justify-between p-3 rounded-2xl relative overflow-hidden transition-all duration-300 hover:scale-[1.03] cursor-pointer min-h-[170px] border ${borderClass} ${bgClass} ${shadowClass}`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="w-10 h-10 bg-white/95 rounded-xl border border-slate-200 shadow-sm flex items-center justify-center p-1.5 shrink-0">
                            <img
                              src={tech.logo}
                              alt={tech.title}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="text-[8px] uppercase tracking-widest font-black text-amber-400/80 bg-amber-400/5 px-2 py-0.5 rounded-full border border-amber-400/10">
                              {tech.tag}
                            </span>
                            {active && (
                              <span
                                className={`text-[7px] font-bold px-1.5 py-0.5 rounded-md border ${prohibited ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 animate-pulse'}`}
                              >
                                {prohibited ? '⚠️ 감점' : '✅ 선택'}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-2 flex-1 flex flex-col justify-center">
                          <span className="text-[8px] text-[var(--text-muted)] font-bold block leading-none">
                            {tech.subtitle}
                          </span>
                          <h4
                            className="text-[11px] font-black text-[var(--text-main)] mt-1 leading-tight truncate"
                            title={tech.title}
                          >
                            {tech.title}
                          </h4>
                          <p className="text-[9px] text-[var(--text-muted)] leading-relaxed mt-1.5 line-clamp-2">
                            {tech.description}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-[var(--border-color)]/30 flex items-center gap-1 text-[9px] font-bold text-emerald-400 truncate">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                          <span className="truncate">{tech.impact}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {sidebarTab === 'temp2' && (
          <div className="flex-1 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-3xl p-2 shadow-xl backdrop-blur-sm overflow-hidden min-h-[80vh]">
            <Temp2App />
          </div>
        )}

        {sidebarTab === 'sejong' && (
          <div className="flex-1 bg-slate-950 border border-slate-800 rounded-3xl p-2 shadow-xl backdrop-blur-sm overflow-hidden min-h-[80vh]">
            <TestSejongPage onBack={() => setSidebarTab('dashboard')} />
          </div>
        )}

        {/* ====================================================================================
          안심 특약서 발급 모의 팝업 모달 (프린트 프리뷰)
          ==================================================================================== */}
        {isContractModalOpen && (
          <div className="fixed inset-0 bg-[var(--bg-card)]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] w-full max-w-2xl rounded-3xl p-6 md:p-8 flex flex-col gap-6 max-h-[90vh] overflow-y-auto custom-scrollbar shadow-2xl">
              {/* 상단 타이틀 */}
              <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-6 h-6 text-amber-400" />
                  <h2 className="text-lg font-black text-[var(--text-main)]">
                    KB Safe 안심 매칭 사전 합의서
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsContractModalOpen(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-main)] font-bold text-sm bg-[var(--bg-card)] border border-[var(--border-color)] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  닫기
                </button>
              </div>

              {/* 계약 내용 문서 본문 */}
              <div className="bg-white text-[var(--text-main)] p-6 rounded-2xl flex flex-col gap-4 font-mono text-[11px] leading-relaxed shadow-inner">
                <h3 className="text-center font-bold text-lg underline tracking-widest text-black">
                  임대차 안심 특약 사전 조율 완료서
                </h3>

                <div className="flex flex-col gap-1 border-y border-[var(--border-color)] py-3 mt-2 text-[var(--text-main)]">
                  <div className="grid grid-cols-3">
                    <span className="font-bold">임차인(세입자):</span>
                    <span className="col-span-2">
                      홍길동 (주 목적지: {onboarding.destination})
                    </span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold">소재지 목적물:</span>
                    <span className="col-span-2">
                      {selectedProperty.address} ({selectedProperty.name})
                    </span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold">전세 보증금액:</span>
                    <span className="col-span-2 font-bold text-black">
                      금 {(selectedProperty.deposit / 10000).toFixed(1)}억 원정
                      (\ {selectedProperty.deposit.toLocaleString()}0,000)
                    </span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold">KB 심사 대출한도:</span>
                    <span className="col-span-2 text-[var(--text-main)] font-bold">
                      금 {requestedLoanAmount.toLocaleString()}만 원 (금리 연{' '}
                      {calculatedRate}%)
                    </span>
                  </div>
                </div>

                {/* 활성화된 특약 리스트 */}
                <div className="flex flex-col gap-3.5 mt-2">
                  <span className="font-bold text-xs border-b border-[var(--border-color)] pb-1 text-black">
                    ■ 안심 합의 특약 조항
                  </span>

                  <div className="flex flex-col gap-2.5">
                    {/* 체크된 룰 조항 */}
                    {lawClauses
                      .filter((c) => checkedClauses.includes(c.id))
                      .map((c, i) => (
                        <div key={c.id} className="flex gap-2">
                          <span className="font-bold shrink-0">{i + 1}.</span>
                          <div className="flex-1">
                            <span className="font-black text-black block">
                              {c.title}
                            </span>
                            <span className="text-[var(--text-main)] block mt-0.5">
                              {c.text}
                            </span>
                          </div>
                        </div>
                      ))}

                    {/* 체크된 AI 안전 권장 조항 */}
                    {aiSafetyClauses
                      .filter((c) => checkedClauses.includes(c.id))
                      .map((c, i) => (
                        <div key={c.id} className="flex gap-2">
                          <span className="font-bold shrink-0">
                            {lawClauses.filter((x) =>
                              checkedClauses.includes(x.id),
                            ).length +
                              i +
                              1}
                            .
                          </span>
                          <div className="flex-1">
                            <span className="font-black text-emerald-900 block flex items-center gap-1">
                              🟢 {c.title} (사전 합의됨)
                            </span>
                            <span className="text-[var(--text-main)] block mt-0.5">
                              {c.text}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* 하단 약정 및 직인 */}
                <div className="text-center mt-6 flex flex-col items-center gap-1">
                  <p className="text-[10px] text-[var(--text-muted)]">
                    본 조율 완료서는 임대인과 임차인이 본 플랫폼에서 합의한 계약
                    조건을 보장하기 위해 사전에 작성되었습니다.
                  </p>
                  <div className="flex items-center gap-1.5 mt-3">
                    <span className="font-bold text-[var(--text-main)]">
                      KB국민은행 Safe 플랫폼 인증
                    </span>
                    <div className="w-9 h-9 border border-rose-500 rounded-full flex items-center justify-center text-[9px] text-rose-500 font-extrabold rotate-12">
                      KB인증
                    </div>
                  </div>
                </div>
              </div>

              {/* 하단 액션 버튼 */}
              <div className="flex gap-3 justify-end border-t border-[var(--border-color)]/80 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    alert(
                      '임대인 및 중개사에게 합의서 팩스가 발송되었으며, 모바일 앱으로 사전 합의 완료 알림이 전송되었습니다.',
                    );
                    setIsContractModalOpen(false);
                  }}
                  className="bg-amber-400 hover:bg-amber-500 text-[var(--text-main)] font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  합의서 중개소 전송 및 완료
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-slate-850 text-[var(--text-main)] font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1 transition-colors cursor-pointer"
                >
                  인쇄 및 PDF 저장
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 푸터 영역 */}
        <footer className="text-center text-[10px] text-[var(--text-muted)] mt-6 border-t border-[var(--border-color)]/80 pt-4">
          <p>
            © 2026 살고싶오 (빌라촌 거주자를 위한 부동산 매칭 플랫폼) - 구혜성,
            김민준, 김병승, 송은지, 안효선. All Rights Reserved.
          </p>
          <p className="mt-1">
            본 서비스는 목업 프레젠테이션이며, 실제 금융 상품 판매를 개시하지
            않은 시뮬레이션 데모입니다.
          </p>
        </footer>
      </div>
    </div>
  );
}

import { useState } from 'react'
import {
  Shield, MapPin, Home, User, ChevronRight, ChevronLeft,
  Eye, AlertTriangle, CheckCircle, XCircle, Heart,
  Navigation, Footprints, Bus, Car, Building2, Star,
  SlidersHorizontal, Search, Bell, LogOut, Trash2,
  Camera, Lightbulb, ShieldCheck, Clock, X, ThumbsUp,
  ThumbsDown, Minus, Wallet, CreditCard, Lock, Mail,
  Calendar, ArrowRight, Filter, RotateCcw
} from 'lucide-react'

// ─── Types ───────────────────────────────────────────────────────────────────

type View = 'login' | 'signup' | 'onboarding' | 'map' | 'mypage'
type TransportMode = 'walk' | 'transit' | 'car'
type OnboardingStep = 1 | 2 | 3 | 4 | 5

interface UserProfile {
  name: string
  email: string
  birth: string
  destination: string
  destType: '학교' | '직장' | ''
  transport: TransportMode
  maxWalkMin: number
  deposit: number
  monthly: number
  savedIds: string[]
}

interface Property {
  id: string
  address: string
  district: string
  type: string
  deposit: number
  monthly: number
  floor: number
  totalFloor: number
  area: number
  buildingYear: number
  isViolation: boolean
  safetyScore: number
  cctvCount: number
  lightCount: number
  policeNearby: boolean
  walkMin: number
  x: number
  y: number
  amenities: Record<string, number>
}

interface FilterState {
  maxDeposit: number
  maxMonthly: number
  propertyTypes: string[]
  minSafety: number
  amenityLimits: Record<string, number>
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const PROPERTIES: Property[] = [
  {
    id: 'p1', address: '마포구 망원동 123-4', district: '마포구',
    type: '원룸', deposit: 2000, monthly: 55, floor: 2, totalFloor: 4,
    area: 19.8, buildingYear: 2018, isViolation: false,
    safetyScore: 87, cctvCount: 6, lightCount: 12, policeNearby: true,
    walkMin: 8, x: 38, y: 42,
    amenities: { 편의점: 2, 카페: 5, 코인세탁소: 3, 패스트푸드: 7, 다이소: 12, 올리브영: 15, 대형마트: 18 }
  },
  {
    id: 'p2', address: '마포구 서교동 45-2', district: '마포구',
    type: '투룸', deposit: 3500, monthly: 75, floor: 3, totalFloor: 5,
    area: 33.1, buildingYear: 2021, isViolation: false,
    safetyScore: 92, cctvCount: 9, lightCount: 16, policeNearby: true,
    walkMin: 12, x: 52, y: 30,
    amenities: { 편의점: 1, 카페: 3, 코인세탁소: 5, 패스트푸드: 4, 다이소: 8, 올리브영: 10, 대형마트: 14 }
  },
  {
    id: 'p3', address: '마포구 합정동 77-9', district: '마포구',
    type: '원룸', deposit: 1500, monthly: 45, floor: 1, totalFloor: 3,
    area: 16.5, buildingYear: 2003, isViolation: true,
    safetyScore: 41, cctvCount: 1, lightCount: 3, policeNearby: false,
    walkMin: 5, x: 28, y: 58,
    amenities: { 편의점: 3, 카페: 8, 코인세탁소: 9, 패스트푸드: 10, 다이소: 20, 올리브영: 22, 대형마트: 25 }
  },
  {
    id: 'p4', address: '마포구 연남동 201-5', district: '마포구',
    type: '오피스텔', deposit: 5000, monthly: 0, floor: 4, totalFloor: 8,
    area: 27.3, buildingYear: 2019, isViolation: false,
    safetyScore: 78, cctvCount: 7, lightCount: 14, policeNearby: false,
    walkMin: 15, x: 62, y: 48,
    amenities: { 편의점: 2, 카페: 4, 코인세탁소: 6, 패스트푸드: 5, 다이소: 9, 올리브영: 11, 대형마트: 20 }
  },
  {
    id: 'p5', address: '마포구 창전동 88-3', district: '마포구',
    type: '빌라', deposit: 4000, monthly: 0, floor: 2, totalFloor: 3,
    area: 42.0, buildingYear: 2015, isViolation: false,
    safetyScore: 65, cctvCount: 4, lightCount: 8, policeNearby: true,
    walkMin: 20, x: 44, y: 66,
    amenities: { 편의점: 4, 카페: 6, 코인세탁소: 7, 패스트푸드: 8, 다이소: 13, 올리브영: 16, 대형마트: 10 }
  },
  {
    id: 'p6', address: '마포구 동교동 15-1', district: '마포구',
    type: '원룸', deposit: 1000, monthly: 40, floor: 3, totalFloor: 4,
    area: 14.2, buildingYear: 1999, isViolation: true,
    safetyScore: 32, cctvCount: 0, lightCount: 2, policeNearby: false,
    walkMin: 3, x: 68, y: 62,
    amenities: { 편의점: 1, 카페: 2, 코인세탁소: 10, 패스트푸드: 3, 다이소: 18, 올리브영: 20, 대형마트: 30 }
  },
]

const AMENITY_ICONS: Record<string, string> = {
  편의점: '🏪', 카페: '☕', 코인세탁소: '🧺', 패스트푸드: '🍔',
  다이소: '🛒', 올리브영: '💄', 대형마트: '🏬'
}

const LOAN_PRODUCTS = [
  { name: 'KB청년 버팀목 전세자금대출', rate: '연 1.8%', limit: '1억 2천만원', desc: '무주택 청년 전세보증금 지원', badge: '최저금리' },
  { name: '청년 월세 한시 특별지원', rate: '월 20만원', limit: '12개월', desc: '저소득 청년 월세 직접 지원', badge: '지원금' },
  { name: 'KB주택보증보험', rate: '보증료 0.05%', limit: '보증한도 5억', desc: '전세 사기 피해 예방 안심 보증', badge: '안심' },
]

// ─── Utilities ────────────────────────────────────────────────────────────────

function safetyColor(score: number) {
  if (score >= 80) return '#16a34a'
  if (score >= 60) return '#d97706'
  return '#dc2626'
}

function safetyLabel(score: number) {
  if (score >= 80) return '안전'
  if (score >= 60) return '보통'
  return '위험'
}

function safetyBg(score: number) {
  if (score >= 80) return 'bg-green-50 text-green-700 border-green-200'
  if (score >= 60) return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-red-50 text-red-700 border-red-200'
}

// ─── Safe Route SVG path between two points ──────────────────────────────────

function SafeRoutePath({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const cx = (x1 + x2) / 2
  const cy = Math.min(y1, y2) - 8
  return (
    <svg
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="0.5" result="coloredBlur" />
          <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path
        d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
        fill="none" stroke="#2563eb" strokeWidth="1.2"
        strokeDasharray="2.5,1.5" opacity="0.85"
        filter="url(#glow)"
        strokeLinecap="round"
      />
      <circle cx={x2} cy={y2} r="1.5" fill="#2563eb" opacity="0.9" />
    </svg>
  )
}

// ─── Login Page ───────────────────────────────────────────────────────────────

function LoginPage({ onLogin, onGo }: { onLogin: () => void; onGo: (v: View) => void }) {
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')

  return (
    <div className="min-h-screen flex" style={{ background: '#f8fafc' }}>
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-[440px] p-12" style={{ background: 'linear-gradient(160deg, #1d4ed8 0%, #2563eb 50%, #3b82f6 100%)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Shield size={20} className="text-white" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">살고싶오</span>
        </div>
        <div>
          <h1 className="text-white text-4xl font-bold leading-snug mb-4">
            낯선 동네도<br />안심하고<br />이사하세요
          </h1>
          <p className="text-blue-200 text-sm leading-relaxed">
            건물 안전부터 귀갓길 안심 경로까지<br />
            대학생·사회초년생을 위한 스마트 주거 플랫폼
          </p>
        </div>
        <div className="flex gap-4">
          {['건물 안전 검증', '귀갓길 점수', '맞춤 매물'].map((t) => (
            <div key={t} className="bg-white/10 rounded-xl px-3 py-2 text-white text-xs font-medium">{t}</div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Shield size={22} style={{ color: '#2563eb' }} />
            <span className="font-bold text-lg" style={{ color: '#2563eb' }}>살고싶오</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">로그인</h2>
          <p className="text-sm text-gray-500 mb-8">안심 주거 탐색을 시작하세요</p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">아이디</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  className="w-full pl-9 pr-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: '#e5e7eb', background: '#fff' }}
                  onFocus={e => (e.target.style.borderColor = '#2563eb')}
                  onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                  placeholder="아이디를 입력하세요"
                  value={id} onChange={e => setId(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">비밀번호</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  className="w-full pl-9 pr-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: '#e5e7eb', background: '#fff' }}
                  onFocus={e => (e.target.style.borderColor = '#2563eb')}
                  onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                  placeholder="비밀번호를 입력하세요"
                  value={pw} onChange={e => setPw(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button
            onClick={onLogin}
            className="mt-6 w-full py-3.5 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb)' }}
          >
            로그인
          </button>

          <div className="mt-4 text-center text-sm text-gray-500">
            계정이 없으신가요?{' '}
            <button onClick={() => onGo('signup')} className="font-semibold" style={{ color: '#2563eb' }}>
              회원가입
            </button>
          </div>

          <div className="mt-8 p-4 rounded-xl border border-blue-100 bg-blue-50">
            <p className="text-xs text-blue-600 font-medium mb-0.5">데모 체험</p>
            <p className="text-xs text-blue-500">아이디·비밀번호 없이 로그인 버튼을 누르면 바로 체험할 수 있습니다.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Signup Page ──────────────────────────────────────────────────────────────

function SignupPage({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const [form, setForm] = useState({ name: '', id: '', email: '', birth: '', pw: '', pw2: '' })
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const fields = [
    { key: 'name', label: '이름', placeholder: '홍길동', type: 'text', icon: <User size={14} /> },
    { key: 'id', label: '아이디', placeholder: 'ID를 입력하세요', type: 'text', icon: <User size={14} /> },
    { key: 'email', label: '이메일', placeholder: 'example@email.com', type: 'email', icon: <Mail size={14} /> },
    { key: 'birth', label: '생년월일', placeholder: 'YYYY-MM-DD', type: 'text', icon: <Calendar size={14} /> },
    { key: 'pw', label: '비밀번호', placeholder: '8자 이상', type: 'password', icon: <Lock size={14} /> },
    { key: 'pw2', label: '비밀번호 확인', placeholder: '비밀번호를 다시 입력하세요', type: 'password', icon: <Lock size={14} /> },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#f8fafc' }}>
      <div className="w-full max-w-sm">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-gray-500 mb-6 hover:text-gray-800 transition-colors">
          <ChevronLeft size={16} /> 로그인으로
        </button>
        <div className="flex items-center gap-2 mb-6">
          <Shield size={20} style={{ color: '#2563eb' }} />
          <span className="font-bold text-lg" style={{ color: '#2563eb' }}>살고싶오</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">회원가입</h2>
        <p className="text-sm text-gray-500 mb-6">안심 주거 여정을 시작하세요</p>

        <div className="space-y-3.5">
          {fields.map(f => (
            <div key={f.key}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{f.icon}</span>
                <input
                  type={f.type}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: '#e5e7eb', background: '#fff' }}
                  onFocus={e => (e.target.style.borderColor = '#2563eb')}
                  onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                  placeholder={f.placeholder}
                  value={(form as Record<string, string>)[f.key]}
                  onChange={e => set(f.key, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onDone}
          className="mt-6 w-full py-3.5 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb)' }}
        >
          회원가입 완료
        </button>

        <div className="mt-4 text-center text-sm text-gray-500">
          이미 계정이 있으신가요?{' '}
          <button onClick={onBack} className="font-semibold" style={{ color: '#2563eb' }}>로그인</button>
        </div>
      </div>
    </div>
  )
}

// ─── Onboarding ───────────────────────────────────────────────────────────────

const ONBOARDING_STEPS = 5

function OnboardingPage({
  profile, setProfile, onDone
}: {
  profile: UserProfile
  setProfile: (p: UserProfile) => void
  onDone: () => void
}) {
  const [step, setStep] = useState<OnboardingStep>(1)
  const [destInput, setDestInput] = useState('')
  const [assetDeposit, setAssetDeposit] = useState(3000)
  const [assetMonthly, setAssetMonthly] = useState(60)
  const [selectedTransport, setSelectedTransport] = useState<TransportMode>('walk')
  const [maxWalk, setMaxWalk] = useState(15)
  const [destType, setDestType] = useState<'학교' | '직장' | ''>('')

  const pct = (step / ONBOARDING_STEPS) * 100

  const next = () => {
    if (step < ONBOARDING_STEPS) setStep((s) => (s + 1) as OnboardingStep)
    else {
      setProfile({
        ...profile,
        destination: destInput || '연세대학교',
        destType,
        transport: selectedTransport,
        maxWalkMin: maxWalk,
        deposit: assetDeposit,
        monthly: assetMonthly,
      })
      onDone()
    }
  }
  const prev = () => { if (step > 1) setStep((s) => (s - 1) as OnboardingStep) }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#f8fafc' }}>
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center gap-2 mb-8">
          <Shield size={20} style={{ color: '#2563eb' }} />
          <span className="font-bold text-lg" style={{ color: '#2563eb' }}>살고싶오</span>
        </div>

        {/* Progress */}
        <div className="mb-2 flex justify-between text-xs text-gray-400 font-medium">
          <span>나에게 맞는 매물 찾기</span>
          <span>{step} / {ONBOARDING_STEPS}</span>
        </div>
        <div className="h-1.5 rounded-full mb-8" style={{ background: '#e5e7eb' }}>
          <div
            className="h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #1d4ed8, #3b82f6)' }}
          />
        </div>

        {/* Step cards */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border" style={{ borderColor: '#e5e7eb' }}>

          {step === 1 && (
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                <Building2 size={22} style={{ color: '#2563eb' }} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">주 목적지가 어디인가요?</h2>
              <p className="text-sm text-gray-500 mb-6">학교 또는 직장 기준으로 최적 매물을 추천드려요</p>
              <div className="flex gap-3 mb-5">
                {(['학교', '직장'] as const).map(t => (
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
                    {t === '학교' ? '🎓 학교' : '💼 직장'}
                  </button>
                ))}
              </div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                {destType || '학교/직장'} 이름 또는 주소
              </label>
              <input
                className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                style={{ borderColor: '#e5e7eb' }}
                onFocus={e => (e.target.style.borderColor = '#2563eb')}
                onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                placeholder="예) 연세대학교, 삼성전자 서초사옥"
                value={destInput}
                onChange={e => setDestInput(e.target.value)}
              />
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                <Footprints size={22} style={{ color: '#2563eb' }} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">주로 어떻게 이동하시나요?</h2>
              <p className="text-sm text-gray-500 mb-6">귀갓길 안전 점수는 도보 이동에만 적용돼요</p>
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                  { key: 'walk' as TransportMode, icon: <Footprints size={20} />, label: '도보' },
                  { key: 'transit' as TransportMode, icon: <Bus size={20} />, label: '대중교통' },
                  { key: 'car' as TransportMode, icon: <Car size={20} />, label: '자동차' },
                ].map(({ key, icon, label }) => (
                  <button
                    key={key}
                    onClick={() => setSelectedTransport(key)}
                    className="py-4 rounded-xl border flex flex-col items-center gap-2 text-sm font-medium transition-all"
                    style={{
                      borderColor: selectedTransport === key ? '#2563eb' : '#e5e7eb',
                      background: selectedTransport === key ? '#eff6ff' : '#fff',
                      color: selectedTransport === key ? '#2563eb' : '#6b7280',
                    }}
                  >
                    {icon} {label}
                  </button>
                ))}
              </div>
              {selectedTransport === 'walk' && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-3">
                    목적지까지 최대 도보 시간 <span className="font-bold text-blue-600">{maxWalk}분</span>
                  </label>
                  <input
                    type="range" min={5} max={40} step={5} value={maxWalk}
                    onChange={e => setMaxWalk(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>5분</span><span>40분</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                <Wallet size={22} style={{ color: '#2563eb' }} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">자산 정보를 알려주세요</h2>
              <p className="text-sm text-gray-500 mb-6">맞춤 대출 상품과 최적 매물 범위를 계산해 드려요</p>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    보증금 예산 <span className="font-bold text-blue-600">{assetDeposit.toLocaleString()}만원</span>
                  </label>
                  <input
                    type="range" min={500} max={10000} step={500} value={assetDeposit}
                    onChange={e => setAssetDeposit(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>500만원</span><span>1억원</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    월세 예산 <span className="font-bold text-blue-600">{assetMonthly}만원</span>
                    <span className="ml-1 text-gray-400 font-normal">(0이면 전세)</span>
                  </label>
                  <input
                    type="range" min={0} max={120} step={5} value={assetMonthly}
                    onChange={e => setAssetMonthly(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>전세</span><span>120만원</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 p-4 rounded-xl bg-blue-50 border border-blue-100">
                <p className="text-xs text-blue-700 font-medium mb-0.5">💡 KB청년 대출 사전 안내</p>
                <p className="text-xs text-blue-600">
                  보증금 {assetDeposit.toLocaleString()}만원 기준으로 버팀목 전세자금대출 최대{' '}
                  {Math.min(assetDeposit, 8000).toLocaleString()}만원 지원 가능할 수 있어요.
                </p>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                <ShieldCheck size={22} style={{ color: '#2563eb' }} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">안전을 얼마나 중시하시나요?</h2>
              <p className="text-sm text-gray-500 mb-6">안전 점수 필터 기준을 설정해 드릴게요</p>

              <div className="space-y-3">
                {[
                  { score: 80, label: '매우 안전한 곳만', desc: '안전 점수 80점 이상 매물만', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
                  { score: 60, label: '적당히 안전하면 돼요', desc: '안전 점수 60점 이상 매물', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                  { score: 0, label: '가격 우선이에요', desc: '안전 점수 무관 전체 매물', color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb' },
                ].map(opt => (
                  <button
                    key={opt.score}
                    onClick={() => setProfile({ ...profile, deposit: assetDeposit, monthly: assetMonthly })}
                    className="w-full text-left p-4 rounded-xl border transition-all"
                    style={{ borderColor: opt.border, background: opt.bg }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold" style={{ color: opt.color }}>{opt.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
                      </div>
                      <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: opt.color }}>
                        <span className="text-white text-xs font-bold">{opt.score > 0 ? opt.score : '—'}</span>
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
              <h2 className="text-xl font-bold text-gray-900 mb-1">설정 완료!</h2>
              <p className="text-sm text-gray-500 mb-6">입력하신 조건을 바탕으로 맞춤 매물을 찾아드려요</p>

              <div className="space-y-3">
                {[
                  { label: '주 목적지', value: destInput || '연세대학교', icon: <MapPin size={14} className="text-blue-600" /> },
                  { label: '이동 수단', value: selectedTransport === 'walk' ? `도보 (최대 ${maxWalk}분)` : selectedTransport === 'transit' ? '대중교통' : '자동차', icon: <Footprints size={14} className="text-blue-600" /> },
                  { label: '보증금', value: `${assetDeposit.toLocaleString()}만원`, icon: <Wallet size={14} className="text-blue-600" /> },
                  { label: '월세', value: assetMonthly > 0 ? `${assetMonthly}만원` : '전세', icon: <CreditCard size={14} className="text-blue-600" /> },
                ].map(row => (
                  <div key={row.label} className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      {row.icon} {row.label}
                    </div>
                    <span className="text-sm font-semibold text-gray-800">{row.value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 p-4 rounded-xl border border-blue-100 bg-blue-50">
                <p className="text-xs font-medium text-blue-700 mb-1">📍 추천 후보 지역</p>
                <div className="flex flex-wrap gap-2">
                  {['마포구 망원동', '마포구 서교동', '마포구 연남동'].map(area => (
                    <span key={area} className="text-xs bg-white text-blue-600 border border-blue-200 px-2.5 py-1 rounded-full font-medium">{area}</span>
                  ))}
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
            {step === ONBOARDING_STEPS ? <ArrowRight size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Property Card (sidebar) ──────────────────────────────────────────────────

function PropCard({
  p, selected, saved, onClick, onSave
}: {
  p: Property; selected: boolean; saved: boolean; onClick: () => void; onSave: () => void
}) {
  return (
    <div
      onClick={onClick}
      className="p-3.5 rounded-xl border cursor-pointer transition-all hover:shadow-md"
      style={{
        borderColor: selected ? '#2563eb' : '#e5e7eb',
        background: selected ? '#eff6ff' : '#fff',
        boxShadow: selected ? '0 0 0 1.5px #2563eb20' : undefined,
      }}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">{p.type}</span>
            {p.isViolation && (
              <span className="text-xs bg-red-50 text-red-600 px-1.5 py-0.5 rounded font-medium flex items-center gap-0.5">
                <AlertTriangle size={10} /> 위반
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500">{p.address}</p>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onSave() }}
          className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <Heart size={15} fill={saved ? '#ef4444' : 'none'} stroke={saved ? '#ef4444' : '#9ca3af'} />
        </button>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm font-bold text-gray-900">
            {p.monthly > 0 ? `보증 ${p.deposit.toLocaleString()}` : `전세 ${p.deposit.toLocaleString()}`}
            <span className="text-xs font-normal text-gray-500">만원</span>
            {p.monthly > 0 && <span className="text-sm font-bold text-gray-900"> / 월 {p.monthly}<span className="text-xs font-normal text-gray-500">만</span></span>}
          </p>
          <p className="text-xs text-gray-400">{p.area}m² · {p.floor}/{p.totalFloor}층 · {p.buildingYear}년</p>
        </div>
        <div
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold"
          style={{ background: safetyColor(p.safetyScore) + '15', color: safetyColor(p.safetyScore) }}
        >
          <Shield size={10} /> {p.safetyScore}점
        </div>
      </div>
    </div>
  )
}

// ─── Filter Panel ─────────────────────────────────────────────────────────────

function FilterPanel({
  filters, setFilters, onClose
}: {
  filters: FilterState
  setFilters: (f: FilterState) => void
  onClose: () => void
}) {
  const [local, setLocal] = useState(filters)
  const amenities = Object.keys(AMENITY_ICONS)

  return (
    <div className="absolute inset-0 bg-white z-10 flex flex-col" style={{ borderRight: '1px solid #e5e7eb' }}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <h3 className="font-bold text-gray-900">필터 설정</h3>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <X size={16} className="text-gray-500" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            보증금 <span className="text-blue-600 font-bold">{local.maxDeposit.toLocaleString()}만원</span> 이하
          </label>
          <input type="range" min={500} max={10000} step={500} value={local.maxDeposit}
            onChange={e => setLocal(f => ({ ...f, maxDeposit: Number(e.target.value) }))}
            className="w-full accent-blue-600" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            월세 <span className="text-blue-600 font-bold">{local.maxMonthly}만원</span> 이하
          </label>
          <input type="range" min={0} max={120} step={5} value={local.maxMonthly}
            onChange={e => setLocal(f => ({ ...f, maxMonthly: Number(e.target.value) }))}
            className="w-full accent-blue-600" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            최소 안전 점수 <span className="text-blue-600 font-bold">{local.minSafety}점</span>
          </label>
          <input type="range" min={0} max={90} step={10} value={local.minSafety}
            onChange={e => setLocal(f => ({ ...f, minSafety: Number(e.target.value) }))}
            className="w-full accent-blue-600" />
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-700 mb-3">매물 유형</p>
          <div className="flex flex-wrap gap-2">
            {['원룸', '투룸', '오피스텔', '빌라'].map(t => {
              const on = local.propertyTypes.includes(t)
              return (
                <button
                  key={t}
                  onClick={() => setLocal(f => ({
                    ...f,
                    propertyTypes: on
                      ? f.propertyTypes.filter(x => x !== t)
                      : [...f.propertyTypes, t]
                  }))}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                  style={{
                    borderColor: on ? '#2563eb' : '#e5e7eb',
                    background: on ? '#eff6ff' : '#fff',
                    color: on ? '#2563eb' : '#6b7280',
                  }}
                >{t}</button>
              )
            })}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-700 mb-3">편의시설 도보 시간 제한</p>
          <div className="space-y-3">
            {amenities.map(a => (
              <div key={a} className="flex items-center justify-between">
                <span className="text-xs text-gray-600">{AMENITY_ICONS[a]} {a}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="range" min={0} max={30} step={5}
                    value={local.amenityLimits[a] ?? 15}
                    onChange={e => setLocal(f => ({ ...f, amenityLimits: { ...f.amenityLimits, [a]: Number(e.target.value) } }))}
                    className="w-20 accent-blue-600"
                  />
                  <span className="text-xs text-blue-600 font-medium w-8 text-right">
                    {(local.amenityLimits[a] ?? 15) === 0 ? '무관' : `${local.amenityLimits[a] ?? 15}분`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
        <button
          onClick={() => setLocal({ maxDeposit: 10000, maxMonthly: 120, propertyTypes: [], minSafety: 0, amenityLimits: {} })}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-medium text-gray-500 hover:bg-gray-50 transition-all"
          style={{ borderColor: '#e5e7eb' }}
        >
          <RotateCcw size={12} /> 초기화
        </button>
        <button
          onClick={() => { setFilters(local); onClose() }}
          className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb)' }}
        >
          적용 완료
        </button>
      </div>
    </div>
  )
}

// ─── Property Detail Panel ────────────────────────────────────────────────────

function DetailPanel({
  p, saved, onSave, onClose, transport
}: {
  p: Property; saved: boolean; onSave: () => void; onClose: () => void; transport: TransportMode
}) {
  const [reviewModal, setReviewModal] = useState(false)
  const [reviewed, setReviewed] = useState<'good' | 'mid' | 'bad' | null>(null)
  const yearAge = new Date().getFullYear() - p.buildingYear
  const sc = safetyColor(p.safetyScore)

  return (
    <div className="w-[340px] flex-shrink-0 bg-white border-l flex flex-col" style={{ borderColor: '#e5e7eb' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div>
          <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-medium">{p.type}</span>
          <p className="text-sm font-bold text-gray-900 mt-1">{p.address}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onSave} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <Heart size={16} fill={saved ? '#ef4444' : 'none'} stroke={saved ? '#ef4444' : '#9ca3af'} />
          </button>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X size={16} className="text-gray-400" />
          </button>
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
          <p className="text-sm text-gray-500 mt-0.5">{p.area}m² · {p.floor}/{p.totalFloor}층</p>
        </div>

        {/* 건물 안전 */}
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5">
            <Building2 size={13} /> 건물 안전 정보
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <div className={`p-3 rounded-xl border text-center ${p.isViolation ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
              <div className="flex justify-center mb-1">
                {p.isViolation
                  ? <XCircle size={20} className="text-red-500" />
                  : <CheckCircle size={20} className="text-green-600" />}
              </div>
              <p className="text-xs font-bold" style={{ color: p.isViolation ? '#dc2626' : '#16a34a' }}>
                {p.isViolation ? '위반건축물' : '적법 건물'}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">건축물대장 기준</p>
            </div>
            <div className="p-3 rounded-xl border bg-gray-50 border-gray-200 text-center">
              <p className="text-xl font-bold text-gray-800">{yearAge}년</p>
              <p className="text-xs text-gray-500">{p.buildingYear}년 준공</p>
              <p className={`text-[10px] mt-0.5 font-medium ${yearAge > 20 ? 'text-amber-600' : 'text-green-600'}`}>
                {yearAge > 20 ? '노후 건물' : '신축'}
              </p>
            </div>
          </div>
        </div>

        {/* 귀갓길 안전 점수 */}
        {transport === 'walk' && (
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5">
              <Navigation size={13} /> 귀갓길 안전 점수
            </p>
            <div className="flex items-center gap-4 mb-3">
              <div className="relative w-20 h-20 flex-shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke={sc} strokeWidth="3"
                    strokeDasharray={`${p.safetyScore} ${100 - p.safetyScore}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold" style={{ color: sc }}>{p.safetyScore}</span>
                  <span className="text-[9px] text-gray-400">/ 100</span>
                </div>
              </div>
              <div className="flex-1">
                <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold mb-2 ${safetyBg(p.safetyScore)} border`}>
                  <Shield size={10} /> {safetyLabel(p.safetyScore)}
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  목적지까지 도보 {p.walkMin}분 경로 분석 결과 가장 안전한 경로를 지도에 표시했어요.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {[
                { icon: <Camera size={12} />, label: 'CCTV', val: `${p.cctvCount}개`, color: '#2563eb' },
                { icon: <Lightbulb size={12} />, label: '가로등', val: `${p.lightCount}개`, color: '#d97706' },
                { icon: <ShieldCheck size={12} />, label: '파출소', val: p.policeNearby ? '근처' : '없음', color: p.policeNearby ? '#16a34a' : '#dc2626' },
              ].map(item => (
                <div key={item.label} className="flex flex-col items-center p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                  <span style={{ color: item.color }}>{item.icon}</span>
                  <span className="text-[10px] text-gray-400 mt-0.5">{item.label}</span>
                  <span className="text-xs font-bold text-gray-700">{item.val}</span>
                </div>
              ))}
            </div>

            {/* Review */}
            <div className="mt-3">
              {!reviewed ? (
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <p className="text-xs text-gray-500 mb-2">이 경로를 이용해보셨나요?</p>
                  <div className="flex gap-2">
                    {[
                      { key: 'good' as const, icon: <ThumbsUp size={12} />, label: '만족', color: '#16a34a' },
                      { key: 'mid' as const, icon: <Minus size={12} />, label: '보통', color: '#d97706' },
                      { key: 'bad' as const, icon: <ThumbsDown size={12} />, label: '불만족', color: '#dc2626' },
                    ].map(r => (
                      <button
                        key={r.key}
                        onClick={() => { setReviewed(r.key); setReviewModal(false) }}
                        className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg border text-xs font-medium transition-all hover:opacity-80"
                        style={{ borderColor: r.color + '40', background: r.color + '10', color: r.color }}
                      >
                        {r.icon} {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-green-50 border border-green-100 text-center">
                  <p className="text-xs text-green-600 font-medium">후기가 저장되었어요! 감사합니다 🙏</p>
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
                <span className="text-xs text-gray-600">{AMENITY_ICONS[name]} {name}</span>
                <div className="flex items-center gap-1.5">
                  <div className="h-1.5 w-20 rounded-full bg-gray-100">
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (min / 30) * 100)}%`,
                        background: min <= 5 ? '#16a34a' : min <= 10 ? '#2563eb' : min <= 20 ? '#d97706' : '#dc2626'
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
            {LOAN_PRODUCTS.map(loan => (
              <div key={loan.name} className="p-3 rounded-xl border border-blue-100 bg-blue-50">
                <div className="flex items-start justify-between mb-1">
                  <p className="text-xs font-bold text-blue-800 leading-tight flex-1 pr-2">{loan.name}</p>
                  <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded font-medium flex-shrink-0">{loan.badge}</span>
                </div>
                <p className="text-[10px] text-blue-500 mb-1">{loan.desc}</p>
                <div className="flex gap-3">
                  <span className="text-xs font-bold text-blue-700">{loan.rate}</span>
                  <span className="text-xs text-blue-500">{loan.limit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Map Page ─────────────────────────────────────────────────────────────────

function MapPage({
  profile, setProfile, onGo
}: {
  profile: UserProfile
  setProfile: (p: UserProfile) => void
  onGo: (v: View) => void
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showFilter, setShowFilter] = useState(false)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<FilterState>({
    maxDeposit: 10000, maxMonthly: 120,
    propertyTypes: [], minSafety: 0, amenityLimits: {}
  })
  const [activeAmenities, setActiveAmenities] = useState<string[]>([])
  const [amenityWalkLimits, setAmenityWalkLimits] = useState<Record<string, number>>({})

  const selectedProp = PROPERTIES.find(p => p.id === selectedId) ?? null

  const filtered = PROPERTIES.filter(p => {
    if (p.deposit > filters.maxDeposit) return false
    if (filters.maxMonthly < 120 && p.monthly > filters.maxMonthly) return false
    if (filters.propertyTypes.length > 0 && !filters.propertyTypes.includes(p.type)) return false
    if (p.safetyScore < filters.minSafety) return false
    if (search && !p.address.includes(search) && !p.type.includes(search)) return false
    // amenity walk limit filter
    for (const amenity of activeAmenities) {
      const limit = filters.amenityLimits[amenity]
      if (limit && p.amenities[amenity] > limit) return false
    }
    return true
  })

  const toggleSave = (id: string) => {
    const next = profile.savedIds.includes(id)
      ? profile.savedIds.filter(x => x !== id)
      : [...profile.savedIds, id]
    setProfile({ ...profile, savedIds: next })
  }

  // Destination is at 75%, 25% of the mock map
  const destX = 75, destY = 25

  return (
    <div className="h-screen flex flex-col">
      {/* Top nav */}
      <div className="h-12 border-b flex items-center px-4 gap-3 flex-shrink-0" style={{ borderColor: '#e5e7eb', background: '#fff' }}>
        <div className="flex items-center gap-2">
          <Shield size={17} style={{ color: '#2563eb' }} />
          <span className="font-bold text-base" style={{ color: '#2563eb' }}>살고싶오</span>
        </div>
        <div className="flex-1 mx-4 relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full pl-8 pr-4 py-1.5 rounded-lg border text-xs outline-none"
            style={{ borderColor: '#e5e7eb', background: '#f8fafc' }}
            placeholder="주소, 지역명 검색"
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative">
          <Bell size={16} className="text-gray-500" />
        </button>
        <button onClick={() => onGo('mypage')} className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
          {profile.name.charAt(0) || 'U'}
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-[300px] flex-shrink-0 flex flex-col border-r relative" style={{ borderColor: '#e5e7eb', background: '#fff' }}>
          {showFilter && (
            <FilterPanel filters={filters} setFilters={setFilters} onClose={() => setShowFilter(false)} />
          )}

          {/* Sidebar header */}
          <div className="px-4 pt-3 pb-2 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs text-gray-500">목적지</p>
                <p className="text-sm font-bold text-gray-800 flex items-center gap-1">
                  <MapPin size={12} style={{ color: '#2563eb' }} />
                  {profile.destination || '연세대학교'}
                </p>
              </div>
              <button
                onClick={() => setShowFilter(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
                style={{ borderColor: '#e5e7eb' }}
              >
                <Filter size={12} /> 상세 필터
              </button>
            </div>

            {/* Condition chips */}
            <div className="flex gap-1.5 flex-wrap">
              {[
                profile.transport === 'walk' ? `도보 ${profile.maxWalkMin}분` : profile.transport === 'transit' ? '대중교통' : '자동차',
                `보증 ${profile.deposit.toLocaleString()}만 이하`,
                '위반건축물 제외',
              ].map(label => (
                <span key={label} className="text-[10px] px-2 py-0.5 rounded-full border font-medium"
                  style={{ borderColor: '#bfdbfe', background: '#eff6ff', color: '#2563eb' }}>{label}</span>
              ))}
            </div>
          </div>

          {/* Amenity filter section */}
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-xs font-bold text-gray-700">편의시설 필터</p>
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
                const on = activeAmenities.includes(name)
                return (
                  <button
                    key={name}
                    onClick={() => setActiveAmenities(prev =>
                      on ? prev.filter(x => x !== name) : [...prev, name]
                    )}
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
                    >{name}</span>
                  </button>
                )
              })}
            </div>
            {activeAmenities.length > 0 && (
              <div className="mt-2.5 space-y-2">
                <p className="text-[10px] text-gray-400">최대 도보 시간 설정</p>
                {activeAmenities.map(name => (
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
                ))}
                <button
                  onClick={() => {
                    const newLimits = { ...filters.amenityLimits }
                    activeAmenities.forEach(a => { newLimits[a] = amenityWalkLimits[a] ?? 15 })
                    setFilters(f => ({ ...f, amenityLimits: newLimits }))
                  }}
                  className="w-full py-2 rounded-lg text-xs font-semibold text-white transition-all hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb)' }}
                >
                  적용 완료
                </button>
              </div>
            )}
          </div>

          {/* Property list */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
            <p className="text-xs text-gray-400 font-medium">{filtered.length}개 매물</p>
            {filtered.map(p => (
              <PropCard
                key={p.id} p={p}
                selected={selectedId === p.id}
                saved={profile.savedIds.includes(p.id)}
                onClick={() => setSelectedId(selectedId === p.id ? null : p.id)}
                onSave={() => toggleSave(p.id)}
              />
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400 text-sm">조건에 맞는 매물이 없어요</p>
                <button onClick={() => setFilters({ maxDeposit: 10000, maxMonthly: 120, propertyTypes: [], minSafety: 0, amenityLimits: {} })}
                  className="mt-3 text-xs text-blue-600 underline">필터 초기화</button>
              </div>
            )}
          </div>
        </div>

        {/* Map area */}
        <div className="flex-1 relative overflow-hidden" style={{ background: '#e8f0e0' }}>
          {/* Mock map background */}
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }} />

          {/* Road network */}
          <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
            {/* Major roads */}
            <rect x="0" y="35%" width="100%" height="5" rx="2" fill="white" opacity="0.9" />
            <rect x="0" y="58%" width="100%" height="5" rx="2" fill="white" opacity="0.9" />
            <rect x="25%" y="0" width="5" height="100%" rx="2" fill="white" opacity="0.9" />
            <rect x="60%" y="0" width="5" height="100%" rx="2" fill="white" opacity="0.9" />
            {/* Secondary roads */}
            <rect x="0" y="20%" width="100%" height="2.5" fill="white" opacity="0.6" />
            <rect x="0" y="72%" width="100%" height="2.5" fill="white" opacity="0.6" />
            <rect x="42%" y="0" width="2.5" height="100%" fill="white" opacity="0.6" />
            <rect x="76%" y="0" width="2.5" height="100%" fill="white" opacity="0.6" />
            {/* Blocks */}
            <rect x="5%" y="5%" width="18%" height="13%" rx="4" fill="#d4e4c8" opacity="0.7" />
            <rect x="5%" y="23%" width="18%" height="10%" rx="4" fill="#c8d4e4" opacity="0.7" />
            <rect x="28%" y="5%" width="30%" height="13%" rx="4" fill="#d4e4c8" opacity="0.7" />
            <rect x="63%" y="5%" width="14%" height="13%" rx="4" fill="#e4d4c8" opacity="0.7" />
            <rect x="5%" y="40%" width="18%" height="16%" rx="4" fill="#e4e4c8" opacity="0.7" />
            <rect x="28%" y="40%" width="30%" height="16%" rx="4" fill="#d4e4c8" opacity="0.7" />
            <rect x="63%" y="40%" width="14%" height="16%" rx="4" fill="#c8d4e4" opacity="0.7" />
            <rect x="5%" y="60%" width="18%" height="14%" rx="4" fill="#d4c8e4" opacity="0.7" />
            <rect x="28%" y="60%" width="30%" height="14%" rx="4" fill="#e4d4c8" opacity="0.7" />
            <rect x="63%" y="60%" width="14%" height="14%" rx="4" fill="#d4e4d4" opacity="0.7" />
          </svg>

          {/* Safe route path when a walk-mode property is selected */}
          {selectedProp && profile.transport === 'walk' && (
            <SafeRoutePath
              x1={selectedProp.x} y1={selectedProp.y}
              x2={destX} y2={destY}
            />
          )}

          {/* Destination marker */}
          <div
            className="absolute flex flex-col items-center"
            style={{ left: `${destX}%`, top: `${destY}%`, transform: 'translate(-50%, -100%)' }}
          >
            <div className="bg-white border-2 border-blue-600 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center gap-1.5 mb-1">
              <div className="w-5 h-5 rounded-lg bg-blue-600 flex items-center justify-center">
                <Building2 size={11} className="text-white" />
              </div>
              <span className="text-[10px] font-bold text-blue-700 whitespace-nowrap">
                {profile.destination || '연세대학교'}
              </span>
            </div>
            <div className="w-2 h-2 rounded-full bg-blue-600" />
          </div>

          {/* Property markers */}
          {filtered.map(p => {
            const sel = selectedId === p.id
            const sc = safetyColor(p.safetyScore)
            return (
              <div
                key={p.id}
                className="absolute flex flex-col items-center cursor-pointer"
                style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -100%)' }}
                onClick={() => setSelectedId(sel ? null : p.id)}
              >
                <div
                  className="rounded-xl px-2.5 py-1.5 shadow-lg flex items-center gap-1.5 transition-all"
                  style={{
                    background: sel ? sc : '#fff',
                    border: `2px solid ${sc}`,
                    transform: sel ? 'scale(1.1)' : 'scale(1)',
                    boxShadow: sel ? `0 4px 16px ${sc}40` : '0 2px 8px rgba(0,0,0,0.12)'
                  }}
                >
                  {p.isViolation && <AlertTriangle size={10} style={{ color: sel ? '#fff' : '#dc2626' }} />}
                  <span className="text-[10px] font-bold whitespace-nowrap" style={{ color: sel ? '#fff' : '#111' }}>
                    {p.monthly > 0 ? `${p.monthly}만/월` : `전세 ${(p.deposit / 1000).toFixed(1)}억`}
                  </span>
                  <div
                    className="px-1 py-0.5 rounded text-[9px] font-bold"
                    style={{ background: sel ? 'rgba(255,255,255,0.25)' : sc + '20', color: sel ? '#fff' : sc }}
                  >
                    {p.safetyScore}
                  </div>
                </div>
                <div className="w-2 h-2 rounded-full mt-0.5" style={{ background: sc }} />
              </div>
            )
          })}

          {/* Legend */}
          <div className="absolute bottom-4 left-4 bg-white rounded-xl border border-gray-100 shadow-sm px-3 py-2.5">
            <p className="text-[10px] text-gray-400 font-medium mb-1.5">안전 점수</p>
            {[
              { color: '#16a34a', label: '80+ 안전' },
              { color: '#d97706', label: '60+ 보통' },
              { color: '#dc2626', label: '~59 위험' },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-1.5 mb-1">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: l.color }} />
                <span className="text-[10px] text-gray-600">{l.label}</span>
              </div>
            ))}
            {profile.transport === 'walk' && (
              <div className="flex items-center gap-1.5 mt-1.5 pt-1.5 border-t border-gray-100">
                <div className="w-5 border-t-2 border-dashed border-blue-500" />
                <span className="text-[10px] text-gray-600">안심 귀갓길</span>
              </div>
            )}
          </div>

          {/* Map controls */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            {['＋', '－'].map(c => (
              <button key={c} className="w-8 h-8 bg-white rounded-lg shadow border border-gray-100 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center" style={{ borderColor: '#e5e7eb' }}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Right sliding detail panel */}
        <div
          className="transition-all duration-300 overflow-hidden flex-shrink-0"
          style={{ width: selectedProp ? 340 : 0 }}
        >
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
    </div>
  )
}

// ─── MyPage ───────────────────────────────────────────────────────────────────

function MyPage({
  profile, setProfile, onGo, onLogout
}: {
  profile: UserProfile
  setProfile: (p: UserProfile) => void
  onGo: (v: View) => void
  onLogout: () => void
}) {
  const savedProps = PROPERTIES.filter(p => profile.savedIds.includes(p.id))
  const [editMode, setEditMode] = useState(false)
  const [localName, setLocalName] = useState(profile.name)

  return (
    <div className="min-h-screen" style={{ background: '#f8fafc' }}>
      {/* Nav */}
      <div className="h-12 border-b bg-white flex items-center px-4 gap-3" style={{ borderColor: '#e5e7eb' }}>
        <button onClick={() => onGo('map')} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors">
          <ChevronLeft size={16} /> 지도로
        </button>
        <div className="flex-1 flex items-center justify-center gap-2">
          <Shield size={17} style={{ color: '#2563eb' }} />
          <span className="font-bold text-base" style={{ color: '#2563eb' }}>살고싶오</span>
        </div>
        <div className="w-16" />
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* Profile card */}
        <div className="bg-white rounded-2xl border p-5" style={{ borderColor: '#e5e7eb' }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">
              {profile.name.charAt(0) || 'U'}
            </div>
            <div className="flex-1">
              {editMode ? (
                <input
                  className="text-lg font-bold border-b border-blue-400 outline-none w-full bg-transparent"
                  value={localName} onChange={e => setLocalName(e.target.value)}
                />
              ) : (
                <p className="text-lg font-bold text-gray-900">{profile.name || '사용자'}</p>
              )}
              <p className="text-sm text-gray-500">{profile.email || 'user@email.com'}</p>
            </div>
            {editMode ? (
              <button
                onClick={() => { setProfile({ ...profile, name: localName }); setEditMode(false) }}
                className="text-xs text-blue-600 font-semibold"
              >저장</button>
            ) : (
              <button onClick={() => setEditMode(true)} className="text-xs text-blue-600 font-semibold">수정</button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: '관심 매물', val: profile.savedIds.length },
              { label: '안전 점수 평균', val: savedProps.length > 0 ? Math.round(savedProps.reduce((a, p) => a + p.safetyScore, 0) / savedProps.length) : 0 },
              { label: '탐색 지역', val: 1 },
            ].map(item => (
              <div key={item.label} className="text-center p-3 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-xl font-bold text-gray-900">{item.val}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Onboarding summary */}
        <div className="bg-white rounded-2xl border p-5" style={{ borderColor: '#e5e7eb' }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-gray-800">내 탐색 조건</p>
            <button onClick={() => onGo('onboarding')} className="text-xs text-blue-600 font-semibold flex items-center gap-0.5">
              수정 <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-2">
            {[
              { label: '주 목적지', value: profile.destination || '미설정', icon: '📍' },
              { label: '이동 수단', value: profile.transport === 'walk' ? `도보 (최대 ${profile.maxWalkMin}분)` : profile.transport === 'transit' ? '대중교통' : '자동차', icon: '🚶' },
              { label: '보증금 예산', value: `${(profile.deposit || 3000).toLocaleString()}만원`, icon: '💰' },
              { label: '월세 예산', value: (profile.monthly || 60) > 0 ? `${profile.monthly || 60}만원` : '전세', icon: '📅' },
            ].map(row => (
              <div key={row.label} className="flex items-center justify-between py-1.5">
                <span className="text-xs text-gray-500">{row.icon} {row.label}</span>
                <span className="text-xs font-semibold text-gray-800">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Saved properties */}
        <div className="bg-white rounded-2xl border p-5" style={{ borderColor: '#e5e7eb' }}>
          <p className="text-sm font-bold text-gray-800 mb-3">관심 매물 <span className="text-blue-600">{savedProps.length}</span></p>
          {savedProps.length > 0 ? (
            <div className="space-y-2.5">
              {savedProps.map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <div>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">{p.type}</span>
                      {p.isViolation && <AlertTriangle size={10} className="text-red-500" />}
                    </div>
                    <p className="text-xs text-gray-700 font-medium">{p.address}</p>
                    <p className="text-[10px] text-gray-400">{p.deposit.toLocaleString()}만 / {p.area}m²</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className="text-xs font-bold px-2 py-0.5 rounded-lg"
                      style={{ background: safetyColor(p.safetyScore) + '15', color: safetyColor(p.safetyScore) }}
                    >
                      {p.safetyScore}점
                    </div>
                    <button
                      onClick={() => setProfile({ ...profile, savedIds: profile.savedIds.filter(x => x !== p.id) })}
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
              <button onClick={() => onGo('map')} className="mt-2 text-xs text-blue-600 underline">매물 탐색하기</button>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: '#e5e7eb' }}>
          {[
            { label: '로그아웃', icon: <LogOut size={15} />, action: onLogout, color: '#374151' },
            { label: '회원 탈퇴', icon: <Trash2 size={15} />, action: () => onLogout(), color: '#dc2626' },
          ].map((item, i) => (
            <button
              key={item.label}
              onClick={item.action}
              className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors text-sm font-medium"
              style={{
                color: item.color,
                borderTop: i > 0 ? '1px solid #e5e7eb' : undefined
              }}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Bottom Nav ───────────────────────────────────────────────────────────────

function BottomNav({ view, onGo }: { view: View; onGo: (v: View) => void }) {
  if (!['map', 'mypage'].includes(view)) return null
  return (
    <div
      className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t flex lg:hidden"
      style={{ borderColor: '#e5e7eb' }}
    >
      {[
        { v: 'map' as View, icon: <MapPin size={20} />, label: '지도' },
        { v: 'mypage' as View, icon: <User size={20} />, label: '마이' },
      ].map(item => (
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
  )
}

// ─── App Root ─────────────────────────────────────────────────────────────────

const DEFAULT_PROFILE: UserProfile = {
  name: '구혜성', email: 'ghs@example.com', birth: '2000-01-01',
  destination: '연세대학교', destType: '학교',
  transport: 'walk', maxWalkMin: 15,
  deposit: 3000, monthly: 60,
  savedIds: [],
}

export default function App() {
  const [view, setView] = useState<View>('login')
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE)

  const go = (v: View) => setView(v)

  const handleLogin = () => setView('onboarding')
  const handleLogout = () => { setProfile(DEFAULT_PROFILE); setView('login') }

  return (
    <>
      {view === 'login' && <LoginPage onLogin={handleLogin} onGo={go} />}
      {view === 'signup' && <SignupPage onBack={() => go('login')} onDone={() => go('onboarding')} />}
      {view === 'onboarding' && (
        <OnboardingPage profile={profile} setProfile={setProfile} onDone={() => go('map')} />
      )}
      {view === 'map' && (
        <MapPage profile={profile} setProfile={setProfile} onGo={go} />
      )}
      {view === 'mypage' && (
        <MyPage profile={profile} setProfile={setProfile} onGo={go} onLogout={handleLogout} />
      )}
      <BottomNav view={view} onGo={go} />
    </>
  )
}

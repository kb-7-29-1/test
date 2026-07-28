'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Check, ChevronRight, ChevronLeft, ArrowRight, Smartphone, ShieldCheck } from 'lucide-react';

export interface OnboardingData {
  income: number;
  destination: string;
  mobilityStyle: 'walk' | 'transit' | 'car';
  budget: number;
  preferInfra: string[];
  area: string;
  hasOnboarded: boolean;
}

interface OnboardingProps {
  tempOnboarding: OnboardingData;
  setTempOnboarding: React.Dispatch<React.SetStateAction<OnboardingData>>;
  onSave: () => void;
}

export default function Onboarding({
  tempOnboarding,
  setTempOnboarding,
  onSave,
}: OnboardingProps) {
  // UI 스타일 상태: toss, typeform, lemonade, apple
  const [uiStyle, setUiStyle] = useState<'toss' | 'typeform' | 'lemonade' | 'apple'>('toss');

  // Toss, Typeform, Apple 스타일을 위한 단계 상태
  const [currentStep, setCurrentStep] = useState<number>(0);

  // 포커스 모드 (나머지 가리기) 상태
  const [isFocusMode, setIsFocusMode] = useState(true);

  // body class toggle
  useEffect(() => {
    if (isFocusMode) {
      document.body.classList.add('focus-onboarding-active');
      if (tempOnboarding.hasOnboarded) {
        document.body.classList.add('report-active');
        document.body.classList.remove('survey-active');
      } else {
        document.body.classList.add('survey-active');
        document.body.classList.remove('report-active');
      }
    } else {
      document.body.classList.remove('focus-onboarding-active');
      document.body.classList.remove('survey-active');
      document.body.classList.remove('report-active');
    }
    return () => {
      document.body.classList.remove('focus-onboarding-active');
      document.body.classList.remove('survey-active');
      document.body.classList.remove('report-active');
    };
  }, [isFocusMode, tempOnboarding.hasOnboarded]);

  // Apple 카드 3D 틸트 효과용 Ref & State
  const appleCardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const infraOptions = [
    { id: 'cvs', label: '편의점' },
    { id: 'daiso', label: '다이소' },
    { id: 'oliveyoung', label: '올리브영' },
    { id: 'cafe', label: '카페' },
    { id: 'laundry', label: '코인 세탁소' },
    { id: 'mart', label: '대형마트' },
  ];

  const handleInfraToggle = (id: string) => {
    const list = tempOnboarding.preferInfra || [];
    if (list.includes(id)) {
      setTempOnboarding({
        ...tempOnboarding,
        preferInfra: list.filter((item) => item !== id),
      });
    } else {
      setTempOnboarding({
        ...tempOnboarding,
        preferInfra: [...list, id],
      });
    }
  };

  // Apple 3D 카드 마우스 무브 인터랙션
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = appleCardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    // 최대 10도 틸트
    const tiltX = (y / (rect.height / 2)) * -8;
    const tiltY = (x / (rect.width / 2)) * 8;

    setTilt({ x: tiltX, y: tiltY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const stepsCount = 4;

  return (
    <div className="p-1 flex flex-col gap-4 animate-fadeIn">
      {/* 설문 스타일 및 포커스 모드 스위처 */}
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between items-center px-1">
          <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">설문 인터페이스 스타일</label>
          <button
            type="button"
            onClick={() => setIsFocusMode(!isFocusMode)}
            className={`px-2.5 py-1 rounded-full text-[9px] font-black border transition-all cursor-pointer ${
              isFocusMode 
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' 
                : 'bg-[var(--bg-inner)] border-[var(--border-color)] text-[var(--text-muted)]'
            }`}
          >
            {isFocusMode ? '💡 포커스 ON (나머지 가림)' : '🔍 포커스 OFF'}
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1 bg-[var(--bg-inner)] border border-[var(--border-color)] p-1 rounded-xl">
          {[
            { id: 'toss', label: '🏦 Toss' },
            { id: 'typeform', label: '⌨️ Typeform' },
            { id: 'lemonade', label: '🍋 Lemonade' },
            { id: 'apple', label: '🍎 Apple' },
          ].map((style) => (
            <button
              key={style.id}
              type="button"
              onClick={() => {
                setUiStyle(style.id as any);
                setCurrentStep(0);
              }}
              className={`py-1.5 rounded-lg text-[9px] font-bold text-center transition-all cursor-pointer ${
                uiStyle === style.id
                  ? 'bg-amber-400 text-slate-950 shadow-[0_2px_8px_rgba(251,191,36,0.15)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {style.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. 토스(Toss) 스타일: 한 단계씩 차례대로 깔끔한 카드 */}
      {uiStyle === 'toss' && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          {/* 프로그레스 바 */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-[10px] text-[var(--text-muted)] font-bold">
              <span>단계 {currentStep + 1} / {stepsCount}</span>
              <span>{Math.floor(((currentStep + 1) / stepsCount) * 100)}%</span>
            </div>
            <div className="w-full bg-[var(--bg-inner)] h-1.5 rounded-full overflow-hidden border border-[var(--border-color)]">
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${((currentStep + 1) / stepsCount) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-4 flex flex-col gap-4 min-h-[220px] justify-between">
            {currentStep === 0 && (
              <div className="flex flex-col gap-3 animate-fadeIn">
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Step 1. 재정 정보</span>
                <h4 className="text-sm font-bold text-[var(--text-main)]">귀하의 연간 총소득(연봉)은 얼마인가요?</h4>
                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex justify-between text-xs text-[var(--text-main)] font-extrabold">
                    <span>소득 설정</span>
                    <span className="text-amber-400">{tempOnboarding.income.toLocaleString()}만 원</span>
                  </div>
                  <input
                    type="range"
                    min="1500"
                    max="12000"
                    step="100"
                    value={tempOnboarding.income}
                    onChange={(e) => setTempOnboarding({ ...tempOnboarding, income: parseInt(e.target.value) })}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />
                  <div className="flex justify-between text-[9px] text-[var(--text-muted)] mt-1">
                    <span>1,500만</span>
                    <span>6,000만</span>
                    <span>1.2억</span>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="flex flex-col gap-3 animate-fadeIn">
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Step 2. 목적지 & 이동 스타일</span>
                <h4 className="text-sm font-bold text-[var(--text-main)]">주요 이동지와 선호 교통수단은 무엇인가요?</h4>
                
                <div className="flex flex-col gap-2 mt-1">
                  <label className="text-[10px] text-[var(--text-muted)]">목적지 (직장/학교)</label>
                  <input
                    type="text"
                    value={tempOnboarding.destination}
                    onChange={(e) => setTempOnboarding({ ...tempOnboarding, destination: e.target.value })}
                    className="bg-[var(--bg-inner)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400 text-[var(--text-main)]"
                    placeholder="예: 홍대입구역 직장"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 mt-1">
                  {[
                    { id: 'walk', label: '🚶 도보' },
                    { id: 'transit', label: '🚌 대중교통' },
                    { id: 'car', label: '🚗 차량' },
                  ].map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setTempOnboarding({ ...tempOnboarding, mobilityStyle: style.id as any })}
                      className={`py-2 rounded-lg border text-xs font-bold text-center transition-all cursor-pointer ${
                        tempOnboarding.mobilityStyle === style.id
                          ? 'border-amber-400 bg-amber-400/5 text-amber-300'
                          : 'border-[var(--border-color)] bg-[var(--bg-inner)] text-[var(--text-muted)]'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="flex flex-col gap-3 animate-fadeIn">
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Step 3. 보증금 예산</span>
                <h4 className="text-sm font-bold text-[var(--text-main)]">생각하시는 최대 보증금 예산은 얼마인가요?</h4>
                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex justify-between text-xs text-[var(--text-main)] font-extrabold">
                    <span>예산 한도</span>
                    <span className="text-amber-400">{tempOnboarding.budget.toLocaleString()}만 원</span>
                  </div>
                  <input
                    type="range"
                    min="1000"
                    max="50000"
                    step="500"
                    value={tempOnboarding.budget}
                    onChange={(e) => setTempOnboarding({ ...tempOnboarding, budget: parseInt(e.target.value) })}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />
                  <div className="flex justify-between text-[9px] text-[var(--text-muted)] mt-1">
                    <span>1,000만</span>
                    <span>2.5억</span>
                    <span>5억</span>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="flex flex-col gap-3 animate-fadeIn">
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Step 4. 편의시설 & 거주 동네</span>
                <h4 className="text-sm font-bold text-[var(--text-main)]">선호 편의시설과 관심 동네를 정해볼까요?</h4>
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] text-[var(--text-muted)]">우선순위 편의시설 (다중 선택)</label>
                  <div className="grid grid-cols-3 gap-1">
                    {infraOptions.map((opt) => {
                      const isSelected = (tempOnboarding.preferInfra || []).includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleInfraToggle(opt.id)}
                          className={`py-1.5 px-1 rounded-lg border text-[10px] text-center transition-all cursor-pointer truncate ${
                            isSelected
                              ? 'border-amber-400 bg-amber-400/5 text-amber-300'
                              : 'border-[var(--border-color)] bg-[var(--bg-inner)] text-[var(--text-muted)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-1 mt-1">
                  <label className="text-[9px] text-[var(--text-muted)]">관심 동네</label>
                  <select
                    value={tempOnboarding.area}
                    onChange={(e) => setTempOnboarding({ ...tempOnboarding, area: e.target.value })}
                    className="bg-[var(--bg-inner)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-main)] cursor-pointer focus:outline-none"
                  >
                    <option value="마포구 서교동">마포구 서교동</option>
                    <option value="마포구 망원동">마포구 망원동</option>
                    <option value="용산구 한강로동">용산구 한강로동</option>
                    <option value="강남구 역삼동">강남구 역삼동</option>
                  </select>
                </div>
              </div>
            )}

            {/* 하단 단계 이동 컨트롤 */}
            <div className="flex justify-between items-center border-t border-[var(--border-color)] pt-3 mt-2">
              <button
                type="button"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className={`flex items-center gap-1 text-xs font-bold py-1.5 px-3 rounded-lg border border-[var(--border-color)] transition-colors cursor-pointer ${
                  currentStep === 0 ? 'opacity-40 cursor-not-allowed text-slate-500' : 'text-[var(--text-main)] hover:bg-[var(--bg-inner)]'
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                이전
              </button>

              {currentStep < stepsCount - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep((prev) => prev + 1)}
                  className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold py-1.5 px-4 rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer"
                >
                  다음
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSave}
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-1.5 px-4 rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer"
                >
                  분석 완료
                  <Check className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. 타입폼(Typeform) 스타일: 전체 카드가 슬라이딩 Focus 형태로 강조 */}
      {uiStyle === 'typeform' && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          {/* 타입폼 형태의 질문 퀵가이드 인덱스 */}
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentStep(idx)}
                className={`flex-1 py-1 rounded-full text-[9px] font-extrabold transition-all ${
                  currentStep === idx
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-[var(--bg-inner)] border border-[var(--border-color)] text-[var(--text-muted)]'
                }`}
              >
                Q{idx + 1}
              </button>
            ))}
          </div>

          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 flex flex-col gap-5 justify-between min-h-[240px]">
            {currentStep === 0 && (
              <div className="flex flex-col gap-3 animate-slideIn">
                <span className="text-[10px] text-amber-400 font-bold">01 &rarr; 연소득 설정</span>
                <h3 className="text-base font-extrabold text-[var(--text-main)] leading-relaxed">
                  재정 안심 매칭을 위해 귀하의 연간 총소득(연봉)을 입력해 주세요.
                </h3>
                <div className="flex items-center gap-3 mt-1.5">
                  <input
                    type="number"
                    value={tempOnboarding.income}
                    min="1500"
                    max="12000"
                    onChange={(e) => setTempOnboarding({ ...tempOnboarding, income: parseInt(e.target.value) || 1500 })}
                    className="bg-[var(--bg-inner)] border-b-2 border-amber-400 text-lg font-black text-amber-400 w-32 px-2 py-1 focus:outline-none focus:bg-amber-400/5 text-center rounded-t-md"
                  />
                  <span className="text-sm font-bold text-[var(--text-main)]">만 원</span>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="flex flex-col gap-3 animate-slideIn">
                <span className="text-[10px] text-amber-400 font-bold">02 &rarr; 목적지 입력</span>
                <h3 className="text-base font-extrabold text-[var(--text-main)] leading-relaxed">
                  주로 통학/출퇴근 하시는 직장명이나 학교, 역이름은 어떻게 되시나요?
                </h3>
                <input
                  type="text"
                  value={tempOnboarding.destination}
                  onChange={(e) => setTempOnboarding({ ...tempOnboarding, destination: e.target.value })}
                  className="bg-[var(--bg-inner)] border-b-2 border-amber-400 text-base font-bold text-[var(--text-main)] px-3 py-2 focus:outline-none focus:bg-amber-400/5 rounded-t-md"
                  placeholder="여기에 적은 뒤 엔터를 입력해보세요"
                  onKeyDown={(e) => { if (e.key === 'Enter') setCurrentStep(2); }}
                />
              </div>
            )}

            {currentStep === 2 && (
              <div className="flex flex-col gap-3 animate-slideIn">
                <span className="text-[10px] text-amber-400 font-bold">03 &rarr; 예산 설정</span>
                <h3 className="text-base font-extrabold text-[var(--text-main)] leading-relaxed">
                  이동 스타일에 맞는 교통비 감점 반영을 마쳤습니다. 대출 심사에 사용할 최대 보증금 한도를 지정해 주세요.
                </h3>
                <div className="flex items-center gap-3 mt-1.5">
                  <input
                    type="number"
                    value={tempOnboarding.budget}
                    min="1000"
                    max="50000"
                    onChange={(e) => setTempOnboarding({ ...tempOnboarding, budget: parseInt(e.target.value) || 1000 })}
                    className="bg-[var(--bg-inner)] border-b-2 border-amber-400 text-lg font-black text-amber-400 w-36 px-2 py-1 focus:outline-none focus:bg-amber-400/5 text-center rounded-t-md"
                  />
                  <span className="text-sm font-bold text-[var(--text-main)]">만 원</span>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="flex flex-col gap-3 animate-slideIn">
                <span className="text-[10px] text-amber-400 font-bold">04 &rarr; 관심 동네 설정</span>
                <h3 className="text-base font-extrabold text-[var(--text-main)] leading-relaxed">
                  원하시는 관심 거주동을 선택하세요. 바로 매물 분석 리포트를 띄워 드립니다.
                </h3>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {['마포구 서교동', '마포구 망원동', '용산구 한강로동', '강남구 역삼동'].map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setTempOnboarding({ ...tempOnboarding, area: loc })}
                      className={`py-2 px-1 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                        tempOnboarding.area === loc
                          ? 'border-amber-400 bg-amber-400/5 text-amber-300'
                          : 'border-[var(--border-color)] bg-[var(--bg-inner)] text-[var(--text-muted)]'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 타입폼 하단 액션바 */}
            <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-3 mt-2">
              <span className="text-[10px] text-[var(--text-muted)]">Tip: 엔터 키 또는 탭 키로 빠르게 이동 가능</span>
              
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentStep === 0}
                  onClick={() => setCurrentStep((prev) => prev - 1)}
                  className="p-2 border border-[var(--border-color)] rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {currentStep < 3 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((prev) => prev + 1)}
                    className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold px-4 py-1.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer"
                  >
                    확인
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSave}
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-1.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer"
                  >
                    제출하기 (Enter)
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. 레모네이드(Lemonade) 스타일: 친숙한 자연어 대화 흐름 문장형 */}
      {uiStyle === 'lemonade' && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 flex flex-col gap-4">
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">🍋 레모네이드 대화형 대화식 폼</span>
            
            <div className="text-xs md:text-sm text-[var(--text-main)] font-medium leading-loose border border-[var(--border-color)] bg-[var(--bg-inner)] p-4 rounded-xl">
              안녕하세요! 저는 연간 소득{' '}
              <input
                type="number"
                value={tempOnboarding.income}
                onChange={(e) => setTempOnboarding({ ...tempOnboarding, income: parseInt(e.target.value) || 3000 })}
                className="w-16 bg-amber-400/10 border-b border-amber-400 text-amber-400 font-bold text-center focus:outline-none mx-1 text-xs"
              />
              만 원 정도인 직장인입니다.
              <br />
              주로{' '}
              <input
                type="text"
                value={tempOnboarding.destination}
                onChange={(e) => setTempOnboarding({ ...tempOnboarding, destination: e.target.value })}
                className="w-28 bg-amber-400/10 border-b border-amber-400 text-amber-400 font-bold text-center focus:outline-none mx-1 text-xs"
                placeholder="목적지"
              />
              (으)로 출퇴근을 하기 위해, 주로{' '}
              <select
                value={tempOnboarding.mobilityStyle}
                onChange={(e) => setTempOnboarding({ ...tempOnboarding, mobilityStyle: e.target.value as any })}
                className="bg-amber-400/10 border-b border-amber-400 text-amber-400 font-bold focus:outline-none mx-1 text-xs"
              >
                <option value="walk" className="bg-slate-900 text-white">🚶 도보</option>
                <option value="transit" className="bg-slate-900 text-white">🚌 대중교통</option>
                <option value="car" className="bg-slate-900 text-white">🚗 차량</option>
              </select>
              (을)를 타고 출퇴근하려 합니다.
              <br />
              대출 심사 등을 고려해 보증금 예산은{' '}
              <input
                type="number"
                value={tempOnboarding.budget}
                onChange={(e) => setTempOnboarding({ ...tempOnboarding, budget: parseInt(e.target.value) || 20000 })}
                className="w-20 bg-amber-400/10 border-b border-amber-400 text-amber-400 font-bold text-center focus:outline-none mx-1 text-xs"
              />
              만 원까지 생각하고 있고, 관심 거주 동네는{' '}
              <select
                value={tempOnboarding.area}
                onChange={(e) => setTempOnboarding({ ...tempOnboarding, area: e.target.value })}
                className="bg-amber-400/10 border-b border-amber-400 text-amber-400 font-bold focus:outline-none mx-1 text-xs"
              >
                <option value="마포구 서교동" className="bg-slate-900 text-white">마포구 서교동</option>
                <option value="마포구 망원동" className="bg-slate-900 text-white">마포구 망원동</option>
                <option value="용산구 한강로동" className="bg-slate-900 text-white">용산구 한강로동</option>
                <option value="강남구 역삼동" className="bg-slate-900 text-white">강남구 역삼동</option>
              </select>
              입니다.
              <br />
              그리고 내 생활을 위해 주변에{' '}
              <span className="font-bold text-amber-400">편의시설</span>이(가) 잘 갖춰진 동네이면 좋겠어요!
            </div>

            {/* 편의시설 멀티선택 */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] text-[var(--text-muted)] font-bold">주변 필수 선호 인프라 선택</label>
              <div className="grid grid-cols-3 gap-1">
                {infraOptions.map((opt) => {
                  const isSelected = (tempOnboarding.preferInfra || []).includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleInfraToggle(opt.id)}
                      className={`py-1.5 px-1 rounded-lg border text-[10px] text-center transition-all cursor-pointer truncate ${
                        isSelected
                          ? 'border-amber-400 bg-amber-400/5 text-amber-300'
                          : 'border-[var(--border-color)] bg-[var(--bg-inner)] text-[var(--text-muted)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={onSave}
              className="w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors mt-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              스토리 완성 & 맞춤 매칭 시작
            </button>
          </div>
        </div>
      )}

      {/* 4. 애플(Apple) 스타일: 3D 반응형 카드 기법 + 네온 메쉬 그라데이션 */}
      {uiStyle === 'apple' && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          {/* iOS 형태의 미니멀 라운드 세그먼트 인디케이터 */}
          <div className="flex justify-between items-center text-[10px] text-[var(--text-muted)] px-1 font-semibold">
            <span>Apple 프리미엄 어플리케이션 카드</span>
            <span className="flex items-center gap-0.5"><Smartphone className="w-3 h-3" /> Step {currentStep + 1} / 4</span>
          </div>

          {/* 3D 자이로 카딩 */}
          <div
            ref={appleCardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: 'transform 0.1s ease-out, box-shadow 0.2s',
            }}
            className="w-full min-h-[300px] rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between shadow-[0_15px_35px_rgba(0,0,0,0.3)] bg-black border border-white/10 select-none group cursor-grab active:cursor-grabbing"
          >
            {/* dynamic background gradient mesh */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(251,191,36,0.18),rgba(16,185,129,0.08),rgba(0,0,0,0))]" />
            <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-amber-400/10 via-emerald-400/5 to-transparent rounded-full blur-3xl pointer-events-none group-hover:opacity-100 transition-opacity opacity-70" />

            {/* 카드 상단 헤더 */}
            <div className="flex justify-between items-start z-10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase">KB SAFE PASS CERTIFIED</span>
              </div>
              <span className="text-[9px] bg-white/10 text-white font-mono px-2 py-0.5 rounded-full border border-white/5">0{currentStep + 1}</span>
            </div>

            {/* 카드 본문 슬라이드 */}
            <div className="my-auto z-10 pt-4">
              {currentStep === 0 && (
                <div className="flex flex-col gap-3 animate-fadeIn">
                  <h3 className="text-lg font-bold text-white tracking-tight leading-snug">당신의 연봉 자산 정보를<br/>알려주세요.</h3>
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex items-baseline gap-1 text-white">
                      <span className="text-3xl font-black tracking-tighter text-amber-400">
                        {tempOnboarding.income.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-400 font-bold">만 원</span>
                    </div>
                    <input
                      type="range"
                      min="1500"
                      max="12000"
                      step="100"
                      value={tempOnboarding.income}
                      onChange={(e) => setTempOnboarding({ ...tempOnboarding, income: parseInt(e.target.value) })}
                      className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white transition-all hover:bg-white/30"
                    />
                  </div>
                </div>
              )}

              {currentStep === 1 && (
                <div className="flex flex-col gap-3 animate-fadeIn">
                  <h3 className="text-lg font-bold text-white tracking-tight leading-snug">주 목적지와 편리한<br/>이동수단은 무엇인가요?</h3>
                  <div className="flex flex-col gap-3 mt-1">
                    <input
                      type="text"
                      value={tempOnboarding.destination}
                      onChange={(e) => setTempOnboarding({ ...tempOnboarding, destination: e.target.value })}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-450 focus:bg-white/10 transition-all font-semibold"
                      placeholder="예: 홍대입구역 직장"
                    />
                    
                    {/* iOS 형태의 세그먼트 컨트롤 */}
                    <div className="grid grid-cols-3 gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
                      {[
                        { id: 'walk', label: '도보 🚶' },
                        { id: 'transit', label: '대중교통 🚌' },
                        { id: 'car', label: '차량 🚗' },
                      ].map((style) => (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => setTempOnboarding({ ...tempOnboarding, mobilityStyle: style.id as any })}
                          className={`py-1.5 rounded-lg text-[10px] font-extrabold text-center transition-all cursor-pointer ${
                            tempOnboarding.mobilityStyle === style.id
                              ? 'bg-white text-black shadow-md'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {style.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="flex flex-col gap-3 animate-fadeIn">
                  <h3 className="text-lg font-bold text-white tracking-tight leading-snug">보증금 예산 한도를<br/>선택해 주세요.</h3>
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex items-baseline gap-1 text-white">
                      <span className="text-3xl font-black tracking-tighter text-amber-400">
                        {tempOnboarding.budget.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-400 font-bold">만 원</span>
                    </div>
                    <input
                      type="range"
                      min="1000"
                      max="50000"
                      step="500"
                      value={tempOnboarding.budget}
                      onChange={(e) => setTempOnboarding({ ...tempOnboarding, budget: parseInt(e.target.value) })}
                      className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white transition-all hover:bg-white/30"
                    />
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="flex flex-col gap-3 animate-fadeIn">
                  <h3 className="text-lg font-bold text-white tracking-tight leading-snug">관심 동네 및 주변<br/>인프라를 매핑합니다.</h3>
                  <div className="flex flex-col gap-2.5 mt-1">
                    {/* iOS 스타일 세그먼트 동네 선택 */}
                    <div className="grid grid-cols-2 gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
                      {['마포구 서교동', '마포구 망원동', '용산구 한강로동', '강남구 역삼동'].map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => setTempOnboarding({ ...tempOnboarding, area: loc })}
                          className={`py-1 rounded-lg text-[9px] font-bold text-center transition-all cursor-pointer ${
                            tempOnboarding.area === loc
                              ? 'bg-white text-black shadow-md'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {loc.split(' ')[1]}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-1 mt-1">
                      {infraOptions.map((opt) => {
                        const isSelected = (tempOnboarding.preferInfra || []).includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleInfraToggle(opt.id)}
                            className={`py-1 rounded-lg border text-[9px] text-center transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-amber-400/20 border-amber-400 text-amber-300 font-bold'
                                : 'bg-white/5 border-white/10 text-slate-400'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 카드 하단 액션바 */}
            <div className="flex justify-between items-center z-10 mt-6 pt-3 border-t border-white/10">
              <button
                type="button"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="text-[11px] font-bold text-slate-400 hover:text-white disabled:opacity-30 flex items-center gap-0.5 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Back
              </button>

              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep((prev) => prev + 1)}
                  className="bg-white hover:bg-slate-200 text-black font-extrabold px-4 py-1.5 rounded-full text-[10px] flex items-center gap-0.5 shadow-md cursor-pointer"
                >
                  Continue <ChevronRight className="w-3 h-3" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSave}
                  className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-black px-5 py-1.5 rounded-full text-[10px] flex items-center gap-1 shadow-[0_4px_15px_rgba(251,191,36,0.3)] cursor-pointer"
                >
                  Apply Card <Check className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

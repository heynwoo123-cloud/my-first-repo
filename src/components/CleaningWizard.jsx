import React, { useState, useEffect } from 'react';
import { CLEANING_DATA } from '../data/cleaningData';
import './CleaningWizard.css';

const STEPS_DATA = {
  1: {
    title: '🏠 1단계: 어떤 형태의 자취방인가요?',
    desc: '사는 공간의 유형에 맞는 가장 취약한 오염 구역을 진단합니다.'
  },
  2: {
    title: '⚠️ 2단계: 현재 방의 카오스 상태(더러움 수치)는?',
    desc: '방 상태에 따라 청소의 강도와 난이도가 조절됩니다.'
  },
  3: {
    title: '🚨 3단계: 오늘 쓸어버릴 최고의 골칫거리는?',
    desc: '오늘의 최우선 해결 미션이자 집중 처방의 대상입니다.'
  }
};

const HOUSING_OPTIONS = [
  { id: 'oneroom', name: '일반 원룸', desc: '평범하고 아늑한 1인 대학생 자취방', icon: '🏠' },
  { id: 'semi-basement', name: '반지하 원룸', desc: '습기 방지와 결로 곰팡이 케어가 생명인 공간', icon: '🚪' },
  { id: 'attic', name: '다락방/옥탑방', desc: '낮은 층고와 구석 틈새 먼지 차단이 핵심', icon: '⛺' },
  { id: 'dormitory', name: '기숙사/쉐어하우스', desc: '공동 공간 배려와 깔끔 에티켓이 최우선', icon: '🏢' }
];

const CHAOS_OPTIONS = [
  { level: 1, name: '살만함 (기본 처리 필요)', desc: '난이도: 쉬움 ⭐ | 가벼운 먼지 정리 수준', icon: '🧸' },
  { level: 2, name: '난장판 (청소 및 정리 필요)', desc: '난이도: 보통 ⭐⭐ | 바닥 먼지와 옷가지 정돈', icon: '🌪️' },
  { level: 3, name: '헬게이트 (대청소 및 살만하지 못한 수준)', desc: '난이도: 매우 어려움 ⭐⭐⭐ | 배달용기 적체 및 악취 수술', icon: '🌋' }
];

const CONCERN_OPTIONS = [
  { id: 'mold', name: '화장실 곰팡이 (물때/결로 박멸 필요)', icon: '🦠', label: '백색 칼슘 물때 & 까만 곰팡이 타파' },
  { id: 'grease', name: '주방 기름때 (싱크대/밀린 설거지 필요)', icon: '🍳', label: '배달 용기 정리 및 누런 찌든 기름때 제거' },
  { id: 'dust', name: '먼지/머리카락 (바닥 청소/틈새 먼지 타파 필요)', icon: '🧹', label: '돌돌이 마스터 및 구석 먼지 포집' },
  { id: 'smell', name: '쿰쿰한 악취 (하수구 및 내부 탈취 필요)', icon: '👃', label: '원인 모를 쩐내 및 하수구 포자 소독' },
  { id: 'bug', name: '날파리/벌레 (유입 차단 및 살충 필요)', icon: '🪳', label: '초파리 알 박멸 및 벌레 진입로 원천 봉쇄' }
];

// TIME_OPTIONS 제거됨

const LOADING_MESSAGES = [
  '🔍 자취방 카오스 매트릭스 다차원 분석 중...',
  '🗑️ 밀린 쓰레기 분리배출 최적화 알고리즘 연산 중...',
  '🦠 욕실 실리콘 곰팡이 포자 생존 확률 시뮬레이션 중...',
  '💨 벼락치기 환기 대류 시뮬레이터 구동 중...',
  '⏱️ 5초 뒤, 기적의 처방전이 인쇄됩니다!'
];

export default function CleaningWizard({ weather, onSelectGuide }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [answers, setAnswers] = useState({
    housing: 'oneroom',
    chaos: 2,
    concern: 'dust'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [showResult, setShowResult] = useState(false);

  // 결과 체크리스트 상태
  const [checkedItems, setCheckedItems] = useState({});
  const [checkedTools, setCheckedTools] = useState({});
  const [fireworks, setFireworks] = useState([]);

  // 로딩 멘트 주기적 변경
  useEffect(() => {
    let interval;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 400);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setShowResult(true);
      }, 1500);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSelectOption = (key, value) => {
    setAnswers({ ...answers, [key]: value });
    if (navigator.vibrate) {
      navigator.vibrate(30);
    }
  };

  const resetWizard = () => {
    setCurrentStep(1);
    setShowResult(false);
    setCheckedItems({});
    setCheckedTools({});
    setFireworks([]);
  };

  const handleToggleTool = (tool) => {
    setCheckedTools(prev => ({
      ...prev,
      [tool]: !prev[tool]
    }));
    if (navigator.vibrate) {
      navigator.vibrate(30);
    }
  };

  const handleCheckItem = (idx) => {
    const isNowChecked = !checkedItems[idx];
    setCheckedItems({ ...checkedItems, [idx]: isNowChecked });

    if (isNowChecked) {
      if (navigator.vibrate) {
        navigator.vibrate([60, 40, 80]);
      }
      
      const newParticles = Array.from({ length: 16 }).map((_, i) => ({
        id: Date.now() + i,
        angle: (i * 360) / 16,
        color: `hsl(${Math.random() * 360}, 90%, 60%)`,
        left: Math.random() * 80 + 10,
        top: Math.random() * 60 + 20
      }));
      setFireworks(newParticles);
      setTimeout(() => setFireworks([]), 1500);
    }
  };

  const getResults = () => {
    const { housing, chaos, concern } = answers;
    const time = chaos === 1 ? 10 : chaos === 2 ? 20 : 30;
    const isHighDust = weather && (weather.pm10 > 80 || weather.pm25 > 35);
    const isHighHumidity = weather && weather.humidity > 65;

    const diffMap = {
      1: { text: '쉬움 ⭐', desc: '이불 개고 슥 쓸어내면 되는 꿀빠는 난이도!', color: 'clean' },
      2: { text: '보통 ⭐⭐', desc: '자취생 평균 난이도, 청소기와 물걸레가 동원되어야 합니다.', color: 'warning' },
      3: { text: '헬게이트 ⭐⭐⭐', desc: '방독면 착용 권장! 쓰레기 분리 배출 및 냄새 제거 수술 시급!', color: 'danger' }
    };
    const difficulty = diffMap[chaos];

    let plan = [];
    if (time === 10) {
      if (concern === 'smell' || concern === 'bug' || concern === 'mold' || concern === 'grease') {
        plan = [
          isHighDust 
            ? { time: '0 ~ 2분', action: '창문 환기 패스 ➔ 공기청정기 풀가동! ❌🍃', desc: `오늘 미세먼지가 나쁩니다. 창문을 꼭 닫으세요.` }
            : { time: '0 ~ 2분', action: '창문 활짝 개방 & 배수구 환풍기 ON 💨', desc: '자취방의 쿰쿰한 공기를 가장 먼저 밀어냅니다.' },
          concern === 'smell' || concern === 'bug'
            ? { time: '2 ~ 5분', action: '배수구 거름망 가벼운 오물 수거 및 세정 🚿', desc: '하수구 냄새를 신속히 억제하기 위해 가볍게 배수구를 씻어냅니다.' }
            : concern === 'mold'
              ? { time: '2 ~ 5분', action: '세면대 및 수도꼭지 물때 가볍게 문지르기 🧽', desc: '물때가 고착화되기 전에 간단히 닦아냅니다.' }
              : { time: '2 ~ 5분', action: '싱크대 배수망 음식물 찌꺼기 비우기 🗑️', desc: '주방 초파리 예방을 위해 음식물 쓰레기를 먼저 정리합니다.' },
          concern === 'grease'
            ? { time: '5 ~ 8분', action: '주방 가스레인지 상판 가벼운 행주질 🍳', desc: '요리 후 튄 가벼운 기름 얼룩을 즉시 닦아냅니다.' }
            : { time: '5 ~ 8분', action: '욕실/싱크대 주변 물기 마른 천으로 훔치기 💦', desc: '물기를 제거하여 세균과 곰팡이 번식을 예방합니다.' },
          concern === 'mold'
            ? { time: '8 ~ 10분', action: '욕실 문 열어두고 환풍기 풀가동 💨', desc: '습한 공기를 신속히 배출하여 곰팡이를 억제합니다.' }
            : concern === 'grease'
              ? { time: '8 ~ 10분', action: '주방 탈취제 분사 및 행주 건조 ☀️', desc: '주방의 잔여 냄새를 잡고 위생적으로 건조합니다.' }
              : { time: '8 ~ 10분', action: '하수구 뜨거운 물 흘려보내기 및 탈취제 분사 💧', desc: '배수망 내부 포자 사멸을 돕고 상쾌한 피톤치드로 마감합니다.' }
        ];
      } else {
        plan = [
          isHighDust 
            ? { time: '0 ~ 2분', action: '창문 환기 패스 ➔ 공기청정기 풀가동! ❌🍃', desc: `오늘 미세먼지가 나쁩니다. 창문을 꼭 닫으세요.` }
            : { time: '0 ~ 2분', action: '창문 활짝 개방 & 배수구 환풍기 ON 💨', desc: '자취방의 쿰쿰한 공기를 가장 먼저 밀어냅니다.' },
          { time: '2 ~ 5분', action: '널브러진 쓰레기 및 배달용기 비닐봉지에 던져 넣기 🗑️', desc: '시각적 카오스를 해결하는 가장 빠른 지름길입니다.' },
          { time: '5 ~ 8분', action: '침대 이불 툭툭 개고 테이프 클리너(돌돌이) 롤링 🧹', desc: '침구류 위 머리카락과 먼지를 제거합니다.' },
          { time: '8 ~ 10분', action: '의류 행거에 걸고 피톤치드 스프레이 분사! 🍃', desc: '돌아다니는 옷을 감추고 향기로 위생 상태를 위장합니다.' }
        ];
      }
    } else if (time === 20) {
      plan = [
        isHighDust 
          ? { time: '0 ~ 3분', action: '창문 환기 생략 ➔ 분무기 공기 중 분사 💦', desc: `미세먼지 나쁨으로 인해 창문 대신 분무기로 공기 중 먼지를 가라앉힙니다.` }
          : { time: '0 ~ 3분', action: '창문 열어 맞바람 환기 개시 & 플레이리스트 틀기 🎶', desc: '환기와 노동요는 자취 청소의 필수 부스터입니다.' },
        (concern === 'mold' || concern === 'smell' || concern === 'bug')
          ? { time: '3 ~ 8분', action: '청소 구역 주변 물건 정리 및 장비 세팅 🛠️', desc: '배수구나 욕실 주변 소품들을 치워 오염 부위를 확실히 드러냅니다.' }
          : concern === 'grease'
            ? { time: '3 ~ 8분', action: '싱크대 주변 조리도구 정리 및 정돈 🍳', desc: '조리대 위의 잡기를 수납하고 설거지 준비를 마칩니다.' }
            : { time: '3 ~ 8분', action: '바닥의 빨랫감 수거 및 굴러다니는 물건 원위치 🧺', desc: '방바닥에 깔린 장애물을 지워 나갑니다.' },
        (concern === 'mold' || concern === 'smell' || concern === 'bug')
          ? { time: '8 ~ 14분', action: '배수구 트랩 분해 및 찌든 오물 세밀 솔질 🧽', desc: '못쓰는 칫솔로 수전이나 거름망 틈새를 싹싹 문질러 오염을 분리합니다.' }
          : concern === 'grease'
            ? { time: '8 ~ 14분', action: '수세미를 이용한 주방 기름때 표면 집중 세정 🧼', desc: '가스레인지와 인덕션 주변의 누런 기름 타일을 세제 스펀지로 문질러 닦아냅니다.' }
            : { time: '8 ~ 14분', action: '진공청소기 또는 부직포 밀대로 먼지/머리카락 흡입 🧹', desc: '발에 밟히는 버석거리는 먼지를 제거합니다.' },
        isHighHumidity
          ? { time: '14 ~ 17분', action: '욕실/싱크대 배수구 머리카락 제거 및 락스 소독 🦠', desc: `습도가 높아 곰팡이 번식 가능성이 커 즉각 소독합니다.` }
          : { time: '14 ~ 17분', action: '밀린 설거지 싹 비우고 싱크대 물기 쓸어내기 🍳', desc: '주방의 날파리 유입을 차단합니다.' },
        (concern === 'mold' || concern === 'smell' || concern === 'bug')
          ? { time: '17 ~ 20분', action: '욕실 스퀴지로 잔여 물기 완벽 제거 및 환풍기 가동 💦', desc: '바닥의 습기를 완전히 긁어내어 물때와 곰팡이 발생을 차단합니다.' }
          : concern === 'grease'
            ? { time: '17 ~ 20분', action: '주방 싱크대 주변 상판 물기 마른행주로 닦아내기 🍳', desc: '주방 찌든 때 예방을 위해 조리대 주변을 보송하게 마감합니다.' }
            : { time: '17 ~ 20분', action: '물티슈 밀대로 바닥 쓱 훔치고 탈취제 뿌리기 ✨', desc: '방바닥 물걸레질과 향기 샤워로 마무리합니다.' }
      ];
    } else {
      plan = [
        isHighDust 
          ? { time: '0 ~ 3분', action: '창문 폐쇄 ➔ 공기청정기 풀가동 ❌🍃', desc: `미세먼지가 나쁜 날입니다. 외부 환기를 봉쇄하고 청소를 시작합니다.` }
          : { time: '0 ~ 3분', action: '전체 환기창 오픈 및 쓰레기 종량제 봉투 대기 🗑️', desc: '대규모 쓰레기 정리를 위한 전초전입니다.' },
        (concern === 'mold')
          ? { time: '3 ~ 10분', action: '욕실 내 세면도구 및 수건 외부 대피 🧼', desc: '락스 성분이 닿지 않도록 소품을 치우고 환풍을 준비합니다.' }
          : (concern === 'grease')
            ? { time: '3 ~ 10분', action: '주방 싱크대 조리도구 및 잡기 정돈 🍳', desc: '싱크대 위 조리용기와 용품을 수납하여 청소 면적을 늘립니다.' }
            : (concern === 'smell' || concern === 'bug')
              ? { time: '3 ~ 10분', action: '하수 배수구 주변 불필요한 물건 정리 🛠️', desc: '배수관 트랩 세정을 위해 주변 소품들을 깨끗하게 정리해 놓습니다.' }
              : { time: '3 ~ 10분', action: '의류 정리 및 바닥 잡동사니 수거 📦', desc: '방바닥 장애물을 정리해 청소기가 지나갈 수 있는 상태를 만듭니다.' },
        (concern === 'mold')
          ? { time: '10 ~ 20분', action: '곰팡이 번식 부위 락스 세제 부착 및 때 불리기 🦠', desc: '실리콘 및 타일 틈새에 락스를 적신 휴지를 부착하여 때를 불려냅니다.' }
          : (concern === 'grease')
            ? { time: '10 ~ 20분', action: '주방 후드 필터 분해 및 기름때 전용 세제 살포 🍳', desc: '누런 기름때가 고인 후드 필터를 대형 비닐에 넣어 때를 불립니다.' }
            : (concern === 'smell')
              ? { time: '10 ~ 20분', action: '하수 트랩 분해 세척 및 거품 소독제 주입 👃', desc: '배수망 속 머리카락을 제거한 뒤 베이킹소다 식초로 하수관 깊숙이 소독합니다.' }
              : (concern === 'bug')
                ? { time: '10 ~ 20분', action: '샷시 물구멍 패치 및 해충 차단 약제 살포 🪳', desc: '벌레 길목인 하수관 틈새와 물구멍에 차단 패치와 신기패를 시공합니다.' }
                : { time: '10 ~ 20분', action: '침구류 먼지 털기 및 가구 틈새 미세먼지 정밀 흡입 🧹', desc: '침구 위 돌돌이 작업과 청소기 롱노즐로 좁은 틈새 먼지를 컷팅합니다.' },
        (concern === 'mold' || concern === 'smell' || concern === 'bug')
          ? { time: '20 ~ 27분', action: '소독 구역 물 헹굼 및 욕실 스퀴지 물기 제거 🚿', desc: '살균 거품을 뿌린 자리를 물로 헹궈내고 소독 구역의 바닥 습기를 제거합니다.' }
          : concern === 'grease'
            ? { time: '20 ~ 27분', action: '싱크대 상판 마른걸레 닦기 및 주방 잔여 물기 세정 🍳', desc: '세정제를 걷어내며 행주와 마른천으로 물기를 건조시켜 뽀송하게 만듭니다.' }
            : { time: '20 ~ 27분', action: '구석 먼지 청소기 흡입 및 바닥 밀대 물걸레질 🧹', desc: '가구 밑 사각지대까지 스팀 또는 물걸레질을 합니다.' },
        isHighHumidity
          ? { time: '27 ~ 30분', action: '욕실 스퀴지로 잔여 물기 완벽 제거 및 제습기 ON 💧', desc: `현재 기상 상태가 다습하여 물기 방치 시 곰팡이가 즉각 발생하므로 스퀴징합니다.` }
          : (concern === 'mold' || concern === 'smell' || concern === 'bug')
            ? { time: '27 ~ 30분', action: '하수구 뜨거운 물 흘려보내 소독 및 향기 마무리 💧', desc: '눈에 보이지 않는 하수관 악취까지 원천 차단합니다.' }
            : concern === 'grease'
              ? { time: '27 ~ 30분', action: '주방 개수대 물기 제거 및 식기 건조 정돈 ✨', desc: '싱크대 잔여 습기를 없애 잔존 벌레 유입 및 물때를 방지합니다.' }
              : { time: '27 ~ 30분', action: '실내 공기 정화 및 피톤치드 스프레이 분사 🍃', desc: '먼지 청소를 마친 방 안에 향긋하고 쾌적한 피톤치드로 숨결을 불어넣습니다.' }
      ];
    }

    // 3. 오늘 할 일 체크리스트
    let checklist = [];
    if (concern === 'mold') {
      checklist = [
        '1. 욕실 문을 닫고 환풍기 작동시키기 (또는 창문 열기)',
        '2. 세면대와 수도꼭지 하얗게 낀 물때 치약이나 구연산수로 닦기 🚿',
        '3. 샤워 후 타일 벽과 거울의 잔여 물기를 스퀴지로 완전히 긁어내기 🪞',
        '4. 까만 곰팡이 부위에 락스 희석액을 적신 휴지를 부착하여 4시간 방치하기 🦠'
      ];
    } else if (concern === 'grease') {
      checklist = [
        '1. 싱크대 배수망 음식물 찌꺼기 즉시 비우기 🗑️',
        '2. 밀린 프라이팬과 배달 식기 주방 세제로 말끔히 설거지하기 🍳',
        '3. 가스레인지/인덕션 상판 누런 기름 얼룩 다용도 세정제로 녹여 닦기 🔥',
        '4. 주방 후드 필터에 뜨거운 물과 베이킹소다를 부어 누런 찌든때 빼내기'
      ];
    } else if (concern === 'dust') {
      checklist = [
        '1. 정전기 포를 끼운 밀대로 눈에 보이는 침대 주변 먼지 쓸어 모으기 🧹',
        '2. 이불 매트리스 위 머리카락 테이프 클리너(돌돌이)로 완전 박멸 🛏️',
        '3. 청소기 플랫 브러쉬로 옷장 틈새와 침대 밑 사각지대 먼지 흡입하기',
        '4. S자를 그리며 방바닥 중심에서 현관문 방향으로 물걸레 밀대질 완료하기'
      ];
    } else if (concern === 'smell') {
      checklist = [
        '1. 싱크대 하수관에 베이킹소다 반 컵과 식초 1컵을 부어 악취 거품 살균 👃',
        '2. 욕실 하수 트랩의 머리카락과 썩은 이물질 수거해 휴지통에 버리기 🛁',
        '3. 방바닥 전체에 피톤치드 스프레이를 골고루 분사해 항균 탈취 처리 🍃',
        '4. 화장실 샤워부스 하수구 깊숙한 곳에 끓는 뜨거운 물을 흘려보내기'
      ];
    } else {
      checklist = [
        '1. 음식물 쓰레기 봉투 입구를 단단히 묶어 즉시 외부 배출하기 🪳',
        '2. 초파리가 서식하는 싱크대 배수구에 끓는 물 부어 유충 사멸시키기 🔥',
        '3. 지상 벌레 유입 통로인 외부 창틀 물구멍 구멍패치 스티커로 막기 🖼️',
        '4. 방바닥와 침대 밑 걸레받이 틈새에 바퀴벌레 차단 살충 약제(신기패) 긋기'
      ];
    }

    // 날씨 조건에 의한 체크리스트 추가
    if (isHighHumidity) {
      checklist.push('5. [날씨 긴급 처방] 다습 경보! 곰팡이 생기지 않게 욕실 타일 물기 스퀴징하기 💦');
    }
    if (isHighDust) {
      checklist.push('5. [날씨 긴급 처방] 미세먼지 나쁨! 창문을 닫은 채 공기청정기 풀가동하기 🍃');
    }

    // 4. 세부 시뮬레이터 매칭 (Teleport)
    let targetZone = 'living-bedroom';
    const zones = CLEANING_DATA[housing]?.zones || [];
    
    if (zones.length === 1) {
      targetZone = zones[0].id;
    } else if (housing === 'apartment') {
      if (concern === 'mold' || concern === 'smell' || concern === 'grease') {
        targetZone = 'kitchen';
      } else {
        targetZone = 'livingroom';
      }
    } else if (housing === 'oneroom') {
      if (concern === 'mold' || concern === 'smell') {
        targetZone = 'bath';
      } else {
        targetZone = 'living-bedroom';
      }
    } else if (housing === 'semi-basement') {
      if (concern === 'dust' || concern === 'smell') {
        targetZone = 'humidity-care';
      } else {
        targetZone = 'ventilation-window';
      }
    } else if (housing === 'attic') {
      if (concern === 'dust' || concern === 'bug' || concern === 'smell') {
        targetZone = 'low-ceiling';
      } else {
        targetZone = 'wood-care';
      }
    } else if (housing === 'dormitory') {
      if (concern === 'grease' || concern === 'mold' || concern === 'smell') {
        targetZone = 'common-space';
      } else {
        targetZone = 'personal-room';
      }
    } else if (housing === 'house') {
      targetZone = 'porch-yard';
    } else {
      const normalZones = zones.filter(z => z.id !== 'move-in-out');
      targetZone = normalZones.length > 0 ? normalZones[0].id : (zones[0]?.id || 'living-bedroom');
    }

    // 5. 타이틀 매칭
    const housingName = HOUSING_OPTIONS.find(h => h.id === housing)?.name;

    // Query tools list for the zone
    const currentZoneData = CLEANING_DATA[housing]?.zones.find(z => z.id === targetZone);
    const tools = currentZoneData ? currentZoneData.tools : [];

    return {
      title: `⚡ 대학생 자취생 처방전: ${housingName} (${time}분 코스)`,
      difficulty,
      plan,
      checklist,
      targetZone,
      housingId: housing,
      time,
      tools
    };
  };

  const results = showResult ? getResults() : null;

  const progressPercent = results ? Math.round(
    (results.plan.filter((_, idx) => checkedItems[idx]).length / results.plan.length) * 100
  ) : 0;

  const getStepStatus = (idx, plan) => {
    if (checkedItems[idx]) return { text: '완료 🎉', className: 'status-completed' };
    
    let isCurrentActive = true;
    for (let i = 0; i < idx; i++) {
      if (!checkedItems[i]) {
        isCurrentActive = false;
        break;
      }
    }
    
    if (isCurrentActive) return { text: '진행 중 ⚡', className: 'status-active' };
    return { text: '대기 중 💤', className: 'status-pending' };
  };

  const getCheeringMessage = (pct) => {
    if (pct === 0) return "방이 울부짖고 있습니다... 첫 번째 퀘스트를 눌러 소생을 시작하세요! 🧸";
    if (pct < 40) return "시작이 반! 자취방에 산뜻한 기운이 돌기 시작합니다. 🌪️";
    if (pct < 70) return "절반 성공! 바닥 광택이 조금씩 살아나고 있네요! 🔥";
    if (pct < 100) return "마지막 미션 직전! 100% 클리어가 코앞입니다. 화이팅! 🚀";
    return "🏆 미션 컴플리트! 자취방 소생 완료! 쾌적함을 만끽하세요! 👑";
  };

  return (
    <div className="cleaning-wizard-container">
      
      {/* 🎇 성취감 폭죽 이펙트 오버레이 */}
      {fireworks.map((fw) => (
        <div
          key={fw.id}
          className="firework-particle"
          style={{
            '--angle': `${fw.angle}deg`,
            '--color': fw.color,
            left: `${fw.left}%`,
            top: `${fw.top}%`
          }}
        />
      ))}

      {!showResult && !isLoading && (
        <div className="wizard-card glass-panel">
          
          {/* 마법사 헤더 */}
          <div className="wizard-header text-center">
            <span className="wizard-step-pill">QUIZ {currentStep}/3</span>
            <h2 className="wizard-step-title">{STEPS_DATA[currentStep].title}</h2>
            <p className="wizard-step-desc">{STEPS_DATA[currentStep].desc}</p>
          </div>

          {/* 마법사 게이지 바 */}
          <div className="wizard-progress-bar-container">
            <div 
              className="wizard-progress-bar-fill" 
              style={{ width: `${(currentStep / 3) * 100}%` }}
            ></div>
          </div>

          {/* 질문 선택 영역 */}
          <div className="wizard-options-container">
            {currentStep === 1 && (
              <div className="options-grid">
                {HOUSING_OPTIONS.map((opt) => (
                  <div
                    key={opt.id}
                    className={`option-card clean-card ${answers.housing === opt.id ? 'selected' : ''}`}
                    onClick={() => handleSelectOption('housing', opt.id)}
                  >
                    <span className="opt-emoji">{opt.icon}</span>
                    <div className="opt-info">
                      <h4 className="opt-name">{opt.name}</h4>
                      <p className="opt-desc">{opt.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentStep === 2 && (
              <div className="options-grid vertical">
                {CHAOS_OPTIONS.map((opt) => (
                  <div
                    key={opt.level}
                    className={`option-card clean-card horizontal ${answers.chaos === opt.level ? 'selected' : ''}`}
                    onClick={() => handleSelectOption('chaos', opt.level)}
                  >
                    <span className="opt-emoji">{opt.icon}</span>
                    <div className="opt-info">
                      <h4 className="opt-name">{opt.name}</h4>
                      <p className="opt-desc">{opt.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentStep === 3 && (
              <div className="options-grid">
                {CONCERN_OPTIONS.map((opt) => (
                  <div
                    key={opt.id}
                    className={`option-card clean-card ${answers.concern === opt.id ? 'selected' : ''}`}
                    onClick={() => handleSelectOption('concern', opt.id)}
                  >
                    <span className="opt-emoji">{opt.icon}</span>
                    <div className="opt-info">
                      <h4 className="opt-name">{opt.name}</h4>
                      <p className="opt-desc">{opt.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* 마법사 컨트롤 버튼 */}
          <div className="wizard-actions">
            {currentStep > 1 ? (
              <button onClick={handleBack} className="btn-secondary prev-btn">
                ◀ 이전 단계
              </button>
            ) : <div />}

            <button onClick={handleNext} className="btn-primary next-btn">
              {currentStep === 3 ? '⚡ 맞춤 청소 플랜 생성' : '다음 단계 ▶'}
            </button>
          </div>

        </div>
      )}

      {/* 분석 로딩 화면 */}
      {isLoading && (
        <div className="wizard-loading-card glass-panel text-center">
          <div className="loading-spinner">🔮</div>
          <h3 className="loading-title">AI 맞춤 처방전 인쇄 중...</h3>
          <p className="loading-subtitle">{LOADING_MESSAGES[loadingMsgIdx]}</p>
          <div className="loading-bar">
            <div className="loading-bar-fill"></div>
          </div>
        </div>
      )}

      {/* 최종 처방전 결과 화면 */}
      {showResult && results && (
        <div className="result-report-card glass-panel bounce-in">
          
          {/* 결과 헤더 */}
          <div className="result-report-header text-center">
            <div className="result-pill">📋 AI 맞춤 처방전 출력 완료</div>
            <h2 className="result-title gradient-text">{results.title}</h2>
            <p className="result-subtitle">가장 빠르고 효율적으로 카오스 상태를 탈출하는 가이드입니다.</p>
            
            <div className="difficulty-row">
              <span className={`diff-badge ${results.difficulty.color}`}>
                청소 난이도: {results.difficulty.text}
              </span>
              <p className="diff-desc">{results.difficulty.desc}</p>
            </div>

            {/* 내가 선택한 청소 진단 단계 요약 */}
            <div className="selected-wizard-summary">
              <div className="summary-chip-item">
                <span className="summary-chip-label">주거</span>
                <strong>{HOUSING_OPTIONS.find(h => h.id === answers.housing)?.name}</strong>
              </div>
              <div className="summary-chip-item">
                <span className="summary-chip-label">방 상태</span>
                <strong>{CHAOS_OPTIONS.find(c => c.level === answers.chaos)?.name}</strong>
              </div>
              <div className="summary-chip-item">
                <span className="summary-chip-label">최우선 고민</span>
                <strong>{CONCERN_OPTIONS.find(c => c.id === answers.concern)?.name}</strong>
              </div>
            </div>
          </div>

          {/* 메인 결과 그리드 (왼쪽: 타임라인 플랜, 오른쪽: 체크리스트) */}
          <div className="result-report-grid">
            
            {/* 왼쪽: 오늘의 퀘스트 추천 루트 (Timeline + Checklist 통합) */}
            <div className="plan-timeline-panel">
              <h3 className="panel-title">🧭 오늘의 추천 루트 (총 {results.time}분 코스)</h3>
              <p className="panel-subtitle">각 단계를 실행한 뒤, 체크박스를 눌러 완료 상태로 전환하세요.</p>
              
              <div className="timeline-flow-unified">
                {results.plan.map((item, idx) => {
                  const status = getStepStatus(idx, results.plan);
                  const isChecked = !!checkedItems[idx];
                  
                  return (
                    <div 
                      key={idx} 
                      className={`timeline-quest-card ${isChecked ? 'completed' : ''} ${status.className}`}
                      onClick={() => handleCheckItem(idx)}
                    >
                      <div className="quest-checkbox-wrapper" onClick={(e) => e.stopPropagation()}>
                        <label className="todo-item">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleCheckItem(idx)}
                          />
                          <span className="todo-custom-checkbox"></span>
                        </label>
                      </div>

                      <div className="quest-badge">
                        {idx === 0 && '1️⃣'}
                        {idx === 1 && '2️⃣'}
                        {idx === 2 && '3️⃣'}
                        {idx === 3 && '4️⃣'}
                        {idx === 4 && '5️⃣'}
                      </div>

                      <div className="quest-details">
                        <div className="quest-header-row">
                          <h4 className="quest-title">
                            {item.action} <span className="quest-time-tag">({item.time})</span>
                          </h4>
                          <span className={`quest-status-badge ${status.className}`}>
                            {status.text}
                          </span>
                        </div>
                        <p className="quest-desc">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 오른쪽: 내 청소 퀘스트 현황 대시보드 */}
            <div className="checklist-panel hud-dashboard">
              <h3 className="panel-title">📊 실시간 소생 퀘스트 현황</h3>
              <p className="panel-subtitle">자취방 정화 진행률을 실시간 HUD로 점검합니다.</p>
              
              <div className="hud-progress-gauge">
                <div className="hud-radial-bg">
                  <div className="hud-radial-inner">
                    <span className="hud-percent-num">{progressPercent}%</span>
                    <span className="hud-percent-lbl">CLEARED</span>
                  </div>
                </div>
              </div>

              <div className="todo-progress-box">
                <div className="progress-bar-bg">
                  <div 
                    className="progress-bar-fill" 
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>

              <div className="hud-status-box glass-panel">
                <span className="hud-status-header">📢 AI 요약 피드백</span>
                <p className="hud-status-desc">{getCheeringMessage(progressPercent)}</p>
              </div>

              {/* 🛠️ 필수 준비물 체크 리스트 */}
              {results.tools && results.tools.length > 0 && (
                <div className="hud-tools-box glass-panel" style={{ marginTop: '15px', padding: '15px', borderRadius: '12px', textAlign: 'left' }}>
                  <span className="hud-status-header" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                    🛠️ 청소 시작 전 필수 준비물
                  </span>
                  <p className="panel-subtitle" style={{ margin: '0 0 12px 0', fontSize: '0.8rem', opacity: 0.8 }}>
                    청소를 시작하기 전에 준비물을 챙기고 터치하여 체크하세요.
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '8px' }}>
                    {results.tools.map((tool) => {
                      const isToolChecked = !!checkedTools[tool];
                      return (
                        <label 
                          key={tool} 
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '6px', 
                            fontSize: '0.85rem', 
                            cursor: 'pointer',
                            padding: '6px 8px',
                            background: isToolChecked ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                            border: isToolChecked ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '8px',
                            color: isToolChecked ? '#60a5fa' : '#cbd5e1',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isToolChecked}
                            onChange={() => handleToggleTool(tool)}
                            style={{ accentColor: '#3b82f6', cursor: 'pointer' }}
                          />
                          <span>{tool}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="hud-checklist-summary">
                <h4>🎯 퀘스트 목표 목록</h4>
                <ul className="summary-list">
                  {results.plan.map((item, idx) => (
                    <li key={idx} className={checkedItems[idx] ? 'item-cleared' : ''}>
                      <span className="bullet">{checkedItems[idx] ? '✅' : '🔴'}</span>
                      <span className="text">{item.action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

          </div>

          {/* 결과 안내 하부 및 텔레포트 이동 영역 */}
          <div className="result-footer-banner">
            <div className="footer-tip">
              <strong>💡 자취 고수 꿀팁:</strong> 청소를 마친 뒤, 습도가 높다면 환풍기를 켜두고 배수구를 뜨거운 물로 소독해 주는 것이 악취와 날파리를 예방하는 데 결정적입니다.
            </div>

            <div className="result-actions">
              <button onClick={resetWizard} className="btn-secondary">
                🔄 진단 다시 하기
              </button>
              <button 
                onClick={() => onSelectGuide(results.housingId, results.targetZone)} 
                className="btn-primary btn-teleport pulse-button"
              >
                👉 지금 바로 시작하기 (가이드 플레이어) ➔
              </button>
            </div>
          </div>

          {/* 🏆 100% 클리어 축하 오버레이 */}
          {progressPercent === 100 && (
            <div className="quest-clear-overlay">
              <div className="quest-clear-modal glass-panel text-center bounce-in">
                <div className="clear-trophy animated-bounce">🏆</div>
                <h2 className="gradient-text clear-title">자취방 소생 완료!</h2>
                <p className="clear-subtitle">모든 청소 퀘스트를 완벽하게 클리어했습니다! 👑</p>
                <div className="clear-badges">
                  <span className="clear-badge">⏱️ {results.time}분 절약</span>
                  <span className="clear-badge">🧼 위생 점수 100점</span>
                  <span className="clear-badge">🍃 환기 완료</span>
                </div>
                <p className="clear-congratulations">
                  더러운 자취방이 마침내 쾌적하고 살만한 파라다이스로 복구되었습니다.<br />
                  이제 깨끗한 기분을 가이드 플레이어와 함께 직접 체험해 보세요!
                </p>
                <div className="clear-actions">
                  <button 
                    onClick={() => onSelectGuide(results.housingId, results.targetZone)} 
                    className="btn-primary huge-btn pulse-button btn-teleport-glow"
                  >
                    👉 지금 바로 시작하기 (가이드 플레이어) ➔
                  </button>
                  <button onClick={resetWizard} className="btn-secondary">
                    🔄 플랜 다시 생성하기
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}

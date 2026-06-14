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

    // 주거지별 + 카오스 레벨별 기본 plan 매핑
    const PLAN_MAPPING = {
      oneroom: {
        1: [
          isHighDust 
            ? { time: '0 ~ 2분', action: '창문 환기 패스 ➔ 공기청정기 풀가동! ❌🍃', desc: '오늘 미세먼지가 나쁩니다. 창문을 꼭 닫고 공기청정기를 트세요.' }
            : { time: '0 ~ 2분', action: '창문 활짝 개방 및 공기 순환 💨', desc: '자취방의 쿰쿰한 먼지와 가스를 밖으로 내보냅니다.' },
          { time: '2 ~ 5분', action: '침대 이불 툭툭 개고 테이프 클리너(돌돌이) 롤링 🛏️', desc: '이불 위 머리카락과 미세먼지를 소음 없이 빠르게 제거합니다.' },
          { time: '5 ~ 8분', action: '책상 및 가구 상판 가벼운 물티슈 닦기 🧼', desc: '자주 사용하는 생활 영역의 먼지를 가볍게 제거합니다.' },
          { time: '8 ~ 10분', action: '행거 옷가지 수납 및 방바닥 정전기포 밀대질 🧹', desc: '널브러진 옷을 걸고, 바닥 먼지를 밀대로 가볍게 쓸어 마무리합니다.' }
        ],
        2: [
          isHighDust
            ? { time: '0 ~ 3분', action: '창문 환기 생략 ➔ 분무기로 공기 중 먼지 가라앉히기 💦', desc: '미세먼지 나쁨으로 인해 창문 대신 분무기를 허공에 가볍게 뿌려 먼지를 내려앉힙니다.' }
            : { time: '0 ~ 3분', action: '맞바람 환기 개시 및 노동요 플레이리스트 틀기 🎶', desc: '환기와 노동요는 자취 청소의 필수 부스터입니다.' },
          { time: '3 ~ 8분', action: '널브러진 택배 박스 및 쓰레기 종량제 배출 🗑️', desc: '시각적 카오스를 가장 먼저 해소하기 위해 돌아다니는 쓰레기를 모아 비웁니다.' },
          { time: '8 ~ 14분', action: '진공청소기로 바닥 및 침대 밑 정밀 흡입 🧹', desc: '평소 먼지가 뭉치기 쉬운 침대 하단과 틈새를 청소기로 정밀하게 흡입합니다.' },
          concern === 'mold' || concern === 'smell'
            ? { time: '14 ~ 20분', action: '욕실 배수망 머리카락 제거 및 가벼운 솔질 🚿', desc: '배수망 내부 찌꺼기를 정리하고 거름망 틈새를 칫솔로 빠르게 문질러 닦아냅니다.' }
            : concern === 'grease'
              ? { time: '14 ~ 20분', action: '주방 인덕션/가스레인지 주변 기름 얼룩 닦기 🍳', desc: '조리대 위의 잡기를 치우고 가스레인지에 튄 찌든 얼룩을 세정 스프레이로 닦아냅니다.' }
              : { time: '14 ~ 20분', action: '물걸레 밀대로 바닥 전체 꼼꼼하게 닦고 피톤치드 분사 ✨', desc: '방바닥 구석까지 물걸레 밀대로 얼룩을 지우고 향긋한 피톤치드로 마감합니다.' }
        ],
        3: [
          { time: '0 ~ 5분', action: '창문 전체 개방 및 대형 쓰레기봉투 준비 🗑️', desc: '대규모 오염 복구를 위한 준비 단계입니다. 쓰레기봉투 20L 이상을 대기시킵니다.' },
          { time: '5 ~ 15분', action: '쓰레기 산 분류 배출 및 배달 용기 물헹굼 수술 🌋', desc: '원룸을 점령한 배달 플라스틱과 쓰레기를 봉투에 분류하여 쓸어 담습니다.' },
          concern === 'mold'
            ? { time: '15 ~ 25분', action: '욕실 실리콘 까만 곰팡이 부위에 락스 휴지 밀착 시공 🦠', desc: '오래 방치되어 고착화된 까만 곰팡이 위에 락스 원액을 적신 휴지를 빈틈없이 붙여놓습니다.' }
            : concern === 'grease'
              ? { time: '15 ~ 25분', action: '주방 후드 필터 탈거하여 뜨거운 베이킹소다 용액에 불리기 🍳', desc: '필터를 떼어내 뜨거운 베이킹소다수 주방세제액에 담가 누런 찌든때를 불려냅니다.' }
              : concern === 'smell'
                ? { time: '15 ~ 25분', action: '하수관 베이킹소다+식초 거품 소독 및 끓는 물 투하 👃', desc: '하수관 속 악취 포자 사멸을 위해 거품 소독 후 뜨거운 물을 조심히 흘려보냅니다.' }
                : concern === 'bug'
                  ? { time: '15 ~ 25분', action: '싱크대 하부 틈새 해충 가드(신기패) 시공 및 하수관 소독 🪳', desc: '걸레받이 뒤 배관 틈새에 벌레 기피 분필을 긋고 하수구를 뜨거운 물로 소독합니다.' }
                  : { time: '15 ~ 25분', action: '매트리스 위 베이킹소다 전면 도포 및 청소기 강 흡입 대수술 🛏️', desc: '매트리스 냄새와 먼지 차단을 위해 베이킹소다를 뿌린 뒤 청소기 강모드로 강력 흡입합니다.' },
          { time: '25 ~ 30분', action: '전체 바닥 락스 희석액 소독 물걸레질 및 피톤치드 코팅 ✨', desc: '오염 물질을 완전히 닦아내고 방 전체에 항균 피톤치드를 분사해 마감합니다.' }
        ]
      },
      'semi-basement': {
        1: [
          { time: '0 ~ 2분', action: '지상 환기창 소량 개방 및 서큘레이터 가동 💨', desc: '지하의 정체되어 있는 무겁고 눅눅한 공기를 순환시킵니다.' },
          { time: '2 ~ 5분', action: '실내 제습기 물통 비우기 및 제습 강모드 구동 💧', desc: '반지하 필수 템인 제습기를 작동하여 습도가 올라가는 것을 선제 방어합니다.' },
          { time: '5 ~ 8분', action: '창틀 모래/흙먼지 가벼운 솔질 제거 🧹', desc: '인도변에서 날아와 창틀에 가라앉은 흙가루를 가볍게 털어냅니다.' },
          { time: '8 ~ 10분', action: '침구류 피톤치드 스프레이 탈취 및 툭툭 개기 🛏️', desc: '습기를 머금어 눅눅해진 침구류에 항균 향을 듬뿍 입혀 줍니다.' }
        ],
        2: [
          { time: '0 ~ 3분', action: '서큘레이터를 외부 창문 방향으로 강풍 가동 💨', desc: '바람의 제트 기류를 형성하여 실내 냄새 분자와 습기를 실외로 적극 밀어냅니다.' },
          { time: '3 ~ 8분', action: '창틀 검은 먼지 청소기 틈새 노즐로 흡입 및 정전기포 클리닝 🪟', desc: '창틀 실리콘 결로로 곰팡이가 피지 않도록 물기 및 흙먼지를 닦습니다.' },
          { time: '8 ~ 14분', action: '따뜻한 베이킹소다수를 활용한 바닥 보송 물걸레 밀대질 🧼', desc: '반지하 특유의 바닥 끈적거림과 유분 찌든 얼룩을 보송하게 중화시킵니다.' },
          concern === 'mold'
            ? { time: '14 ~ 20분', action: '가구 벽면 결로 결빙 상태 점검 및 항균제 분사 🦠', desc: '장롱이나 가구가 밀착된 구석 벽지 결로 부위에 방지 스프레이를 살포합니다.' }
            : concern === 'bug'
              ? { time: '14 ~ 20분', action: '샷시 물구멍 방충 패치 시공 및 배수 트랩 세정 🪳', desc: '빗물 물구멍 구멍패치를 시공하고 배수망 유격을 고무 패킹으로 점검합니다.' }
              : { time: '14 ~ 20분', action: '장롱/옷장 내부 신문지 및 습기제거제 보충하기 💧', desc: '옷걸이 사이 신문지를 끼우고 마른 물 먹는 하마를 새것으로 교체 비치합니다.' }
        ],
        3: [
          { time: '0 ~ 5분', action: '보일러 30도 가동 개시 및 창문 폐쇄 ☀️', desc: '외부 다습 공기가 들어오지 않도록 차단하고, 바닥 장판 아래 습기를 굽기 위해 보일러를 가동합니다.' },
          { time: '5 ~ 15분', action: '벽지 뒤 눅눅하게 핀 까만 곰팡이 에탄올/락스 희석액 분사 소독 🦠', desc: '물걸레로 닦으면 번지므로, 소독 스프레이를 뿌려 포자를 사멸한 후 조심스럽게 건조 닦기합니다.' },
          { time: '15 ~ 25분', action: '싱크대 하부 걸레받이 탈거 후 틈새 해충 잔류약제(신기패) 선 긋기 🪳', desc: '벌레 길목인 하수 파이프 주변 틈새에 약제를 도포해 지상 유입을 원천 차단합니다.' },
          { time: '25 ~ 30분', action: '배수관 하수 소독 및 방 전체 편백 스프레이 대수술 👃', desc: '하수구에 락스 원액을 흘려보내 소독하고 피톤치드를 듬뿍 뿌려 마감합니다.' }
        ]
      },
      attic: {
        1: [
          { time: '0 ~ 2분', action: '다락방 천장 해치 개방 및 작은 통풍창 개방 💨', desc: '공기가 갇히기 쉬운 구조이므로 공기 통로를 먼저 확보합니다.' },
          { time: '2 ~ 5분', action: '천장 경사면 정전기 먼지 쓸어내리기 📐', desc: '길이 조절 밀대에 부직포를 씌워 층고가 닿는 천장 경사를 슥 훑어 먼지를 모읍니다.' },
          { time: '5 ~ 8분', action: '목재 가구 상판 마른 극세사 천으로 닦기 🪵', desc: '목재에 얼룩이 남지 않도록 마른 걸레로 표면을 가볍게 정돈합니다.' },
          { time: '8 ~ 10분', action: '다락 올라오는 목조 계단 빗자루 쓸기 🧹', desc: '계단 틈에 낀 모래와 먼지를 아래 방향으로 모아 비워냅니다.' }
        ],
        2: [
          { time: '0 ~ 3분', action: '천창 맞바람 개방 및 서큘레이터 송풍 가동 💨', desc: '정체된 먼지 냄새를 밖으로 배출하기 위해 강제 송풍합니다.' },
          { time: '3 ~ 8분', action: '청소기 롱노즐을 장착해 다락 삼각 구석 사각지대 먼지 흡입 🧹', desc: '허리를 숙이고 가구 틈새 좁아지는 모서리에 쌓인 먼지 덩어리를 컷팅합니다.' },
          { time: '8 ~ 14분', action: '목조 갈라짐 및 뒤틀림 방지 가구 오일/피톤치드 왁싱 🪵', desc: '오래된 다락 바닥이나 목조에 영양을 공급하고 나무벌레 서식을 차단합니다.' },
          concern === 'bug'
            ? { time: '14 ~ 20분', action: '경사 모서리 좀벌레 차단 좀약 설치 및 편백수 분사 🪳', desc: '어둡고 좁아 좀벌레가 서식하기 쉬운 경사 몰딩 틈새에 약제를 설치하고 분사합니다.' }
            : concern === 'dust'
              ? { time: '14 ~ 20분', action: '천창 경사 유리 빗물 석회때 구연산수로 세정 🪟', desc: '비로 오염된 경사창 표면 석회질 물때에 5% 구연산수를 뿌려 투명하게 닦아냅니다.' }
              : { time: '14 ~ 20분', action: '다락 수납함 물건 정리정돈 완료하기 📦', desc: '부피가 큰 박스를 치우고 계절 수납함 속 먼지를 닦아 공간을 넓힙니다.' }
        ],
        3: [
          { time: '0 ~ 5분', action: '보건 마스크 밀착 착용 및 입구 해치 전면 오픈 😷', desc: '다량의 먼지가 비산하므로 KF94 마스크를 반드시 착용하고 환기구를 크게 열어둡니다.' },
          { time: '5 ~ 15분', action: '구석진 벽면 삼각 모서리에 누적된 미세 도배 분진 청소기 정밀 흡입 🧹', desc: '기어가서 틈새 노즐을 밀어 넣어, 오랫동안 방치된 솜먼지와 흰 분진 가루를 싹 빨아냅니다.' },
          { time: '15 ~ 25분', action: '목재 천장 및 경사면 결로로 핀 나무 곰팡이 에탄올 세정 소독 🦠', desc: '에탄올을 가제천에 묻혀 곰팡이 스팟을 살살 지우고, 드라이기로 물기를 바짝 건조합니다.' },
          { time: '25 ~ 30분', action: '좀벌레/먼지다듬이 가드 약제 시공 및 서큘레이터 가스 강제 탈취 🪳', desc: '바닥 몰딩 틈새에 약제를 시공하고 서큘레이터로 쿰쿰한 나무 쩐내를 날려 보냅니다.' }
        ]
      },
      dormitory: {
        1: [
          { time: '0 ~ 2분', action: '개인 룸메이트 동의 구하고 창문 가볍게 개방 🍃', desc: '가볍게 환기를 시켜 방 내부의 이산화탄소를 해소합니다.' },
          { time: '2 ~ 5분', action: '개인 책상 및 책꽂이 먼지 소독 물티슈 정돈 🧼', desc: '생활 면적이 좁은 개인 공간의 표면 위생을 정돈합니다.' },
          { time: '5 ~ 8분', action: '이불 가볍게 툭툭 털고 매트리스 돌돌이(테이프 클리너) 롤링 🛏️', desc: '공부나 취침하는 룸메이트를 위해 소음 없는 돌돌이로 먼지와 머리카락을 떼어냅니다.' },
          { time: '8 ~ 10분', action: '사물함/캐비닛 문 닫고 개인 소품 서랍 수납 📦', desc: '주변 사람들에게 깔끔한 첫인상을 주도록 개인 잡기를 서랍에 넣습니다.' }
        ],
        2: [
          { time: '0 ~ 3분', action: '공동 주방 및 거실 베란다창 열어 냄새 배출 개시 💨', desc: '조리 냄새와 생활 악취가 거실에 고이지 않도록 문을 활짝 엽니다.' },
          { time: '3 ~ 8분', action: '싱크대에 적체된 공동/내 식기류 즉각 물세제 설거지 완료 🍳', desc: '초파리가 꼬이지 않도록 주방 위생 에티켓을 신속히 이행합니다.' },
          { time: '8 ~ 14분', action: '정전기 밀대포를 조용히 가동해 바닥 모서리 먼지 포집 🧹', desc: '개인실 바닥의 버석거리는 먼지를 소리 없이 훔쳐 모읍니다.' },
          concern === 'smell'
            ? { time: '14 ~ 20분', action: '공용 신발장 발냄새 억제용 베이킹소다 컵 비치 👃', desc: '신발장 하단 모서리에 소다 가루를 담아두어 꿉꿉한 쉰내 가스를 잡습니다.' }
            : concern === 'grease'
              ? { time: '14 ~ 20분', action: '공용 가스레인지/인덕션 상판 요리 오염 닦기 🧼', desc: '공동 가스 상판에 굳어가는 국물 자국과 기름때를 주방세제로 닦습니다.' }
              : { time: '14 ~ 20분', action: '당번표 기준 플라스틱/캔 공동 분리수거함 비우기 🗑️', desc: '공동 재활용 수거함을 정리하고 기숙사 지정 배출 장소로 이동 배출합니다.' }
        ],
        3: [
          { time: '0 ~ 5분', action: '룸메이트 단체 톡방 청소 공지 및 종량제 봉투 준비 📢', desc: '대청소의 원활한 진행을 위해 룸메이트들에게 일정을 공지하고 봉투를 세팅합니다.' },
          { time: '5 ~ 15분', action: '공동 냉장고 상한 보관 음식 분류 폐기 및 선반 소독 🦠', desc: '악취의 근원인 오래된 반찬통과 썩은 채소를 과감히 정리하고 선반을 살균합니다.' },
          { time: '15 ~ 25분', action: '공용 화장실 샤워 부스 하수구 머리카락 제거 및 락스 거품 소독 🛁', desc: '하수 거름망에 찌든 머리카락 뭉치를 비닐봉지로 건져내고 하수 깊이 락스 세정합니다.' },
          { time: '25 ~ 30분', action: '공용 에어프라이어 및 인덕션 누런 기름때 주방세정제 완벽 타파 🍳', desc: '가장 찌든 오염원인 주방 가전 유분을 강력 분사 세제로 완전히 세정하고 닦아냅니다.' }
        ]
      }
    };

    // 주거지별 + 카오스 레벨별 + 고민별 오늘 할 일 체크리스트 매핑
    const CHECKLIST_MAPPING = {
      oneroom: {
        1: [
          '1. 침대 이불 위 머리카락 테이프 클리너(돌돌이)로 가볍게 정리 🛏️',
          '2. 책상 상판 및 소품 주변 정전기포로 슥 닦기 🧼',
          '3. 방바닥 자주 밟는 동선 위주로 정전기포 밀대질 마무리 🧹',
          '4. 의류 옷장에 걸어두고 피톤치드 스프레이 가볍게 분사 🍃'
        ],
        2: [
          '1. 널브러진 쓰레기 봉투에 쓸어 담아 즉각 현관 밖 배출하기 🗑️',
          '2. 침대 밑과 의자 틈새 청소기 노즐 끼워 머리카락 완전 흡입하기 🧹',
          '3. ' + (concern === 'mold' ? '욕실 세면대 수전 치약 칫솔로 문질러 세정 🚿' : concern === 'grease' ? '싱크대 상판 주방 세정제 뿌려 기름 얼룩 닦기 🍳' : '물걸레 밀대 사용하여 방바닥 얼룩 보송하게 닦아내기 ✨'),
          '4. 창문 마주보게 열어 15분간 맞통풍 환기 및 피톤치드 코팅하기 💨'
        ],
        3: [
          '1. 방바닥을 가득 메운 쓰레기 산더미 대형 종량제 봉투에 분리수거 배출하기 🗑️',
          '2. ' + (concern === 'mold' ? '욕실 문 닫고 곰팡이 실리콘 부위에 락스 희석액 적신 휴지 얹어두기 🦠' : concern === 'grease' ? '주방 가스레인지 삼발이 및 후드 필터 분해 후 베이킹소다에 찌든 때 빼기 🍳' : concern === 'smell' ? '하수 트랩 분해하여 머리카락 건져내고 베이킹소다 식초 거품소독 주입 👃' : concern === 'bug' ? '해충 침투 경로(걸레받이 하단, 싱크 배관 틈) 잔류 살충제(신기패) 선 긋기 🪳' : '매트리스 위 땀 냄새 제거를 위해 베이킹소다 도포 후 30분 뒤 진공 흡입 대수술 🛏️'),
          '3. 하수구 안쪽에 펄펄 끓는 뜨거운 물 부어 숨은 유충/포자 사멸시키기 🔥',
          '4. 전체 바닥 소독 극세사 걸레로 2회 꼼꼼 밀대질하여 원상복구 완료하기 ✨'
        ]
      },
      'semi-basement': {
        1: [
          '1. 창틀 외부 먼지가 덜 날리는 시간대에 지상 환기창 5cm 개방하기 💨',
          '2. 지하 필수 가전 제습기 물통 비우고 켜기 💧',
          '3. 창문 샷시 틈에 가볍게 쌓인 모래가루 물티슈로 슥 닦기 🪟',
          '4. 눅눅해진 이불에 피톤치드 스프레이 뿌려 생활 쩐내 탈취하기 🛏️'
        ],
        2: [
          '1. 서큘레이터를 외부 창문 조준해 가동하여 지하 습한 공기 강제 배출하기 💨',
          '2. 창틀 실리콘 라인의 먼지와 미세 곰팡이 포자 소독 에탄올 분사해 닦기 🧼',
          '3. 바닥 유분 및 습기 끈적임 제거 위해 베이킹소다 1스푼 탄 물걸레 밀대질 🧹',
          '4. 옷장 및 침대 서랍 구석에 실리카겔 제습제 새것으로 전면 교체하기 💧'
        ],
        3: [
          '1. 습기가 외부에서 유입되지 않게 창문을 꼭 닫고 보일러 30도 가동 건조하기 ☀️',
          '2. 벽지 결로 부위에 핀 까만 곰팡이 에탄올을 극세사천에 묻혀 포자 닦아내기 🦠',
          '3. 싱크대 하부 걸레받이 뒤쪽 하수관 틈 벌어진 유격을 벌레 가드 약제로 봉쇄하기 🪳',
          '4. 욕실 및 싱크 하수구에 락스 원액 흘려보내 안쪽 악취 가스 살균 소독하기 👃'
        ]
      },
      attic: {
        1: [
          '1. 다락 천장 좁은 경사유리창 열어 실내 환기 개시 💨',
          '2. 정전기 먼지털이개로 천장 벽면 쓸어 가볍게 먼지 모으기 📐',
          '3. 목재 가구 상판 마른 극세사 천으로 물기 없이 먼지만 훔치기 🪵',
          '4. 다락 계단 모서리에 쌓인 먼지 빗자루로 쓸어내려 쓸어담기 🧹'
        ],
        2: [
          '1. 천장 해치와 창틀 다 열어놓고 서큘레이터 가동해 공기 통풍 시키기 💨',
          '2. 청소기 롱노즐로 층고가 낮아지는 다락 삼각 구석 먼지 완전 흡입 🧹',
          '3. 다락 목재 마루 바닥의 갈라짐 방지를 위해 전용 가구 오일 코팅 🪵',
          '4. 경사 천장 유리의 빗물 석회 얼룩 구연산수 뿌려 투명하게 닦기 🪟'
        ],
        3: [
          '1. 도배 분진 흡입을 방지하기 위해 KF94 보건 마스크 밀착 착용하기 😷',
          '2. 다락 삼각 사각지대에 누적된 솜먼지와 미세 도배 분진 청소기 정밀 흡입 🧹',
          '3. 다락 천장 경사 결로로 핀 나무 곰팡이 소독 에탄올로 닦고 드라이기 건조 🦠',
          '4. 좁은 구석 좀벌레/먼지다듬이 차단을 위해 좀약 및 나프탈렌 배치 완료 🪳'
        ]
      },
      dormitory: {
        1: [
          '1. 룸메이트에게 동의를 가볍게 구하고 개인 창문 5분 열기 🍃',
          '2. 개인 책상 및 서랍 상판 소독 물티슈로 닦기 🧼',
          '3. 매너 침구 정리 및 테이프 클리너(돌돌이)로 머리카락 제거 🛏️',
          '4. 개인용 슬리퍼 및 소품 개인 사물함 내부 수납 정돈 📦'
        ],
        2: [
          '1. 룸메이트 배려를 위해 무소음 정전기 밀대로 바닥 먼지 닦아내기 🧹',
          '2. 공용 싱크대에 방치된 내 컵และ 식기류 즉각 설거지 및 수납 🍳',
          '3. 당번 배출일에 맞추어 플라스틱/캔 공동 분리수거 배출하기 🗑️',
          '4. 공용 캐비닛 안쪽 꿉꿉한 발냄새 억제 베이킹소다 컵 놓아두기 👃'
        ],
        3: [
          '1. 룸메이트들과 대청소 시간 사전 합의하고 종량제 봉투 대량 세팅 📢',
          '2. 공동 냉장고 속 유통기한 지난 소스 및 썩은 잔반 통 전면 비우고 소독 🦠',
          '3. 공용 화장실 하수구의 누적 머리카락 수거하고 락스 원액 살균하기 🛁',
          '4. 공용 인덕션 주변 사방에 튄 굳은 누런 기름때 다목적 세정제로 격파 🍳'
        ]
      }
    };

    // 폴백 기본값 설정 (만약 매핑이 없을 경우 대비)
    const plan = PLAN_MAPPING[housing]?.[chaos] || PLAN_MAPPING.oneroom[chaos];
    let checklist = CHECKLIST_MAPPING[housing]?.[chaos] || CHECKLIST_MAPPING.oneroom[chaos];

    // 날씨 조건에 의한 체크리스트 추가
    if (isHighHumidity) {
      checklist = [...checklist, '5. [날씨 긴급 처방] 다습 경보! 곰팡이 생기지 않게 욕실 타일 물기 스퀴징하기 💦'];
    }
    if (isHighDust) {
      checklist = [...checklist, '5. [날씨 긴급 처방] 미세먼지 나쁨! 창문을 닫은 채 공기청정기 풀가동하기 🍃'];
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
                onClick={() => onSelectGuide(results.housingId, results.targetZone, answers.chaos)} 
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
                    onClick={() => onSelectGuide(results.housingId, results.targetZone, answers.chaos)} 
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

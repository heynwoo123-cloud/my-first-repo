import React, { useState, useEffect, useRef } from 'react';
import { CLEANING_DATA, HOUSING_TYPES } from '../data/cleaningData';
import './CleaningGuide.css';

const getStepSpecificTools = (stepData, zoneTools) => {
  if (!stepData || !zoneTools) return [];
  if (stepData.step === 0) return zoneTools;

  const title = stepData.title || '';
  const desc = stepData.desc || '';
  const text = (title + ' ' + desc).toLowerCase();

  const keywordMap = {
    '청소기': ['청소기', '진공', '흡입', '노즐', '먼지', '틈새'],
    '밀대': ['밀대', '걸레', '닦', '포'],
    '걸레': ['걸레', '닦', '포', '행주'],
    '와이프': ['와이프', '티슈', '닦'],
    '물티슈': ['와이프', '티슈', '닦'],
    '돌돌이': ['돌돌이', '테이프', '침구', '머리카락'],
    '클리너': ['클리너', '세제', '세정'],
    '칫솔': ['칫솔', '솔', '문지', '틈새'],
    '솔': ['솔', '브러쉬', '문지', '틈새'],
    '스퀴지': ['스퀴지', '물기', '긁'],
    '에탄올': ['에탄올', '알코올', '소독'],
    '락스': ['락스', '소독', '곰팡이'],
    '세제': ['세제', '세정', '설거지', '수세미'],
    '수세미': ['수세미', '세제', '설거지'],
    '카메라': ['카메라', '사진', '촬영', '증거', '인증'],
    '스마트폰': ['스마트폰', '카메라', '사진', '촬영', '전등', '라이트'],
    '제습기': ['제습', '습기', '서큘레이터', '건조'],
    '서큘레이터': ['서큘레이터', '송풍', '환기', '바람'],
    '마스크': ['마스크', '안전', '보호'],
    '식초': ['식초', '구연산', '베이킹소다'],
    '베이킹소다': ['베이킹소다', '식초', '소다'],
    '구연산': ['구연산', '식초', '베이킹소다'],
    '빗자루': ['빗자루', '쓸기', '낙엽', '마당'],
    '물호스': ['호스', '물청소', '뿌리기']
  };

  const matchedTools = zoneTools.filter(tool => {
    if (text.includes(tool.toLowerCase())) return true;
    for (const [key, keywords] of Object.entries(keywordMap)) {
      if (tool.toLowerCase().includes(key)) {
        if (keywords.some(keyword => text.includes(keyword))) {
          return true;
        }
      }
    }
    return false;
  });

  if (matchedTools.length === 0 && zoneTools.length > 0) {
    const index = (stepData.step - 1) % zoneTools.length;
    return [zoneTools[index]];
  }

  return matchedTools;
};

const TOOL_TIPS_DATA = {
  '진공청소기': {
    title: '진공청소기 / 무선청소기',
    ecoRecipe: '청소 후 필터를 즉시 비우고 주기적으로 물세척하여 건조하면 흡입력이 유지되고 내부 세균 번식을 막습니다.',
    daisoTip: '다이소 틈새 먼지 브러쉬 노즐 (품번: 1020421, 1,000원) - 가구 사이나 좁은 샷시 틈새 먼지 청소에 강추합니다.',
    coupangTip: '쿠팡 가성비 무선 핸디형 미니 청소기 (1~2만 원대) - 무겁고 큰 유선 청소기 대신 자취방에서 쓰기 최적화되어 있습니다.'
  },
  '미니 진공청소기': {
    title: '미니 진공청소기',
    ecoRecipe: '사용 후 먼지 통에 소독용 에탄올을 가볍게 분사해 건조하면 불쾌한 쩐내를 예방할 수 있습니다.',
    daisoTip: '다이소 헤어 드라이기 노즐 세트나 미니 틈새 청소솔 (품번: 1032890, 1,000원)과 호환해 쓰기 좋습니다.',
    coupangTip: '쿠팡 틈새 미니 핸디 청소기 (USB 충전식, 1만 원 내외) - 책상 위 및 창틀 전용 청소에 편리합니다.'
  },
  '롱노즐 청소기': {
    title: '롱노즐 청소기',
    ecoRecipe: '노즐 내부에 낀 먼지 뭉치는 철사 옷걸이를 길게 펴서 밀어내면 화학 약품 없이 손쉽게 청소 가능합니다.',
    daisoTip: '다이소 청소기 틈새 롱 흡입구 (품번: 1020421, 1,000원) - 기존 청소기에 연결하여 좁은 가구 아래 깊숙한 곳까지 흡입 가능합니다.'
  },
  'S자 밀대걸레': {
    title: 'S자 밀대걸레 / 회전 밀대',
    ecoRecipe: '더러워진 패드는 과탄산소다를 녹인 뜨거운 물에 20분간 담가둔 뒤 헹궈내면 찌든 때가 완전히 빠져 냄새 없이 깨끗해집니다.',
    daisoTip: '다이소 스프레이 회전 밀대 청소기 (품번: 1026402, 5,000원) - 손잡이 레버를 누르면 물이 분사되어 아주 편리합니다.',
    coupangTip: '쿠팡 마이크로화이버 극세사 패드 회전 물걸레 청소기 (1만 원 중반) - 탈수 버킷 세트로 걸레 짜기 고통이 해소됩니다.'
  },
  '정전기 부직포 밀대': {
    title: '정전기 부직포 밀대',
    ecoRecipe: '정전기포를 쓰기 전에 분무기로 방바닥 공중에 물을 가볍게 2~3회 뿌리면 미세먼지가 바닥으로 가라앉아 훨씬 잘 밀립니다.',
    daisoTip: '다이소 정전기 청소포 60매입 (품번: 1020295, 1,000원) - 바닥 먼지, 머리카락, 반려동물 털 포집의 최고 가성비 꿀템입니다.'
  },
  '밀대 청소기': {
    title: '밀대 청소기',
    ecoRecipe: '사용이 끝난 걸레 패드는 빨아서 햇볕에 바짝 건조해야 세균 포자가 번식하여 쉰내가 나는 것을 방지할 수 있습니다.',
    daisoTip: '다이소 극세사 걸레 밀대 (품번: 1018933, 3,000원) - 가볍고 튼튼하여 원룸 좁은 바닥 닦기에 부담이 없습니다.'
  },
  '소독 와이프': {
    title: '소독 와이프',
    ecoRecipe: '자주 만지는 문고리, 스위치, 리모컨을 하루에 한 번만 가볍게 닦아주어도 실내 유해 세균을 99% 차단할 수 있습니다.',
    daisoTip: '다이소 살균 소독 물티슈 80매 (품번: 1004230, 1,000원) - 에탄올 성분이 포함되어 있어 가구 및 키보드 소독에 좋습니다.'
  },
  '소독 물티슈': {
    title: '소독 물티슈',
    ecoRecipe: '일반 물티슈와 달리 소독 에탄올이 함유되어 있어, 기름진 식탁이나 창틀 찌든 때를 녹여 닦는 데 매우 탁월합니다.',
    daisoTip: '다이소 베이킹소다/구연산이 함유된 청소용 세정 물티슈 (품번: 1007421, 1,000원) - 기름때용과 욕실 물때용으로 세분화되어 추천합니다.'
  },
  '테이프 클리너(돌돌이)': {
    title: '테이프 클리너 (돌돌이)',
    ecoRecipe: '침구류 먼지를 밀기 전, 손등에 한두 번 접착력을 떨어뜨린 뒤 사용하면 이불 원단이 상하거나 찢어지는 것을 방지합니다.',
    daisoTip: '다이소 빗살 무늬 롤 테이프 클리너 (품번: 1014290, 2,000원) - 사선으로 뜯어져서 사용한 면을 벗겨내기 아주 쉽습니다.',
    coupangTip: '쿠팡 리필용 테이프 클리너 6개입 세트 (6,000원 내외) - 대용량 가성비 리필 세트로 장기 사용 시 경제적입니다.'
  },
  '테이프 클리너': {
    title: '테이프 클리너 (돌돌이)',
    ecoRecipe: '이불이나 카펫 청소 시 머리카락이나 미세 먼지를 테이프 점착면에 밀착시켜 흡입 청소기보다 소음 없이 정숙히 청소 가능합니다.',
    daisoTip: '다이소 롱 타입 스탠드형 테이프 크리너 (품번: 1014292, 3,000원) - 허리를 굽히지 않고 바닥을 쓸 듯이 밀 수 있어 강력 추천합니다.'
  },
  '다목적 주방 세정제': {
    title: '다목적 주방 세정제',
    ecoRecipe: '화학 세제 대신, 먹다 남은 소주와 치약을 1:1로 섞어 천연 가스레인지 세정제를 만들어 쓰면 찌든 기름때가 말끔히 녹습니다.',
    daisoTip: '다이소 주방용 베이킹소다 스프레이 세정제 (품번: 1016839, 2,000원) - 거품형 분사 방식으로 가스레인지 찌든 기름때 제거에 좋습니다.',
    coupangTip: '쿠팡 주방용 오렌지 오일 폼 다목적 세정제 (7,000원대) - 강력한 산성 시트러스 성분이 누런 때를 한 번에 녹여 줍니다.'
  },
  '다목적 욕실 스퀴지': {
    title: '다목적 욕실 스퀴지',
    ecoRecipe: '샤워 직후 스퀴지로 거울และ 타일 벽면의 물기를 밀어만 두어도 욕실 내부 습도가 40% 이상 하락하여 곰팡이가 거의 안 생깁니다.',
    daisoTip: '다이소 유리 닦이 고무 스퀴지 (품번: 1006841, 1,000원) - 저렴하지만 고무 밀착력이 좋아 욕실 바닥 물기 긁어내는 데 1등 공신입니다.'
  },
  '부드러운 수세미': {
    title: '부드러운 수세미',
    ecoRecipe: '사용 후 반드시 세제 거품을 완전히 헹구고 물기를 꽉 짜서 통풍이 잘되는 걸이에 말리거나 주 1회 전자레인지에 30초 돌려 살균하세요.',
    daisoTip: '다이소 얇은 뜯어 쓰는 일회용 수세미 60매 (품번: 1022411, 3,000원) - 세균 번식 걱정 없이 매번 위생적으로 사용하기 좋습니다.'
  },
  '다목적 수세미': {
    title: '다목적 수세미',
    ecoRecipe: '수세미에 남은 기름기는 뜨거운 베이킹소다 물을 부어 세척해주면 끈적거림이 가라앉아 수세미 수명이 2배 연장됩니다.',
    daisoTip: '다이소 양면 극세사/아크릴 수세미 4개입 (품번: 1011822, 1,000원) - 흠집이 나지 않는 부드러운 직조 재질로 추천합니다.'
  },
  '키친타월': {
    title: '키친타월',
    ecoRecipe: '가스레인지 후드 기름때 청소 시, 후드 위에 세제를 뿌린 키친타월을 부착해 15분간 밀착 방치하면 기름이 부드럽게 불어납니다.',
    daisoTip: '다이소 뽑아 쓰는 주방 키친타월 150매 (품번: 1005234, 1,500원) - 조리대 닦음이나 기름 흡수에 좋습니다.'
  },
  '베이킹소다': {
    title: '베이킹소다 (식용/청소용)',
    ecoRecipe: '베이킹소다 1 : 물 1 비율로 개어 걸쭉한 페이스트를 만들어 찌든 오염 부위에 펴 바르고 20분 뒤 칫솔로 문지르면 천연 살균/세정이 완성됩니다.',
    daisoTip: '다이소 구연산/베이킹소다 가루 500g (품번: 1011502, 2,000원) - 리필용 파우더 제품으로 매우 저렴합니다.',
    coupangTip: '쿠팡 대용량 암앤해머 베이킹소다 (5,000원대) - 가성비가 훌륭하여 다목적 세척 및 주방 청소에 넉넉히 쓸 수 있습니다.'
  },
  '베이킹소다수': {
    title: '베이킹소다수',
    ecoRecipe: '따뜻한 물 200ml에 베이킹소다 1~2티스푼을 넣어 분무기에 담아 흔들어 쓰면, 바닥의 끈적임과 주방의 미세 유분을 청량하게 닦아낼 수 있습니다.',
    daisoTip: '다이소 베이킹소다수 액체 분무형 세정제 (품번: 1011505, 2,000원) - 즉석에서 흔들 필요 없이 바로 뿌려 쓰는 편리한 타입입니다.'
  },
  '구연산수': {
    title: '구연산수',
    ecoRecipe: '따뜻한 물 200ml + 구연산 가루 1스푼(5% 희석액)을 섞어 천연 산성 세제를 만드세요. 수도꼭지나 타일의 칼슘(백색 물때) 성분을 중화시켜 녹여냅니다.',
    daisoTip: '다이소 분무형 구연산 세정제 (품번: 1011506, 2,000원) - 욕실 거울 및 하얀 수전 얼룩 청소 전용으로 유용합니다.'
  },
  '소독용 에탄올': {
    title: '소독용 에탄올',
    ecoRecipe: '창틀 실리콘이나 결로가 잦은 벽지 위에 에탄올을 뿌리고 닦아내면 곰팡이 포자를 탈수/사멸시켜 곰팡이 생성을 강력히 억제합니다.',
    daisoTip: '약국에서 판매하는 일반 소독용 에탄올 250ml (1,200원 내외) 혹은 다이소 소독 스프레이 (품번: 1035241, 2,000원)를 사용하면 편리합니다.',
    coupangTip: '쿠팡 소독용 에탄올 4L 대용량 (1만 원 내외) - 공병에 담아 집안 곳곳(침구, 옷장, 창틀)의 정기 소독 시 압도적 가성비를 자랑합니다.'
  },
  '락스': {
    title: '락스 (차아염소산나트륨)',
    ecoRecipe: '락스는 반드시 찬물에 희석해야 합니다(뜨거운 물은 염소가스가 분출되어 폐에 매우 치명적입니다). 일반 살균은 물 1L에 락스 10ml(100:1) 비율이 안전합니다.',
    daisoTip: '다이소 유한락스 레귤러 500ml (품번: 1018241, 2,000원대) - 기본 욕실 곰팡이 제거에 필수적인 아이템입니다.'
  },
  '락스 희석액': {
    title: '락스 희석액',
    ecoRecipe: '벽면 실리콘의 까만 곰팡이에는 락스를 묻힌 휴지를 올려두거나 락스 젤 스프레이를 살포해 3시간 뒤 샤워 수압으로 헹구어내면 아주 잘 빠집니다.',
    daisoTip: '다이소 스프레이형 유한락스 (품번: 1018243, 3,000원) - 거품 형태로 벽에 달라붙어 락스가 흘러내리지 않고 편리합니다.'
  },
  '락스 원액': {
    title: '락스 원액',
    ecoRecipe: '하수관 찌든 포자 소독 시에만 원액을 소량 흘려보내고, 그 외 피부나 물건이 닿는 곳은 반드시 찬물에 100배 이상 희석하여 환기 상태에서 사용하세요.',
    daisoTip: '다이소 유한락스 대용량 레귤러 1L (품번: 1018245, 3,000원대) - 이사 청소나 정화조 소독에 사용하기 좋습니다.'
  },
  '창틀 틈새 브러쉬': {
    title: '창틀 틈새 브러쉬',
    ecoRecipe: '물티슈를 창틀에 얹은 뒤 드라이버나 틈새 솔 끝으로 밀어내면 창틀 구석의 흙모래를 찌꺼기 없이 완벽하게 모아 제거할 수 있습니다.',
    daisoTip: '다이소 물방울 창틀 청소 브러쉬 (품번: 1026043, 1,000원) - 끝부분이 사선으로 깎여있어 모서리 먼지 모으기에 특화되어 있습니다.'
  },
  '정전기 틈새 솔': {
    title: '정전기 틈새 솔',
    ecoRecipe: '세탁기 건조기 필터 주변이나 냉장고 밑 좁은 틈새에 쌓인 정전기성 미세 먼지를 긁어낼 때 정전기 포를 솔 끝에 감싸 쓰면 좋습니다.',
    daisoTip: '다이소 틈새 먼지 털이개 (품번: 1020455, 1,000원) - 얇고 길게 휘어지는 판 형태로 가구 밑 청소에 아주 탁월합니다.'
  },
  '제습기/서큘레이터': {
    title: '제습기 / 서큘레이터',
    ecoRecipe: '반지하 환기 시 창문 방향을 향해 서큘레이터를 가동하면 내부의 눅눅한 습기와 냄새 가스가 제트 기류를 형성해 빠르게 배출됩니다.',
    coupangTip: '쿠팡 보아스/신일 미니 공기순환 서큘레이터 (2만 원대) - 사계절 환기 및 에어컨 효율 극대화에 도움을 줍니다.'
  },
  '제습기': {
    title: '제습기',
    ecoRecipe: '습도가 70%가 넘는 장마철에는 창문을 닫고 제습기를 가동해야 결로 현상으로 장판 아래 곰팡이가 생기는 것을 방지할 수 있습니다.',
    coupangTip: '쿠팡 가성비 펠티어 미니 제습기 (3~4만 원대) - 원룸이나 드레스룸에 놓아두면 습도 관리에 최적의 경제성을 보입니다.'
  },
  '빗자루': {
    title: '빗자루 (비방비)',
    ecoRecipe: '사용 후 머리카락이 엉킨 빗자루는 다 쓴 페트병 입구를 잘라 빗에 빗기면 손쉽게 쓰레기통으로 떨어집니다.',
    daisoTip: '다이소 쓰레받기 빗자루 세트 (품번: 1015629, 2,000원) - 컴팩트하게 수납되어 자취방 틈새 공간에 보관하기 좋습니다.'
  },
  '거친 빗자루': {
    title: '거친 빗자루',
    ecoRecipe: '현관 야외 시멘트 계단이나 마당에 낀 낙엽과 잔돌은 플라스틱 재질의 단단하고 거친 빗자루를 사용해야 모가 상하지 않고 청소됩니다.',
    daisoTip: '다이소 야외용 고무 빗자루 (품번: 1015632, 3,000원) - 빳빳하고 단단하여 거친 시멘트 바닥 쓸기에 제격입니다.'
  },
  '방충망 패치': {
    title: '방충망 패치',
    ecoRecipe: '여름철 창틀 빗물 구멍은 모든 초파리와 모기, 바퀴벌레의 지상 유입로입니다. 물구멍 전용 미세 스티커를 부착하는 것이 살충제 살포보다 친환경적이고 효과적입니다.',
    daisoTip: '다이소 물구멍 방충망 테이프 10매 (품번: 1007204, 1,000원) - 자취방 환기를 시키기 전 무조건 시공해야 하는 1위 필수템입니다.'
  },
  '살균 소독 스프레이': {
    title: '살균 소독 스프레이',
    ecoRecipe: '에탄올 70% 수준의 살균 스프레이는 자주 손이 닿는 디지털 기기(스마트폰, 키보드)의 대장균 및 세균을 즉시 살균시킵니다.',
    daisoTip: '다이소 다용도 살균 소독 스프레이 (품번: 1016259, 2,000원) - 의류나 매트리스 소독용으로 안심하고 사용 가능합니다.'
  },
  '편백나무 천연 스프레이': {
    title: '편백나무 천연 스프레이 (피톤치드)',
    ecoRecipe: '집먼지진드기가 싫어하는 천연 피톤치드 오일 성분이 침구류 깊숙한 번식을 억제하고 원룸 특유의 불쾌한 생활 쩐내를 친환경적으로 정화합니다.',
    daisoTip: '다이소 천연 편백 피톤치드 스프레이 300ml (품번: 1013490, 2,000원) - 의류, 탈취, 침구 정화에 가성비가 매우 훌륭합니다.'
  },
  '잔류성 살충제': {
    title: '잔류성 살충제 (바퀴 가드)',
    ecoRecipe: '벌레 통로인 창틀 하단이나 싱크대 하단 배수관 유격에 분필형 약제(신기패)를 선으로 그어두면 해충이 선을 밟는 즉시 박멸되어 살충제 공기 흡입 걱정이 없습니다.',
    daisoTip: '다이소 벌레 기피제 스프레이 및 초파리 차단 트랩 (품번: 1009841, 1,000원~2,000원) - 창틀 및 쓰레기통 주변 설치용으로 유용합니다.'
  },
  '마스크': {
    title: '안전 마스크',
    ecoRecipe: '미세 먼지가 심한 실내 청소나 락스 및 에탄올 소독을 할 때는 염소가스나 부유 분진 흡입을 방지하기 위해 반드시 마스크를 귀에 밀착 착용하세요.',
    daisoTip: '다이소 황사 방역용 KF94 마스크 5개입 (품번: 1028341, 2,000원)'
  },
  '카메라/스마트폰': {
    title: '카메라 / 스마트폰',
    ecoRecipe: '입주/퇴실 시 하자가 의심되는 부위(벽지 얼룩, 옵션 고장)는 타임스탬프 앱을 사용해 촬영 시간과 위치 정보를 사진 내에 찍어 보관해야 법적 입증 책임 증거로 확실히 작동합니다.'
  },
  '카메라': {
    title: '카메라',
    ecoRecipe: '퇴실 청소를 마친 후 집안 전체와 전력 계량기 사진을 증빙용으로 남겨두면 수도세/전기세 정산 분쟁을 원천 방어할 수 있습니다.'
  },
  '스마트폰 카메라/손전등': {
    title: '스마트폰 카메라 / 손전등',
    ecoRecipe: '어두운 욕실 틈새나 침대 밑 매트리스 빈대(베드버그) 배설물 점검 시, 스마트폰 라이트를 켜고 근접 접사 촬영을 하면 육안으로 보기 힘든 오염 흔적을 선명히 기록할 수 있습니다.'
  }
};

const getChaosAdaptedSteps = (steps, chaos, housingId, zoneId) => {
  if (!steps) return [];
  if (!chaos) return steps;

  return steps.map(s => {
    if (s.step === 0) {
      let prepDesc = s.desc;
      if (chaos === 1) {
        prepDesc = `[난이도: 살만함 🧸] 가벼운 먼지 제거와 소품 정돈 위주이므로, 마스크나 돌돌이, 가벼운 물티슈 정도만 간단히 준비하셔도 충분합니다!`;
      } else if (chaos === 2) {
        prepDesc = `[난이도: 보통 🌪️] 본격적인 일상 청소를 시작합니다. 진공청소기, 물걸레 밀대, 다목적 세정제를 챙기고 먼지 유입을 대비해 환풍 통로를 미리 열어주세요.`;
      } else if (chaos === 3) {
        prepDesc = `[난이도: 헬게이트 🌋] 대청소 수술 단계입니다! 먼지와 소독 가스가 심할 수 있으므로 보건용 KF94 마스크와 고무장갑을 필수 착용하시고, 대형 쓰레기 종량제 봉투와 락스/에탄올/살충제를 모두 준비해 주세요.`;
      }
      return { ...s, desc: prepDesc };
    }

    let adaptedTitle = s.title;
    let adaptedDesc = s.desc;

    const key = `${housingId}_${zoneId}_${s.step}`;
    const CUSTOM_STEPS_DB = {
      'oneroom_living-bedroom_1': {
        1: { title: '창문 가볍게 열기 🍃', desc: '창문을 조금만 열어 약하게 5분간 외부 바람을 환기시키고 가볍게 공기를 상쾌하게 순환시킵니다.' },
        2: { title: '맞바람 환기 및 대류 확보 💨', desc: '자취방 양쪽 창틀을 활짝 열고 공기 순환 대류 통로를 열어 방 안에 오래 머무른 묵은 먼지 가스를 시원하게 밀어냅니다.' },
        3: { title: '환풍기 풀가동 & 쓰레기 배출 대기 ❌💨', desc: '쓰레기 더미 배출 과정에서 먼지와 쩐내가 심하므로 창문 환기구를 전면 개방해 대청소를 준비합니다.' }
      },
      'oneroom_living-bedroom_2': {
        1: { title: '가구 상판 정전기포 정돈 🧸', desc: '책상과 가구 선반 표면에 가볍게 쌓인 하얀 먼지를 정전기 먼지포나 소독 와이프로 소리 없이 슥 훔쳐 닦습니다.' },
        2: { title: '잡기 수납 및 가구 찌든 먼지 세정 🧼', desc: '바닥에 돌아다니는 생활 소품을 수납 상자에 분류해 치우고, 가구 표면의 손자국과 찌든 때를 소독 물티슈로 꼼꼼히 닦습니다.' },
        3: { title: '쓰레기 산 분류 배출 및 에탄올 소독 🧴', desc: '산더미처럼 쌓인 배달 용기와 플라스틱들을 종량제 봉투에 싹 쓸어 담아 내보내고, 가구 구석 냄새 제거를 위해 소독용 에탄올을 분사해 닦습니다.' }
      },
      'oneroom_living-bedroom_3': {
        1: { title: '침구 돌돌이 및 가벼운 밀대질 🧹', desc: '침대 이불 위 머리카락과 먼지를 테이프 클리너(돌돌이)로 조용히 롤링해 떼어내고, 바닥 자주 밟는 곳만 밀대질해 마감합니다.' },
        2: { title: '청소기 강 흡입 및 물걸레 밀대질 🧹', desc: '침대 밑 사각지대까지 청소기 노즐을 넣어 머리카락을 완전 흡입한 뒤, 극세사 물걸레 밀대로 방바닥 얼룩을 보송하게 문질러 닦아냅니다.' },
        3: { title: '틈새 롱노즐 먼지 컷팅 및 소독 걸레질 ✨', desc: '가구 틈새 찌든 먼지 뭉치들을 청소기 롱노즐로 컷팅 흡입하고, 소독제를 희석한 젖은 걸레로 전체 바닥을 2회 이상 스팀 세정하여 복구합니다.' }
      },
      'oneroom_bath_1': {
        1: { title: '화장실 환풍기 5분 가동 💨', desc: '샤워 후 습기가 다른 방으로 퍼지지 않게 화장실 환풍기를 가볍게 가동해 줍니다.' },
        2: { title: '화장실 문 개방 및 환풍기 즉시 가동 💨', desc: '욕실의 뜨거운 습기가 정체되면 곰팡이가 피므로 즉시 환풍기를 세게 켜고 문을 약간 열어 통풍합니다.' },
        3: { title: '환풍기 역류 방지 댐퍼 가동 및 습기 배출 ❌💨', desc: '하수구 썩은 악취와 곰팡이 냄새가 차도록 화장실 창을 열고 환풍기와 송풍기까지 동시에 켜서 습기를 완전히 밖으로 뽑아냅니다.' }
      },
      'oneroom_bath_2': {
        1: { title: '수전 가벼운 치약 물세정 🚿', desc: '수도꼭지 주변에 튄 물방울과 누런 물때 자국을 안 쓰는 칫솔에 치약을 소량 묻혀 가볍게 문질러 씻어냅니다.' },
        2: { title: '세면대 비누 물때 및 구연산 세정 🧽', desc: '세면대와 샤워 수전 틈새 고착화된 칼슘 물때를 구연산 세정 스프레이로 솔질해 말끔히 씻고 헹궈냅니다.' },
        3: { title: '수전 석회때 불림 구연산 시공 & 세면대 광택 복원 🚿', desc: '하얗게 굳어 칫솔로 안 닦이는 석회 물질 위에 구연산수를 뿌린 휴지를 감싸 30분 불려 긁어내 거울 같은 광택을 복원합니다.' }
      },
      'oneroom_bath_3': {
        1: { title: '거울 물기 스퀴징 🪞', desc: '샤워 거울과 수전에 남은 물방울을 미니 스퀴지로 밀어내어 물때가 맺히는 것을 가볍게 예방합니다.' },
        2: { title: '바닥 스퀴징 및 머리카락 수거 💦', desc: '바닥 하수 거름망의 머리카락을 핀셋으로 모아 버리고, 고무 스퀴지를 사용해 바닥 잔여 물기를 하수구 쪽으로 싹 긁어 마감합니다.' },
        3: { title: '실리콘 곰팡이 락스 휴지 부착 및 하수구 락스 살독 🦠', desc: '실리콘 틈새 까만 곰팡이에 락스 적신 휴지를 부착해 4시간 방치하고, 배수 트랩 깊숙한 오물을 수거한 후 락스 원액을 살포해 소독합니다.' }
      },
      'semi-basement_ventilation-window_1': {
        1: { title: '지상 환기창 소량 개방 🍃', desc: '지상 높이에 위치한 환기창을 살짝 열어 외부 공기가 살랑살랑 통하도록 문틈을 확보합니다.' },
        2: { title: '지상 환기창 맞바람 개방 💨', desc: '외부 유입 매연이 적은 조용한 시간을 틈타 지상 창문을 열고 양방향 공기 흐름을 만들어 실내 통풍을 개시합니다.' },
        3: { title: '창틀 폐쇄 후 실내 환풍기 및 송풍 가동 ❌💨', desc: '오늘 외부 미세먼지가 강하거나 날씨가 나쁜 경우 창문을 닫은 채 공기청정기와 에어컨 송풍 필터를 가동해 순환합니다.' }
      },
      'semi-basement_ventilation-window_2': {
        1: { title: '창틀 모래 가벼운 솔질 🧹', desc: '인도변에서 창틀 안쪽으로 굴러들어온 마른 낙엽이나 먼지를 빗자루 솔로 가볍게 쓸어 모아 버립니다.' },
        2: { title: '창틀 찌든 흙가루 청소기 틈새 흡입 🧹', desc: '샷시 레일에 누적된 거뭇거뭇한 모래 가루들을 청소기 틈새 노즐로 흡입하고 젖은 물티슈로 문질러 모아 닦아냅니다.' },
        3: { title: '창틀 시멘트 백화 얼룩 구연산 솔질 세정 🪟', desc: '비가 흘러들어 시멘트와 샷시 틈에 하얗게 굳어버린 시멘트 백화 현상을 식초/구연산 키친타월로 불려 쇠솔로 싹 긁어냅니다.' }
      },
      'semi-basement_ventilation-window_3': {
        1: { title: '실리콘 에탄올 가벼운 분사 🧼', desc: '습기가 차서 거뭇거뭇해지기 쉬운 창틀 실리콘 모서리에 소독용 에탄올 스프레이를 가볍게 뿌려 자연 건조합니다.' },
        2: { title: '창틀 실리콘 곰팡이 포자 에탄올 세밀 소독 🧴', desc: '창가 실리콘 주변에 결로 물기를 극세사천으로 닦아낸 뒤, 결로성 곰팡이가 재발하지 않도록 에탄올을 밀착 분사해 닦아 소독합니다.' },
        3: { title: '벽지 뒤 결로 까만 곰팡이 락스 살균 및 방충 패치 시공 🦠', desc: '창가 구석 벽지에 검게 피어난 곰팡이 포자에 락스 희석 세제를 고루 분사해 사멸 닦기하고, 샷시 하단 물구멍에 해충 방충 테이프를 붙입니다.' }
      },
      'semi-basement_humidity-care_1': {
        1: { title: '서큘레이터 약풍 순환 💨', desc: '방 안 구석에 서큘레이터를 회전 약풍으로 가동하여 무겁고 눅눅하게 가라앉아 있는 지하 공기를 고루 순환시킵니다.' },
        2: { title: '서큘레이터 외부 방향 강제 송풍 💨', desc: '서큘레이터를 외부 창문 방향으로 정조준하여 강풍으로 틀어 내부의 무거운 습기와 냄새 가스를 실외로 완전히 밀어 배출합니다.' },
        3: { title: '제습기 물통 비우기 및 100% 가동 💧', desc: '장마철이나 다습 시 환기를 위해 창문을 열면 외부 습기가 더 들어와 결로가 생기므로, 창문을 꼭 닫고 제습기를 100% 터보 모드로 돌립니다.' }
      },
      'semi-basement_humidity-care_2': {
        1: { title: '바닥 가벼운 정전기포 쓸기 🧹', desc: '습기로 인해 끈적거리기 시작하는 방바닥의 머리카락과 먼지를 정전기 밀대포로 가볍게 밀어 모읍니다.' },
        2: { title: '베이킹소다수를 활용한 바닥 보송 물걸레 밀대질 🧼', desc: '따뜻한 물에 베이킹소다를 한 숟가락 타서 밀대포를 적신 뒤 방바닥 유분과 끈적임을 보송하게 중화하며 닦아줍니다.' },
        3: { title: '구석진 가구 뒷벽 곰팡이 방지제 항균 코팅 🦠', desc: '습한 지하 방에서 장롱이나 가구 뒷면이 벽지와 달라붙는 구석 자리에 곰팡이 억제 코팅제를 도포하여 결로로 인한 훼손을 예방합니다.' }
      },
      'semi-basement_humidity-care_3': {
        1: { title: '침구류 가벼운 털기 🛏️', desc: '습기를 머금어 눅눅한 이불을 툭툭 개고 매트리스에 피톤치드 스프레이를 골고루 가볍게 분사해 탈취합니다.' },
        2: { title: '옷장/가구 내부 습기제거제 및 신문지 교체 🧺', desc: '밀폐된 가구 서랍 속 눅눅해진 신문지를 꺼내 버리고, 새 신문지를 의류 사이에 끼우며 물 먹는 하마를 새것으로 보충합니다.' },
        3: { title: '장판 들추기 및 보일러 30도 가동 습기 구워내기 ☀️', desc: '구석진 장판 모퉁이를 살짝 들춰 누수 습기를 촬영 확인하고, 보일러를 30도로 세게 틀어 장판 하부 바닥을 완전히 구워 건조합니다.' }
      },
      'attic_low-ceiling_1': {
        1: { title: '천장창 가벼운 환기 🍃', desc: '경사면에 위치한 다락방 작은 유리창을 가볍게 열어 갇힌 목재 먼지 공기를 가볍게 정환시킵니다.' },
        2: { title: '천장창 양문 개방 및 공기 순환 💨', desc: '천장에 뚫린 환기구를 완전히 개방하고 문틈으로 대류 흐름을 유입해 정체된 먼지 가스를 시원하게 교환합니다.' },
        3: { title: 'KF94 보건 마스크 착용 및 천창 개방 😷', desc: '다락 삼각 구석 먼지 털기 시 다량의 분진이 공중에 날리므로 마스크를 KF94 타입으로 착용하고 환기창을 가동합니다.' }
      },
      'attic_low-ceiling_2': {
        1: { title: '경사 천장 가벼운 정전기 쓸기 📐', desc: '층고가 닿는 경사 벽면 천장에 거미줄이나 하얀 먼지를 정전기포 밀대로 슥 쓸어 가볍게 닦아냅니다.' },
        2: { title: '경사 벽면 거미줄 및 묵은 분진 털이개 공략 📐', desc: '밀대 길이를 최대로 조절하여 다락 경사 모서리와 천장에 쌓인 검은 거미줄과 솜먼지 뭉치를 밀어내 모읍니다.' },
        3: { title: '구석진 벽지 크랙 곰팡이 에탄올 세정 소독 🦠', desc: '결로가 생겨 경사 벽지 구석에 하얗고 검게 번진 나무 곰팡이 포자에 소독 에탄올을 묻힌 천으로 문질러 사멸 세정합니다.' }
      },
      'attic_low-ceiling_3': {
        1: { title: '구석 빗자루 가벼운 쓸기 🧹', desc: '다락방 구석진 경사에 굴러다니는 모래와 먼지 가루를 미니 빗자루 세트로 쓸어 담아 비웁니다.' },
        2: { title: '청소기 롱노즐을 장착해 좁아지는 삼각 틈 먼지 흡입 🧹', desc: '허리를 완전히 굽히거나 기어가서, 가구 틈새 좁아지는 천장과 바닥 몰딩 모서리 먼지들을 롱노즐로 강력히 빨아들입니다.' },
        3: { title: '구석진 다락 틈새 좀벌레/먼지다듬이 가드 설치 🪳', desc: '어둡고 습한 구석 자리에 좀벌레와 다듬이벌레가 번식하지 못하게 좀약(나프탈렌)이나 살충 패치를 부착하고 피톤치드를 둘러 줍니다.' }
      },
      'attic_wood-care_1': {
        1: { title: '가벼운 목재 환기 🪵', desc: '목조 자재가 갇혀있는 다락 계단 해치와 가구 문을 열어 눅눅한 목재 냄새를 가볍게 통풍합니다.' },
        2: { title: '다락 해치 개방 및 목재 가구 습기 통풍 💨', desc: '입구 해치를 완전히 내리고 창문을 열어 가구 내부에 누적되어 있던 목재 고유의 꿉꿉한 나무 쩐내를 밖으로 배출합니다.' },
        3: { title: '공기 정화 서큘레이터 가스 대배출 💨', desc: '천장 작은 창 방향으로 서큘레이터를 가동하여 정체되어 목재를 갉아먹는 유해 먼지와 목재 쩐내를 시원하게 밀어냅니다.' }
      },
      'attic_wood-care_2': {
        1: { title: '목재 가구 가벼운 먼지포 닦기 🪵', desc: '가구 상판 위에 쌓인 솜먼지를 물기 없는 마른 극세사 천으로 쓸어내어 나뭇결을 정돈합니다.' },
        2: { title: '목재 전용 가구 틈새 마른걸레 먼지 제거 🪵', desc: '물기를 닿게 하면 목재가 뒤틀리게 할 수 있으므로, 아주 살짝 젖은 극세사포나 정전기포로 목조 가구 상판을 훔칩니다.' },
        3: { title: '목조 마감재 벌레 예방 피톤치드 오일 도포 🪵', desc: '다락방 목조 틈새 갈라짐을 방지하고 나무벌레 서식을 억제하기 위해 가구용 오일이나 피톤치드 오일을 천에 묻혀 번쩍이게 코팅합니다.' }
      },
      'attic_wood-care_3': {
        1: { title: '천창 가벼운 유리 닦기 🪟', desc: '경사 천장 작은 유리창의 먼지 자국을 물티슈와 마른 티슈로 가볍게 비벼 얼룩을 지웁니다.' },
        2: { title: '천창 경사 유리 빗물 석회 얼룩 구연산 세정 🪟', desc: '비바람을 맞아 찌들고 뿌옇게 석회 성분이 낀 다락 경사 유리에 5% 구연산수를 뿌린 후 극세사로 원을 그려 투명하게 닦습니다.' },
        3: { title: '천창 물때 거울 광택 린스 코팅 복원 🪞', desc: '유리와 내부 거울 표면 얼룩을 지운 후 린스를 소량 묻힌 마른 천으로 비벼 코팅막을 형성하여 손자국과 물때 결로를 차단합니다.' }
      },
      'dormitory_personal-room_1': {
        1: { title: '개인 창문 가벼운 개방 🍃', desc: '개인 침실의 공기 순환을 위해 창문을 가볍게 열어 갇힌 이산화탄소를 해소합니다.' },
        2: { title: '룸메이트 동의 구하고 창문 맞풍 개방 💨', desc: '룸메이트에게 청소 동의를 구하고 창문을 활짝 열어 실내 침구 먼지를 날려 보낼 공기 통로를 개방합니다.' },
        3: { title: '공기청정기 가동 및 실내 통풍 ❌🍃', desc: '룸메이트가 잠들어 있거나 공부 중인 경우 창문을 여는 대신 공기청정기를 조용히 가동해 실내 먼지 농도를 낮춥니다.' }
      },
      'dormitory_personal-room_2': {
        1: { title: '개인 책상 소독 물티슈 정돈 🧼', desc: '내 생활 영역인 책상 상판과 필기도구 틈새를 소독 물티슈로 슥 닦아 미생물을 살균합니다.' },
        2: { title: '개인 책상 및 캐비닛 내부 먼지 세정 🧼', desc: '서랍장 속의 잡기류를 한곳으로 밀어두고 먼지가 쌓이는 선반 구석을 젖은 행주와 소독 물티슈로 꼼꼼히 문질러 정돈합니다.' },
        3: { title: '사물함/옷장 안 꿉꿉한 쉰내 가제 소독 & 피톤치드 탈취 🧴', desc: '옷장 깊숙이 밴 생활 쩐내와 쉰내 제거를 위해 의류를 대피시키고, 소독 에탄올 와이프로 선반 내부를 완전히 살균 세정합니다.' }
      },
      'dormitory_personal-room_3': {
        1: { title: '이불 개고 침구 돌돌이 가볍게 롤링 🛏️', desc: '침대 이불을 이쁘게 개고, 매트리스 위에 떨어진 머리카락을 소리 나지 않게 테이프 클리너(돌돌이)로 밀어 제거합니다.' },
        2: { title: '침구류 먼지 털기 및 바닥 돌돌이 밀착 케어 🧹', desc: '이불을 털어 먼지를 가라앉힌 뒤 침구 돌돌이로 롤링해 박멸하고, 침대 프레임 모퉁이 머리카락을 떼어 수납합니다.' },
        3: { title: '개인 매트리스 피톤치드 스프레이 진드기 차단 시공 🛏️', desc: '공동 수면 시설 매트리스 시트를 씌우기 전 편백나무 피톤치드 액을 구석구석 충분히 살포해 집먼지진드기 번식을 예방합니다.' }
      },
      'dormitory_common-space_1': {
        1: { title: '주방 환풍기 ON 💨', desc: '음식 냄새가 공동 거실로 번지지 않도록 주방 가스레인지 위 후드 환풍기를 켜둡니다.' },
        2: { title: '공동 베란다 및 싱크대 창문 개방 💨', desc: '요리하기 전이나 청소 시작 시 거실 베란다 양창을 열어 공기가 마주 불게 해 바람 통로를 열어줍니다.' },
        3: { title: '공동 통로 환풍 시스템 및 창문 전면 해방 ❌💨', desc: '음식 냄새나 쓰레기 썩은 내가 심할 시 모든 공용 구역 환기창을 최대로 내리고 강제 대류 송풍합니다.' }
      },
      'dormitory_common-space_2': {
        1: { title: '내 식기류 즉시 설거지 🍳', desc: '싱크대에 적체되어 초파리를 불러오는 내 그릇과 머그잔들을 즉각 퐁퐁 설거지하여 정돈합니다.' },
        2: { title: '공용 식기류 전체 설거지 및 조리대 닦기 🍳', desc: '싱크대 개수대 안 밀려있는 냄비와 그릇들을 깨끗이 수세미 설거지하고 마른 행주로 물기를 쓸어내 뽀송하게 수납합니다.' },
        3: { title: '공용 냉장고 룸메들 합의 하 상한 잔반 대량 폐기 🦠', desc: '악취 포자를 퍼트리는 냉장고 구석 방치된 오래된 반찬과 썩은 식재료를 기한 확인 후 대량 쓰레기통에 내보내고 선반 소독합니다.' }
      },
      'dormitory_common-space_3': {
        1: { title: '공용 쓰레기 봉투 묶기 🗑️', desc: '공용 거실 재활용 통이 가득 차기 전에 플라스틱과 캔 비닐을 가볍게 눌러 묶어둡니다.' },
        2: { title: '재활용 분리수거 및 종량제 배출 🗑️', desc: '공동 쉐어하우스 분리배출 룰에 맞춰 캔, 페트병을 분류 수거하고 꽉 찬 20L 일반 종량제를 수거장에 버립니다.' },
        3: { title: '공용 에어프라이어 및 인덕션 누런 기름 찌든 얼룩 격파 🍳', desc: '공동 조리 기구 주변 사방에 굳어 누렇게 눌어붙은 프라이팬 기름때를 강력 세정 스프레이를 적신 키친타월로 녹여 닦아냅니다.' }
      }
    };

    const customized = CUSTOM_STEPS_DB[key]?.[chaos];
    if (customized) {
      adaptedTitle = customized.title;
      adaptedDesc = customized.desc;
    }

    return {
      ...s,
      title: adaptedTitle,
      desc: adaptedDesc
    };
  });
};

const getWeatherAdaptedSteps = (steps, weather) => {
  if (!steps) return [];
  if (!weather) return steps;

  const pm10Val = weather.pm10 ?? 15;
  const pm25Val = weather.pm25 ?? 8;
  const humidityVal = weather.humidity ?? 50;
  const tempVal = weather.temp ?? 22;

  const isHighDust = pm10Val > 80 || pm25Val > 35;
  const isHighHumidity = humidityVal > 70;
  const isVeryDry = humidityVal < 40;
  const isHotWeather = tempVal > 30;
  const isColdWeather = tempVal < 10;

  return steps.map(s => {
    let adaptedDesc = s.desc;
    let adaptedTitle = s.title;

    // 1. 미세먼지 나쁨 조건에서의 환기/청소 우회 가이드
    if (isHighDust) {
      const isVentilationStep = s.title.includes('환기') || s.title.includes('창문') || s.title.includes('개방') ||
                                s.desc.includes('환기') || s.desc.includes('창문') || s.desc.includes('창을 열');
      if (isVentilationStep) {
        adaptedTitle = `⚠️ [미세먼지 우회] ${s.title}`;
        adaptedDesc = `[실시간 실외 대기질 나쁨으로 가이드 변경] 오늘은 실외 미세먼지 농도가 ${pm10Val}㎍/㎥로 매우 나쁩니다. 창문을 여는 실외 환기 단계는 건너뛰거나 공기청정기 풀가동으로 우회해 주세요. 대신 분무기로 공중에 물을 가볍게 분사하여 날아다니는 먼지를 가라앉힌 뒤 물걸레나 물티슈를 이용하여 바닥 및 표면 먼지를 차분하게 닦아내시기 바랍니다.`;
      } else {
        const isSweepingStep = s.title.includes('청소기') || s.title.includes('빗자루') || s.title.includes('쓸기') ||
                               s.desc.includes('청소기') || s.desc.includes('빗자루') || s.desc.includes('쓸기');
        if (isSweepingStep) {
          adaptedDesc += `\n\n💡 [날씨 팁] 오늘은 미세먼지 수치가 높습니다. 진공청소기나 빗자루질을 세게 하면 바닥 먼지가 공중으로 비산하여 호흡기에 나쁜 영향을 줍니다. 정전기 밀대포나 젖은 물걸레를 이용해 먼지를 밀착시켜 닦아내는 청소를 추천합니다.`;
        }
      }
    }

    // 2. 다습(습도 높음) 조건에서의 건조/제습 보완
    if (isHighHumidity) {
      const isWaterStep = s.title.includes('물') || s.title.includes('욕실') || s.title.includes('샤워') || s.title.includes('세정') ||
                          s.desc.includes('물청소') || s.desc.includes('물로') || s.desc.includes('세제');
      if (isWaterStep) {
        adaptedDesc += `\n\n💡 [습도 팁] 현재 실내 습도가 ${humidityVal}%로 매우 눅눅합니다. 물 청소 후 물기가 잘 마르지 않아 곰팡이가 번식하기 쉽습니다. 청소 마무리 시 스퀴지나 마른걸레로 물기를 완벽히 제거하고, 가능하면 선풍기, 서큘레이터 또는 제습기를 가동해 강제 건조해 주세요!`;
      }
    }

    // 3. 건조(습도 낮음) 조건에서의 먼지 날림 방지
    if (isVeryDry) {
      const isDustStep = s.title.includes('먼지') || s.title.includes('털기') || s.title.includes('정리') ||
                         s.desc.includes('먼지') || s.desc.includes('털어');
      if (isDustStep) {
        adaptedDesc += `\n\n💡 [건조 팁] 대기가 매우 건조하여(습도 ${humidityVal}%) 먼지가 공중에 떠다니기 쉽습니다. 먼지를 털기 전 허공에 분무기로 물을 살짝 뿌려 정전기를 없애고 먼지를 무겁게 가라앉힌 뒤 극세사포나 물걸레로 닦아내세요.`;
      }
    }

    // 4. 폭염 조건에서의 건강 수칙
    if (isHotWeather) {
      adaptedDesc += `\n\n🌡️ [폭염 주의] 외부 온도가 ${tempVal}°C로 매우 덥습니다. 무리한 청소는 탈수로 이어질 수 있으니 에어컨을 가동하고 시원한 물을 마시며 중간중간 휴식을 취하세요.`;
    }

    // 5. 한파 조건에서의 동파 및 환기 조언
    if (isColdWeather) {
      adaptedDesc += `\n\n❄️ [한파 주의] 외부 기온이 ${tempVal}°C로 혹한입니다. 급속한 환기는 실내 온도를 크게 낮추니 마주보는 창을 2~3분만 짧게 열어 맞풍 환기를 끝내고, 세탁기 배수관 결빙 여부를 사전에 가볍게 확인해 주세요.`;
    }

    return {
      ...s,
      title: adaptedTitle,
      desc: adaptedDesc
    };
  });
};

const getAdaptedWarnings = (warnings, weather) => {
  if (!warnings) return [];
  if (!weather) return warnings;
  const pm10Val = weather.pm10 ?? 15;
  const pm25Val = weather.pm25 ?? 8;
  const humidityVal = weather.humidity ?? 50;
  const tempVal = weather.temp ?? 22;

  const isHighDust = pm10Val > 80 || pm25Val > 35;
  const isHighHumidity = humidityVal > 70;
  const isVeryDry = humidityVal < 40;
  const isHotWeather = tempVal > 30;
  const isColdWeather = tempVal < 10;

  const dynamicWarnings = [...warnings];

  if (isHighDust) {
    dynamicWarnings.push(`실외 미세먼지(${pm10Val}㎍/㎥) 수치가 나쁩니다. 창문을 장시간 열지 마시고 실내 물걸레질과 공기청정기를 위주로 공기 중 미세입자를 케어하세요.`);
  }
  if (isHighHumidity) {
    dynamicWarnings.push(`실내 습도(${humidityVal}%)가 높아 물기가 건조되지 않습니다. 욕실 타일이나 구석의 곰팡이 방지를 위해 청소 후 환풍기와 제습기 등을 꼭 틀어주세요.`);
  }
  if (isVeryDry) {
    dynamicWarnings.push(`대기가 매우 건조합니다(${humidityVal}%). 정전기로 인해 바닥 먼지가 공중에 풀풀 날리기 쉬우므로 정전기포와 분무기를 활용해 닦아주세요.`);
  }
  if (isHotWeather) {
    dynamicWarnings.push(`실외 온도가 ${tempVal}°C로 폭염 상황입니다. 밀폐된 청소 공간 내에서 장시간 머무르면 열탈진 위험이 있으니 충분히 휴식하고 수분을 섭취하세요.`);
  }
  if (isColdWeather) {
    dynamicWarnings.push(`실외 기온이 ${tempVal}°C로 한파 상황입니다. 결빙 및 실내 온도 저하 방지를 위해 창문 환기는 3분 이내로 신속히 환풍기 위주로 실행하세요.`);
  }

  return dynamicWarnings;
};

const getLiveFrame = (baseVisual, isPlaying, progress) => {
  if (!baseVisual) return '';
  if (!isPlaying) return baseVisual;

  const frameMap = {
    'bathroom_mold': [
      '/assets/cleaning_bathroom_mold.png',
      '/assets/3-2_Edited.png',
      '/assets/3-1_Edited.png'
    ],
    'kitchen_hood': [
      '/assets/cleaning_kitchen_hood.png',
      '/assets/2_Edited.png',
      '/assets/2-1_Edited.png'
    ],
    'livingroom_ventilation': [
      '/assets/cleaning_livingroom_ventilation.png',
      '/assets/before after1_Edited.png',
      '/assets/before after1-2_Edited.png'
    ]
  };

  for (const [key, frames] of Object.entries(frameMap)) {
    if (baseVisual.includes(key)) {
      const segment = Math.floor(progress / 33.4);
      if (segment === 0) return frames[1]; // Before
      if (segment === 1) return frames[0]; // Action
      return frames[2]; // After
    }
  }

  return baseVisual;
};

export default function CleaningGuide({ housingId, zoneId, chaos, onBack, onResetWizard, onGoHome, weather }) {
  const data = CLEANING_DATA[housingId];
  const zone = data?.zones.find((z) => z.id === zoneId);

  const [activeStep, setActiveStep] = useState(0);
  const [accessMode, setAccessMode] = useState('both'); // both, video, subtitle
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [activeDeepDive, setActiveDeepDive] = useState(null);
  const [activeToolTip, setActiveToolTip] = useState(null);

  // 음성 낭독 (TTS) 상태
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthRef = useRef(window.speechSynthesis);
  const utteranceRef = useRef(null);

  // 체크리스트 상태 (단계 수만큼 미완료 기본 세팅)
  const [checkedSteps, setCheckedSteps] = useState({});
  // 준비물 체크 상태
  const [checkedTools, setCheckedTools] = useState({});
  // 불꽃놀이 폭죽 파티클 시뮬레이션 상태
  const [fireworks, setFireworks] = useState([]);

  // 심화 팁 스크롤 참조
  const deepDiveRef = useRef(null);

  // 단계 변경 시 비디오 프로그레스바 리셋 시뮬레이션
  useEffect(() => {
    setProgress(0);
    if (isPlaying) {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) return 0;
          return prev + 2.5;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [activeStep, isPlaying]);

  // 컴포넌트 이탈 시 TTS 안전 해제
  useEffect(() => {
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  if (!zone) return <div>구역 정보를 찾을 수 없습니다.</div>;

  const prepStep = {
    step: 0,
    title: '🧹 청소 시작 전 준비 및 필수 도구 확인',
    desc: `청소를 안전하고 효율적으로 진행하기 위한 사전 준비 단계입니다. 아래 준비물들을 모두 챙겼는지 확인하고, 환기구를 확보한 뒤 청소용 장갑이나 마스크를 착용해 주세요.`,
    visual: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&auto=format&fit=crop'
  };

  const rawSteps = [prepStep, ...zone.steps];
  const chaosSteps = getChaosAdaptedSteps(rawSteps, chaos, housingId, zoneId);
  const allSteps = getWeatherAdaptedSteps(chaosSteps, weather);
  const currentStepData = allSteps[activeStep] || allSteps[0];
  const stepTools = currentStepData.tools || getStepSpecificTools(currentStepData, zone.tools);
  const deepDiveKeys = zone.deepDive ? Object.keys(zone.deepDive) : [];

  const allWarnings = getAdaptedWarnings(zone.warnings, weather);

  // 날씨 맞춤형 배너 렌더링 헬퍼
  const renderWeatherBanner = () => {
    if (!weather) return null;
    const pm10Val = weather.pm10 ?? 15;
    const pm25Val = weather.pm25 ?? 8;
    const humidityVal = weather.humidity ?? 50;
    const tempVal = weather.temp ?? 22;

    const isHighDust = pm10Val > 80 || pm25Val > 35;
    const isHighHumidity = humidityVal > 70;
    const isVeryDry = humidityVal < 40;
    const isHotWeather = tempVal > 30;
    const isColdWeather = tempVal < 10;

    let icon = '🌤️';
    let title = '실시간 날씨 청소 필터 구동 중';
    let statusText = '오늘 날씨는 청소하기 아주 쾌적합니다. 표준 가이드가 적용되었습니다.';
    let cssClass = 'weather-pleasant';

    if (isHighDust) {
      icon = '😷';
      title = '대기질 오염 경보 - 환기 우회 케어 활성화';
      statusText = `미세먼지 수치가 높습니다 (${pm10Val}㎍/㎥). 창문 개방 단계를 밀폐형 청소와 물 분사 닦기 단계로 자동 변경했습니다.`;
      cssClass = 'weather-dusty';
    } else if (isHighHumidity) {
      icon = '🌧️';
      title = '다습 경보 - 제습 및 곰팡이 억제 케어 활성화';
      statusText = `습도가 높습니다 (${humidityVal}%). 물 사용 단계에 제습/강제 건조 가이드를 추가하여 곰팡이를 적극 예방합니다.`;
      cssClass = 'weather-humid';
    } else if (isVeryDry) {
      icon = '💨';
      title = '대기 건조 경보 - 정전기 및 먼지 비산 방지 케어 활성화';
      statusText = `대기가 건조합니다 (${humidityVal}%). 먼지가 공중에 비산하지 않도록 미세 수분 분사 후 청소 가이드를 탑재했습니다.`;
      cssClass = 'weather-dry';
    } else if (isHotWeather) {
      icon = '🌡️';
      title = '폭염 경보 - 열탈진 방지 및 수분 섭취 가이드 추가';
      statusText = `온도가 높습니다 (${tempVal}°C). 신체 움직임이 많은 단계마다 에어컨 가동 및 충분한 수분 섭취 권장 팁이 추가되었습니다.`;
      cssClass = 'weather-hot';
    } else if (isColdWeather) {
      icon = '❄️';
      title = '한파 경보 - 맞풍 단기 환기 및 동파 방지 케어 활성화';
      statusText = `기온이 낮습니다 (${tempVal}°C). 단기 환기 팁 및 동파 방지 체크 사항이 추가되어 안전한 겨울 청소를 유도합니다.`;
      cssClass = 'weather-cold';
    }

    return (
      <div className={`weather-adaptation-banner glass-panel ${cssClass}`}>
        <div className="weather-banner-icon">{icon}</div>
        <div className="weather-banner-content">
          <h4 className="weather-banner-title">{title}</h4>
          <p className="weather-banner-text">{statusText}</p>
        </div>
        <span className="weather-badge-tag">AI 기상 처방</span>
      </div>
    );
  };

  // 🎇 성취감 파티클 폭죽 공통 호출
  const triggerCelebration = () => {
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
  };

  // 모든 툴이 준비 완료되면 자동으로 0단계(준비) 체크 완료 처리
  useEffect(() => {
    if (zone.tools && zone.tools.length > 0) {
      const allChecked = zone.tools.every(t => checkedTools[t]);
      if (allChecked && !checkedSteps[0]) {
        setCheckedSteps(prev => ({ ...prev, [0]: true }));
        triggerCelebration();
      }
    }
  }, [checkedTools]);

  const handleToggleTool = (tool) => {
    const isNowChecked = !checkedTools[tool];
    setCheckedTools({ ...checkedTools, [tool]: isNowChecked });
    if (navigator.vibrate) {
      navigator.vibrate(30);
    }
  };

  // 🔊 TTS 음성 안내 실행/정지
  const handleTTS = () => {
    if (!synthRef.current) {
      alert('이 브라우저는 음성 안내(TTS) 기능을 지원하지 않습니다.');
      return;
    }

    if (isSpeaking) {
      synthRef.current.cancel();
      setIsSpeaking(false);
      return;
    }

    // 읽어줄 텍스트 조합
    const textToSpeak = currentStepData.step === 0
      ? `준비 단계: ${currentStepData.title}. ${currentStepData.desc}. 필수 준비 도구는 ${zone.tools.join(', ')} 입니다. 준비물들을 먼저 다 챙긴 후에 1단계를 시작해 주세요.`
      : `${activeStep}단계: ${currentStepData.title}. ${currentStepData.desc}. 필요한 준비물은 ${zone.tools.join(', ')} 입니다. 주의사항도 꼼꼼히 확인해 주세요.`;

    utteranceRef.current = new SpeechSynthesisUtterance(textToSpeak);
    utteranceRef.current.lang = 'ko-KR';
    utteranceRef.current.rate = 0.88; // 어르신을 위한 편안하고 차분한 속도 설정

    utteranceRef.current.onend = () => {
      setIsSpeaking(false);
    };

    utteranceRef.current.onerror = () => {
      setIsSpeaking(false);
    };

    setIsSpeaking(true);
    synthRef.current.speak(utteranceRef.current);
  };

  // 🚨 상황 즉각 해결 (냄새/물때/벌레) 솔루션 연결
  const handleQuickSolve = (type) => {
    let targetKey = null;

    if (type === 'smell' && deepDiveKeys.includes('smell')) targetKey = 'smell';
    else if (type === 'scale' && deepDiveKeys.includes('scale')) targetKey = 'scale';
    else if (type === 'bug' && deepDiveKeys.includes('bug')) targetKey = 'bug';
    else if (type === 'mold' && deepDiveKeys.includes('mold')) targetKey = 'mold';
    else if (type === 'grease' && deepDiveKeys.includes('grease')) targetKey = 'grease';

    if (targetKey) {
      setActiveDeepDive(targetKey);
      // 스무스 스크롤 이동
      setTimeout(() => {
        if (deepDiveRef.current) {
          deepDiveRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // 진동 피드백
          if (navigator.vibrate) {
            navigator.vibrate([40]);
          }
        }
      }, 100);
    } else {
      alert('이 공간에는 해당 특수 오염 상황이 없습니다. 다른 일반 단계를 실행해 보세요!');
    }
  };

  // 🧹 체크리스트 토글 및 진동/폭죽 애니메이션
  const handleCheckStep = (index, title) => {
    const isNowChecked = !checkedSteps[index];
    setCheckedSteps({ ...checkedSteps, [index]: isNowChecked });

    // 체크했을 때도 해당 단계를 활성화하여 세부 정보/준비물을 즉시 볼 수 있게 편의성 개선
    setActiveStep(index);

    if (isNowChecked) {
      triggerCelebration();
    }
  };

  return (
    <div className="cleaning-guide-container">
      
      {/* 🎇 불꽃놀이 파티클 오버레이 */}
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

      {/* 상단 네비게이션 */}
      <div className="guide-header-nav">
        <div className="guide-nav-buttons">
          <button onClick={onBack} className="btn-secondary back-btn large-btn">
            <span>⬅️ 공간 목록으로 돌아가기</span>
          </button>
          <button onClick={onResetWizard} className="btn-secondary reset-wizard-btn large-btn" title="주거 선택 및 진단 단계부터 완전히 다시 설정합니다.">
            <span>🔄 진단 재설정</span>
          </button>
          <button onClick={onGoHome} className="btn-secondary go-home-btn large-btn" title="처음 홈 화면으로 돌아갑니다.">
            <span>🏠 홈으로</span>
          </button>
        </div>
        <span className="location-indicator">
          🏠 {HOUSING_TYPES.find((h) => h.id === housingId)?.name} ➔ {zone.icon} {zone.name}
        </span>
      </div>

      {renderWeatherBanner()}

      {/* 🚨 상황별 고속 처방전 배너 (1초 즉각 매칭) */}
      <div className="quick-situation-banner glass-panel">
        <h4 className="situation-banner-title">🚨 지금 어떤 곤란한 문제가 있으신가요? 1초 즉석 처방전 받기</h4>
        <div className="situation-buttons">
          <button onClick={() => handleQuickSolve('smell')} className="situation-btn btn-smell">
            👃 쿰쿰한 냄새가 나요
          </button>
          <button onClick={() => handleQuickSolve('scale')} className="situation-btn btn-scale">
            🚿 백색 물때가 심해요
          </button>
          <button onClick={() => handleQuickSolve('bug')} className="situation-btn btn-bug">
            🪳 징그러운 벌레가 나와요
          </button>
        </div>
      </div>

      {/* 메인 가이드 콘텐츠 그리드 */}
      <div className="guide-main-grid">
        
        {/* 왼쪽: 단계 선택 및 상세 설명 카드 */}
        <div className="guide-card-left glass-panel">
          <div className="left-header">
            <h3>🏃‍♂️ 단계별 청소 체크리스트</h3>
            <p>청소를 직접 따라 해 보며 완료한 단계를 **체크[✓]**해 보세요!</p>
          </div>

          <div className="steps-indicator-bar">
            {allSteps.map((s, idx) => (
              <div key={idx} className={`step-row-wrapper ${activeStep === idx ? 'active-row' : ''}`}>
                
                {/* 🧹 투두 체크박스 (성취감 파티클 연계) */}
                <label className="checkbox-holder">
                  <input
                    type="checkbox"
                    checked={!!checkedSteps[idx]}
                    onChange={() => handleCheckStep(idx, s.title)}
                  />
                  <span className="checkmark"></span>
                </label>

                <button
                  className={`step-nav-dot ${activeStep === idx ? 'active' : ''}`}
                  onClick={() => setActiveStep(idx)}
                >
                  <span className="dot-number">{s.step === 0 ? 'P' : s.step}</span>
                  <span className="dot-title">{s.title}</span>
                  {checkedSteps[idx] && <span className="checked-badge">완료 ✓</span>}
                </button>
              </div>
            ))}
          </div>

          {/* 현재 단계 상세 텍스트 설명 및 🔊 TTS 낭독 */}
          <div className="step-detail-body">
            <div className="step-detail-header-row">
              <span className="step-badge">{currentStepData.step === 0 ? 'PREP' : `STEP 0${currentStepData.step}`}</span>
              
              {/* 🔊 음성 합성 낭독 버튼 */}
              <button
                onClick={handleTTS}
                className={`btn-tts-speaker ${isSpeaking ? 'speaking-active' : ''}`}
                title="가이드를 온화한 한국어 음성으로 실제로 읽어줍니다."
              >
                {isSpeaking ? '⏹️ 음성낭독 끄기' : '🔊 친절한 음성 안내 듣기'}
              </button>
            </div>

            <h2 className="step-title-text">{currentStepData.title}</h2>

            <div className="step-content-layout">
              <div className="step-instruction-col">
                <div className={`step-description-text ${accessMode === 'subtitle' ? 'accessibility-large-text' : ''}`}>
                  {currentStepData.desc}
                </div>
              </div>

              <div className="step-tools-col">
                {/* 도구 매칭 현황 */}
                <div className="step-tools-box">
                  <h4 className="prep-checklist-title">🛠️ 청소 준비물 확인 (터치하여 체크)</h4>
                  <div className="prep-tools-checklist">
                    {stepTools.map((tool) => {
                      const isToolChecked = !!checkedTools[tool];
                      return (
                        <div
                          key={tool}
                          className={`prep-tool-card glass-panel ${isToolChecked ? 'checked' : ''}`}
                          onClick={() => setActiveToolTip(tool)}
                          title="클릭하여 다이소/쿠팡 꿀팁 및 친환경 레시피를 확인하세요!"
                        >
                          <div
                            className="tool-check-box-target"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleTool(tool);
                            }}
                          >
                            <span className="tool-check-icon">{isToolChecked ? '✅' : '⬜'}</span>
                          </div>
                          <div className="tool-content-target">
                            <span className="tool-name-text">{tool}</span>
                            <span className="tool-info-badge">ℹ️</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 오른쪽: 배리어 프리 플레이어 시뮬레이터 */}
        <div className="guide-card-right glass-panel">
          <div className="player-control-header">
            <h3>♿ 배리어프리 시뮬레이터</h3>
            
            <div className="access-mode-buttons">
              <button
                className={`access-btn ${accessMode === 'both' ? 'active' : ''}`}
                onClick={() => setAccessMode('both')}
              >
                📽️ 자막+영상
              </button>
              <button
                className={`access-btn ${accessMode === 'video' ? 'active' : ''}`}
                onClick={() => setAccessMode('video')}
              >
                📺 영상 전용
              </button>
              <button
                className={`access-btn ${accessMode === 'subtitle' ? 'active' : ''}`}
                onClick={() => setAccessMode('subtitle')}
              >
                💬 자막 전용
              </button>
            </div>
          </div>

          {/* 플레이어 본체 */}
          <div className={`media-viewport-wrapper ${accessMode === 'subtitle' ? 'mode-subtitle-only' : ''}`}>
            {accessMode !== 'subtitle' ? (
              <div className="media-visual-container">
                <img
                  src={getLiveFrame(currentStepData.visual, isPlaying, progress)}
                  alt={currentStepData.title}
                  className={`visual-frame-image ${isPlaying ? 'playing-animation' : ''}`}
                />
                {isPlaying && <div className="video-scanline-overlay"></div>}
                
                <div className="media-status-overlay">
                  {isPlaying ? (
                    <span className="live-badge">REC ● LIVE</span>
                  ) : (
                    <span className="paused-badge">⏸ SIMULATOR PAUSED</span>
                  )}
                  <span className="fps-counter">30 FPS (ACCESSIBLE)</span>
                </div>
              </div>
            ) : (
              <div className="large-subtitle-view-container">
                <div className="large-bubble-icon">🔊</div>
                <div className="large-bubble-content">
                  <p className="bubble-intro">귀하의 환경에 편안함을 제공하기 위한 무영상/자막 모드입니다.</p>
                  <h3 className="bubble-main-title">{currentStepData.title}</h3>
                  <p className="bubble-subtitle-desc">{currentStepData.desc}</p>
                </div>
              </div>
            )}

            {accessMode !== 'subtitle' && (
              <div className="media-timeline-control">
                <button
                  className="play-pause-btn"
                  onClick={() => setIsPlaying(!isPlaying)}
                >
                  {isPlaying ? '⏸️ 일시정지' : '▶️ 재생'}
                </button>
                <div className="timeline-track-bg">
                  <div className="timeline-track-fill" style={{ width: `${progress}%` }}></div>
                </div>
                <span className="time-display">00:{String(Math.floor(progress / 10)).padStart(2, '0')} / 00:10</span>
              </div>
            )}
          </div>

          {/* 💬 자막 안내 창 (영상 아래 영역) */}
          {accessMode === 'both' && (
            <div className="guide-subtitle-box">
              <span className="subtitle-badge">💬 안내자막</span>
              <p className="subtitle-text">{currentStepData.desc}</p>
            </div>
          )}
        </div>

      </div>

      {/* 하부: 심화 청소 팁 및 주의 사항 */}
      <div className="guide-footer-grid" ref={deepDiveRef}>
        
        {/* 왼쪽: 심화 문제해결 가이드 (기름때, 곰팡이, 냄새 제거 등) */}
        <div className="deep-dive-panel glass-panel">
          <div className="panel-header">
            <h3>⚡ 주거 맞춤형 심화 청소 솔루션 (문제 해결형)</h3>
            <p>기름때나 곰팡이, 벌레 차단 등 특수 오염과 곤란함을 손쉽게 즉각 격파하세요.</p>
          </div>

          {deepDiveKeys.length > 0 ? (
            <div className="deep-dive-accordion">
              {deepDiveKeys.map((key) => {
                const item = zone.deepDive[key];
                const isSelected = activeDeepDive === key;
                return (
                  <div
                    key={key}
                    className={`accordion-item ${isSelected ? 'open highlight-focus' : ''}`}
                  >
                    <button
                      className="accordion-trigger"
                      onClick={() => setActiveDeepDive(isSelected ? null : key)}
                    >
                      <span className="trigger-title">
                        {key === 'mold' && '🦠 곰팡이 원천 박멸 솔루션'}
                        {key === 'grease' && '🔥 찌든 기름때 강력 제거'}
                        {key === 'smell' && '👃 하수구 및 원룸 내부 악취 탈취'}
                        {key === 'bug' && '🪳 징그러운 해충/벌레 유입 차단'}
                        {key === 'scale' && '🚿 백색 타일/수전 석회 물때 제거'}
                        {!['mold', 'grease', 'smell', 'bug', 'scale'].includes(key) && `✨ 심화 꿀팁: ${item.title}`}
                      </span>
                      <span className="accordion-icon">{isSelected ? '▼' : '▶'}</span>
                    </button>
                    {isSelected && (
                      <div className="accordion-content">
                        <strong>💡 핵심 해결법:</strong>
                        <p>{item.desc}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="no-deep-dive-text">해당 구역의 특수 오염 심화 정보는 정비 중입니다.</p>
          )}
        </div>

        {/* 오른쪽: 필수 주의사항 경고창 */}
        <div className="warning-panel-card">
          <div className="warning-badge-icon">⚠️ CRITICAL WARNING</div>
          <h3>반드시 조심해 주세요!</h3>
          <ul className="warning-list">
            {allWarnings.map((w, index) => (
              <li key={index} className="warning-item">
                <span className="warning-dot">🚨</span>
                <span className="warning-text">{w}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* 🏠 하단 홈 화면 복귀 배너 및 버튼 */}
      <div className="guide-bottom-actions text-center" style={{ marginTop: '40px', padding: '10px 0', display: 'flex', justifyContent: 'center' }}>
        <button onClick={onGoHome} className="btn-primary huge-btn pulse-button" style={{ padding: '16px 48px', fontSize: '1.1rem', borderRadius: '12px' }}>
          🏠 청소 완료 및 홈 화면으로 돌아가기
        </button>
      </div>

      {/* 🍯 준비물별 꿀팁 팝업 모달 */}
      {activeToolTip && (
        <div className="tooltip-modal-overlay" onClick={() => setActiveToolTip(null)}>
          <div className="tooltip-modal-card glass-panel bounce-in" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setActiveToolTip(null)}>&times;</button>
            
            <div className="modal-header">
              <span className="modal-icon">🍯</span>
              <h3>{TOOL_TIPS_DATA[activeToolTip]?.title || activeToolTip}</h3>
              <p className="modal-subtitle">자취생 맞춤형 꿀팁 & 구매 가이드</p>
            </div>
            
            <div className="modal-body-content">
              {TOOL_TIPS_DATA[activeToolTip]?.ecoRecipe && (
                <div className="tip-section recipe-sec">
                  <strong className="sec-label">🌱 친환경 꿀배합 / 사용 꿀팁</strong>
                  <p>{TOOL_TIPS_DATA[activeToolTip].ecoRecipe}</p>
                </div>
              )}
              
              {TOOL_TIPS_DATA[activeToolTip]?.daisoTip && (
                <div className="tip-section daiso-sec">
                  <strong className="sec-label">🛒 가성비 생활용품점 (다이소 등) 추천</strong>
                  <p>{TOOL_TIPS_DATA[activeToolTip].daisoTip}</p>
                </div>
              )}
              
              {TOOL_TIPS_DATA[activeToolTip]?.coupangTip && (
                <div className="tip-section coupang-sec">
                  <strong className="sec-label">📦 소셜 커머스 (쿠팡 등) 가성비 구매 팁</strong>
                  <p>{TOOL_TIPS_DATA[activeToolTip].coupangTip}</p>
                </div>
              )}
              
              {!TOOL_TIPS_DATA[activeToolTip] && (
                <p className="no-tip-msg">해당 준비물의 꿀팁 정보를 정리하고 있습니다. 조금만 기다려 주세요! 😊</p>
              )}
            </div>

            <div className="modal-footer-disclaimer">
              ※ 본 정보는 자취 대학생을 돕기 위해 독립적으로 수집된 꿀팁 정보이며, 언급된 다이소, 쿠팡 등의 브랜드와 상업적 제휴 관계가 없습니다. (오픈소스 깃허브 배포 가능)
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

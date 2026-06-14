import React, { useState, useEffect } from 'react';
import AuthModal from './components/AuthModal';
import CleaningWizard from './components/CleaningWizard';
import CleaningGuide from './components/CleaningGuide';
import BeforeAfterSlider from './components/BeforeAfterSlider';
import ReviewSection from './components/ReviewSection';
import { CLEANING_DATA, HOUSING_TYPES } from './data/cleaningData';
import './App.css';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('sseldam_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedHousing, setSelectedHousing] = useState(null);
  const [selectedZone, setSelectedZone] = useState(null);
  const [selectedChaos, setSelectedChaos] = useState(null);
  const [quizStarted, setQuizStarted] = useState(false);

  // 접근성 및 데이터 절약 피처
  const [largeFontMode, setLargeFontMode] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);

  // 인쇄/출력 대상 선택 상태
  const [printSelection, setPrintSelection] = useState(() => {
    const initial = {};
    HOUSING_TYPES.forEach(h => {
      initial[h.id] = {
        enabled: true,
        zones: {}
      };
      const data = CLEANING_DATA[h.id];
      if (data && data.zones) {
        data.zones.forEach(z => {
          initial[h.id].zones[z.id] = true;
        });
      }
    });
    return initial;
  });

  // 실시간 날씨 대시보드 상태
  const [weather, setWeather] = useState({
    temp: 24.5,
    humidity: 72,
    pm10: 15,
    pm25: 8,
    isGps: false,
    loading: true,
    error: null
  });

  // (AI 간편 진단 상태 제거 - CleaningWizard로 단일화)

  // 날씨 API 호출 (Open-Meteo)
  const fetchWeatherData = async (latitude, longitude, isGps = false) => {
    try {
      setWeather(prev => ({ ...prev, loading: true, error: null }));
      
      // 1. 기온 및 습도 (Current 2m Temperature, Relative Humidity)
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m`
      );
      if (!weatherRes.ok) throw new Error("실시간 날씨 정보를 가져오는 데 실패했습니다.");
      const weatherJson = await weatherRes.json();
      
      // 2. 미세먼지 및 초미세먼지 (PM10, PM2.5)
      const airRes = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm10,pm2_5`
      );
      if (!airRes.ok) throw new Error("실시간 대기질 정보를 가져오는 데 실패했습니다.");
      const airJson = await airRes.json();

      setWeather({
        temp: weatherJson.current?.temperature_2m ?? 24.5,
        humidity: weatherJson.current?.relative_humidity_2m ?? 70,
        pm10: airJson.current?.pm10 ?? 15,
        pm25: airJson.current?.pm2_5 ?? 8,
        isGps,
        loading: false,
        error: null
      });
    } catch (err) {
      console.error("Weather API error:", err);
      setWeather(prev => ({
        ...prev,
        loading: false,
        error: err.message || "날씨 정보를 불러오는 중 에러가 발생했습니다."
      }));
    }
  };

  // Geolocation 연동 및 날씨 조회 마운트 효과
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeatherData(position.coords.latitude, position.coords.longitude, true);
        },
        (err) => {
          console.warn("Geolocation denied/failed. Falling back to Seoul.", err);
          // 서울 위경도 기본값
          fetchWeatherData(37.5665, 126.9780, false);
        }
      );
    } else {
      fetchWeatherData(37.5665, 126.9780, false);
    }
  }, []);

  // 날씨 기반 청소 지수 및 추천 텍스트 동적 계산
  const getCleaningScoreAndTips = () => {
    const { temp, humidity, pm10, pm25 } = weather;
    let score = 100;
    
    let dustDesc = "보통";
    let dustClass = "warning-value"; // 보통: orange
    let dustTip = "적절한 환기가 가능합니다.";
    
    let humidityDesc = "쾌적";
    let humidityClass = "clean-value"; // green
    let humidityTip = "청소하기 아주 좋은 습도입니다.";
    
    let tempDesc = "청소하기 적절함";
    let tempTip = "쾌적한 실내 온도입니다.";

    // 1. 미세먼지(PM10) 평가
    if (pm10 <= 30) {
      dustDesc = "좋음";
      dustClass = "clean-value"; // green
      dustTip = "맞통풍 환기 적극 추천! 🍃";
    } else if (pm10 <= 80) {
      dustDesc = "보통";
      dustClass = "warning-value"; // orange
      dustTip = "환기는 15분 정도로 제한하세요.";
      score -= 10;
    } else {
      dustDesc = "나쁨";
      dustClass = "danger-value"; // red
      dustTip = "환기 자제! 먼지 침착 유의";
      score -= 30;
    }

    // 초미세먼지(PM2.5) 추가 영향
    if (pm25 > 35) {
      score -= 10;
      if (pm10 <= 80) {
        dustDesc = "나쁨 (초미세)";
        dustClass = "danger-value";
        dustTip = "초미세먼지 높음 ➔ 창문 환기 자제";
      }
    }

    // 2. 습도 평가 (적정 습도: 40% ~ 60%)
    if (humidity > 70) {
      humidityDesc = "매우 다습";
      humidityClass = "danger-value";
      humidityTip = "습기 과다 ➔ 곰팡이 주의!";
      score -= 20;
    } else if (humidity >= 60) {
      humidityDesc = "다소 다습";
      humidityClass = "warning-value";
      humidityTip = "곰팡이 포자 번식 유의";
      score -= 10;
    } else if (humidity < 40) {
      humidityDesc = "건조함";
      humidityClass = "warning-value";
      humidityTip = "정전기 및 먼지 날림 유의";
      score -= 10;
    }

    // 3. 기온 평가 (적정 기온: 18°C ~ 25°C)
    if (temp > 30) {
      tempDesc = "매우 더움";
      tempTip = "에어컨 가동 및 수분 섭취 권장";
      score -= 15;
    } else if (temp < 10) {
      tempDesc = "추움";
      tempTip = "동파 예방 및 짧은 환기 권장";
      score -= 15;
    }

    score = Math.max(0, score);

    // 종합 추천 텍스트
    let overallTip = "창문을 열고 시원하게 먼지를 털어내기 아주 좋은 날입니다! 😊";
    if (pm10 > 80 || pm25 > 35) {
      overallTip = "미세먼지가 나쁩니다. 창문을 닫고 공기청정기를 틀며 물걸레질 위주로 청소하세요! 🧼";
    } else if (humidity > 70) {
      overallTip = "습도가 매우 높습니다. 욕실이나 싱크대의 물기를 바짝 건조하고 곰팡이를 예방하세요! 🚿";
    } else if (humidity < 40) {
      overallTip = "대기가 매우 건조하여 먼지가 많이 납니다. 청소 전 분무기를 살짝 뿌려주세요! 💦";
    }

    return {
      score,
      dustDesc,
      dustClass,
      dustTip,
      humidityDesc,
      humidityClass,
      humidityTip,
      tempDesc,
      tempTip,
      overallTip
    };
  };

  // 전역 큰글씨 클래스 바인딩
  useEffect(() => {
    document.body.classList.toggle('large-text-mode', largeFontMode);
  }, [largeFontMode]);

  // 회원가입/로그인 완료 시 처리
  const handleLogin = (userInfo) => {
    setUser(userInfo);
    localStorage.setItem('sseldam_user', JSON.stringify(userInfo));
    setIsAuthOpen(false);
    // 가입한 거주 유형이 있다면 기본 설정으로 세팅
    if (userInfo.housingType && userInfo.role === 'user') {
      setSelectedHousing(userInfo.housingType);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('sseldam_user');
    setSelectedHousing(null);
    setSelectedZone(null);
    setSelectedChaos(null);
    setOfflineMode(false);
    setQuizStarted(false);
  };

  const resetFlow = () => {
    setSelectedZone(null);
    setSelectedHousing(null);
    setSelectedChaos(null);
    setQuizStarted(false);
    setOfflineMode(false); // 홈으로 돌아갈 때 한눈에 보기/인쇄 상태도 꺼줍니다.
    window.scrollTo({ top: 0, behavior: 'smooth' }); // 화면 맨 위로 부드럽게 스크롤
  };

  const handleResetWizard = () => {
    setSelectedHousing(null);
    setSelectedZone(null);
    setSelectedChaos(null);
    setQuizStarted(true);
  };

  // 인쇄 구역 선택 토글 핸들러
  const handleToggleHousingPrint = (housingId) => {
    setPrintSelection(prev => {
      const current = prev[housingId] || { enabled: true, zones: {} };
      return {
        ...prev,
        [housingId]: {
          ...current,
          enabled: !current.enabled
        }
      };
    });
  };

  const handleToggleZonePrint = (housingId, zoneId) => {
    setPrintSelection(prev => {
      const current = prev[housingId] || { enabled: true, zones: {} };
      const currentZones = { ...current.zones };
      currentZones[zoneId] = currentZones[zoneId] === false ? true : false;
      return {
        ...prev,
        [housingId]: {
          ...current,
          zones: currentZones
        }
      };
    });
  };

  const handleSelectAllPrint = () => {
    setPrintSelection(prev => {
      const updated = {};
      Object.keys(prev).forEach(hId => {
        const zones = {};
        const data = CLEANING_DATA[hId];
        if (data && data.zones) {
          data.zones.forEach(z => {
            zones[z.id] = true;
          });
        }
        updated[hId] = { enabled: true, zones };
      });
      return updated;
    });
  };

  const handleDeselectAllPrint = () => {
    setPrintSelection(prev => {
      const updated = {};
      Object.keys(prev).forEach(hId => {
        const zones = {};
        const data = CLEANING_DATA[hId];
        if (data && data.zones) {
          data.zones.forEach(z => {
            zones[z.id] = false;
          });
        }
        updated[hId] = { enabled: false, zones };
      });
      return updated;
    });
  };

  // (구형 AI 처방 진단기 로직 제거 - CleaningWizard로 통합)

  const weatherCalc = getCleaningScoreAndTips();

  return (
    <div className="app-container">
      {/* 1. 로그인 전: 모달창이 오버레이 형태로 서비스를 보호하고 있음 -> 로그인 선택제 및 닫기 기능 추가 */}
      {isAuthOpen && <AuthModal onLogin={handleLogin} onClose={() => setIsAuthOpen(false)} />}

      {/* 2. 메인 네비게이션 헤더 */}
      <header className="app-header glass-panel">
        <div className="header-brand" onClick={resetFlow}>
          <span className="brand-logo">🧹</span>
          <h1 className="brand-title gradient-text">쓸담</h1>
        </div>

        <div className="header-controls-area">
          {/* ♿ 배리어프리 전용 돋보기 및 오프라인 접근성 스위치 */}
          <div className="accessibility-toggles">
            <button 
              onClick={() => setLargeFontMode(!largeFontMode)} 
              className={`accessibility-btn font-toggle ${largeFontMode ? 'active' : ''}`}
              title="글자와 버튼 크기를 시원하고 큼직하게 변경합니다."
            >
              🔍 {largeFontMode ? '큰글씨 끄기' : '어르신 큰글씨'}
            </button>
            <button 
              onClick={() => setOfflineMode(!offlineMode)} 
              className={`accessibility-btn offline-toggle ${offlineMode ? 'active' : ''}`}
              title="모든 비주얼 요소를 제거하고 텍스트 도면 형태로 한눈에 보여줍니다."
            >
              📄 {offlineMode ? '인쇄 가이드 끄기' : '한눈에 보기/인쇄'}
            </button>
          </div>

          {user ? (
            <div className="user-profile-header">
              <span className="user-welcome">
                ✨ <strong>{user.username}</strong> 님 
                <span className="user-role-badge">
                  {user.role === 'guest' ? '게스트' : '회원'}
                </span>
              </span>
              <button onClick={handleLogout} className="btn-secondary logout-btn">
                로그아웃
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsAuthOpen(true)} 
              className="accessibility-btn login-btn"
            >
              🔑 로그인 / 시작
            </button>
          )}
        </div>
      </header>

      {/* 3. 메인 배너 */}
      <section className="app-hero-banner text-center">
        <h2 className="hero-title">우리 자취방 청소 순서 알려드립니다 ⚡</h2>
        <p className="hero-subtitle">
          자취 초보 대학생을 위한 기적의 솔루션! 어디서부터 청소할지 고민된다면 3가지 맞춤 질문으로 시간표와 체크리스트 처방전을 받아 가세요.
        </p>
      </section>

      {/* 4. 자취생 문제 해결 랜딩 색션 (퀴즈 미시작 시 노출) */}
      {!offlineMode && !quizStarted && !selectedHousing && !selectedZone && (
        <section className="landing-hero-section">
          <div className="landing-cards-grid">
            <div className="landing-card problem">
              <div className="landing-card-icon">🤔</div>
              <h3>"자취방 청소, 어디서부터 손대야 할지 전혀 모르겠어..."</h3>
              <p>세탁기, 화장실, 싱크대... 벼락치기 공부하듯 머리가 하얘지는 자취 대학생을 위한 가이드.</p>
            </div>
            <div className="landing-card danger">
              <div className="landing-card-icon">🦠</div>
              <h3>"반지하 곰팡이, 이렇게 안 하면 계절 내내 계속 생깁니다!"</h3>
              <p>오염 원인을 근본적으로 제거하지 않으면 헛수고. 락스와 환기의 골든 타임을 알려드립니다.</p>
            </div>
            <div className="landing-card action">
              <div className="landing-card-icon">⏱️</div>
              <h3>"오늘 딱 15분만 투자해서 자취방을 소생시키세요!"</h3>
              <p>5분 벼락치기 코스부터 30분 대청소까지, 분 단위로 최적의 청소 순서와 체크리스트를 만들어 드립니다.</p>
            </div>
          </div>

          <div className="landing-cta-area text-center">
            <button onClick={() => setQuizStarted(true)} className="btn-primary btn-cta-start pulse-button">
              👉 청소 플랜받기 ➔
            </button>
            <p className="cta-subtitle">※ 현재 내 위치의 실시간 기상/미세먼지 수치가 처방 로직에 자동 반영됩니다.</p>
          </div>
        </section>
      )}

      {/* 5. 핵심 청소 흐름 제어 */}
      <main className="app-main-content">
        
        {/* A. 오프라인 / 한눈에 보기 인쇄용 모드 활성화 시 */}
        {offlineMode ? (
          <div className="offline-print-container glass-panel">
            <div className="print-header">
              <h2>📄 쓸담 Barrier-Free 데이터 절약 / 오프라인 도면식 가이드북</h2>
              <p>무거운 영상 및 비주얼이 배제되어 데이터 걱정 없이 스크롤하여 한눈에 보거나 종이로 간편히 인쇄하여 보실 수 있습니다.</p>
              <button onClick={() => window.print()} className="btn-primary print-run-btn">
                🖨️ 종이로 인쇄하기 (A4 가로형 권장)
              </button>
            </div>

            {/* 🎨 공간 선택 인쇄 필터 판넬 (인쇄 시 숨김처리) */}
            <div className="print-filter-panel glass-panel" style={{ padding: '20px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '24px', textAlign: 'left' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: '#0f172a', fontWeight: '800' }}>
                🖨️ 인쇄/출력 구역 및 공간 선택
              </h3>
              <p style={{ margin: '0 0 16px 0', fontSize: '0.88rem', color: '#475569', lineHeight: '1.5' }}>
                원하는 주거 유형과 세부 구역을 체크하세요. 체크된 항목들만 화면에 보여지며, 인쇄 시에도 해당 내용만 출력됩니다.
              </p>
              
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
                <button 
                  onClick={handleSelectAllPrint} 
                  className="accessibility-btn" 
                  style={{ padding: '6px 12px', fontSize: '0.8rem', background: '#e0f2fe', color: '#0369a1', borderColor: '#bae6fd' }}
                >
                  ☑️ 전체 선택
                </button>
                <button 
                  onClick={handleDeselectAllPrint} 
                  className="accessibility-btn" 
                  style={{ padding: '6px 12px', fontSize: '0.8rem', background: '#fee2e2', color: '#b91c1c', borderColor: '#fecaca' }}
                >
                  ⬛ 전체 해제
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                {HOUSING_TYPES.map(h => {
                  const data = CLEANING_DATA[h.id];
                  if (!data) return null;
                  const selection = printSelection[h.id] || { enabled: true, zones: {} };
                  
                  return (
                    <div key={h.id} style={{ padding: '12px', background: '#ffffff', borderRadius: '8px', border: selection.enabled ? '1px solid #cbd5e1' : '1px dashed #e2e8f0', opacity: selection.enabled ? 1 : 0.6 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', cursor: 'pointer', marginBottom: '8px', color: selection.enabled ? '#1e293b' : '#94a3b8' }}>
                        <input 
                          type="checkbox" 
                          checked={selection.enabled}
                          onChange={() => handleToggleHousingPrint(h.id)}
                          style={{ width: '16px', height: '16px', accentColor: '#0ea5e9' }}
                        />
                        <span style={{ fontSize: '0.95rem' }}>{h.icon} {h.name}</span>
                      </label>
                      
                      {selection.enabled && data.zones && (
                        <div style={{ paddingLeft: '24px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {data.zones.map(z => {
                            const isZoneChecked = selection.zones[z.id] !== false;
                            return (
                              <label key={z.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', cursor: 'pointer', color: '#475569' }}>
                                <input 
                                  type="checkbox" 
                                  checked={isZoneChecked}
                                  onChange={() => handleToggleZonePrint(h.id, z.id)}
                                  style={{ accentColor: '#0ea5e9' }}
                                />
                                <span>📍 {z.name}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="print-housing-nav">
              <span className="nav-label">주거형태 이동:</span>
              {HOUSING_TYPES.filter(h => printSelection[h.id]?.enabled).map(h => (
                <a key={h.id} href={`#print-${h.id}`} className="print-nav-link">
                  {h.name}
                </a>
              ))}
            </div>

            {HOUSING_TYPES.filter(h => printSelection[h.id]?.enabled).map(h => {
              const data = CLEANING_DATA[h.id];
              if (!data) return null;

              const filteredZones = data.zones.filter(z => printSelection[h.id]?.zones[z.id] !== false);
              if (filteredZones.length === 0) return null;

              return (
                <div key={h.id} id={`print-${h.id}`} className="print-housing-block">
                  <h3 className="print-housing-title">
                    {h.icon} {h.name} 주거형태 청소 도면 ({data.title})
                  </h3>
                  
                  {filteredZones.map(z => (
                    <div key={z.id} className="print-zone-block">
                      <h4 className="print-zone-title">
                        📍 {z.icon} {z.name} 구역 ({z.desc})
                      </h4>

                      <div className="print-compact-card" style={{ padding: '16px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.92rem', textAlign: 'left', color: '#1e293b', lineHeight: '1.6' }}>
                        <div>
                          <strong>🚶‍♂️ 청소 순서:</strong> {z.steps.map(s => s.title).join(' ➔ ')}
                        </div>
                        <div>
                          <strong>🛠️ 준비 도구:</strong> {z.tools.map(tool => `[${tool}]`).join(', ')}
                        </div>
                        {z.deepDive && Object.keys(z.deepDive).length > 0 && (
                          <div>
                            <strong>💡 해결 꿀팁:</strong> {Object.keys(z.deepDive).map(k => z.deepDive[k].title).join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <hr className="print-divider" />
                </div>
              );
            })}
          </div>
        ) : (
          /* B. 일반 모드 청소 흐름 */
          <>
            {/* 자취 대학생 전용 4단계 맞춤 처방 마법사 */}
            {quizStarted && !selectedHousing && !selectedZone && (
              <CleaningWizard
                weather={weather}
                onSelectGuide={(housingId, zoneId, chaosLevel) => {
                  setSelectedHousing(housingId);
                  setSelectedZone(zoneId);
                  setSelectedChaos(chaosLevel);
                }}
              />
            )}

            {/* 상세 청소 가이드 및 접근성 플레이어 단계 */}
            {selectedHousing && selectedZone && (
              <CleaningGuide
                housingId={selectedHousing}
                zoneId={selectedZone}
                chaos={selectedChaos}
                onBack={() => setSelectedZone(null)}
                onResetWizard={handleResetWizard}
                onGoHome={resetFlow}
                weather={weather}
              />
            )}
          </>
        )}

      </main>

      {/* (쓸담 AI 스마트 청소 처방 진단기 하부 영역 제거 - 마법사로 통합) */}

      {/* 7. 비주얼 플러스 영역: Before & After 슬라이더 및 리뷰 피드백 (상세 보고 있지 않을 때 및 일반 모드일 때) */}
      {!offlineMode && !selectedZone && (
        <section className="app-interactive-section">
          
          {/* 📍 실시간 기상/미세먼지 센서 정보 위젯 (처방 로직 백엔드 연동) */}
          <div className="weather-sensor-widget glass-panel">
            <div className="sensor-header">
              <span className="sensor-title">📍 실시간 기상 센서 (처방 알고리즘 자동 연동)</span>
              {weather.isGps && <span className="gps-active-badge">GPS CONNECTED</span>}
            </div>
            {weather.loading ? (
              <p className="sensor-loading-text">기상 센서 신호 검색 중...</p>
            ) : weather.error ? (
              <p className="sensor-error-text">센서 오프라인 (서울 기본 기상 연동)</p>
            ) : (
              <div className="sensor-data-grid">
                <span className="sensor-data-item">💦 상대습도: <strong>{weather.humidity}% RH</strong> ({weatherCalc.humidityDesc})</span>
                <span className="sensor-data-item">🍃 미세먼지: <strong>{weather.pm10} ㎍/㎥</strong> ({weatherCalc.dustDesc})</span>
                <span className="sensor-data-item">🌡️ 외부기온: <strong>{weather.temp} °C</strong></span>
                <span className="sensor-data-item">🧼 실외 환기 점수: <strong>{weatherCalc.score}점</strong></span>
              </div>
            )}
          </div>

          <hr className="section-divider" />
          <BeforeAfterSlider />
          <hr className="section-divider" />
          <ReviewSection user={user} />
        </section>
      )}

      {/* 8. 푸터 */}
      <footer className="app-footer">
        <div className="footer-content">
          <p>© 2026 쓸담 (Sseldam) - Barrier-Free Home Cleaning Guide. All rights reserved.</p>
          <p className="footer-accessibility-note">
            ♿ 쓸담은 청각/시각적 불편함을 지닌 장애인을 위한 '자막 전용 모드' 및 '영상 동시 가이드'를 지원합니다.
          </p>
        </div>
      </footer>
    </div>
  );
}


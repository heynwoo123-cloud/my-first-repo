import React, { useState, useRef, useEffect } from 'react';
import './BeforeAfterSlider.css';

const MOCK_COMPARISONS = [
  {
    id: 'kitchen-grease',
    title: '🔥 주방 후드 & 가스레인지 기름때 제거',
    beforeDesc: '누런 유기물 찌든때와 기름 얼룩으로 덮인 환기구 상태',
    afterDesc: '베이킹소다 비닐팩 스팀 청소 기법으로 복원된 신축 상태',
    beforeImg: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=800&auto=format&fit=crop&q=60',
    afterImg: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'bathroom-mold',
    title: '🦠 욕실 타일 틈새 곰팡이 박멸',
    beforeDesc: '습기로 인해 실리콘과 타일 메지에 까만 곰팡이가 가득한 모습',
    afterDesc: '락스 휴지 밀착 요법 4시간 방치 후 샤워 수압으로 씻겨진 백색 메지',
    beforeImg: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=60',
    afterImg: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&auto=format&fit=crop&q=80',
  }
];

export default function BeforeAfterSlider() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(50); // 퍼센트 (0~100)
  const containerRef = useRef(null);
  const isDragging = useRef(false);

  // 사용자 업로드 이미지 상태
  const [userBeforeImg, setUserBeforeImg] = useState(null);
  const [userAfterImg, setUserAfterImg] = useState(null);
  const [isUserMode, setIsUserMode] = useState(false);

  const activeData = MOCK_COMPARISONS[activeIdx];

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  };

  const handleTouchMove = (e) => {
    if (!isDragging.current) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    handleMove(e.clientX);
  };

  const handleStart = () => {
    isDragging.current = true;
  };

  const handleEnd = () => {
    isDragging.current = false;
  };

  useEffect(() => {
    const handleGlobalEnd = () => {
      isDragging.current = false;
    };
    window.addEventListener('mouseup', handleGlobalEnd);
    window.addEventListener('touchend', handleGlobalEnd);
    return () => {
      window.removeEventListener('mouseup', handleGlobalEnd);
      window.removeEventListener('touchend', handleGlobalEnd);
    };
  }, []);

  // 이미지 업로드 핸들러
  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const blobUrl = URL.createObjectURL(file);
    if (type === 'before') {
      setUserBeforeImg(blobUrl);
    } else {
      setUserAfterImg(blobUrl);
    }
    setIsUserMode(true);
  };

  const handleResetUserImages = () => {
    setUserBeforeImg(null);
    setUserAfterImg(null);
    setIsUserMode(false);
  };

  return (
    <div className="before-after-container">
      <div className="section-header text-center">
        <h2 className="section-title">쓸담의 극적인 청소 효과 체험하기 ✨</h2>
        <p className="section-subtitle">
          아래 예시를 선택하거나 <strong>내 청소 사진을 직접 업로드</strong>하여 비교해 보세요! 
          슬라이더 중앙선(◀▶)을 좌우로 드래그하면 놀랍게 닦여나갑니다.
        </p>
      </div>

      {/* 1. 예시 / 내 사진 모드 탭 */}
      <div className="comparison-tabs">
        {MOCK_COMPARISONS.map((comp, idx) => (
          <button
            key={comp.id}
            className={`compare-tab-btn ${activeIdx === idx && !isUserMode ? 'active' : ''}`}
            onClick={() => {
              setActiveIdx(idx);
              setIsUserMode(false);
              setSliderPos(50);
            }}
          >
            {comp.title}
          </button>
        ))}

        <button
          className={`compare-tab-btn user-upload-tab-btn ${isUserMode ? 'active' : ''}`}
          onClick={() => {
            if (userBeforeImg || userAfterImg) {
              setIsUserMode(true);
            } else {
              alert('아래 버튼을 눌러 먼저 Before/After 청소 사진을 업로드해 주세요! 📸');
            }
          }}
        >
          📸 내 청소 사진 분석기 {userBeforeImg && userAfterImg && '✓'}
        </button>
      </div>

      {/* 2. 사용자 로컬 파일 업로더 패널 */}
      <div className="user-uploader-panel glass-panel">
        <div className="uploader-row">
          <div className="upload-box-field">
            <span className="upload-label">🔴 청소 전(Before) 사진</span>
            <label className="custom-file-upload">
              📂 사진 선택
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'before')} />
            </label>
            {userBeforeImg && <span className="upload-status">등록됨 ✓</span>}
          </div>

          <div className="uploader-vs">VS</div>

          <div className="upload-box-field">
            <span className="upload-label">🟢 청소 후(After) 사진</span>
            <label className="custom-file-upload">
              📂 사진 선택
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'after')} />
            </label>
            {userAfterImg && <span className="upload-status">등록됨 ✓</span>}
          </div>
        </div>

        {isUserMode && (
          <button onClick={handleResetUserImages} className="btn-secondary reset-upload-btn">
            🔄 기본 예시 이미지로 초기화
          </button>
        )}
      </div>

      {/* 3. 슬라이더 플레이어 */}
      <div
        className="slider-wrapper"
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
      >
        {/* After (Clean) - Background */}
        <div className="image-panel after-panel">
          <img
            src={isUserMode && userAfterImg ? userAfterImg : activeData.afterImg}
            alt="청소 후"
            className="slider-img"
          />
          <span className="image-badge badge-after">AFTER (청소 후 상태)</span>
        </div>

        {/* Before (Dirty) - Foreground with Clip-path/Width */}
        <div
          className="image-panel before-panel"
          style={{ width: `${sliderPos}%` }}
        >
          <img
            src={isUserMode && userBeforeImg ? userBeforeImg : activeData.beforeImg}
            alt="청소 전"
            className="slider-img"
          />
          <span className="image-badge badge-before">BEFORE (청소 전 상태)</span>
        </div>

        {/* Drag Handle Bar */}
        <div className="slider-handle" style={{ left: `${sliderPos}%` }}>
          <div className="handle-line"></div>
          <div className="handle-button">
            <span>◀</span>
            <span>▶</span>
          </div>
          <div className="handle-line"></div>
        </div>
      </div>

      {/* 4. 설명 박스 */}
      <div className="comparison-info-box glass-panel">
        <div className="info-side before-side">
          <h4>🔴 청소 전</h4>
          <p>{isUserMode ? '어지럽고 지저분하거나 오염 물질이 묻은 청소 전 상황입니다.' : activeData.beforeDesc}</p>
        </div>
        <div className="info-divider">➔</div>
        <div className="info-side after-side">
          <h4>🟢 청소 후</h4>
          <p>{isUserMode ? '쓸담의 과학적 세제 및 환기 기법을 거친 깨끗한 청소 후 모습입니다!' : activeData.afterDesc}</p>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import './AuthModal.css';

export default function AuthModal({ onLogin, onClose }) {
  const [username, setUsername] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      alert('이름이나 닉네임을 입력해 주세요!');
      return;
    }
    
    const loginData = {
      username: trimmed,
      email: `${trimmed}@sseldam.com`,
      housingType: 'oneroom',
      role: 'user'
    };

    fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(loginData)
    })
      .then(res => {
        if (!res.ok) throw new Error('API server returned error');
        return res.json();
      })
      .then(userInfo => {
        onLogin(userInfo);
      })
      .catch(err => {
        console.warn('API 로그인 실패, 클라이언트 로컬 세션으로 시작합니다:', err);
        onLogin(loginData);
      });
  };

  const handleGuest = () => {
    // 게스트 입장
    onLogin({ 
      username: '방문자', 
      email: 'guest@sseldam.com', 
      housingType: 'oneroom', 
      role: 'guest' 
    });
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-card glass-panel accessibility-friendly" onClick={(e) => e.stopPropagation()}>
        <button className="auth-close-btn" onClick={onClose} aria-label="닫기">
          &times;
        </button>
        <div className="auth-header">
          <div className="logo-icon animated-bounce">🧹</div>
          <h2 className="gradient-text auth-title">쓸담</h2>
          <p className="auth-subtitle">자취방 맞춤 청소 루트 생성기</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label htmlFor="username">👤 닉네임 입력</label>
            <input
              type="text"
              id="username"
              className="large-input"
              placeholder="닉네임을 입력해 주세요"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>

          <button type="submit" className="btn-primary auth-submit-btn huge-btn">
            ⚡ 시작하기 ➔
          </button>
        </form>

        <div className="auth-sub-actions">
          <button onClick={handleGuest} className="btn-guest-link">
            가입 없이 게스트로 둘러보기
          </button>
        </div>

        <p className="auth-footer-text">
          ♿ 큰글씨 모드(🔍) 및 친절한 음성 안내(🔊) 지원
        </p>
      </div>
    </div>
  );
}

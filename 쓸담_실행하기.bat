@echo off
title 쓸담(Sseldam) 실행기
echo ==============================================
echo  🧹 쓸담 (Sseldam) 로컬 개발 서버 가동 중...
echo  브라우저 창이 자동으로 열립니다.
echo  이 창을 끄면 가상 서버가 종료됩니다.
echo ==============================================
echo.
start "" http://localhost:5173/
npm run dev

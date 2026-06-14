import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3001;
const DB_FILE = path.join(__dirname, 'reviews.json');
const FEEDBACK_FILE = path.join(__dirname, 'feedback.json');
const USERS_FILE = path.join(__dirname, 'users.json');

// Default reviews to initialize the db
const DEFAULT_REVIEWS = [
  {
    id: 1,
    name: '김원룸',
    housing: '원룸',
    rating: 5,
    likes: 12,
    date: '2026-05-18',
    content: '원룸 일체형 침실 청소 팁대로 이불 털고 가구 닦은 다음 바닥 청소하니까 진짜 가구 위에 하얗게 털려 앉던 먼지가 싹 사라졌어요! 접근성 자막 모드로 요약해서 보니까 한눈에 쏙 들어와서 짱짱 유용합니다!'
  },
  {
    id: 2,
    name: '최반지',
    housing: '반지하',
    rating: 5,
    likes: 8,
    date: '2026-05-20',
    content: '반지하 환기 창틀 흙먼지부터 솔질하고 에탄올로 살균 소독하라는 가이드는 정말 신의 한 수네요. 물부터 무작정 뿌렸으면 흙탕물 범벅됐을 텐데 살았어요! 곰팡이 냄새 제거 팁도 잘 써먹고 있습니다.'
  },
  {
    id: 3,
    name: '박아팟',
    housing: '아파트',
    rating: 4,
    likes: 4,
    date: '2026-05-21',
    content: '가스레인지 후드 필터 청소법 보고 완전 새것처럼 복원됐습니다. 뜨거운 물이랑 베이킹소다 비닐팩 기법 강추해요! 다만 욕실 실리콘 곰팡이 가이드에서 3~4시간 락스 방치 시간 주의사항 문구가 조금 더 강조되었으면 좋겠네요.'
  }
];

// Helper to read JSON file
const readJSON = (filePath, defaultVal = []) => {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultVal, null, 2), 'utf-8');
      return defaultVal;
    }
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    return defaultVal;
  }
};

// Helper to write JSON file
const writeJSON = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (e) {
    return false;
  }
};

// Initialize DB files
readJSON(DB_FILE, DEFAULT_REVIEWS);
readJSON(FEEDBACK_FILE, []);
readJSON(USERS_FILE, []);

const server = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API Route: POST /api/login
  if (req.url === '/api/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const credentials = JSON.parse(body);
        const username = (credentials.username || '').trim();
        if (!username) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Username is required' }));
          return;
        }

        const users = readJSON(USERS_FILE, []);
        let userObj = users.find(u => u.username.toLowerCase() === username.toLowerCase());

        if (!userObj) {
          userObj = {
            id: Date.now(),
            username,
            email: credentials.email || `${username}@sseldam.com`,
            housingType: credentials.housingType || 'oneroom',
            role: credentials.role || 'user',
            createdAt: new Date().toISOString()
          };
          users.push(userObj);
          writeJSON(USERS_FILE, users);
        }

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(userObj));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON body' }));
      }
    });
    return;
  }

  // API Route: GET /api/reviews
  if (req.url === '/api/reviews' && req.method === 'GET') {
    const reviews = readJSON(DB_FILE, DEFAULT_REVIEWS);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(reviews));
    return;
  }

  // API Route: POST /api/reviews
  if (req.url === '/api/reviews' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const newReview = JSON.parse(body);
        if (!newReview.name || !newReview.content) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Name and content are required' }));
          return;
        }
        const reviews = readJSON(DB_FILE, DEFAULT_REVIEWS);
        const savedReview = {
          id: Date.now(),
          name: newReview.name,
          housing: newReview.housing,
          rating: Number(newReview.rating || 5),
          likes: 0,
          date: new Date().toISOString().split('T')[0],
          content: newReview.content
        };
        reviews.unshift(savedReview);
        writeJSON(DB_FILE, reviews);

        res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(savedReview));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON body' }));
      }
    });
    return;
  }

  // API Route: POST /api/reviews/like
  if (req.url.startsWith('/api/reviews/like') && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { id } = JSON.parse(body);
        const reviews = readJSON(DB_FILE, DEFAULT_REVIEWS);
        let found = false;
        const updated = reviews.map(r => {
          if (r.id === Number(id)) {
            found = true;
            return { ...r, likes: (r.likes || 0) + 1 };
          }
          return r;
        });

        if (found) {
          writeJSON(DB_FILE, updated);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true }));
        } else {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Review not found' }));
        }
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid body' }));
      }
    });
    return;
  }

  // API Route: POST /api/feedback
  if (req.url === '/api/feedback' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const newFeedback = JSON.parse(body);
        const feedbackList = readJSON(FEEDBACK_FILE, []);
        const savedFeedback = {
          id: Date.now(),
          category: newFeedback.category,
          zone: newFeedback.zone,
          content: newFeedback.content,
          date: new Date().toISOString()
        };
        feedbackList.unshift(savedFeedback);
        writeJSON(FEEDBACK_FILE, feedbackList);

        res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON body' }));
      }
    });
    return;
  }

  // Fallback 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(PORT, () => {
  console.log(`[API Server] Running at http://localhost:${PORT}`);
  
  // Start Vite dev server as a child process
  console.log('[API Server] Starting Vite dev server...');
  const viteProcess = spawn('npx', ['vite'], {
    stdio: 'inherit',
    shell: true
  });

  viteProcess.on('close', (code) => {
    console.log(`[API Server] Vite dev server exited with code ${code}`);
    process.exit(code);
  });
});

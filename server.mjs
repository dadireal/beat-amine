import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const LEADERBOARD_PATH = path.join(DATA_DIR, 'leaderboard.json');
const PORT = Number(process.env.PORT) || 4174;

const SEED_PLAYERS = [
  { id: 'seed-1', name: 'أحمد 🔥', score: 480, hits: 22, kos: 1, maxCombo: 8 },
  { id: 'seed-2', name: 'سعد 😎', score: 290, hits: 14, kos: 0, maxCombo: 5 },
  { id: 'seed-3', name: 'كريم 😂', score: 150, hits: 9, kos: 0, maxCombo: 4 },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const CORS_AND_NO_CACHE = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, *',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

function ensureLeaderboard() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LEADERBOARD_PATH)) {
    fs.writeFileSync(LEADERBOARD_PATH, JSON.stringify(SEED_PLAYERS, null, 2), 'utf8');
    return SEED_PLAYERS.map((p) => ({ ...p }));
  }
  try {
    const raw = fs.readFileSync(LEADERBOARD_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback to seed if corrupted
  }
  fs.writeFileSync(LEADERBOARD_PATH, JSON.stringify(SEED_PLAYERS, null, 2), 'utf8');
  return SEED_PLAYERS.map((p) => ({ ...p }));
}

function getSortedPlayers(players) {
  return [...players]
    .sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0))
    .slice(0, 25);
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...CORS_AND_NO_CACHE,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 4096) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

ensureLeaderboard();

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, CORS_AND_NO_CACHE);
      res.end();
      return;
    }

    const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
    let pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname === '/api/leaderboard' && req.method === 'GET') {
      const players = getSortedPlayers(ensureLeaderboard());
      sendJson(res, 200, { ok: true, players });
      return;
    }

    if (pathname === '/api/score' && req.method === 'POST') {
      try {
        const data = await readJsonBody(req, 4096);
        const id = String(data.id || '').trim().slice(0, 64) || `player-${Date.now()}`;
        const cleanName = String(data.name || '').trim().slice(0, 24) || 'لاعب';
        const score = Math.max(0, Math.floor(Number(data.score) || 0));
        const hits = Math.max(0, Math.floor(Number(data.hits) || 0));
        const kos = Math.max(0, Math.floor(Number(data.kos) || 0));
        const maxCombo = Math.max(0, Math.floor(Number(data.maxCombo) || 0));

        const players = ensureLeaderboard();
        const idx = players.findIndex((p) => p.id === id);
        if (idx >= 0) {
          const prev = players[idx];
          players[idx] = {
            id,
            name: cleanName,
            score: Math.max(Number(prev.score) || 0, score),
            hits: Math.max(Number(prev.hits) || 0, hits),
            kos: Math.max(Number(prev.kos) || 0, kos),
            maxCombo: Math.max(Number(prev.maxCombo) || 0, maxCombo),
          };
        } else {
          players.push({ id, name: cleanName, score, hits, kos, maxCombo });
        }

        const sorted = getSortedPlayers(players);
        fs.writeFileSync(LEADERBOARD_PATH, JSON.stringify(sorted, null, 2), 'utf8');
        sendJson(res, 200, { ok: true, players: sorted });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message || 'Bad Request' });
      }
      return;
    }

    if (pathname === '/') {
      res.writeHead(302, { Location: '/game/', ...CORS_AND_NO_CACHE });
      res.end();
      return;
    }

    if (pathname.endsWith('/')) {
      pathname += 'index.html';
    }

    const resolvedPath = path.resolve(ROOT_DIR, '.' + pathname);
    const relative = path.relative(ROOT_DIR, resolvedPath);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', ...CORS_AND_NO_CACHE });
      res.end('403 Forbidden');
      return;
    }

    fs.stat(resolvedPath, (err, stats) => {
      if (err || !stats.isFile()) {
        if (!err && stats.isDirectory()) {
          res.writeHead(302, { Location: `${reqUrl.pathname}/`, ...CORS_AND_NO_CACHE });
          res.end();
          return;
        }
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...CORS_AND_NO_CACHE });
        res.end('404 Not Found');
        return;
      }

      const ext = path.extname(resolvedPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': stats.size,
        ...CORS_AND_NO_CACHE,
      });

      if (req.method === 'HEAD') {
        res.end();
        return;
      }

      const stream = fs.createReadStream(resolvedPath);
      stream.on('error', () => {
        if (!res.headersSent) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8', ...CORS_AND_NO_CACHE });
        }
        res.end('500 Internal Server Error');
      });
      stream.pipe(res);
    });
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8', ...CORS_AND_NO_CACHE });
    res.end('400 Bad Request');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Beat Amine 3D Server running at http://localhost:${PORT}/game/`);
  console.log(`Serving root directory: ${ROOT_DIR}`);
});

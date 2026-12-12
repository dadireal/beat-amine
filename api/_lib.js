// Shared leaderboard store: Upstash/Vercel KV (REST) when configured, otherwise in-memory (non-persistent).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'beat-amine:leaderboard';

const SEED = [
  { id: 'seed-1', name: 'Ahmed', score: 480, hits: 22, kos: 1, maxCombo: 8 },
  { id: 'seed-2', name: 'Saad', score: 290, hits: 14, kos: 0, maxCombo: 5 },
  { id: 'seed-3', name: 'Karim', score: 150, hits: 9, kos: 0, maxCombo: 4 },
];
let memory = SEED.map((p) => ({ ...p }));

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  return j.result;
}

export async function load() {
  if (!URL_ || !TOKEN) return memory;
  const raw = await redis(['GET', KEY]);
  try { const a = JSON.parse(raw); if (Array.isArray(a)) return a; } catch {}
  return SEED.map((p) => ({ ...p }));
}

export async function save(players) {
  if (!URL_ || !TOKEN) { memory = players; return; }
  await redis(['SET', KEY, JSON.stringify(players)]);
}

export const top = (players) =>
  [...players].sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0)).slice(0, 25);

import { load, save, top } from './_lib.js';

const int = (v) => Math.max(0, Math.floor(Number(v) || 0));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only' });
  const d = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const id = String(d.id || '').trim().slice(0, 64) || `player-${Date.now()}`;
  const name = String(d.name || '').trim().slice(0, 24) || 'Player';
  const next = { id, name, score: int(d.score), hits: int(d.hits), kos: int(d.kos), maxCombo: int(d.maxCombo) };

  const players = await load();
  const i = players.findIndex((p) => p.id === id);
  if (i >= 0) {
    const p = players[i];
    players[i] = {
      id, name,
      score: Math.max(int(p.score), next.score),
      hits: Math.max(int(p.hits), next.hits),
      kos: Math.max(int(p.kos), next.kos),
      maxCombo: Math.max(int(p.maxCombo), next.maxCombo),
    };
  } else players.push(next);

  const sorted = top(players);
  await save(sorted);
  res.status(200).json({ ok: true, players: sorted });
}

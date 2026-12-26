import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ALLOWED_ORIGINS = new Set([
  'https://sidang.hallojanu.me',
  'https://terdampar.hallojanu.me',
  'https://arena.hallojanu.me',
  'https://silang.hallojanu.me',
  'https://budybak.hallojanu.me',
  'https://buddybud.hallojanu.me',
]);

export function loadGames(gamesPath = path.join(__dirname, 'games.json')) {
  const raw = fs.readFileSync(gamesPath, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('games.json harus berisi daftar game tidak kosong');
  }
  return parsed;
}

export function sanitizePlayerName(name) {
  if (typeof name !== 'string') return '';
  return name
    .replace(/[<>&"'`]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
}

export function parseValidScore(score) {
  let num;
  if (typeof score === 'number') {
    num = score;
  } else if (typeof score === 'string' && /^\d+$/.test(score.trim())) {
    num = Number(score.trim());
  } else {
    return null;
  }
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0 || num > 1_000_000_000) {
    return null;
  }
  return num;
}

export function hashDevice(deviceToken, ip, salt = '') {
  return crypto.createHash('sha256').update(`${salt}:${deviceToken}:${ip}`).digest('hex');
}

export function initDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game TEXT NOT NULL,
      device_hash TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game TEXT NOT NULL,
      name TEXT NOT NULL,
      score INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_scores_game_score ON scores(game, score DESC);
    CREATE TABLE IF NOT EXISTS plays (
      game TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0
    );
  `);
  return db;
}

export function parsePositiveInt(value, fallback) {
  if (typeof value === 'number' && Number.isInteger(value) && value > 0) return value;
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const num = Number(value.trim());
    if (Number.isInteger(num) && num > 0) return num;
  }
  return fallback;
}

export function parseTrustProxy(value, fallback = 1) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) return value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d+$/.test(trimmed)) return Number(trimmed);
    if (trimmed === 'false') return false;
  }
  return fallback;
}

export function normalizeIp(ip) {
  if (typeof ip !== 'string') return 'unknown';
  const trimmed = ip.trim();
  if (!trimmed) return 'unknown';
  return trimmed.replace(/^::ffff:/i, '');
}

export function getClientIp(req) {
  return normalizeIp(req.ip || req.socket?.remoteAddress || 'unknown');
}

function isSecureRequest(req) {
  if (process.env.COOKIE_SECURE === 'false') return false;
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (req.secure) return true;
  const proto = req.get('x-forwarded-proto');
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') return true;
  return process.env.NODE_ENV === 'production';
}

export function createApp({
  dbPath = process.env.DB_PATH || path.join(__dirname, 'data', 'hub.db'),
  gamesPath = path.join(__dirname, 'games.json'),
  voteSalt = process.env.VOTE_SALT || '',
  trustProxy,
  rateLimitWindowMs,
  votesRateLimitMax,
  scoresRateLimitMax,
  playsRateLimitMax,
} = {}) {
  const games = loadGames(gamesPath);
  const gameIds = new Set(games.map((g) => g.id));
  const db = initDatabase(dbPath);

  const resolvedTrustProxy = parseTrustProxy(trustProxy ?? process.env.TRUST_PROXY, 1);
  const resolvedWindowMs = parsePositiveInt(rateLimitWindowMs ?? process.env.RATE_LIMIT_WINDOW_MS, 60 * 1000);
  const resolvedVotesMax = parsePositiveInt(votesRateLimitMax ?? process.env.RATE_LIMIT_VOTES_MAX, 60);
  const resolvedScoresMax = parsePositiveInt(scoresRateLimitMax ?? process.env.RATE_LIMIT_SCORES_MAX, 120);
  const resolvedPlaysMax = parsePositiveInt(playsRateLimitMax ?? process.env.RATE_LIMIT_PLAYS_MAX, 300);

  const app = express();
  app.set('trust proxy', resolvedTrustProxy);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const corsMiddleware = cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    maxAge: 600,
  });

  app.use(corsMiddleware);
  app.use(express.json({ limit: '16kb' }));
  app.use(cookieParser());

  const makeLimiter = (max) =>
    rateLimit({
      windowMs: resolvedWindowMs,
      max,
      standardHeaders: true,
      legacyHeaders: false,
      skip: (req) => req.method !== 'POST',
      keyGenerator: (req) => getClientIp(req),
      message: { ok: false, error: 'rate_limit', message: 'Terlalu banyak permintaan, coba lagi sebentar.' },
    });

  const votesLimiter = makeLimiter(resolvedVotesMax);
  const scoresLimiter = makeLimiter(resolvedScoresMax);
  const playsLimiter = makeLimiter(resolvedPlaysMax);

  app.get('/api/health', (_req, res) => {
    db.prepare('SELECT 1 AS ok').get();
    res.json({ ok: true, service: 'buddybud-hub', timestamp: new Date().toISOString() });
  });

  function getVotesSummary() {
    const counts = Object.fromEntries(games.map((g) => [g.id, 0]));
    const rows = db.prepare('SELECT game, COUNT(*) AS cnt FROM votes GROUP BY game').all();
    let total = 0;
    for (const row of rows) {
      if (row.game in counts) {
        counts[row.game] = Number(row.cnt);
        total += Number(row.cnt);
      }
    }
    return { counts, total };
  }

  function getPlaysSummary() {
    const counts = Object.fromEntries(games.map((g) => [g.id, 0]));
    const rows = db.prepare('SELECT game, count FROM plays').all();
    let total = 0;
    for (const row of rows) {
      if (row.game in counts) {
        const val = Number(row.count);
        counts[row.game] = val;
        total += val;
      }
    }
    return { counts, total };
  }

  function getTopScores(gameId, limit = 10) {
    return db
      .prepare('SELECT id, game, name, score, created_at FROM scores WHERE game = ? ORDER BY score DESC, id ASC LIMIT ?')
      .all(gameId, limit);
  }

  function getExistingVote(req) {
    const deviceToken = req.cookies?.bb_device;
    if (typeof deviceToken !== 'string' || deviceToken.length < 16 || deviceToken.length > 128) {
      return null;
    }
    const deviceHash = hashDevice(deviceToken, getClientIp(req), voteSalt);
    const existing = db.prepare('SELECT game FROM votes WHERE device_hash = ?').get(deviceHash);
    return existing ? existing.game : null;
  }

  app.get('/api/games', (req, res) => {
    const { counts: votes, total: totalVotes } = getVotesSummary();
    const { counts: plays, total: totalPlays } = getPlaysSummary();
    const myVote = getExistingVote(req);
    const items = games.map((g) => ({
      ...g,
      votes: votes[g.id] ?? 0,
      plays: plays[g.id] ?? 0,
      leaderboard: getTopScores(g.id, 5),
    }));
    res.json({ ok: true, totalVotes, totalPlays, myVote, games: items });
  });

  app.get('/api/votes', (req, res) => {
    const { counts, total } = getVotesSummary();
    const myVote = getExistingVote(req);
    res.json({ ok: true, votes: counts, total, myVote });
  });

  app.post('/api/votes', votesLimiter, (req, res) => {
    const game = req.body?.game;
    if (typeof game !== 'string' || !gameIds.has(game)) {
      return res.status(400).json({ ok: false, error: 'invalid_game', message: 'Game tidak ditemukan.' });
    }

    let deviceToken = req.cookies?.bb_device;
    if (typeof deviceToken !== 'string' || deviceToken.length < 16 || deviceToken.length > 128) {
      deviceToken = crypto.randomBytes(24).toString('hex');
      res.cookie('bb_device', deviceToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isSecureRequest(req),
        maxAge: 365 * 24 * 60 * 60 * 1000,
        path: '/',
      });
    }

    const deviceHash = hashDevice(deviceToken, getClientIp(req), voteSalt);
    const existing = db.prepare('SELECT game FROM votes WHERE device_hash = ?').get(deviceHash);
    if (existing) {
      return res.status(409).json({
        ok: false,
        error: 'already_voted',
        votedGame: existing.game,
        message: 'Perangkat ini sudah memberikan suara.',
      });
    }

    try {
      db.prepare('INSERT INTO votes (game, device_hash) VALUES (?, ?)').run(game, deviceHash);
    } catch (err) {
      if (String(err?.message || '').includes('UNIQUE')) {
        const current = db.prepare('SELECT game FROM votes WHERE device_hash = ?').get(deviceHash);
        return res.status(409).json({
          ok: false,
          error: 'already_voted',
          votedGame: current?.game ?? null,
          message: 'Perangkat ini sudah memberikan suara.',
        });
      }
      throw err;
    }

    const { counts, total } = getVotesSummary();
    return res.status(201).json({ ok: true, game, votes: counts, total });
  });

  app.get('/api/scores', (req, res) => {
    const rawLimit = Number(req.query?.limit);
    const limit = Number.isInteger(rawLimit) && rawLimit >= 1 ? Math.min(rawLimit, 50) : 10;
    const game = req.query?.game;
    if (typeof game === 'string' && game.length > 0) {
      if (!gameIds.has(game)) {
        return res.status(400).json({ ok: false, error: 'invalid_game', message: 'Game tidak ditemukan.' });
      }
      return res.json({ ok: true, game, scores: getTopScores(game, limit) });
    }
    const all = {};
    for (const g of games) {
      all[g.id] = getTopScores(g.id, limit);
    }
    return res.json({ ok: true, scores: all });
  });

  app.post('/api/scores', scoresLimiter, (req, res) => {
    const { game, name, score } = req.body || {};
    if (typeof game !== 'string' || !gameIds.has(game)) {
      return res.status(400).json({ ok: false, error: 'invalid_game', message: 'Game tidak ditemukan.' });
    }
    const cleanName = sanitizePlayerName(name);
    if (!cleanName) {
      return res.status(400).json({ ok: false, error: 'invalid_name', message: 'Nama pemain wajib diisi.' });
    }
    const numericScore = parseValidScore(score);
    if (numericScore === null) {
      return res.status(400).json({ ok: false, error: 'invalid_score', message: 'Skor tidak valid.' });
    }

    const info = db.prepare('INSERT INTO scores (game, name, score) VALUES (?, ?, ?)').run(game, cleanName, numericScore);
    return res.status(201).json({ ok: true, id: Number(info.lastInsertRowid), game, name: cleanName, score: numericScore });
  });

  app.post('/api/plays', playsLimiter, (req, res) => {
    const game = req.body?.game;
    if (typeof game !== 'string' || !gameIds.has(game)) {
      return res.status(400).json({ ok: false, error: 'invalid_game', message: 'Game tidak ditemukan.' });
    }

    db.prepare(
      'INSERT INTO plays (game, count) VALUES (?, 1) ON CONFLICT(game) DO UPDATE SET count = count + 1'
    ).run(game);

    const row = db.prepare('SELECT count FROM plays WHERE game = ?').get(game);
    return res.json({ ok: true, game, plays: Number(row?.count ?? 1) });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'not_found', message: 'Endpoint tidak ditemukan.' });
  });

  app.use(express.static(path.join(__dirname, 'public')));

  app.use((err, _req, res, _next) => {
    if (err?.message === 'Origin tidak diizinkan') {
      return res.status(403).json({ ok: false, error: 'cors_forbidden', message: 'Origin tidak diizinkan.' });
    }
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ ok: false, error: 'invalid_json', message: 'Format JSON tidak valid.' });
    }
    console.error('Unhandled error:', err?.message || err);
    return res.status(500).json({ ok: false, error: 'internal_error', message: 'Terjadi kesalahan server.' });
  });

  return { app, db };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  const { app, db } = createApp();
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`buddybud-hub listening on port ${port}`);
  });

  const shutdown = () => {
    server.close(() => {
      try {
        db.close();
      } catch {
        // ignore close error
      }
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

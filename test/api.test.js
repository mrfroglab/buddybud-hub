import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../server.js';

let server;
let dbRef;
let baseUrl;

before(async () => {
  const { app, db } = createApp({
    dbPath: ':memory:',
    voteSalt: 'test-salt',
    votesRateLimitMax: 20,
    scoresRateLimitMax: 20,
    playsRateLimitMax: 20,
  });
  dbRef = db;
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(() => {
  server?.close();
  dbRef?.close();
});

describe('buddybud-hub API', () => {
  it('GET /api/health returns ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.service, 'buddybud-hub');
  });

  it('POST /api/votes dedupes per device cookie and stores hash only', async () => {
    const res1 = await fetch(`${baseUrl}/api/votes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game: 'sidang' }),
    });
    assert.equal(res1.status, 201);
    const cookie = res1.headers.get('set-cookie')?.split(';')[0];
    assert.ok(cookie);
    const tokenValue = cookie.split('=')[1];

    const storedRows = dbRef.prepare('SELECT game, device_hash FROM votes').all();
    assert.equal(storedRows.length, 1);
    assert.match(storedRows[0].device_hash, /^[a-f0-9]{64}$/);
    assert.ok(!storedRows[0].device_hash.includes(tokenValue));
    assert.ok(!storedRows[0].device_hash.includes('127.0.0.1'));

    const res2 = await fetch(`${baseUrl}/api/votes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ game: 'arena' }),
    });
    assert.equal(res2.status, 409);

    const badRes = await fetch(`${baseUrl}/api/votes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game: 'tidak-ada' }),
    });
    assert.equal(badRes.status, 400);

    const votesRes = await fetch(`${baseUrl}/api/votes`, {
      headers: { Cookie: cookie },
    });
    const votesBody = await votesRes.json();
    assert.equal(votesBody.votes.sidang, 1);
    assert.equal(votesBody.total, 1);
    assert.equal(votesBody.myVote, 'sidang');
  });

  it('POST /api/scores validates, sanitizes, and orders descending', async () => {
    const res1 = await fetch(`${baseUrl}/api/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game: 'terdampar', name: ' <Budi>  Ok ', score: 1250 }),
    });
    assert.equal(res1.status, 201);
    const body1 = await res1.json();
    assert.equal(body1.name, 'Budi Ok');
    assert.equal(body1.score, 1250);

    const res2 = await fetch(`${baseUrl}/api/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game: 'terdampar', name: 'Siti', score: 2500 }),
    });
    assert.equal(res2.status, 201);

    for (const invalidScore of ['', null, true, -5, 1.5, '12abc', 2_000_000_000]) {
      const badScore = await fetch(`${baseUrl}/api/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: 'terdampar', name: 'Valid', score: invalidScore }),
      });
      assert.equal(badScore.status, 400, `Expected 400 for score=${JSON.stringify(invalidScore)}`);
    }

    const badName = await fetch(`${baseUrl}/api/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game: 'terdampar', name: ' <> ', score: 10 }),
    });
    assert.equal(badName.status, 400);

    const listRes = await fetch(`${baseUrl}/api/scores?game=terdampar`);
    const listBody = await listRes.json();
    assert.equal(listBody.scores.length, 2);
    assert.equal(listBody.scores[0].name, 'Siti');
    assert.equal(listBody.scores[1].name, 'Budi Ok');
  });

  it('POST /api/plays increments play count', async () => {
    const res1 = await fetch(`${baseUrl}/api/plays`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game: 'arena' }),
    });
    assert.equal(res1.status, 200);
    assert.equal((await res1.json()).plays, 1);

    const res2 = await fetch(`${baseUrl}/api/plays`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game: 'arena' }),
    });
    assert.equal(res2.status, 200);
    assert.equal((await res2.json()).plays, 2);
  });

  it('CORS allows the 6 buddybud subdomains and rejects other origins', async () => {
    for (const origin of [
      'https://buddybud.hallojanu.me',
      'https://sidang.hallojanu.me',
      'https://terdampar.hallojanu.me',
      'https://arena.hallojanu.me',
      'https://silang.hallojanu.me',
      'https://budybak.hallojanu.me',
    ]) {
      const okRes = await fetch(`${baseUrl}/api/votes`, { headers: { Origin: origin } });
      assert.equal(okRes.status, 200);
      assert.equal(okRes.headers.get('access-control-allow-origin'), origin);
    }

    const denyRes = await fetch(`${baseUrl}/api/votes`, { headers: { Origin: 'https://evil.example' } });
    assert.equal(denyRes.status, 403);
  });

  it('GET /api/games returns game catalog with aggregates and unknown /api returns 404 JSON', async () => {
    const res = await fetch(`${baseUrl}/api/games`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.games.length, 5);
    assert.equal(body.totalPlays, 2);

    const notFound = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(notFound.status, 404);
    assert.equal((await notFound.json()).error, 'not_found');
  });

  it('GET / serves landing HTML with hub controls and portfolio promo links', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /id="games-grid"/);
    assert.match(html, /id="total-votes"/);
    assert.match(html, /id="total-plays"/);
    assert.match(html, /https:\/\/hallojanu\.me/);
    assert.match(html, /https:\/\/hallojanu\.me\/cv\.pdf/);
    assert.match(html, /Januarsyah Akbar/);
    assert.ok(!html.includes('—') && !html.includes('–'));

    for (const id of ['sidang', 'terdampar', 'arena', 'silang', 'budybak']) {
      const imgRes = await fetch(`${baseUrl}/covers/${id}.webp`);
      assert.equal(imgRes.status, 200, `Expected /covers/${id}.webp to be 200`);
      assert.match(imgRes.headers.get('content-type') || '', /image\/webp/);
      const buf = Buffer.from(await imgRes.arrayBuffer());
      assert.ok(buf.length > 1000 && buf.length < 200 * 1024, `Unexpected size ${buf.length} for ${id}.webp`);
    }
    assert.match(html, /id="prompt-modal"/);
    assert.match(html, /id="prompt-copy-btn"/);
  });

  it('serves verbatim prompt files and manifest without sidang', async () => {
    const manifestRes = await fetch(`${baseUrl}/prompts/index.json`);
    assert.equal(manifestRes.status, 200);
    const manifest = await manifestRes.json();
    assert.deepEqual(Object.keys(manifest).sort(), ['arena', 'budybak', 'silang', 'terdampar']);
    assert.equal(manifest.sidang, undefined);

    for (const id of ['budybak', 'terdampar', 'silang', 'arena']) {
      const pRes = await fetch(`${baseUrl}${manifest[id]}`);
      assert.equal(pRes.status, 200, `Expected ${manifest[id]} to be 200`);
      const remoteBuf = Buffer.from(await pRes.arrayBuffer());
      const srcPath = path.join(os.homedir(), 'buddybud-prompts', 'prompts', `${id}.md`);
      if (fs.existsSync(srcPath)) {
        const localBuf = fs.readFileSync(srcPath);
        assert.ok(remoteBuf.equals(localBuf), `Prompt ${id}.md must match source byte-for-byte`);
      } else {
        assert.ok(remoteBuf.length > 500, `Expected non-empty prompt for ${id}.md`);
      }
    }
  });

  it('uses NAT-friendly default limits and allows env override with safe fallback', async () => {
    const saved = {
      RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS,
      RATE_LIMIT_VOTES_MAX: process.env.RATE_LIMIT_VOTES_MAX,
      RATE_LIMIT_SCORES_MAX: process.env.RATE_LIMIT_SCORES_MAX,
      RATE_LIMIT_PLAYS_MAX: process.env.RATE_LIMIT_PLAYS_MAX,
    };
    delete process.env.RATE_LIMIT_WINDOW_MS;
    delete process.env.RATE_LIMIT_VOTES_MAX;
    delete process.env.RATE_LIMIT_SCORES_MAX;
    delete process.env.RATE_LIMIT_PLAYS_MAX;

    const defaultsApp = createApp({ dbPath: ':memory:' });
    const defaultsSrv = await new Promise((resolve) => {
      const s = defaultsApp.app.listen(0, '127.0.0.1', () => resolve(s));
    });
    try {
      const url = `http://127.0.0.1:${defaultsSrv.address().port}`;
      const v = await fetch(`${url}/api/votes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: 'invalid' }),
      });
      assert.equal(v.headers.get('ratelimit-limit'), '60');
      assert.equal(v.headers.get('ratelimit-policy'), '60;w=60');

      const s = await fetch(`${url}/api/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.equal(s.headers.get('ratelimit-limit'), '120');

      const p = await fetch(`${url}/api/plays`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: 'invalid' }),
      });
      assert.equal(p.headers.get('ratelimit-limit'), '300');
    } finally {
      defaultsSrv.close();
      defaultsApp.db.close();
    }

    process.env.RATE_LIMIT_WINDOW_MS = '30000';
    process.env.RATE_LIMIT_VOTES_MAX = '0';
    process.env.RATE_LIMIT_SCORES_MAX = '5';
    process.env.RATE_LIMIT_PLAYS_MAX = 'abc';
    const envApp = createApp({ dbPath: ':memory:' });
    const envSrv = await new Promise((resolve) => {
      const s = envApp.app.listen(0, '127.0.0.1', () => resolve(s));
    });
    try {
      const url = `http://127.0.0.1:${envSrv.address().port}`;
      const v = await fetch(`${url}/api/votes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: 'invalid' }),
      });
      assert.equal(v.headers.get('ratelimit-limit'), '60');
      assert.equal(v.headers.get('ratelimit-policy'), '60;w=30');

      const s = await fetch(`${url}/api/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.equal(s.headers.get('ratelimit-limit'), '5');

      const p = await fetch(`${url}/api/plays`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: 'invalid' }),
      });
      assert.equal(p.headers.get('ratelimit-limit'), '300');
    } finally {
      envSrv.close();
      envApp.db.close();
      for (const [k, val] of Object.entries(saved)) {
        if (val === undefined) delete process.env[k];
        else process.env[k] = val;
      }
    }
  });

  it('enforces rate limit per client IP, blocks left-side XFF spoofing, and never limits GET /api/*', async () => {
    const limited = createApp({ dbPath: ':memory:', trustProxy: 1, scoresRateLimitMax: 2 });
    const srv = await new Promise((resolve) => {
      const s = limited.app.listen(0, '127.0.0.1', () => resolve(s));
    });
    try {
      const url = `http://127.0.0.1:${srv.address().port}`;
      // IP A sends 2 POST requests (with different spoofed left-side XFF entries)
      const r1 = await fetch(`${url}/api/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.1, 203.0.113.10' },
        body: JSON.stringify({ game: 'sidang', name: 'A1', score: 10 }),
      });
      assert.equal(r1.status, 201);

      const r2 = await fetch(`${url}/api/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.2, ::ffff:203.0.113.10' },
        body: JSON.stringify({ game: 'sidang', name: 'A2', score: 20 }),
      });
      assert.equal(r2.status, 201);
      assert.equal(r2.headers.get('ratelimit-remaining'), '0');

      // Spoofing left XFF cannot bypass IP A limit
      const blocked = await fetch(`${url}/api/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.99, 203.0.113.10' },
        body: JSON.stringify({ game: 'sidang', name: 'A3', score: 30 }),
      });
      assert.equal(blocked.status, 429);

      // Different real client IP B has its own untouched quota
      const otherIp = await fetch(`${url}/api/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.20' },
        body: JSON.stringify({ game: 'sidang', name: 'B1', score: 40 }),
      });
      assert.equal(otherIp.status, 201);
      assert.equal(otherIp.headers.get('ratelimit-remaining'), '1');

      // GET /api/* endpoints are never rate-limited by the POST limiter
      for (const ep of ['/api/health', '/api/games', '/api/votes', '/api/scores?game=sidang']) {
        const g = await fetch(`${url}${ep}`, {
          headers: { 'X-Forwarded-For': '203.0.113.10' },
        });
        assert.equal(g.status, 200, `Expected GET ${ep} to stay 200`);
        assert.equal(g.headers.get('ratelimit-limit'), null);
      }
    } finally {
      srv.close();
      limited.db.close();
    }
  });
});

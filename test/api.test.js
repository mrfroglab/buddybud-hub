import assert from 'node:assert/strict';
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

  it('CORS allows the 4 buddybud subdomains and rejects other origins', async () => {
    for (const origin of [
      'https://buddybud.hallojanu.me',
      'https://sidang.hallojanu.me',
      'https://terdampar.hallojanu.me',
      'https://arena.hallojanu.me',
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
    assert.equal(body.games.length, 3);
    assert.equal(body.totalPlays, 2);

    const notFound = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(notFound.status, 404);
    assert.equal((await notFound.json()).error, 'not_found');
  });

  it('enforces rate limit on POST /api/scores', async () => {
    const limited = createApp({ dbPath: ':memory:', scoresRateLimitMax: 2 });
    const srv = await new Promise((resolve) => {
      const s = limited.app.listen(0, '127.0.0.1', () => resolve(s));
    });
    try {
      const url = `http://127.0.0.1:${srv.address().port}`;
      for (let i = 0; i < 2; i++) {
        const r = await fetch(`${url}/api/scores`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ game: 'sidang', name: `P${i}`, score: i }),
        });
        assert.equal(r.status, 201);
      }
      const blocked = await fetch(`${url}/api/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: 'sidang', name: 'P3', score: 3 }),
      });
      assert.equal(blocked.status, 429);
    } finally {
      srv.close();
      limited.db.close();
    }
  });
});

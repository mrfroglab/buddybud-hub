# BuddyBud Prompt Battle Hub

Landing page, voting (1x per perangkat), leaderboard, dan play counter untuk showcase GSA Prompt Battle tim buddybud di `https://buddybud.hallojanu.me`.

## Menambah Game Baru (misal Putri & Janu)

Edit satu file saja: `games.json`.

```json
{
  "id": "putri",
  "title": "Judul Game Putri",
  "author": "Putri",
  "url": "https://putri.hallojanu.me",
  "tag": "Genre",
  "description": "Deskripsi singkat game dalam Bahasa Indonesia."
}
```

Pastikan juga subdomain game tersebut ditambahkan ke:
1. `ALLOWED_ORIGINS` di `server.js` bila game mengirim skor/play cross-origin.
2. `Caddyfile` dan Cloudflare Tunnel `thinkpad-server`.

## Kontrak API

- `GET /api/health` -> status layanan dan koneksi SQLite.
- `GET /api/games` -> daftar game dari `games.json` beserta vote, jumlah main, top 5 skor, dan `myVote`.
- `POST /api/votes` `{ "game": "<id>" }` -> dedupe memakai hash SHA-256 gabungan token cookie `bb_device` + IP (yang disimpan hanya hash).
- `GET /api/votes` -> rekap jumlah suara per game, total, dan `myVote`.
- `POST /api/scores` `{ "game": "<id>", "name": "<nama>", "score": <int> }` -> validasi, sanitasi karakter HTML/kontrol, dan rate limit.
- `GET /api/scores?game=<id>&limit=10` -> leaderboard urut skor tertinggi.
- `POST /api/plays` `{ "game": "<id>" }` -> tambah penghitung dimainkan.

CORS hanya mengizinkan:
- `https://buddybud.hallojanu.me`
- `https://sidang.hallojanu.me`
- `https://terdampar.hallojanu.me`
- `https://arena.hallojanu.me`
- `https://silang.hallojanu.me`
- `https://budybak.hallojanu.me`

Highlight voting via query string: `https://buddybud.hallojanu.me/?vote=sidang` (atau `terdampar`, `arena`, `silang`, `budybak`).

## Env Rate Limit (Ramah NAT)

Default per IP (`trust proxy = 1`, key diambil dari `req.ip` hasil Caddy meneruskan `CF-Connecting-IP` ke `X-Forwarded-For`, hanya berlaku pada `POST`, endpoint `GET /api/*` tidak dibatasi limiter POST):
- `TRUST_PROXY=1` (hanya menerima integer hop >= 0 atau `false`, menolak `true`)
- `RATE_LIMIT_WINDOW_MS=60000`
- `RATE_LIMIT_VOTES_MAX=60`
- `RATE_LIMIT_SCORES_MAX=120`
- `RATE_LIMIT_PLAYS_MAX=300`

## Menjalankan Lokal & Test

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm start
```

## Deploy di Pop!_OS

- Stack: `/opt/stacks/apps/buddybud-hub`
- Container: `buddybud-hub` (`gateway-net`, tanpa publish port host, volume persisten `buddybud-hub-data:/app/data`)
- CI: `ubuntu-latest` (`pnpm test` + build & push image ke `ghcr.io/mrfroglab/buddybud-hub:latest`)
- CD: runner terbatas `[self-hosted, popos, buddybud]` (khusus `push` ke `main` atau `workflow_dispatch` di `mrfroglab`, tidak pernah PR fork) memanggil helper `sudo -n /usr/local/sbin/buddybud-deploy buddybud-hub --login` (kredensial `GITHUB_TOKEN` lewat stdin ke `DOCKER_CONFIG` sementara yang langsung dihapus).

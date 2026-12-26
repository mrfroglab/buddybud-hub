const grid = document.getElementById('games-grid');
const totalVotesEl = document.getElementById('total-votes');
const totalPlaysEl = document.getElementById('total-plays');
const totalGamesEl = document.getElementById('total-games');
const voteBannerEl = document.getElementById('vote-banner');
const toastEl = document.getElementById('toast');

const COVER_VARIANTS = ['sidang', 'terdampar', 'arena', 'silang', 'budybak'];
const params = new URLSearchParams(window.location.search);
const voteTarget = params.get('vote');
let hasScrolledToHighlight = false;
let toastTimer = null;

function showToast(message, type = 'ok') {
  toastEl.textContent = message;
  toastEl.className = `toast ${type}`;
  toastEl.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 4500);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    // ignore invalid URL
  }
  return '#';
}

function recordPlay(gameId) {
  const payload = JSON.stringify({ game: gameId });
  if (navigator.sendBeacon) {
    const blob = new Blob([payload], { type: 'application/json' });
    navigator.sendBeacon('/api/plays', blob);
  } else {
    fetch('/api/plays', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }
  setTimeout(loadGames, 500);
}

async function handleVote(gameId, button) {
  button.disabled = true;
  try {
    const res = await fetch('/api/votes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game: gameId }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Suara berhasil dicatat. Terima kasih sudah memilih!', 'ok');
      await loadGames();
    } else if (res.status === 409) {
      showToast('Perangkat ini sudah pernah memberikan suara.', 'err');
      await loadGames();
    } else {
      showToast(data.message || 'Gagal mencatat suara.', 'err');
      button.disabled = false;
    }
  } catch {
    showToast('Koneksi bermasalah. Coba lagi sebentar.', 'err');
    button.disabled = false;
  }
}

function renderBanner(games, myVote) {
  if (myVote) {
    const voted = games.find((g) => g.id === myVote);
    const label = voted ? voted.title : myVote;
    voteBannerEl.textContent = `Terima kasih! Perangkat ini sudah memberi suara untuk ${label}.`;
    voteBannerEl.className = 'vote-banner is-voted';
    voteBannerEl.hidden = false;
    return;
  }
  if (voteTarget) {
    const target = games.find((g) => g.id === voteTarget);
    if (target) {
      voteBannerEl.textContent = `Sorotan voting: ${target.title} oleh ${target.author}. Klik tombol Vote di kartu yang ditandai.`;
      voteBannerEl.className = 'vote-banner';
      voteBannerEl.hidden = false;
      return;
    }
  }
  voteBannerEl.hidden = true;
}

function renderGames(data) {
  const games = Array.isArray(data.games) ? data.games : [];
  const myVote = data.myVote || null;
  totalVotesEl.textContent = Number(data.totalVotes ?? 0).toLocaleString('id-ID');
  totalPlaysEl.textContent = Number(data.totalPlays ?? 0).toLocaleString('id-ID');
  if (totalGamesEl) {
    totalGamesEl.textContent = Number(games.length).toLocaleString('id-ID');
  }
  renderBanner(games, myVote);
  grid.innerHTML = '';

  games.forEach((game, idx) => {
    const card = document.createElement('article');
    const isHighlighted = !myVote && voteTarget === game.id;
    const isVotedCard = myVote === game.id;
    const classes = ['card'];
    if (isHighlighted) classes.push('is-highlighted');
    if (isVotedCard) classes.push('is-voted');
    card.className = classes.join(' ');
    card.id = `game-${game.id}`;

    const coverVariant = COVER_VARIANTS.includes(game.id)
      ? game.id
      : COVER_VARIANTS[idx % COVER_VARIANTS.length];

    const metaStatus = isVotedCard
      ? '<span class="pill-badge pill-badge-mint">Pilihanmu</span>'
      : isHighlighted
        ? '<span class="pill-badge pill-badge-rust">Sorotan Voting</span>'
        : '';

    const scoresHtml = game.leaderboard.length
      ? `<ol class="score-list">${game.leaderboard
          .map(
            (s, scoreIdx) =>
              `<li><span>#${scoreIdx + 1} ${escapeHtml(s.name)}</span><strong>${Number(s.score).toLocaleString('id-ID')}</strong></li>`
          )
          .join('')}</ol>`
      : '<p class="empty-score">Belum ada skor tercatat.</p>';

    const safeUrl = sanitizeUrl(game.url);
    const voteLabel = isVotedCard ? 'Sudah Dipilih' : myVote ? 'Vote Selesai' : 'Vote';
    const gameNumber = String(idx + 1).padStart(2, '0');
    const coverSrc = `/covers/${encodeURIComponent(game.id)}.webp`;
    const coverAlt = `Tampilan utama game ${game.title} oleh ${game.author}`;

    card.innerHTML = `
      <div class="game-media game-cover-${coverVariant}">
        <img
          class="game-media-img"
          src="${escapeHtml(coverSrc)}"
          alt="${escapeHtml(coverAlt)}"
          width="960"
          height="600"
          loading="lazy"
          decoding="async"
        />
        <div class="game-cover game-cover-${coverVariant}" hidden aria-hidden="true">
          <span class="game-cover-kicker">Game ${gameNumber}</span>
          <span class="game-cover-title">${escapeHtml(game.title)}<span class="game-cover-dot">.</span></span>
          <p class="game-cover-author">Oleh ${escapeHtml(game.author)}</p>
        </div>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span class="pill-badge">${escapeHtml(game.tag || 'Game')}</span>
          ${metaStatus}
        </div>
        <div class="card-heading">
          <h2 class="card-title">${escapeHtml(game.title)}<span class="game-cover-dot">.</span></h2>
          <p class="card-author">Oleh ${escapeHtml(game.author)}</p>
        </div>
        <p class="desc">${escapeHtml(game.description)}</p>
        <div class="metrics">
          <div>
            <span class="metric-val">${Number(game.votes ?? 0).toLocaleString('id-ID')}</span>
            <span class="metric-label">Suara</span>
          </div>
          <div>
            <span class="metric-val">${Number(game.plays ?? 0).toLocaleString('id-ID')}</span>
            <span class="metric-label">Dimainkan</span>
          </div>
        </div>
        <div class="actions">
          <a class="btn btn-play" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener">Main</a>
          <button type="button" class="btn btn-vote${isHighlighted ? ' is-featured' : ''}"${myVote ? ' disabled' : ''}>${voteLabel}</button>
        </div>
        <div class="leaderboard">
          <h3>Leaderboard Top 5</h3>
          ${scoresHtml}
        </div>
      </div>
    `;

    const coverImg = card.querySelector('.game-media-img');
    const coverFallback = card.querySelector('.game-cover');
    if (coverImg && coverFallback) {
      coverImg.addEventListener(
        'error',
        () => {
          coverImg.hidden = true;
          coverFallback.hidden = false;
        },
        { once: true }
      );
    }

    const playLink = card.querySelector('.btn-play');
    const voteBtn = card.querySelector('.btn-vote');
    playLink.addEventListener('click', () => recordPlay(game.id));
    if (!myVote) {
      voteBtn.addEventListener('click', () => handleVote(game.id, voteBtn));
    }

    grid.appendChild(card);

    if (isHighlighted && !hasScrolledToHighlight) {
      hasScrolledToHighlight = true;
      requestAnimationFrame(() => {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        voteBtn.focus({ preventScroll: true });
      });
    }
  });
}

async function loadGames() {
  try {
    const res = await fetch('/api/games', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP error');
    const data = await res.json();
    renderGames(data);
  } catch {
    grid.innerHTML = '<p class="loading">Gagal memuat daftar game. Muat ulang halaman.</p>';
  }
}

loadGames();

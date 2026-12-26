const grid = document.getElementById('games-grid');
const totalVotesEl = document.getElementById('total-votes');
const totalPlaysEl = document.getElementById('total-plays');
const voteBannerEl = document.getElementById('vote-banner');
const toastEl = document.getElementById('toast');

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
  renderBanner(games, myVote);
  grid.innerHTML = '';

  for (const game of games) {
    const card = document.createElement('article');
    const isHighlighted = !myVote && voteTarget === game.id;
    const isVotedCard = myVote === game.id;
    const classes = ['card'];
    if (isHighlighted) classes.push('is-highlighted');
    if (isVotedCard) classes.push('is-voted');
    card.className = classes.join(' ');
    card.id = `game-${game.id}`;

    const metaStatus = isVotedCard
      ? '<span class="voted-pill">Pilihanmu</span>'
      : isHighlighted
        ? '<span class="highlight-pill">Sorotan Voting</span>'
        : '';

    const scoresHtml = game.leaderboard.length
      ? `<ol class="score-list">${game.leaderboard
          .map(
            (s, idx) =>
              `<li><span>#${idx + 1} ${escapeHtml(s.name)}</span><strong>${Number(s.score).toLocaleString('id-ID')}</strong></li>`
          )
          .join('')}</ol>`
      : '<p class="empty-score">Belum ada skor tercatat.</p>';

    const safeUrl = sanitizeUrl(game.url);
    const voteLabel = isVotedCard ? 'Sudah Dipilih' : myVote ? 'Vote Selesai' : 'Vote';

    card.innerHTML = `
      <div class="card-meta">
        <span class="tag">${escapeHtml(game.tag || 'Game')}</span>
        ${metaStatus}
      </div>
      <div>
        <h2>${escapeHtml(game.title)}</h2>
        <p class="author">Oleh ${escapeHtml(game.author)}</p>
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
    `;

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
  }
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

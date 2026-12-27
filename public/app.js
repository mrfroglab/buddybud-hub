const grid = document.getElementById('games-grid');
const totalVotesEl = document.getElementById('total-votes');
const totalPlaysEl = document.getElementById('total-plays');
const totalGamesEl = document.getElementById('total-games');
const voteBannerEl = document.getElementById('vote-banner');
const toastEl = document.getElementById('toast');

const promptModalEl = document.getElementById('prompt-modal');
const promptModalTitleEl = document.getElementById('prompt-modal-title');
const promptModalAuthorEl = document.getElementById('prompt-modal-author');
const promptModalBodyEl = document.getElementById('prompt-modal-body');
const promptModalTextEl = document.getElementById('prompt-modal-text');
const promptModalEmptyEl = document.getElementById('prompt-modal-empty');
const promptModalHintEl = document.getElementById('prompt-modal-hint');
const promptCopyBtn = document.getElementById('prompt-copy-btn');
const promptCloseBtn = document.getElementById('prompt-modal-close');
const promptDoneBtn = document.getElementById('prompt-done-btn');

const COVER_VARIANTS = ['budybak', 'sidang', 'terdampar', 'arena', 'silang'];
const params = new URLSearchParams(window.location.search);
const voteTarget = params.get('vote');
let hasScrolledToHighlight = false;
let toastTimer = null;

let promptManifestPromise = null;
const promptTextCache = new Map();
let activePromptText = '';
let activePromptTrigger = null;
let copyResetTimer = null;
let activeRequestId = 0;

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

async function getPromptManifest() {
  if (!promptManifestPromise) {
    promptManifestPromise = fetch('/prompts/index.json')
      .then((res) => (res.ok ? res.json() : {}))
      .catch(() => ({}));
  }
  return promptManifestPromise;
}

async function fetchGamePrompt(gameId) {
  if (promptTextCache.has(gameId)) {
    return promptTextCache.get(gameId);
  }
  const manifest = await getPromptManifest();
  const filePath = typeof manifest?.[gameId] === 'string' ? manifest[gameId] : null;
  if (!filePath || !filePath.startsWith('/prompts/')) {
    promptTextCache.set(gameId, null);
    return null;
  }
  try {
    const res = await fetch(filePath);
    if (!res.ok) {
      promptTextCache.set(gameId, null);
      return null;
    }
    const text = await res.text();
    const result = text.length > 0 ? text : null;
    promptTextCache.set(gameId, result);
    return result;
  } catch {
    return null;
  }
}

function resetCopyButton() {
  if (copyResetTimer) {
    clearTimeout(copyResetTimer);
    copyResetTimer = null;
  }
  promptCopyBtn.textContent = 'Copy Prompt';
  promptCopyBtn.classList.remove('is-copied');
}

function closePromptModal() {
  if (promptModalEl.hidden) return;
  activeRequestId += 1;
  promptModalEl.hidden = true;
  document.body.style.overflow = '';
  resetCopyButton();
  activePromptText = '';
  if (activePromptTrigger && typeof activePromptTrigger.focus === 'function') {
    activePromptTrigger.focus({ preventScroll: true });
  }
  activePromptTrigger = null;
}

async function openPromptModal(game, triggerEl) {
  activePromptTrigger = triggerEl || null;
  const reqId = ++activeRequestId;
  activePromptText = '';
  resetCopyButton();

  promptModalTitleEl.textContent = game.title || game.id;
  promptModalAuthorEl.textContent = game.author ? `Oleh ${game.author}` : '';
  promptModalTextEl.textContent = '';
  promptModalTextEl.hidden = true;
  promptModalEmptyEl.textContent = 'Memuat prompt...';
  promptModalEmptyEl.hidden = false;
  promptModalHintEl.hidden = true;
  promptCopyBtn.hidden = true;
  promptModalBodyEl.scrollTop = 0;

  promptModalEl.hidden = false;
  document.body.style.overflow = 'hidden';
  promptCloseBtn.focus({ preventScroll: true });

  const text = await fetchGamePrompt(game.id);
  if (reqId !== activeRequestId || promptModalEl.hidden) return;

  if (text === null) {
    promptModalEmptyEl.textContent = 'Prompt belum dikirim';
    promptModalEmptyEl.hidden = false;
    promptModalTextEl.hidden = true;
    promptModalHintEl.hidden = true;
    promptCopyBtn.hidden = true;
    return;
  }

  activePromptText = text;
  promptModalEmptyEl.hidden = true;
  promptModalTextEl.textContent = text;
  promptModalTextEl.hidden = false;
  promptModalHintEl.hidden = false;
  promptCopyBtn.hidden = false;
  promptModalBodyEl.scrollTop = 0;
}

const SHARE_ICON_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/></svg>';
const CHECK_ICON_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

function copyTextFallback(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

async function handleShareGame(url, button) {
  let copied = false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      copied = false;
    }
  }
  if (!copied) {
    copied = copyTextFallback(url);
  }
  if (!copied) {
    window.prompt('Salin link game ini:', url);
    return;
  }

  button.innerHTML = `${CHECK_ICON_SVG}<span class="share-label">Link tersalin!</span>`;
  button.classList.add('is-copied');
  if (button._shareResetTimer) clearTimeout(button._shareResetTimer);
  button._shareResetTimer = setTimeout(() => {
    button.innerHTML = `${SHARE_ICON_SVG}<span class="share-label">Link tersalin!</span>`;
    button.classList.remove('is-copied');
  }, 2200);
}

async function copyActivePrompt() {
  if (!activePromptText) return;
  let copied = false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(activePromptText);
      copied = true;
    } catch {
      copied = false;
    }
  }
  if (!copied) {
    copied = copyTextFallback(activePromptText);
  }

  if (copied) {
    promptCopyBtn.textContent = 'Tersalin!';
    promptCopyBtn.classList.add('is-copied');
    if (copyResetTimer) clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(resetCopyButton, 2200);
  } else {
    showToast('Gagal menyalin otomatis. Tahan lalu salin teks secara manual.', 'err');
  }
}

promptCloseBtn.addEventListener('click', closePromptModal);
promptDoneBtn.addEventListener('click', closePromptModal);
promptCopyBtn.addEventListener('click', copyActivePrompt);
promptModalEl.addEventListener('click', (e) => {
  if (e.target instanceof HTMLElement && e.target.dataset.closeModal === 'true') {
    closePromptModal();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !promptModalEl.hidden) {
    closePromptModal();
  }
});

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
        <button
          type="button"
          class="share-btn"
          aria-label="Salin link game ${escapeHtml(game.title)}"
          title="Salin link game"
        >${SHARE_ICON_SVG}<span class="share-label">Link tersalin!</span></button>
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
          <button type="button" class="btn btn-prompt">Cek Prompt</button>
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

    const shareBtn = card.querySelector('.share-btn');
    const playLink = card.querySelector('.btn-play');
    const voteBtn = card.querySelector('.btn-vote');
    const promptBtn = card.querySelector('.btn-prompt');

    shareBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleShareGame(safeUrl, shareBtn);
    });
    promptBtn.addEventListener('click', () => openPromptModal(game, promptBtn));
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

/* ──────────────────────────────────────────────────────────────
   Rami Proposal — script.js
   Fetches videos.json → builds gallery cards dynamically
   Staggered cardReveal + hover autoplay
   ────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  const VIDEOS_JSON  = './videos.json';
  const VIDEO_DIR    = './rami-videos/';
  const STAGGER_MS   = 80;
  const BASE_DELAY   = 100;

  const grid    = document.getElementById('video-grid');
  const countEl = document.getElementById('gallery-count');

  async function init() {
    try {
      const res  = await fetch(VIDEOS_JSON);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      renderGallery(data);
    } catch (err) {
      renderError(err.message);
    }
  }

  function renderGallery(videos) {
    if (!videos?.length) { renderError('No videos found.'); return; }

    if (countEl) {
      countEl.innerHTML = `<span>${videos.length}</span> videos curated for you`;
    }

    const frag = document.createDocumentFragment();
    videos.forEach((video, i) => frag.appendChild(buildCard(video, i)));
    grid.appendChild(frag);
  }

  function buildCard(video, index) {
    const card = document.createElement('article');
    card.className = 'video-card';
    card.setAttribute('role', 'listitem');
    card.style.animationDelay = `${BASE_DELAY + index * STAGGER_MS}ms`;

    const src  = VIDEO_DIR + video.filename;
    const ext  = video.filename.split('.').pop().toLowerCase();
    const mime = ext === 'mp4' ? 'video/mp4'
               : ext === 'mov' ? 'video/quicktime'
               : `video/${ext}`;

    // Player wrap
    const wrap = document.createElement('div');
    wrap.className = 'video-card__player-wrap';

    const vid = document.createElement('video');
    vid.setAttribute('controls', '');
    vid.setAttribute('muted', '');
    vid.setAttribute('playsinline', '');
    vid.setAttribute('preload', 'metadata');
    vid.setAttribute('aria-label', video.title);

    const src_el = document.createElement('source');
    src_el.src   = src;
    src_el.type  = mime;
    vid.appendChild(src_el);

    // Placeholder shown if video fails to load
    const placeholder = document.createElement('div');
    placeholder.className = 'video-card__placeholder';
    placeholder.setAttribute('aria-hidden', 'true');
    placeholder.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="12" cy="12" r="10"/>
        <path d="M10 8l6 4-6 4V8z" fill="currentColor" opacity="0.4"/>
      </svg>
      <span>Place video in rami-videos/</span>`;

    vid.addEventListener('error', () => {
      vid.style.display = 'none';
      wrap.appendChild(placeholder);
    });

    wrap.appendChild(vid);

    // Info block
    const info = document.createElement('div');
    info.className = 'video-card__info';
    info.innerHTML = `
      <p class="video-card__index">Video ${String(index + 1).padStart(2, '0')}</p>
      <h2 class="video-card__title">${esc(video.title)}</h2>
      ${video.description ? `<p class="video-card__desc">${esc(video.description)}</p>` : ''}`;

    card.appendChild(wrap);
    card.appendChild(info);

    // Hover autoplay
    let hoverTimer;
    card.addEventListener('mouseenter', () => {
      hoverTimer = setTimeout(() => {
        vid.muted = true;
        vid.play().catch(() => {});
      }, 150);
    });
    card.addEventListener('mouseleave', () => {
      clearTimeout(hoverTimer);
      if (!vid.paused) { vid.pause(); vid.currentTime = 0; }
    });

    // Prevent mouseleave from overriding explicit user clicks on controls
    vid.addEventListener('click', e => e.stopPropagation());

    return card;
  }

  function esc(str) {
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(str));
    return d.innerHTML;
  }

  function renderError(msg) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:5rem 1rem;color:var(--gray-text);">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="1.5" style="margin:0 auto 1.25rem;opacity:0.35;" aria-hidden="true">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="13"/>
          <circle cx="12" cy="16.5" r="0.6" fill="currentColor"/>
        </svg>
        <p style="font-family:var(--font-display);font-size:var(--text-lg);color:var(--light-text);margin-bottom:.5rem;">
          Could not load videos</p>
        <p style="font-size:var(--text-sm);opacity:.6;">${esc(msg)}</p>
        <p style="font-size:var(--text-xs);margin-top:.75rem;opacity:.4;">
          Make sure <code>rami-videos/</code> and <code>videos.json</code> are next to <code>index.html</code>.</p>
      </div>`;
    if (countEl) countEl.textContent = 'Add your videos to the rami-videos/ folder.';
  }

  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', init)
    : init();
})();
/**
 * meditation/meditation.js
 * Entry module for meditation.html:
 *   - Initializes shared site header, footer, and page zoom controls
 *   - Drives the featured guided meditation player, timestamp jump markers,
 *     sadhana resources, optional practice text drawer, and 4-practice library
 */

import '../shared/tailwind-config.js';
import { initSiteChrome } from '../shared/site-chrome.js';
import {
  MEDITATIONS,
  PLAYLISTS,
  buildYouTubeEmbedUrl,
  buildYouTubeThumbnail,
  buildYouTubeWatchUrl,
} from './meditation-data.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** The playlist named by ?p= on meditation-playlist.html (first one as fallback). */
function getActivePlaylist() {
  const id = new URLSearchParams(window.location.search).get('p');
  return PLAYLISTS.find((p) => p.id === id) || PLAYLISTS[0];
}

function getInitialSelection(list) {
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('practice');
  const requestedTime = Number(params.get('t'));
  const found = list.find((m) => m.id === requestedId) || list[0];
  const startSeconds = Number.isFinite(requestedTime) && requestedTime > 0 ? Math.floor(requestedTime) : 0;
  return { meditation: found, startSeconds };
}

function updateQueryString(meditationId, startSeconds = 0) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('practice', meditationId);
    if (startSeconds > 0) {
      url.searchParams.set('t', String(Math.floor(startSeconds)));
    } else {
      url.searchParams.delete('t');
    }
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore history errors on restricted origins
  }
}

function initMeditationPage() {
  const stageEl = document.getElementById('meditation-stage');
  const iframeEl = document.getElementById('med-player-iframe');
  const categoryEl = document.getElementById('med-active-category');
  const languageEl = document.getElementById('med-active-language');
  const durationEl = document.getElementById('med-active-duration');
  const dateEl = document.getElementById('med-active-date');
  const titleEl = document.getElementById('med-active-title');
  const subtitleEl = document.getElementById('med-active-subtitle');
  const markersWrap = document.getElementById('med-markers-wrap');
  const markersList = document.getElementById('med-markers-list');
  const descEl = document.getElementById('med-active-description');
  const resourcesWrap = document.getElementById('med-resources-wrap');
  const resourcesList = document.getElementById('med-resources-list');
  const textWrap = document.getElementById('med-practice-text-wrap');
  const textTitleEl = document.getElementById('med-practice-text-title');
  const textBodyEl = document.getElementById('med-practice-text-body');
  const youtubeLinkEl = document.getElementById('med-youtube-link');
  const copyBtn = document.getElementById('med-copy-link');
  const copyLabelEl = document.getElementById('med-copy-link-label');
  const libraryGrid = document.getElementById('med-library-grid');

  if (!stageEl || !iframeEl || !libraryGrid) return;

  // Fill the banner and picture from the playlist, and limit the videos to it.
  const playlist = getActivePlaylist();
  const list = playlist.items.map((id) => MEDITATIONS.find((m) => m.id === id)).filter(Boolean);
  document.title = `${playlist.title} | Meditate | Khenchen Konchog Gyaltshen Rinpoche`;
  const setText = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  setText('pl-title', playlist.title);
  setText('pl-crumb', playlist.title);
  setText('pl-description', playlist.description);
  const imgEl = document.getElementById('pl-image');
  if (imgEl) imgEl.src = playlist.image;

  let activeMeditation = list[0];
  let activeStartSeconds = 0;
  let copyResetTimer = null;

  function renderMarkers(meditation, currentStart) {
    if (!meditation.markers || !meditation.markers.length) {
      markersWrap.hidden = true;
      markersList.innerHTML = '';
      return;
    }

    markersWrap.hidden = false;
    markersList.innerHTML = meditation.markers
      .map((marker) => {
        const isActive = marker.seconds === currentStart;
        return `
          <button type="button" data-marker-seconds="${marker.seconds}"
            aria-pressed="${String(isActive)}"
            class="med-marker-btn${isActive ? ' is-active' : ''}">
            <span class="material-symbols-outlined text-[17px] leading-none" aria-hidden="true">play_arrow</span>
            <span>${escapeHtml(marker.label)}</span>
            <span class="med-marker-time">${escapeHtml(marker.timeLabel)}</span>
          </button>`;
      })
      .join('');
  }

  function renderResources(meditation) {
    if (!meditation.resources || !meditation.resources.length) {
      resourcesWrap.hidden = true;
      resourcesList.innerHTML = '';
      return;
    }

    resourcesWrap.hidden = false;
    resourcesList.innerHTML = meditation.resources
      .map(
        (res) => `
          <li>
            <a href="${escapeHtml(res.url)}" target="_blank" rel="noopener noreferrer"
              class="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#7C0F2E] hover:text-[#5B0820] underline underline-offset-4 decoration-[#7C0F2E]/40 hover:decoration-[#7C0F2E] font-medium transition-colors">
              <span>${escapeHtml(res.label)}</span>
              <span class="material-symbols-outlined text-[15px] leading-none" aria-hidden="true">open_in_new</span>
            </a>
            ${res.note ? `<span class="text-[#6B5A4C] text-[14px] ml-1.5">(${escapeHtml(res.note)})</span>` : ''}
          </li>`
      )
      .join('');
  }

  function renderPracticeText(meditation) {
    if (!meditation.practiceText) {
      textWrap.hidden = true;
      textTitleEl.textContent = '';
      textBodyEl.textContent = '';
      return;
    }

    textWrap.hidden = false;
    textTitleEl.textContent = meditation.practiceText.heading || 'Practice Text';
    textBodyEl.textContent = meditation.practiceText.body || '';
  }

  function renderLibrary() {
    libraryGrid.innerHTML = list.map((item) => {
      const isActive = item.id === activeMeditation.id;
      const thumbUrl = buildYouTubeThumbnail(item.youtubeId);
      const markerHint =
        item.markers && item.markers.length
          ? `<span class="inline-flex items-center gap-1 text-[12px] font-medium text-[#7C0F2E] mt-2">
               <span class="material-symbols-outlined text-[15px] leading-none" aria-hidden="true">schedule</span>
               <span>Guided practice begins at ${escapeHtml(item.markers[item.markers.length - 1].timeLabel)}</span>
             </span>`
          : '';

      return `
        <button type="button" data-select-meditation="${escapeHtml(item.id)}"
          aria-pressed="${String(isActive)}"
          class="med-card${isActive ? ' is-active' : ''}">
          <div class="med-card-thumb">
            <img src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(item.title)}" loading="lazy" />
            <div class="med-card-play" aria-hidden="true">
              <span class="med-card-play-badge">
                <span class="material-symbols-outlined text-[24px] leading-none">
                  ${isActive ? 'graphic_eq' : 'play_arrow'}
                </span>
              </span>
            </div>
            ${isActive ? '<span class="med-card-status">Selected</span>' : ''}
            <span class="med-card-duration">${escapeHtml(item.duration)}</span>
          </div>

          <div class="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-3">
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="font-label-md text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8C5300]">
                  ${escapeHtml(item.category)}
                </span>
                <span aria-hidden="true" class="text-[#C8B99F]">&middot;</span>
                <span class="font-label-md text-[11px] font-medium tracking-[0.06em] uppercase text-[#6B5A4C]">
                  ${escapeHtml(item.language)}
                </span>
              </div>
              <h3 class="font-headline-sm text-[20px] sm:text-[21px] font-semibold text-[#2A1700] leading-snug mb-2">
                ${escapeHtml(item.title)}
              </h3>
              <p class="font-body-md text-[16px] text-[#4E4239] leading-relaxed">
                ${escapeHtml(item.summary)}
              </p>
              ${markerHint}
            </div>

            <div class="pt-3 border-t border-[#ECE4D5] flex items-center justify-between text-[12px] font-label-md font-semibold uppercase tracking-[0.12em] ${
              isActive ? 'text-[#7C0F2E]' : 'text-[#5A3A0E]'
            }">
              <span>${isActive ? 'Now in the Player' : 'Open in Player'}</span>
              <span class="material-symbols-outlined text-[16px] leading-none" aria-hidden="true">
                ${isActive ? 'check_circle' : 'arrow_downward'}
              </span>
            </div>
          </div>
        </button>`;
    }).join('');
  }

  function selectMeditation(meditation, { startSeconds = 0, autoplay = false, scrollToPlayer = false, syncUrl = true } = {}) {
    activeMeditation = meditation;
    activeStartSeconds = startSeconds;

    iframeEl.src = buildYouTubeEmbedUrl(meditation.youtubeId, { startSeconds, autoplay });
    iframeEl.title = `${meditation.title} — Khenchen Konchog Gyaltshen Rinpoche`;

    categoryEl.textContent = meditation.category;
    languageEl.textContent = meditation.language;
    durationEl.textContent = meditation.duration;
    if (meditation.date) {
      dateEl.hidden = false;
      dateEl.textContent = meditation.date;
    } else {
      dateEl.hidden = true;
      dateEl.textContent = '';
    }

    titleEl.textContent = meditation.title;
    subtitleEl.textContent = meditation.subtitle;

    descEl.innerHTML = meditation.description.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    youtubeLinkEl.href = buildYouTubeWatchUrl(meditation.youtubeId, startSeconds);

    renderMarkers(meditation, startSeconds);
    renderResources(meditation);
    renderPracticeText(meditation);
    renderLibrary();

    if (syncUrl) {
      updateQueryString(meditation.id, startSeconds);
    }

    if (scrollToPlayer) {
      stageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  markersList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-marker-seconds]');
    if (!btn) return;
    const seconds = Number(btn.dataset.markerSeconds) || 0;
    selectMeditation(activeMeditation, { startSeconds: seconds, autoplay: true, syncUrl: true });
  });

  libraryGrid.addEventListener('click', (e) => {
    const card = e.target.closest('[data-select-meditation]');
    if (!card) return;
    const chosen = list.find((m) => m.id === card.dataset.selectMeditation);
    if (!chosen) return;
    selectMeditation(chosen, { startSeconds: 0, autoplay: false, scrollToPlayer: true, syncUrl: true });
  });

  if (copyBtn && copyLabelEl) {
    copyBtn.addEventListener('click', async () => {
      const shareUrl = window.location.href;
      try {
        await navigator.clipboard.writeText(shareUrl);
        copyLabelEl.textContent = 'Link Copied';
      } catch {
        copyLabelEl.textContent = 'Copy URL from Address Bar';
      }
      if (copyResetTimer) window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        copyLabelEl.textContent = 'Share Practice';
      }, 2200);
    });
  }

  const initial = getInitialSelection(list);
  selectMeditation(initial.meditation, {
    startSeconds: initial.startSeconds,
    autoplay: false,
    syncUrl: false,
  });
}

if (typeof document !== 'undefined') {
  initSiteChrome({ root: '.', currentPage: 'meditation.html' });
  initMeditationHeroStage();
  renderPlaylistCards();
  initMeditationPage();
}

/** Meditate page: one card per playlist (picture, title, description). */
function renderPlaylistCards() {
  const wrap = document.getElementById('med-playlists');
  if (!wrap) return;
  wrap.innerHTML = PLAYLISTS.map((p) => `
    <a href="meditation-playlist.html?p=${encodeURIComponent(p.id)}" class="med-playlist-card">
      <div class="med-playlist-card-img">
        <img src="${escapeHtml(p.image)}" alt="" loading="lazy" />
      </div>
      <div class="med-playlist-card-body">
        <h3 class="med-playlist-card-title">${escapeHtml(p.title)}</h3>
        <p class="med-playlist-card-text">${escapeHtml(p.description)}</p>
        <span class="med-playlist-card-cta">
          <span>${p.items.length} video${p.items.length === 1 ? '' : 's'} · Open playlist</span>
          <span class="material-symbols-outlined text-[18px] leading-none" aria-hidden="true">arrow_forward</span>
        </span>
      </div>
    </a>`).join('');
}

function initMeditationHeroStage() {
  const stageEl = document.querySelector('[data-med-hero-stage]');
  if (!stageEl) return;

  const bodhgayaView = stageEl.querySelector('[data-med-hero-view="bodhgaya"]');
  const siddharthaView = stageEl.querySelector('[data-med-hero-view="siddhartha"]');
  const toggleBtn = document.getElementById('med-hero-view-toggle');
  const toggleLabel = document.getElementById('med-hero-view-toggle-label');

  // Tell the CSS how far down the page the hero starts (site header + yellow
  // banner, which vary by screen size) so the Bodh Gaya photo can fill the rest
  // of the first screen. See .med-hero-photo in meditation.css.
  const syncHeroTop = () => {
    const top = Math.round(stageEl.getBoundingClientRect().top + window.scrollY);
    stageEl.style.setProperty('--med-hero-top', `${top}px`);
  };
  syncHeroTop();
  window.addEventListener('resize', syncHeroTop, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeroTop);

  // Initialize 4-panel Siddhartha strip / carousel logic
  let refreshGalleryLayout = () => {};
  if (siddharthaView) {
    const slides = Array.from(siddharthaView.querySelectorAll('[data-med-hero-slide]'));
    const dots = Array.from(siddharthaView.querySelectorAll('[data-med-hero-dot]'));
    const MIN_PANEL_ASPECT = 9 / 16;
    const MIN_STRIP_HEIGHT = 360;
    const MIN_STRIP_WIDTH = MIN_STRIP_HEIGHT * slides.length * MIN_PANEL_ASPECT; // 810px
    const INTERVAL_MS = 5000;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let activeIndex = 0;
    let timerId = null;
    let isPaused = false;

    function setActiveSlide(index) {
      activeIndex = ((index % slides.length) + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const isActive = i === activeIndex;
        slide.classList.toggle('is-active', isActive);
        slide.setAttribute(
          'aria-hidden',
          siddharthaView.dataset.mode === 'carousel' ? String(!isActive) : 'false'
        );
      });
      dots.forEach((dot, i) => {
        const isActive = i === activeIndex;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-current', isActive ? 'true' : 'false');
      });
    }

    function stopCarousel() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    function startCarousel() {
      stopCarousel();
      if (
        prefersReducedMotion ||
        isPaused ||
        siddharthaView.hidden ||
        siddharthaView.dataset.mode !== 'carousel'
      ) {
        return;
      }
      timerId = window.setInterval(() => {
        setActiveSlide(activeIndex + 1);
      }, INTERVAL_MS);
    }

    refreshGalleryLayout = () => {
      if (siddharthaView.hidden) {
        stopCarousel();
        return;
      }
      const width = siddharthaView.clientWidth;
      if (!width) return;

      const nextMode = width >= MIN_STRIP_WIDTH ? 'strip' : 'carousel';
      if (siddharthaView.dataset.mode !== nextMode) {
        siddharthaView.dataset.mode = nextMode;
        setActiveSlide(activeIndex);
      }

      if (nextMode === 'carousel') {
        startCarousel();
      } else {
        stopCarousel();
      }
    };

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        setActiveSlide(i);
        startCarousel();
      });
    });

    siddharthaView.addEventListener('mouseenter', () => {
      isPaused = true;
      stopCarousel();
    });

    siddharthaView.addEventListener('mouseleave', () => {
      isPaused = false;
      startCarousel();
    });

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => refreshGalleryLayout());
      observer.observe(siddharthaView);
    } else {
      window.addEventListener('resize', refreshGalleryLayout);
    }
  }

  function setHeroView(view) {
    const showSiddhartha = view === 'siddhartha';
    stageEl.dataset.activeView = showSiddhartha ? 'siddhartha' : 'bodhgaya';
    if (bodhgayaView) bodhgayaView.hidden = showSiddhartha;
    if (siddharthaView) siddharthaView.hidden = !showSiddhartha;
    if (toggleLabel) {
      toggleLabel.textContent = showSiddhartha ? 'View: Bodh Gaya' : 'View: Four Stages';
    }
    refreshGalleryLayout();
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = stageEl.dataset.activeView === 'bodhgaya' ? 'siddhartha' : 'bodhgaya';
      setHeroView(next);
    });
  }
}

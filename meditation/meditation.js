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

const CREDIT_LINK_CLASS =
  'underline decoration-[#6B5A4C]/45 underline-offset-2 hover:text-[#7C0F2E] hover:decoration-[#7C0F2E] transition-colors';

/** A playlist picture's attribution (`imageCredit`) as HTML: text, then the optional licence link, note and source link. */
function imageCreditHtml(credit) {
  const link = (url, label) =>
    `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="${CREDIT_LINK_CLASS}">${escapeHtml(label)}</a>`;
  const note = credit.note
    ? ` <span${credit.noteLang ? ` lang="${escapeHtml(credit.noteLang)}"` : ''}>${escapeHtml(credit.note)}</span>`
    : '';
  const license = credit.licenseUrl ? ` ${link(credit.licenseUrl, credit.licenseLabel)}.` : '';
  const source = credit.sourceUrl ? ` Source: ${link(credit.sourceUrl, credit.sourceLabel)}.` : '';
  return `${escapeHtml(credit.text)}${license}${note}${source}`;
}

/** The playlist named by ?p= on meditation-playlist.html, or null if there is none. */
function getActivePlaylist() {
  const id = new URLSearchParams(window.location.search).get('p');
  return PLAYLISTS.find((p) => p.id === id) || null;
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
  const positionEl = document.getElementById('med-active-position');
  const queueCountEl = document.getElementById('med-queue-count');
  const titleEl = document.getElementById('med-active-title');
  const subtitleEl = document.getElementById('med-active-subtitle');
  const markersWrap = document.getElementById('med-markers-wrap');
  const markersList = document.getElementById('med-markers-list');
  const descEl = document.getElementById('med-active-description');
  const resourcesWrap = document.getElementById('med-resources-wrap');
  const resourcesList = document.getElementById('med-resources-list');
  const videosWrap = document.getElementById('med-videos-wrap');
  const videosList = document.getElementById('med-videos-list');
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
  // A missing or unknown playlist (e.g. an old link to one that was removed):
  // back to the Meditate page rather than showing some other playlist.
  if (!playlist) {
    window.location.replace('meditation.html');
    return;
  }
  const list = playlist.items.map((id) => MEDITATIONS.find((m) => m.id === id)).filter(Boolean);
  document.title = `${playlist.title} | Meditate | Khenchen Konchog Gyaltshen Rinpoche`;
  const setText = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  setText('pl-title', playlist.title);
  setText('pl-crumb', playlist.title);
  setText('pl-subtitle', playlist.subtitle || '');
  const plSubtitleEl = document.getElementById('pl-subtitle');
  if (plSubtitleEl) plSubtitleEl.hidden = !playlist.subtitle;
  // A practice inside another playlist: its parent goes in the breadcrumb.
  const parent = playlist.parent && PLAYLISTS.find((p) => p.id === playlist.parent);
  const parentCrumbEl = document.getElementById('pl-parent-crumb');
  if (parent && parentCrumbEl) {
    parentCrumbEl.href = `meditation-playlist.html?p=${encodeURIComponent(parent.id)}`;
    parentCrumbEl.textContent = parent.title;
    parentCrumbEl.hidden = false;
    document.getElementById('pl-parent-crumb-sep').hidden = false;
  }
  setText('pl-description', playlist.description);
  const plDescEl = document.getElementById('pl-description');
  if (plDescEl) plDescEl.hidden = !playlist.description;
  const introEl = document.getElementById('pl-intro');
  if (introEl && playlist.intro && playlist.intro.paragraphs?.length) {
    setText('pl-intro-heading', playlist.intro.heading || 'Brief Introduction');
    document.getElementById('pl-intro-body').innerHTML = playlist.intro.paragraphs
      .map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    introEl.hidden = false;
  }
  const plLinksEl = document.getElementById('pl-links');
  if (plLinksEl && playlist.links?.length) {
    plLinksEl.innerHTML = playlist.links.map((res) => `
      <li>
        <a href="${escapeHtml(res.url)}" target="_blank" rel="noopener noreferrer"
          class="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#7C0F2E] hover:text-[#5B0820] underline underline-offset-4 decoration-[#7C0F2E]/40 hover:decoration-[#7C0F2E] font-medium transition-colors">
          <span>${escapeHtml(res.label)}</span>
          <span class="material-symbols-outlined text-[15px] leading-none" aria-hidden="true">open_in_new</span>
        </a>
        ${res.note ? `<span class="text-[#6B5A4C] text-[14px] ml-1.5">(${escapeHtml(res.note)})</span>` : ''}
      </li>`).join('');
    plLinksEl.hidden = false;
  }
  const practicesEl = document.getElementById('pl-practices');
  if (practicesEl && playlist.practices?.length) {
    const listEl = document.getElementById('pl-practices-list');
    listEl.innerHTML = playlist.practices
      .map((id) => PLAYLISTS.find((p) => p.id === id)).filter(Boolean)
      .map(playlistCardHtml).join('');
    startCardCarousels(listEl);
    practicesEl.hidden = false;
  }
  const imgEl = document.getElementById('pl-image');
  if (imgEl && playlist.imageAlt) imgEl.alt = playlist.imageAlt;
  const creditEl = document.getElementById('pl-image-credit');
  if (creditEl && playlist.imageCredit) {
    creditEl.querySelector('p').innerHTML = imageCreditHtml(playlist.imageCredit);
    creditEl.hidden = false;
  }
  if (imgEl && playlist.bannerImages?.length > 1) {
    initBannerCarousel(imgEl.closest('.med-playlist-photo'), playlist);
  } else if (imgEl) {
    const bannerSrc = playlist.bannerImage || playlist.image;
    imgEl.src = bannerSrc;
    const photoEl = imgEl.closest('.med-playlist-photo');
    if (playlist.imageFit === 'contain' && photoEl) {
      photoEl.classList.add('is-contain');
      // Absolute URL: a relative url() in a custom property resolves against the stylesheet.
      photoEl.style.setProperty('--pl-photo', `url("${new URL(bannerSrc, document.baseURI).href}")`);
      if (playlist.bannerAspect) photoEl.style.setProperty('--pl-aspect', String(playlist.bannerAspect));
    }
  }

  // A playlist without videos yet (opened by its address): no player to show.
  if (!list.length) {
    stageEl.hidden = true;
    return;
  }

  /*
   * Player control. Once the YouTube IFrame API is ready, videos are loaded
   * through it. While a passage (a marker with an end time) is selected, the
   * first press of play, on the video itself or on a button, starts at the
   * passage, and playback pauses when it reaches the passage's end. After that
   * first play people may seek anywhere they like.
   */
  let ytPlayer = null;
  let ytReady = false;
  // { videoId, start, end, started, stopped, last } while a passage is selected
  let passage = null;
  let passageTimer = null;

  function watchPassageEnd() {
    if (!ytReady || !passage) return;
    const t = ytPlayer.getCurrentTime();
    // Pause once when playback runs from inside the passage up to its end;
    // jumping past the end by seeking is left alone.
    if (!passage.stopped && passage.last >= passage.start - 1 && passage.last < passage.end && t >= passage.end) {
      passage.stopped = true;
      ytPlayer.pauseVideo();
    }
    passage.last = t;
  }

  function playInPlayer(videoId, { startSeconds = 0, endSeconds = 0, autoplay = false } = {}) {
    passage = endSeconds > startSeconds
      ? { videoId, start: startSeconds, end: endSeconds, started: false, stopped: false, last: startSeconds }
      : null;
    if (ytReady) {
      // No endSeconds here: the end is handled by watchPassageEnd so that
      // people can still seek past it after the first play.
      const opts = { videoId, startSeconds };
      if (autoplay) ytPlayer.loadVideoById(opts);
      else ytPlayer.cueVideoById(opts);
      return;
    }
    iframeEl.src = buildYouTubeEmbedUrl(videoId, { startSeconds, endSeconds, autoplay });
  }

  function initPlayerControl() {
    const create = () => {
      ytPlayer = new window.YT.Player(iframeEl, {
        events: {
          onReady: () => {
            ytReady = true;
            // The page first loaded the video with an end time in its address;
            // cue it again without one (unless it is already playing).
            const state = ytPlayer.getPlayerState();
            if (passage && state !== window.YT.PlayerState.PLAYING && state !== window.YT.PlayerState.BUFFERING) {
              ytPlayer.cueVideoById({ videoId: passage.videoId, startSeconds: passage.start });
            }
          },
          onStateChange: (e) => {
            window.clearInterval(passageTimer);
            passageTimer = null;
            if (!passage || e.data !== window.YT.PlayerState.PLAYING) return;
            if (!passage.started) {
              passage.started = true;
              const t = ytPlayer.getCurrentTime();
              if (t < passage.start - 1.5 || t > passage.end) ytPlayer.seekTo(passage.start, true);
              passage.last = passage.start;
            }
            passageTimer = window.setInterval(watchPassageEnd, 400);
          },
        },
      });
    };
    if (window.YT && window.YT.Player) { create(); return; }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previous === 'function') previous();
      create();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }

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
        const isActive = (marker.video || meditation.id) === meditation.id && marker.seconds === currentStart;
        return `
          <button type="button" data-marker-seconds="${marker.seconds}"${marker.video ? ` data-marker-video="${escapeHtml(marker.video)}"` : ''}
            aria-pressed="${String(isActive)}"
            class="med-marker-btn${isActive ? ' is-active' : ''}">
            <span class="material-symbols-outlined text-[17px] leading-none" aria-hidden="true">play_arrow</span>
            <span>${escapeHtml(marker.label)}</span>
            <span class="med-marker-time">${escapeHtml(marker.endLabel ? `${marker.timeLabel}–${marker.endLabel}` : marker.timeLabel)}</span>
          </button>`;
      })
      .join('');
  }

  /** Links on YouTube go under "Related teachings on YouTube"; the rest under "Texts & downloads". */
  function renderResources(meditation) {
    const all = meditation.resources || [];
    const isYouTube = (url) => /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(url);
    fillLinks(videosWrap, videosList, all.filter((r) => isYouTube(r.url)), { showNote: false });
    fillLinks(resourcesWrap, resourcesList, all.filter((r) => !isYouTube(r.url)), { showNote: true });
  }

  function fillLinks(wrap, listEl, links, { showNote }) {
    if (!wrap || !listEl) return;
    wrap.hidden = links.length === 0;
    listEl.innerHTML = links
      .map(
        (res) => `
          <li>
            <a href="${escapeHtml(res.url)}" target="_blank" rel="noopener noreferrer"
              class="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#7C0F2E] hover:text-[#5B0820] underline underline-offset-4 decoration-[#7C0F2E]/40 hover:decoration-[#7C0F2E] font-medium transition-colors">
              <span>${escapeHtml(res.label)}</span>
              <span class="material-symbols-outlined text-[15px] leading-none" aria-hidden="true">open_in_new</span>
            </a>
            ${showNote && res.note ? `<span class="text-[#6B5A4C] text-[14px] ml-1.5">(${escapeHtml(res.note)})</span>` : ''}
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

  /** Numbered list of the playlist's videos; the one in the player is marked. */
  function renderLibrary() {
    libraryGrid.innerHTML = list.map((item, i) => {
      const isActive = item.id === activeMeditation.id;
      const hasGuidedPart = !item.passageOnly && (item.markers || []).length > 1;
      const note = isActive
        ? `<span class="med-queue-note is-playing">
             <span class="material-symbols-outlined text-[15px] leading-none" aria-hidden="true">graphic_eq</span>
             <span>In the player</span>
           </span>`
        : item.passageOnly
          ? `<span class="med-queue-note">
               <span class="material-symbols-outlined text-[15px] leading-none" aria-hidden="true">self_improvement</span>
               <span>Guided meditation</span>
             </span>`
        : hasGuidedPart
          ? `<span class="med-queue-note">
               <span class="material-symbols-outlined text-[15px] leading-none" aria-hidden="true">self_improvement</span>
               <span>Includes a guided meditation</span>
             </span>`
          : '';
      return `
        <li>
          <button type="button" data-select-meditation="${escapeHtml(item.id)}"
            ${isActive ? 'aria-current="true"' : ''}
            class="med-queue-item${isActive ? ' is-active' : ''}">
            <span class="med-queue-num" aria-hidden="true">${i + 1}</span>
            <span class="med-queue-thumb">
              <img src="${escapeHtml(buildYouTubeThumbnail(item.youtubeId))}" alt="" loading="lazy" />
              <span class="med-queue-dur">${escapeHtml(item.duration)}</span>
            </span>
            <span class="med-queue-text">
              <span class="med-queue-title">${escapeHtml(item.title)}</span>
              ${note}
            </span>
          </button>
        </li>`;
    }).join('');
  }

  function selectMeditation(meditation, { startSeconds = 0, autoplay = false, scrollToPlayer = false, syncUrl = true } = {}) {
    // Markers that play this video (a marker with `video` may open another one).
    const ownMarkers = (meditation.markers || []).filter((m) => !m.video || m.video === meditation.id);
    // A video marked `passageOnly` always opens on its (first) marked passage.
    if (meditation.passageOnly && ownMarkers.length && !startSeconds) {
      startSeconds = ownMarkers[0].seconds;
    }
    activeMeditation = meditation;
    activeStartSeconds = startSeconds;

    // A marker with an end time plays only its passage (also when opened from a shared ?t= link).
    const marker = ownMarkers.find((m) => m.seconds === startSeconds);
    const endSeconds = marker && marker.endSeconds ? marker.endSeconds : 0;
    playInPlayer(meditation.youtubeId, { startSeconds, endSeconds, autoplay });
    iframeEl.title = `${meditation.title} — Khenchen Konchog Gyaltshen Rinpoche`;

    if (positionEl) {
      positionEl.textContent = list.length > 1
        ? `Video ${list.indexOf(meditation) + 1} of ${list.length}`
        : 'Now playing';
    }

    titleEl.textContent = meditation.title;
    subtitleEl.textContent = meditation.subtitle;

    // A paragraph with line breaks is a verse (a prayer): its lines are kept.
    descEl.innerHTML = meditation.description
      .map((p) => `<p${p.includes('\n') ? ' class="med-verse"' : ''}>${escapeHtml(p)}</p>`)
      .join('');
    youtubeLinkEl.href = buildYouTubeWatchUrl(meditation.youtubeId, startSeconds);

    renderMarkers(meditation, startSeconds);
    renderResources(meditation);
    renderPracticeText(meditation);
    renderLibrary();

    if (syncUrl) {
      updateQueryString(meditation.id, startSeconds);
    }

    // Bring the player into view only when it is not already on screen.
    if (scrollToPlayer) {
      const top = iframeEl.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.4) {
        stageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  markersList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-marker-seconds]');
    if (!btn) return;
    const seconds = Number(btn.dataset.markerSeconds) || 0;
    // A marker may open another video of the playlist (`video` in the data).
    const target = (btn.dataset.markerVideo && list.find((m) => m.id === btn.dataset.markerVideo)) || activeMeditation;
    selectMeditation(target, { startSeconds: seconds, autoplay: true, syncUrl: true });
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
        copyLabelEl.textContent = 'Share this video';
      }, 2200);
    });
  }

  if (queueCountEl) queueCountEl.textContent = `${list.length} video${list.length === 1 ? '' : 's'} · choose one to play it`;

  const initial = getInitialSelection(list);
  selectMeditation(initial.meditation, {
    startSeconds: initial.startSeconds,
    autoplay: false,
    syncUrl: false,
  });
  initPlayerControl();
}

if (typeof document !== 'undefined') {
  // Playlist and practice pages are not meditation.html itself, so the header's
  // Meditate link must lead back to it (on meditation.html it stays '#').
  const onPlaylistPage = document.body.hasAttribute('data-playlist-page');
  initSiteChrome({ root: '.', currentPage: onPlaylistPage ? 'meditation-playlist.html' : 'meditation.html' });
  initMeditationHeroStage();
  renderPlaylistCards();
  initMeditationPage();
}

/** Meditate page: one card per playlist (picture, title, description). */
function renderPlaylistCards() {
  const wrap = document.getElementById('med-playlists');
  if (!wrap) return;
  // Practices inside another playlist (`listed: false`) appear on its page instead.
  wrap.innerHTML = PLAYLISTS.filter((p) => p.listed !== false).map(playlistCardHtml).join('');
  startCardCarousels(wrap);

  // Attributions for playlist pictures that need one, under the page's other image credits.
  const creditsEl = document.getElementById('med-image-credits');
  if (creditsEl) {
    creditsEl.insertAdjacentHTML('beforeend', PLAYLISTS.filter((p) => p.imageCredit).map((p) => `
      <p class="mt-2 font-body-md text-[13px] sm:text-[14px] leading-relaxed text-[#6B5A4C]">
        ${escapeHtml(p.title)} picture: ${imageCreditHtml(p.imageCredit)}
      </p>`).join(''));
  }
}

/** One playlist (or practice) card: picture, title, optional subtitle, description, link. */
function playlistCardHtml(p) {
  const ready = p.items.length > 0;
  // A playlist with an introduction opens even before it has videos.
  const opens = ready || Boolean(p.intro?.paragraphs?.length || p.practices?.length);
  const tag = opens ? 'a' : 'div';
  const href = opens ? ` href="meditation-playlist.html?p=${encodeURIComponent(p.id)}"` : '';
  const arrow = '<span class="material-symbols-outlined text-[18px] leading-none" aria-hidden="true">arrow_forward</span>';
  const practiceCount = p.practices?.length || 0;
  const cta = ready
    ? `<span>${p.items.length} video${p.items.length === 1 ? '' : 's'} · Open ${p.parent ? 'practice' : 'playlist'}</span>${arrow}`
    : practiceCount
      ? `<span>${practiceCount} practice${practiceCount === 1 ? '' : 's'} · Open</span>${arrow}`
      : opens ? `<span>Videos coming soon · Read more</span>${arrow}` : '<span>Coming soon</span>';
  return `
  <${tag}${href} class="med-playlist-card${opens ? '' : ' is-upcoming'}">
    <div class="med-playlist-card-img${p.bannerImages?.length > 1 ? ' is-carousel' : ''}${p.cardImageFit === 'contain' ? ' is-contain' : ''}">
      ${p.bannerImages?.length > 1
        ? p.bannerImages.map((img, i) => `<img src="${escapeHtml(img.src)}" alt="" loading="lazy"${i === 0 ? ' class="is-active"' : ''} />`).join('')
        : `<img src="${escapeHtml(p.image)}" alt="" loading="lazy" />`}
    </div>
    <div class="med-playlist-card-body">
      <h3 class="med-playlist-card-title">${escapeHtml(p.title)}</h3>
      ${p.subtitle ? `<p class="med-playlist-card-subtitle">${escapeHtml(p.subtitle)}</p>` : ''}
      ${p.description ? `<p class="med-playlist-card-text">${escapeHtml(p.description)}</p>` : ''}
      <span class="med-playlist-card-cta">${cta}</span>
    </div>
  </${tag}>`;
}

/** Cards with several pictures fade from one to the next (no controls: the card is a link). */
function startCardCarousels(wrap) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  wrap.querySelectorAll('.med-playlist-card-img.is-carousel').forEach((box) => {
    const imgs = [...box.querySelectorAll('img')];
    let current = 0;
    window.setInterval(() => {
      imgs[current].classList.remove('is-active');
      current = (current + 1) % imgs.length;
      imgs[current].classList.add('is-active');
    }, 6000);
  });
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

/**
 * Playlist page: the pictures in `bannerImages` take turns below the banner,
 * each shown whole over a blurred copy of itself, with dots to choose one.
 */
function initBannerCarousel(photoEl, playlist) {
  if (!photoEl) return;
  const images = playlist.bannerImages;
  const abs = (src) => new URL(src, document.baseURI).href;
  photoEl.classList.add('is-contain', 'is-carousel');
  photoEl.setAttribute('aria-roledescription', 'carousel');
  if (playlist.bannerAspect) photoEl.style.setProperty('--pl-aspect', String(playlist.bannerAspect));
  photoEl.innerHTML = `
    ${images.map((img, i) => `
      <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt || '')}"
        class="med-hero-photo-img med-pl-slide${i === 0 ? ' is-active' : ''}"
        decoding="async" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} />`).join('')}
    <div role="group" aria-label="Choose a picture" class="med-hero-dots med-pl-dots">
      ${images.map((_, i) => `
        <button type="button" class="med-hero-dot${i === 0 ? ' is-active' : ''}" data-pl-dot="${i}"
          aria-label="Show picture ${i + 1} of ${images.length}" aria-current="${i === 0}"></button>`).join('')}
    </div>`;

  const slides = [...photoEl.querySelectorAll('.med-pl-slide')];
  const dots = [...photoEl.querySelectorAll('[data-pl-dot]')];
  let current = 0;
  let timer = null;

  function show(index) {
    current = (index + images.length) % images.length;
    slides.forEach((el, i) => el.classList.toggle('is-active', i === current));
    dots.forEach((el, i) => {
      el.classList.toggle('is-active', i === current);
      el.setAttribute('aria-current', String(i === current));
    });
    photoEl.style.setProperty('--pl-photo', `url("${abs(images[current].src)}")`);
  }

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function start() {
    if (reduceMotion || timer) return;
    timer = window.setInterval(() => show(current + 1), 6000);
  }
  function stop() {
    window.clearInterval(timer);
    timer = null;
  }

  photoEl.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-pl-dot]');
    if (!dot) return;
    stop();
    show(Number(dot.dataset.plDot));
    start();
  });
  photoEl.addEventListener('mouseenter', stop);
  photoEl.addEventListener('mouseleave', start);
  photoEl.addEventListener('focusin', stop);
  photoEl.addEventListener('focusout', start);

  show(0);
  start();
}

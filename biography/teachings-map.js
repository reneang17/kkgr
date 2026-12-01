/**
 * biography/teachings-map.js
 * Minimalist, contemplative interactive World Map of Teachings for biography.html:
 *   - Offline Natural Earth SVG world map styled in the biography's archival palette
 *   - Region focus switcher (World · Americas · Europe · Asia & Oceania)
 *   - Hover / keyboard-focus tooltip with location summary
 *   - Accessible photo viewer modal with closing × button, event filtering,
 *     keyboard/swipe navigation, and uncropped display for photos of any size/ratio
 */

import { WORLD_COUNTRY_PATHS, WORLD_MAP_VIEWBOX, projectLonLat } from './world-map-paths.js';
import { MAP_REGIONS, TEACHING_LOCATIONS, buildTeachingPhotoSrc } from './teachings-map-data.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Flattens all events of a teaching location into an ordered list of photo items,
 * retaining each photo's parent event metadata.
 *
 * @param {typeof TEACHING_LOCATIONS[number]} location
 */
export function flattenLocationPhotos(location) {
  const items = [];
  location.events.forEach((event, eventIndex) => {
    event.photos.forEach((filename) => {
      items.push({
        filename,
        src: buildTeachingPhotoSrc(filename),
        eventIndex,
        teaching: event.teaching || '',
        venue: event.venue || '',
        year: event.year || '',
      });
    });
  });
  return items;
}

/**
 * Formats a concise human-readable photo count label.
 *
 * @param {number} count
 * @returns {string}
 */
function formatPhotoCount(count) {
  return count === 1 ? '1 photograph' : `${count} photographs`;
}

/**
 * Builds the flat directory list grouped by region (collapsed by default below the map).
 */
function buildDirectoryMarkup(locations) {
  const groups = [
    { id: 'americas', title: 'Americas' },
    { id: 'europe', title: 'Europe' },
    { id: 'asia-oceania', title: 'Asia & Oceania' },
  ];

  return groups
    .map((group) => {
      const entries = locations
        .filter((loc) => loc.region === group.id)
        .map((loc) => {
          const total = loc.events.reduce((sum, ev) => sum + ev.photos.length, 0);
          const meta = loc.years ? `${loc.years} · ${total}` : `${total}`;
          return `
            <li>
              <button type="button" data-map-dir-location="${escapeHtml(loc.id)}"
                class="bio-map-dir-btn">
                <span class="bio-map-dir-city">${escapeHtml(loc.city)}</span>
                <span class="bio-map-dir-sub">${escapeHtml(loc.country)}${meta ? ` · ${escapeHtml(meta)}` : ''}</span>
              </button>
            </li>`;
        })
        .join('');

      return `
        <div class="bio-map-dir-group">
          <p class="bio-eyebrow mb-3">${escapeHtml(group.title)}</p>
          <ul class="bio-map-dir-list">${entries}</ul>
        </div>`;
    })
    .join('');
}

/**
 * Creates the reusable Photo Viewer modal dialog in `document.body` and returns its controller.
 */
function createPhotoViewerModal() {
  let modalEl = document.getElementById('bio-map-modal');
  if (modalEl) modalEl.remove();

  modalEl = document.createElement('div');
  modalEl.id = 'bio-map-modal';
  modalEl.className = 'bio-map-modal';
  modalEl.setAttribute('role', 'dialog');
  modalEl.setAttribute('aria-modal', 'true');
  modalEl.setAttribute('aria-labelledby', 'bio-map-modal-title');
  modalEl.setAttribute('aria-hidden', 'true');

  modalEl.innerHTML = `
    <div class="bio-map-modal-backdrop" data-modal-close></div>
    <div class="bio-map-modal-dialog" role="document">
      <header class="bio-map-modal-header">
        <div class="bio-map-modal-heading">
          <p id="bio-map-modal-eyebrow" class="bio-eyebrow"></p>
          <h3 id="bio-map-modal-title" class="bio-map-modal-title"></h3>
        </div>
        <button type="button" id="bio-map-modal-close" class="bio-map-modal-close"
          aria-label="Close photograph viewer" title="Close (Esc)">
          <span aria-hidden="true" class="bio-map-modal-close-icon">&times;</span>
        </button>
      </header>

      <div id="bio-map-modal-events" class="bio-map-modal-events" hidden></div>

      <div class="bio-map-modal-stage-wrap">
        <button type="button" id="bio-map-modal-prev" class="bio-map-modal-nav bio-map-modal-nav--prev"
          aria-label="Previous photograph" hidden>
          <span aria-hidden="true">&#8249;</span>
        </button>

        <div class="bio-map-modal-stage" id="bio-map-modal-stage">
          <img id="bio-map-modal-img" class="bio-map-modal-img" alt="" decoding="async" />
          <p id="bio-map-modal-error" class="bio-map-modal-error" hidden>
            Unable to display this photograph.
          </p>
        </div>

        <button type="button" id="bio-map-modal-next" class="bio-map-modal-nav bio-map-modal-nav--next"
          aria-label="Next photograph" hidden>
          <span aria-hidden="true">&#8250;</span>
        </button>
      </div>

      <footer class="bio-map-modal-footer">
        <div class="bio-map-modal-caption-row">
          <div class="bio-map-modal-caption-text">
            <p id="bio-map-modal-caption-label" class="bio-map-modal-caption-label"></p>
            <p id="bio-map-modal-caption-title" class="bio-map-modal-caption-title"></p>
            <p id="bio-map-modal-caption-meta" class="bio-map-modal-caption-meta"></p>
          </div>
          <p id="bio-map-modal-counter" class="bio-map-modal-counter"></p>
        </div>
        <div id="bio-map-modal-thumbs" class="bio-map-modal-thumbs" hidden></div>
      </footer>
    </div>
  `;

  document.body.appendChild(modalEl);

  const eyebrowEl = modalEl.querySelector('#bio-map-modal-eyebrow');
  const titleEl = modalEl.querySelector('#bio-map-modal-title');
  const closeBtn = modalEl.querySelector('#bio-map-modal-close');
  const eventsEl = modalEl.querySelector('#bio-map-modal-events');
  const stageEl = modalEl.querySelector('#bio-map-modal-stage');
  const imgEl = modalEl.querySelector('#bio-map-modal-img');
  const errorEl = modalEl.querySelector('#bio-map-modal-error');
  const prevBtn = modalEl.querySelector('#bio-map-modal-prev');
  const nextBtn = modalEl.querySelector('#bio-map-modal-next');
  const captionLabelEl = modalEl.querySelector('#bio-map-modal-caption-label');
  const captionTitleEl = modalEl.querySelector('#bio-map-modal-caption-title');
  const captionMetaEl = modalEl.querySelector('#bio-map-modal-caption-meta');
  const counterEl = modalEl.querySelector('#bio-map-modal-counter');
  const thumbsEl = modalEl.querySelector('#bio-map-modal-thumbs');

  let isOpen = false;
  let activeLocation = null;
  let allPhotos = [];
  let visiblePhotos = [];
  let activeEventFilter = 'all'; // 'all' or numeric eventIndex
  let currentIndex = 0;
  let lastTriggerEl = null;
  let touchStartX = null;

  function renderPhoto(index) {
    if (!visiblePhotos.length) return;
    currentIndex = (index + visiblePhotos.length) % visiblePhotos.length;
    const item = visiblePhotos[currentIndex];

    const multi = visiblePhotos.length > 1;
    prevBtn.hidden = !multi;
    nextBtn.hidden = !multi;

    if (item.teaching) {
      captionLabelEl.textContent = 'Teaching';
      captionTitleEl.textContent = item.teaching;
      captionTitleEl.classList.remove('is-venue-only');
      const metaParts = [item.venue, item.year].filter(Boolean);
      captionMetaEl.textContent = metaParts.join(' · ');
    } else {
      captionLabelEl.textContent = 'Venue';
      captionTitleEl.textContent = item.venue || activeLocation?.city || '';
      captionTitleEl.classList.add('is-venue-only');
      const placeLabel = activeLocation?.regionLabel || activeLocation?.country || '';
      const venueLower = (item.venue || '').toLowerCase();
      const metaParts = [
        placeLabel && !venueLower.includes(placeLabel.toLowerCase()) ? placeLabel : '',
        item.year,
      ].filter(Boolean);
      captionMetaEl.textContent = metaParts.join(' · ');
    }

    counterEl.textContent = multi ? `${currentIndex + 1} / ${visiblePhotos.length}` : '1 / 1';

    errorEl.hidden = true;
    imgEl.hidden = false;

    const altParts = [item.teaching, item.venue, activeLocation?.country, item.year].filter(Boolean);
    imgEl.alt = altParts.join(' — ');
    imgEl.src = item.src;

    // Highlight active thumbnail
    thumbsEl.querySelectorAll('[data-thumb-index]').forEach((btn) => {
      const isCurrent = Number(btn.dataset.thumbIndex) === currentIndex;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-current', isCurrent ? 'true' : 'false');
      if (isCurrent) {
        btn.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      }
    });
  }

  function renderThumbnails() {
    if (visiblePhotos.length <= 1) {
      thumbsEl.hidden = true;
      thumbsEl.innerHTML = '';
      return;
    }

    thumbsEl.hidden = false;
    thumbsEl.innerHTML = visiblePhotos
      .map((item, idx) => {
        const label = item.teaching || item.venue || activeLocation?.city || '';
        return `
          <button type="button" data-thumb-index="${idx}"
            class="bio-map-modal-thumb${idx === currentIndex ? ' is-active' : ''}"
            aria-label="View photograph ${idx + 1} of ${visiblePhotos.length}: ${escapeHtml(label)}"
            aria-current="${idx === currentIndex ? 'true' : 'false'}">
            <img src="${escapeHtml(item.src)}" alt="" loading="lazy" decoding="async" />
          </button>`;
      })
      .join('');
  }

  function applyEventFilter(filterValue) {
    activeEventFilter = filterValue;
    visiblePhotos =
      filterValue === 'all'
        ? allPhotos
        : allPhotos.filter((item) => item.eventIndex === Number(filterValue));

    eventsEl.querySelectorAll('[data-event-filter]').forEach((btn) => {
      const active = btn.dataset.eventFilter === String(filterValue);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    currentIndex = 0;
    renderThumbnails();
    renderPhoto(0);
  }

  function renderEventFilters(location) {
    if (location.events.length <= 1) {
      eventsEl.hidden = true;
      eventsEl.innerHTML = '';
      return;
    }

    eventsEl.hidden = false;
    const allBtn = `
      <button type="button" data-event-filter="all" aria-pressed="true" class="bio-map-event-tab is-active">
        All (${allPhotos.length})
      </button>`;

    const labelCounts = new Map();
    const baseLabels = location.events.map((ev) => {
      const core = ev.teaching || ev.venue || location.city;
      const base = ev.year ? `${ev.year} · ${core}` : core;
      labelCounts.set(base, (labelCounts.get(base) || 0) + 1);
      return base;
    });

    const eventBtns = location.events
      .map((ev, idx) => {
        let shortLabel = baseLabels[idx];
        if ((labelCounts.get(shortLabel) || 0) > 1 && ev.venue && ev.teaching) {
          shortLabel = `${shortLabel} — ${ev.venue}`;
        }
        return `
          <button type="button" data-event-filter="${idx}" aria-pressed="false" class="bio-map-event-tab">
            ${escapeHtml(shortLabel)}
          </button>`;
      })
      .join('');

    eventsEl.innerHTML = allBtn + eventBtns;
  }

  function open(location, triggerEl = null) {
    activeLocation = location;
    lastTriggerEl = triggerEl;
    allPhotos = flattenLocationPhotos(location);

    const eyebrowParts = [location.regionLabel, location.years].filter(Boolean);
    eyebrowEl.textContent = eyebrowParts.join(' · ');
    titleEl.textContent = location.city;

    renderEventFilters(location);
    applyEventFilter('all');

    isOpen = true;
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    window.requestAnimationFrame(() => {
      closeBtn.focus();
    });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
    lastTriggerEl = null;
  }

  imgEl.addEventListener('load', () => {
    imgEl.hidden = false;
    errorEl.hidden = true;
  });

  imgEl.addEventListener('error', () => {
    imgEl.hidden = true;
    errorEl.hidden = false;
  });

  closeBtn.addEventListener('click', close);
  modalEl.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', close);
  });

  prevBtn.addEventListener('click', () => renderPhoto(currentIndex - 1));
  nextBtn.addEventListener('click', () => renderPhoto(currentIndex + 1));

  eventsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-event-filter]');
    if (!btn) return;
    applyEventFilter(btn.dataset.eventFilter);
  });

  thumbsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-thumb-index]');
    if (!btn) return;
    renderPhoto(Number(btn.dataset.thumbIndex));
  });

  // Basic horizontal swipe support on touch screens
  stageEl.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
      }
    },
    { passive: true }
  );

  stageEl.addEventListener(
    'touchend',
    (e) => {
      if (touchStartX === null || visiblePhotos.length <= 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 42) {
        renderPhoto(dx > 0 ? currentIndex - 1 : currentIndex + 1);
      }
    },
    { passive: true }
  );

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowLeft' && visiblePhotos.length > 1) {
      e.preventDefault();
      renderPhoto(currentIndex - 1);
    } else if (e.key === 'ArrowRight' && visiblePhotos.length > 1) {
      e.preventDefault();
      renderPhoto(currentIndex + 1);
    }
  });

  return { open, close };
}

/**
 * Initializes the World Map of Teachings inside `#bio-teachings-map-root`.
 */
export function initTeachingsMap() {
  const root = document.getElementById('bio-teachings-map-root');
  if (!root) return;

  const modal = createPhotoViewerModal();
  const locationById = new Map(TEACHING_LOCATIONS.map((loc) => [loc.id, loc]));

  const regionTabsMarkup = MAP_REGIONS.map(
    (region, idx) => `
      <button type="button" data-map-region="${escapeHtml(region.id)}"
        aria-pressed="${idx === 0 ? 'true' : 'false'}"
        class="bio-map-region-btn${idx === 0 ? ' is-active' : ''}">
        ${escapeHtml(region.label)}
      </button>`
  ).join('');

  root.innerHTML = `
    <div class="bio-map-toolbar" role="group" aria-label="Focus map region">
      ${regionTabsMarkup}
    </div>

    <div class="bio-map-stage" id="bio-map-stage">
      <svg id="bio-map-svg" class="bio-map-svg"
        viewBox="0 0 ${WORLD_MAP_VIEWBOX.width} ${WORLD_MAP_VIEWBOX.height}"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="World map showing 33 locations where Khenchen Konchog Gyaltshen Rinpoche has taught">
        <g class="bio-map-land-layer" aria-hidden="true"></g>
        <g class="bio-map-pins-layer"></g>
      </svg>

      <div id="bio-map-tooltip" class="bio-map-tooltip" role="dialog" aria-label="Location summary" aria-hidden="true">
        <p class="bio-map-tooltip-eyebrow" id="bio-map-tooltip-eyebrow"></p>
        <p class="bio-map-tooltip-title" id="bio-map-tooltip-title"></p>
        <p class="bio-map-tooltip-summary" id="bio-map-tooltip-summary"></p>
        <button type="button" class="bio-map-tooltip-action" id="bio-map-tooltip-action"></button>
      </div>
    </div>

    <div class="bio-map-footer-bar">
      <p class="bio-map-instruction">
        Hover a point for details &middot; Click to view teaching photographs
      </p>
      <button type="button" id="bio-map-dir-toggle" aria-expanded="false"
        aria-controls="bio-map-dir-panel" class="bio-map-dir-toggle">
        <span>Browse all ${TEACHING_LOCATIONS.length} locations</span>
        <span aria-hidden="true" class="bio-map-dir-chevron">&#9662;</span>
      </button>
    </div>

    <div id="bio-map-dir-panel" class="bio-map-dir-panel" hidden>
      <div class="bio-map-dir-grid">
        ${buildDirectoryMarkup(TEACHING_LOCATIONS)}
      </div>
    </div>
  `;

  const stageEl = root.querySelector('#bio-map-stage');
  const svgEl = root.querySelector('#bio-map-svg');
  const landLayer = svgEl.querySelector('.bio-map-land-layer');
  const pinsLayer = svgEl.querySelector('.bio-map-pins-layer');
  const tooltipEl = root.querySelector('#bio-map-tooltip');
  const tooltipEyebrow = root.querySelector('#bio-map-tooltip-eyebrow');
  const tooltipTitle = root.querySelector('#bio-map-tooltip-title');
  const tooltipSummary = root.querySelector('#bio-map-tooltip-summary');
  const tooltipAction = root.querySelector('#bio-map-tooltip-action');
  const regionBtns = Array.from(root.querySelectorAll('[data-map-region]'));
  const dirToggleBtn = root.querySelector('#bio-map-dir-toggle');
  const dirPanel = root.querySelector('#bio-map-dir-panel');

  // Render Natural Earth country outlines
  const landFragment = document.createDocumentFragment();
  WORLD_COUNTRY_PATHS.forEach((d) => {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', 'bio-map-country');
    landFragment.appendChild(path);
  });
  landLayer.appendChild(landFragment);

  // Render interactive teaching pins
  const pinElements = [];
  const pinsFragment = document.createDocumentFragment();

  TEACHING_LOCATIONS.forEach((loc) => {
    const { x, y } = projectLonLat(loc.lon, loc.lat);
    const totalPhotos = loc.events.reduce((sum, ev) => sum + ev.photos.length, 0);

    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'bio-map-pin');
    g.setAttribute('data-location-id', loc.id);
    g.setAttribute('transform', `translate(${x}, ${y})`);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute(
      'aria-label',
      `${loc.city}, ${loc.country}${loc.years ? ` (${loc.years})` : ''} — ${formatPhotoCount(totalPhotos)}. Press Enter to view photographs.`
    );

    // Invisible larger hit target so nearby dots are effortless to hover/tap
    const hit = document.createElementNS(SVG_NS, 'circle');
    hit.setAttribute('class', 'bio-map-pin-hit');
    hit.setAttribute('cx', '0');
    hit.setAttribute('cy', '0');
    hit.setAttribute('r', '9');

    const halo = document.createElementNS(SVG_NS, 'circle');
    halo.setAttribute('class', 'bio-map-pin-halo');
    halo.setAttribute('cx', '0');
    halo.setAttribute('cy', '0');
    halo.setAttribute('r', '7.2');

    const core = document.createElementNS(SVG_NS, 'circle');
    core.setAttribute('class', 'bio-map-pin-core');
    core.setAttribute('cx', '0');
    core.setAttribute('cy', '0');
    core.setAttribute('r', '4.1');

    g.appendChild(hit);
    g.appendChild(halo);
    g.appendChild(core);
    pinsFragment.appendChild(g);

    pinElements.push({ g, hit, halo, core, loc });
  });
  pinsLayer.appendChild(pinsFragment);

  // Smooth viewBox state + proportional pin sizing so zoomed views stay razor-crisp
  let currentVB = { ...MAP_REGIONS[0].viewBox };
  let animFrameId = null;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function applyViewBox(vb) {
    currentVB = vb;
    svgEl.setAttribute('viewBox', `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.width.toFixed(2)} ${vb.height.toFixed(2)}`);

    // Scale pin radii proportionally with zoom width so pins never bloat when zoomed in
    const zoomFactor = Math.max(0.28, Math.min(1, vb.width / WORLD_MAP_VIEWBOX.width));
    const pinScale = Math.pow(zoomFactor, 0.72);
    const coreR = (4.1 * pinScale).toFixed(2);
    const haloR = (7.4 * pinScale).toFixed(2);
    const hitR = (8.8 * pinScale).toFixed(2);
    const strokeW = (1.15 * pinScale).toFixed(2);

    pinElements.forEach(({ hit, halo, core }) => {
      hit.setAttribute('r', hitR);
      halo.setAttribute('r', haloR);
      core.setAttribute('r', coreR);
      core.style.strokeWidth = `${strokeW}px`;
    });

    landLayer.style.setProperty('--map-border-width', `${(0.65 * zoomFactor).toFixed(2)}px`);
  }

  function animateToViewBox(targetVB) {
    if (animFrameId !== null) {
      window.cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }

    hideTooltip();

    if (prefersReducedMotion.matches) {
      applyViewBox(targetVB);
      return;
    }

    const startVB = { ...currentVB };
    const duration = 420;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      // Cubic ease-out
      const ease = 1 - Math.pow(1 - t, 3);
      applyViewBox({
        x: startVB.x + (targetVB.x - startVB.x) * ease,
        y: startVB.y + (targetVB.y - startVB.y) * ease,
        width: startVB.width + (targetVB.width - startVB.width) * ease,
        height: startVB.height + (targetVB.height - startVB.height) * ease,
      });

      if (t < 1) {
        animFrameId = window.requestAnimationFrame(step);
      } else {
        animFrameId = null;
      }
    }

    animFrameId = window.requestAnimationFrame(step);
  }

  // Tooltip positioning (smartly clamped inside the map stage; stays interactive so users
  // can click either the dot itself or the "View photographs" action inside the tooltip)
  let hoveredPinEl = null;
  let activeTooltipLoc = null;
  let hideTimerId = null;

  function cancelHideTooltip() {
    if (hideTimerId !== null) {
      window.clearTimeout(hideTimerId);
      hideTimerId = null;
    }
  }

  function scheduleHideTooltip(delayMs = 240) {
    cancelHideTooltip();
    hideTimerId = window.setTimeout(() => {
      hideTimerId = null;
      hideTooltip();
    }, delayMs);
  }

  function showTooltip(loc, pinEl) {
    cancelHideTooltip();
    if (hoveredPinEl && hoveredPinEl !== pinEl) {
      hoveredPinEl.classList.remove('is-hovered');
    }
    hoveredPinEl = pinEl;
    activeTooltipLoc = loc;
    pinEl.classList.add('is-hovered');

    const totalPhotos = loc.events.reduce((sum, ev) => sum + ev.photos.length, 0);
    const eyebrowParts = [loc.regionLabel, loc.years].filter(Boolean);

    tooltipEyebrow.textContent = eyebrowParts.join(' · ');
    tooltipTitle.textContent = loc.city;
    tooltipSummary.textContent = loc.summary;
    tooltipAction.textContent = `${formatPhotoCount(totalPhotos)} · View photographs →`;

    tooltipEl.classList.add('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'false');

    // Measure after content update
    const stageRect = stageEl.getBoundingClientRect();
    const pinRect = pinEl.getBoundingClientRect();
    const tipRect = tooltipEl.getBoundingClientRect();

    const pinCenterX = pinRect.left + pinRect.width / 2 - stageRect.left;
    const pinTopY = pinRect.top - stageRect.top;
    const pinBottomY = pinRect.bottom - stageRect.top;
    const pad = 10;

    let left = pinCenterX - tipRect.width / 2;
    left = Math.max(pad, Math.min(stageRect.width - tipRect.width - pad, left));

    // Prefer placing closely above the pin so moving the pointer onto the card is effortless;
    // flip below if near the top edge
    let top = pinTopY - tipRect.height - 8;
    if (top < pad) {
      top = pinBottomY + 8;
    }
    top = Math.max(pad, Math.min(stageRect.height - tipRect.height - pad, top));

    tooltipEl.style.left = `${Math.round(left)}px`;
    tooltipEl.style.top = `${Math.round(top)}px`;
  }

  function hideTooltip() {
    cancelHideTooltip();
    if (hoveredPinEl) {
      hoveredPinEl.classList.remove('is-hovered');
    }
    hoveredPinEl = null;
    activeTooltipLoc = null;
    tooltipEl.classList.remove('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'true');
  }

  // Keep tooltip open while pointer is over it, and open gallery when clicked
  tooltipEl.addEventListener('mouseenter', cancelHideTooltip);
  tooltipEl.addEventListener('mouseleave', () => scheduleHideTooltip(160));
  tooltipEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!activeTooltipLoc) return;
    const loc = activeTooltipLoc;
    const trigger = hoveredPinEl;
    hideTooltip();
    modal.open(loc, trigger);
  });

  // Wire pin hover, focus, click, and keyboard activation (without mutating SVG DOM order)
  pinElements.forEach(({ g, loc }) => {
    g.addEventListener('mouseenter', () => {
      showTooltip(loc, g);
    });

    g.addEventListener('mouseleave', () => {
      scheduleHideTooltip(240);
    });

    g.addEventListener('focus', () => {
      showTooltip(loc, g);
    });

    g.addEventListener('blur', () => {
      scheduleHideTooltip(180);
    });

    g.addEventListener('click', (e) => {
      e.stopPropagation();
      hideTooltip();
      modal.open(loc, g);
    });

    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        hideTooltip();
        modal.open(loc, g);
      }
    });
  });

  // Close floating tooltip if clicking empty map background
  stageEl.addEventListener('click', () => {
    hideTooltip();
  });

  // Wire region switcher
  regionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const region = MAP_REGIONS.find((r) => r.id === btn.dataset.mapRegion);
      if (!region) return;
      regionBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      animateToViewBox(region.viewBox);
    });
  });

  // Wire collapsible location directory
  dirToggleBtn.addEventListener('click', () => {
    const isExpanded = dirToggleBtn.getAttribute('aria-expanded') === 'true';
    const next = !isExpanded;
    dirToggleBtn.setAttribute('aria-expanded', String(next));
    dirToggleBtn.classList.toggle('is-open', next);
    dirPanel.hidden = !next;
  });

  dirPanel.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-map-dir-location]');
    if (!btn) return;
    const loc = locationById.get(btn.dataset.mapDirLocation);
    if (loc) modal.open(loc, btn);
  });

  // Apply initial World viewBox scaling
  applyViewBox(MAP_REGIONS[0].viewBox);
}

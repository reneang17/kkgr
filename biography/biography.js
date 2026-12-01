/**
 * biography/biography.js
 * Entry module for biography.html:
 *   - Applies the shared Tailwind theme config
 *   - Renders the Biography page's full-width #840B31 centered header from shared/site-config.js
 *   - Runs the full-width archival sepia monochrome crossfade hero carousel
 */

import '../shared/tailwind-config.js';
import { SITE_CONFIG, resolveSiteHref } from '../shared/site-config.js';
import { initSiteChrome, wirePageZoomControl } from '../shared/site-chrome.js';
import { initTeachingsMap } from './teachings-map.js';

const WHITE_LOGO_URL = new URL('../images/logo-white.png', import.meta.url).href;
const HEADER_TITLE = 'A Modern Teacher of Ancient Wisdom';
const HERO_TINT_FILTER_ID = 'bio-hero-tint';
const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Parses a 3-digit or 6-digit hex color string into normalized [r, g, b] in [0, 1].
 *
 * @param {string} hex
 * @returns {[number, number, number] | null}
 */
function parseHexColor(hex) {
  const cleaned = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(cleaned)) {
    return [
      parseInt(cleaned[0] + cleaned[0], 16) / 255,
      parseInt(cleaned[1] + cleaned[1], 16) / 255,
      parseInt(cleaned[2] + cleaned[2], 16) / 255,
    ];
  }
  if (/^[0-9a-f]{6}$/i.test(cleaned)) {
    return [
      parseInt(cleaned.slice(0, 2), 16) / 255,
      parseInt(cleaned.slice(2, 4), 16) / 255,
      parseInt(cleaned.slice(4, 6), 16) / 255,
    ];
  }
  return null;
}

/**
 * Builds an SVG 4x5 feColorMatrix string that converts any image (color or B&W)
 * to grayscale luminance and tints it toward `hexColor` by `amount` (0..1),
 * mirroring how CSS `sepia(amount)` works for any custom hex color.
 *
 * @param {string} hexColor - Target tint color (e.g. '#6F93A4')
 * @param {number} [amount=1] - Tint strength from 0 (pure B&W) to 1 (full tint)
 * @returns {string}
 */
export function buildTintColorMatrix(hexColor, amount = 1) {
  const rgb = parseHexColor(hexColor) || [0.4353, 0.5765, 0.6431];
  const a = Math.max(0, Math.min(1, Number.isFinite(Number(amount)) ? Number(amount) : 1));

  // Normalize target RGB by perceptual luminance so overall brightness stays balanced
  const lum = Math.max(0.05, 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]);
  let tr = rgb[0] / lum;
  let tg = rgb[1] / lum;
  let tb = rgb[2] / lum;

  // Prevent highlight clipping on very dark / heavily saturated target colors
  const maxChannel = Math.max(tr, tg, tb);
  if (maxChannel > 1.35) {
    const scale = 1.35 / maxChannel;
    tr *= scale;
    tg *= scale;
    tb *= scale;
  }

  // Interpolate between pure neutral grayscale (1, 1, 1) and target tint (tr, tg, tb)
  const kr = 1 + (tr - 1) * a;
  const kg = 1 + (tg - 1) * a;
  const kb = 1 + (tb - 1) * a;

  const rRow = `${(0.2126 * kr).toFixed(4)} ${(0.7152 * kr).toFixed(4)} ${(0.0722 * kr).toFixed(4)} 0 0`;
  const gRow = `${(0.2126 * kg).toFixed(4)} ${(0.7152 * kg).toFixed(4)} ${(0.0722 * kg).toFixed(4)} 0 0`;
  const bRow = `${(0.2126 * kb).toFixed(4)} ${(0.7152 * kb).toFixed(4)} ${(0.0722 * kb).toFixed(4)} 0 0`;
  return `${rRow} ${gRow} ${bRow} 0 0 0 1 0`;
}

function ensureHeroTintFilterElement() {
  let matrixEl = document.querySelector(`#${HERO_TINT_FILTER_ID} feColorMatrix`);
  if (matrixEl) return matrixEl;

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.style.position = 'absolute';
  svg.style.width = '0';
  svg.style.height = '0';
  svg.style.overflow = 'hidden';
  svg.style.pointerEvents = 'none';

  const defs = document.createElementNS(SVG_NS, 'defs');
  const filter = document.createElementNS(SVG_NS, 'filter');
  filter.setAttribute('id', HERO_TINT_FILTER_ID);
  filter.setAttribute('color-interpolation-filters', 'sRGB');

  matrixEl = document.createElementNS(SVG_NS, 'feColorMatrix');
  matrixEl.setAttribute('type', 'matrix');

  filter.appendChild(matrixEl);
  defs.appendChild(filter);
  svg.appendChild(defs);
  document.body.prepend(svg);
  return matrixEl;
}

/**
 * Applies a sepia-style monochrome tint of any hex color across all hero images.
 *
 * Usage:
 *   setHeroTintFilter('#6F93A4', 0.85)
 *   setHeroTintFilter('#6F93A4', 1, { contrast: '110%', brightness: '118%' })
 *
 * @param {string} hexColor - Target hex color (e.g. '#6F93A4')
 * @param {number} [amount=0.85] - Strength from 0 (pure grayscale) to 1 (full color tint)
 * @param {Object} [options]
 * @param {string|number} [options.contrast] - Optional CSS contrast value (e.g. '108%')
 * @param {string|number} [options.brightness] - Optional CSS brightness value (e.g. '120%')
 */
export function setHeroTintFilter(hexColor, amount = 0.85, options = {}) {
  const rootStyle = document.documentElement.style;
  if (hexColor) rootStyle.setProperty('--bio-hero-tint-color', hexColor);
  if (amount !== undefined) rootStyle.setProperty('--bio-hero-tint-amount', String(amount));
  if (options.contrast !== undefined) {
    rootStyle.setProperty(
      '--bio-hero-contrast',
      typeof options.contrast === 'number' ? `${options.contrast}%` : String(options.contrast)
    );
  }
  if (options.brightness !== undefined) {
    rootStyle.setProperty(
      '--bio-hero-brightness',
      typeof options.brightness === 'number' ? `${options.brightness}%` : String(options.brightness)
    );
  }

  const matrixEl = ensureHeroTintFilterElement();
  matrixEl.setAttribute('values', buildTintColorMatrix(hexColor, amount));
}

function initHeroTintFilter() {
  const computed = window.getComputedStyle(document.documentElement);
  const cssColor = computed.getPropertyValue('--bio-hero-tint-color').trim() || '#6F93A4';
  const cssAmountRaw = parseFloat(computed.getPropertyValue('--bio-hero-tint-amount').trim());
  const cssAmount = Number.isFinite(cssAmountRaw) ? cssAmountRaw : 0.85;

  setHeroTintFilter(cssColor, cssAmount);

  // Expose globally so you can audition colors live in the browser DevTools console
  window.setHeroTintFilter = setHeroTintFilter;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildBiographyHeaderMarkup({ root, currentPage, activeNav }) {
  const href = (path) => resolveSiteHref(path, { root, currentPage });
  const homeHref = href('index.html');

  const practiceDesktopItems = SITE_CONFIG.practiceItems
    .map((item) => {
      const dotBorder = item.dotBorder ? ' border border-white/40' : '';
      return `
        <li>
          <a href="${escapeHtml(href(item.path))}"
            class="flex items-center gap-3 px-4 py-2.5 font-label-md font-normal text-[15px] tracking-[0.01em] text-white/95 hover:bg-white/10 hover:text-white transition-colors">
            <span class="w-2.5 h-2.5 rounded-full shrink-0${dotBorder}" style="background-color: ${escapeHtml(item.dotColor)};"></span>
            <span>${escapeHtml(item.label)}</span>
          </a>
        </li>`;
    })
    .join('');

  const desktopNavItems = SITE_CONFIG.navItems
    .map((item) => {
      const isActive = activeNav === item.id;
      const activeClass = isActive
        ? 'text-white underline underline-offset-[4px] decoration-white/80'
        : 'text-white/90 hover:text-white';
      const ariaCurrent = isActive ? ' aria-current="page"' : '';

      if (item.hasDropdown) {
        return `
          <div class="relative group flex items-center">
            <a class="bio-header-nav-link inline-flex items-center gap-1 ${activeClass} transition-colors duration-200"
              href="${escapeHtml(href(item.path))}"${ariaCurrent}>
              <span>${escapeHtml(item.label)}</span>
              <span class="material-symbols-outlined text-[18px] leading-none transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true">expand_more</span>
            </a>
            <div class="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-72 opacity-0 invisible translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:pointer-events-auto transition-all duration-200 z-50">
              <ul class="bio-bg-burgundy-dark border border-white/20 rounded-lg shadow-xl py-2 divide-y divide-white/10 text-left">
                ${practiceDesktopItems}
              </ul>
            </div>
          </div>`;
      }

      return `
        <a class="bio-header-nav-link ${activeClass} transition-colors duration-200"
          href="${escapeHtml(href(item.path))}"${ariaCurrent}>${escapeHtml(item.label)}</a>`;
    })
    .join('');

  const practiceMobileItems = SITE_CONFIG.practiceItems
    .map(
      (item) =>
        `<li><a data-mobile-nav-link href="${escapeHtml(href(item.path))}" class="block py-2 font-label-md font-light text-[15px] text-white/90 hover:text-white transition-colors">${escapeHtml(item.label)}</a></li>`
    )
    .join('');

  const mobileNavItems = SITE_CONFIG.navItems
    .map((item) => {
      const isActive = activeNav === item.id;
      const activeClass = isActive
        ? 'text-white underline underline-offset-4 decoration-white/80'
        : 'text-white/90 hover:text-white';
      const ariaCurrent = isActive ? ' aria-current="page"' : '';

      if (item.hasDropdown) {
        return `
          <li>
            <div class="flex items-center justify-between">
              <a data-mobile-nav-link
                class="bio-header-nav-link flex-1 py-3 ${activeClass} transition-colors"
                href="${escapeHtml(href(item.path))}"${ariaCurrent}>${escapeHtml(item.label)}</a>
              <button type="button" id="bio-mobile-practice-toggle" aria-expanded="false"
                aria-controls="bio-mobile-practice-submenu" aria-label="Toggle Practice submenu"
                class="p-2 text-white/90 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded">
                <span id="bio-mobile-practice-icon"
                  class="material-symbols-outlined text-[22px] leading-none transition-transform duration-200" aria-hidden="true">expand_more</span>
              </button>
            </div>
            <div id="bio-mobile-practice-submenu" aria-hidden="true"
              class="grid grid-rows-[0fr] transition-all duration-200 ease-out">
              <div class="overflow-hidden">
                <ul class="pl-4 pb-2 space-y-0.5 border-l border-white/25 ml-1">
                  ${practiceMobileItems}
                </ul>
              </div>
            </div>
          </li>`;
      }

      return `
        <li>
          <a data-mobile-nav-link
            class="bio-header-nav-link block py-3 ${activeClass} transition-colors"
            href="${escapeHtml(href(item.path))}"${ariaCurrent}>${escapeHtml(item.label)}</a>
        </li>`;
    })
    .join('');

  return `
    <div class="bio-header-inner relative w-full px-margin-mobile md:px-margin-desktop">
      <div class="bio-header-stack max-w-[1200px] mx-auto flex flex-col items-center text-center">
        <a href="${escapeHtml(homeHref)}" class="bio-header-brand inline-flex flex-col items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-lg">
          <img src="${escapeHtml(WHITE_LOGO_URL)}" alt="${escapeHtml(SITE_CONFIG.brand.logoAlt)}"
            class="bio-header-logo block object-contain transition-transform duration-300 group-hover:scale-[1.03]" />
          <span class="bio-header-title block text-white">
            ${escapeHtml(HEADER_TITLE)}
          </span>
        </a>

        <!-- Centered Navigation Row with Accessibility Text Size Toggle as Rightmost Option -->
        <div class="bio-header-nav flex items-center justify-center flex-wrap gap-x-6 md:gap-x-10 lg:gap-x-14 gap-y-2 w-full max-w-[1040px]">
          <nav aria-label="Primary navigation"
            class="hidden md:flex items-center justify-center flex-wrap gap-x-10 lg:gap-x-14 gap-y-2">
            ${desktopNavItems}
          </nav>

          <button type="button" id="bio-mobile-menu-toggle" aria-expanded="false" aria-controls="bio-mobile-menu"
            aria-label="Toggle navigation menu"
            class="inline-flex md:hidden items-center gap-2 px-3 py-0.5 rounded-lg text-white hover:bg-white/10 font-label-md font-light text-[18px] tracking-[0.015em] leading-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70">
            <span id="bio-mobile-menu-icon" class="material-symbols-outlined text-[24px] leading-none" aria-hidden="true">menu</span>
            <span>Menu</span>
          </button>

          <button type="button" id="page-zoom-toggle" aria-pressed="false"
            aria-label="Increase page size for easier reading"
            title="Increase page size (115%)"
            class="shrink-0 inline-flex items-center justify-center gap-1 h-[32px] min-w-[34px] px-2 py-1 rounded-lg bg-white/10 border border-white/30 text-white hover:bg-white/20 font-label-md text-[13px] font-semibold tracking-normal transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80">
            <span id="page-zoom-icon" class="material-symbols-outlined text-[19px] leading-none" aria-hidden="true">text_increase</span>
            <span id="page-zoom-label" class="leading-none hidden"></span>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <div id="bio-mobile-menu" aria-hidden="true"
      class="md:hidden absolute inset-x-0 top-full grid grid-rows-[0fr] opacity-0 pointer-events-none transition-all duration-300 ease-out z-50">
      <div class="overflow-hidden">
        <div class="bio-bg-burgundy-dark border-t border-white/20 shadow-xl px-6 pt-2 pb-6">
          <ul class="divide-y divide-white/15">
            ${mobileNavItems}
          </ul>
        </div>
      </div>
    </div>`;
}

function initBiographyHeader() {
  const headerEl = document.getElementById('biography-header');
  if (!headerEl) return;

  const context = {
    root: headerEl.dataset.root ?? '.',
    currentPage: headerEl.dataset.page ?? 'biography.html',
    activeNav: headerEl.dataset.active ?? 'biography',
  };

  headerEl.innerHTML = buildBiographyHeaderMarkup(context);
  wirePageZoomControl(headerEl, { variant: 'dark' });

  const toggle = headerEl.querySelector('#bio-mobile-menu-toggle');
  const menu = headerEl.querySelector('#bio-mobile-menu');
  const icon = headerEl.querySelector('#bio-mobile-menu-icon');
  const practiceToggle = headerEl.querySelector('#bio-mobile-practice-toggle');
  const practiceSubmenu = headerEl.querySelector('#bio-mobile-practice-submenu');
  const practiceIcon = headerEl.querySelector('#bio-mobile-practice-icon');

  if (!toggle || !menu || !icon) return;

  let isOpen = false;
  let isPracticeOpen = false;

  function setPracticeOpen(open) {
    if (!practiceToggle || !practiceSubmenu || !practiceIcon) return;
    isPracticeOpen = open;
    practiceToggle.setAttribute('aria-expanded', String(open));
    practiceSubmenu.setAttribute('aria-hidden', String(!open));
    practiceSubmenu.style.gridTemplateRows = open ? '1fr' : '0fr';
    practiceIcon.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
  }

  function setOpen(open) {
    isOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    menu.style.gridTemplateRows = open ? '1fr' : '0fr';
    menu.style.opacity = open ? '1' : '0';
    menu.style.pointerEvents = open ? 'auto' : 'none';
    icon.textContent = open ? 'close' : 'menu';
    if (!open) setPracticeOpen(false);
  }

  if (practiceToggle) {
    practiceToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setPracticeOpen(!isPracticeOpen);
    });
  }

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!isOpen);
  });

  menu.querySelectorAll('[data-mobile-nav-link]').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('click', (e) => {
    if (isOpen && !menu.contains(e.target) && !toggle.contains(e.target)) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (isOpen && e.key === 'Escape') {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initHeroCarousel({ intervalMs = 6000, durationClass = 'duration-[1400ms]' } = {}) {
  const slides = Array.from(document.querySelectorAll('[data-bio-hero-slide]'));
  if (!slides.length) return;

  const dots = Array.from(document.querySelectorAll('[data-bio-hero-dot]'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let currentIndex = 0;
  let timerId = null;

  function applyMotionPreference() {
    const reduced = prefersReducedMotion.matches;
    slides.forEach((slide) => {
      slide.classList.toggle('duration-0', reduced);
      slide.classList.toggle(durationClass, !reduced);
    });
  }

  function showSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const isActive = i === currentIndex;
      slide.classList.toggle('opacity-100', isActive);
      slide.classList.toggle('opacity-0', !isActive);
      slide.classList.toggle('pointer-events-auto', isActive);
      slide.classList.toggle('pointer-events-none', !isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });

    dots.forEach((dot, i) => {
      const isActive = i === currentIndex;
      dot.setAttribute('aria-current', String(isActive));
      dot.classList.toggle('bg-white/95', isActive);
      dot.classList.toggle('bg-white/40', !isActive);
    });
  }

  function stop() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function start() {
    stop();
    if (!prefersReducedMotion.matches) {
      timerId = window.setInterval(() => showSlide(currentIndex + 1), intervalMs);
    }
  }

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      showSlide(index);
      start();
    });
  });

  prefersReducedMotion.addEventListener('change', () => {
    applyMotionPreference();
    start();
  });

  applyMotionPreference();
  showSlide(0);
  start();
}

/**
 * Minimalist left-side vertical timeline rail:
 *   - Appears gently once the reader scrolls past the hero into the biography
 *   - Tracks reading progress smoothly along the hairline and highlights the current period
 *   - Automatically switches between burgundy and white ink when crossing solid #840B31 bands
 */
function initTimelineRail() {
  const rail = document.getElementById('bio-timeline-rail');
  if (!rail) return;

  const items = Array.from(rail.querySelectorAll('[data-timeline-target]'));
  const targets = items
    .map((link) => ({
      link,
      section: document.getElementById(link.dataset.timelineTarget),
    }))
    .filter((entry) => entry.section);

  if (!targets.length) return;

  const heroSection = document.querySelector('.bio-hero-stage');
  const darkBands = Array.from(document.querySelectorAll('[data-bio-dark-band]'));
  const footer = document.getElementById('site-footer');
  let rafId = null;

  function updateRail() {
    rafId = null;

    const firstRect = targets[0].section.getBoundingClientRect();
    const heroRect = heroSection ? heroSection.getBoundingClientRect() : null;
    const lastSection = targets[targets.length - 1].section;
    const footerRect = footer ? footer.getBoundingClientRect() : null;
    const viewportMid = window.innerHeight * 0.5;

    // Show rail only after the hero section has completely scrolled out of view;
    // hide it again before the footer overlaps the rail.
    const passedHero = heroRect ? heroRect.bottom <= 0 : firstRect.top <= 0;
    const railBottom = viewportMid + rail.offsetHeight / 2;
    const reachedFooter = footerRect ? footerRect.top <= railBottom + 24 : false;
    rail.classList.toggle('is-visible', passedHero && !reachedFooter);

    // Smooth vertical progress from prologue top through the end of the last chapter
    const startY = targets[0].section.offsetTop;
    const endY = Math.max(startY + 1, lastSection.offsetTop + lastSection.offsetHeight - window.innerHeight * 0.45);
    const currentY = window.scrollY + window.innerHeight * 0.35;
    const progress = Math.max(0, Math.min(1, (currentY - startY) / (endY - startY)));
    rail.style.setProperty('--bio-scroll-progress', progress.toFixed(4));

    // Active period: last section whose top has passed the upper-middle anchor
    let activeIdx = 0;
    const anchorY = window.innerHeight * 0.4;
    for (let i = 0; i < targets.length; i++) {
      if (targets[i].section.getBoundingClientRect().top <= anchorY) {
        activeIdx = i;
      }
    }

    targets.forEach(({ link }, i) => {
      const isActive = i === activeIdx;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    // Switch ink to white whenever a solid #840B31 band sits behind the rail center
    const onDark = darkBands.some((band) => {
      const r = band.getBoundingClientRect();
      return r.top <= viewportMid && r.bottom >= viewportMid;
    });
    rail.classList.toggle('is-on-dark', onDark);
  }

  function scheduleUpdate() {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(updateRail);
    }
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  updateRail();
}

// Boot biography page
if (typeof document !== 'undefined') {
  initBiographyHeader();
  initSiteChrome({ root: '.', currentPage: 'biography.html' });
  initHeroTintFilter();
  initHeroCarousel();
  initTeachingsMap();
  initTimelineRail();
}

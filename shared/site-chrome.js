/**
 * shared/site-chrome.js
 * Renders the shared site header (desktop nav, Practice dropdown, mobile menu)
 * and footer from shared/site-config.js, and wires header scroll shadow plus
 * accessible mobile menu behavior.
 *
 * Pages declare their context on <header id="site-header">:
 *   data-root="." | ".."               Relative path to repo root
 *   data-page="index.html"             Current page path from repo root
 *   data-active="welcome|practice|..." Top-level active nav item id
 *   data-active-practice="jewel-ornament" Optional active Practice dropdown item id
 *
 * Logo asset uses `new URL('../images/logo.png', import.meta.url)` so it works
 * across Vite dev, Vite production builds (hashed into dist/assets/), and
 * static repo-root deployments (GitHub Pages).
 */

import { SITE_CONFIG, resolveSiteHref } from './site-config.js';

const LOGO_URL = new URL('../images/logo.png', import.meta.url).href;
const PAGE_ZOOM_STORAGE_KEY = 'kkgr_page_zoom';
const PAGE_ZOOM_STEPS = [1, 1.15];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHeaderMarkup({ root, currentPage, activeNav, activePractice }) {
  const href = (path) => resolveSiteHref(path, { root, currentPage });
  const homeHref = href('index.html');

  const practiceDesktopItems = SITE_CONFIG.practiceItems
    .map((item) => {
      const isCurrent = activePractice === item.id;
      const isExactPage = isCurrent && item.path === currentPage;
      const dotBorder = item.dotBorder ? ' border border-[#032A6E]/30' : '';
      const linkClass = isCurrent
        ? 'flex items-center gap-3 px-4 py-2.5 font-label-md text-[15px] font-medium text-[#7c0f2e] bg-[#7c0f2e]/5'
        : 'flex items-center gap-3 px-4 py-2.5 font-label-md text-[15px] font-normal text-[#032A6E] hover:bg-[#032A6E]/5 hover:text-[#7c0f2e] transition-colors';
      const ariaCurrent = isExactPage ? ' aria-current="page"' : '';
      return `
        <li>
          <a href="${escapeHtml(href(item.path))}"${ariaCurrent} class="${linkClass}">
            <span class="w-2.5 h-2.5 rounded-full shrink-0${dotBorder}" style="background-color: ${escapeHtml(item.dotColor)};"></span>
            <span>${escapeHtml(item.label)}</span>
          </a>
        </li>`;
    })
    .join('');

  const desktopNavItems = SITE_CONFIG.navItems
    .map((item) => {
      const isActive = activeNav === item.id;
      const textClass = isActive
        ? 'text-[#7c0f2e] font-medium'
        : 'text-[#032A6E] font-normal hover:text-[#7c0f2e]';

      if (item.hasDropdown) {
        return `
          <div class="relative group flex items-center h-full">
            <a class="inline-flex items-center gap-1 font-label-md text-[16px] lg:text-[17px] tracking-[0.01em] ${textClass} transition-colors duration-200"
              href="${escapeHtml(href(item.path))}">
              ${escapeHtml(item.label)}
              <span class="material-symbols-outlined text-[19px] leading-none transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true">expand_more</span>
            </a>
            <div class="absolute left-0 top-full pt-1 w-72 opacity-0 invisible translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:pointer-events-auto transition-all duration-200 z-50">
              <ul class="bg-[#F7F1E5] border border-[#E5DEC9] rounded-lg shadow-xl py-2 divide-y divide-[#032A6E]/10">
                ${practiceDesktopItems}
              </ul>
            </div>
          </div>`;
      }

      return `
        <a class="font-label-md text-[16px] lg:text-[17px] tracking-[0.01em] ${textClass} transition-colors duration-200"
          href="${escapeHtml(href(item.path))}">${escapeHtml(item.label)}</a>`;
    })
    .join('');

  const practiceMobileItems = SITE_CONFIG.practiceItems
    .map((item) => {
      const isCurrent = activePractice === item.id;
      const cls = isCurrent
        ? 'block py-2 font-label-md text-[15px] text-[#F7C343] font-medium'
        : 'block py-2 font-label-md text-[15px] font-normal text-white/90 hover:text-[#F7C343] transition-colors';
      return `<li><a data-mobile-nav-link href="${escapeHtml(href(item.path))}" class="${cls}">${escapeHtml(item.label)}</a></li>`;
    })
    .join('');

  const mobileNavItems = SITE_CONFIG.navItems
    .map((item) => {
      const isActive = activeNav === item.id;
      const textClass = isActive
        ? 'text-[#F7C343]'
        : 'text-white hover:text-[#F7C343]';

      if (item.hasDropdown) {
        return `
          <li>
            <div class="flex items-center justify-between">
              <a data-mobile-nav-link
                class="flex-1 py-3.5 font-label-md text-[17px] font-normal ${textClass} drop-shadow-[0_1px_6px_rgba(2,24,64,0.5)] transition-colors"
                href="${escapeHtml(href(item.path))}">${escapeHtml(item.label)}</a>
              <button type="button" id="mobile-practice-toggle" aria-expanded="false"
                aria-controls="mobile-practice-submenu" aria-label="Toggle Practice submenu"
                class="p-2 text-white/90 hover:text-[#F7C343] transition-colors focus:outline-none">
                <span id="mobile-practice-icon"
                  class="material-symbols-outlined text-[24px] leading-none transition-transform duration-200" aria-hidden="true">expand_more</span>
              </button>
            </div>
            <div id="mobile-practice-submenu" aria-hidden="true"
              class="grid grid-rows-[0fr] transition-all duration-200 ease-out">
              <div class="overflow-hidden">
                <ul class="pl-4 pb-2 space-y-0.5 border-l border-white/20 ml-1">
                  ${practiceMobileItems}
                </ul>
              </div>
            </div>
          </li>`;
      }

      return `
        <li>
          <a data-mobile-nav-link
            class="block py-3.5 font-label-md text-[17px] font-normal ${textClass} drop-shadow-[0_1px_6px_rgba(2,24,64,0.5)] transition-colors"
            href="${escapeHtml(href(item.path))}">${escapeHtml(item.label)}</a>
        </li>`;
    })
    .join('');

  return `
    <nav class="flex justify-between items-center gap-3 px-margin-mobile md:px-margin-desktop w-full max-w-[1360px] mx-auto h-20">
      <a href="${escapeHtml(homeHref)}" class="flex items-center gap-2.5 sm:gap-3.5 group focus:outline-none min-w-0">
        <img alt="${escapeHtml(SITE_CONFIG.brand.logoAlt)}" class="w-10 h-10 sm:w-12 sm:h-12 object-contain shrink-0" src="${escapeHtml(LOGO_URL)}" />
        <span class="font-bitter text-[20px] sm:text-[23px] md:text-[27px] font-medium tracking-[-0.015em] leading-[1.12] text-[#032A6E] truncate">
          ${escapeHtml(SITE_CONFIG.brand.name)}
        </span>
      </a>
      <div class="flex items-center gap-3 md:gap-8 h-full shrink-0">
        <div class="hidden md:flex items-center gap-8 h-full">
          ${desktopNavItems}
        </div>
        <button type="button" id="page-zoom-toggle" aria-pressed="false"
          aria-label="Increase page size for easier reading"
          title="Increase page size (115%)"
          class="shrink-0 inline-flex items-center justify-center gap-1 min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#032A6E]/25 text-[#032A6E] hover:border-[#7C0F2E] hover:text-[#7C0F2E] hover:bg-white font-label-md text-[13px] font-semibold tracking-normal shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C0F2E]">
          <span id="page-zoom-icon" class="material-symbols-outlined text-[20px] leading-none" aria-hidden="true">text_increase</span>
          <span id="page-zoom-label" class="leading-none hidden"></span>
        </button>
        <div class="flex md:hidden items-center">
          <button type="button" id="mobile-menu-toggle" aria-expanded="false" aria-controls="mobile-menu"
            aria-label="Toggle navigation menu"
            class="inline-flex items-center justify-center p-2 rounded-lg text-[#032A6E] hover:bg-[#032A6E]/10 transition-colors focus:outline-none focus:ring-2 focus:ring-[#032A6E]/40">
            <span id="mobile-menu-icon" class="material-symbols-outlined text-[28px] leading-none" aria-hidden="true">menu</span>
          </button>
        </div>
      </div>
    </nav>
    <div id="mobile-menu" aria-hidden="true"
      class="md:hidden absolute inset-x-0 top-full grid grid-rows-[0fr] opacity-0 pointer-events-none transition-all duration-300 ease-out">
      <div class="overflow-hidden">
        <div class="bg-[linear-gradient(180deg,rgba(3,42,110,0.92)_0%,rgba(4,51,128,0.78)_62%,rgba(4,51,128,0.40)_88%,rgba(4,51,128,0)_100%)] backdrop-blur-md border-t border-[#F7C343]/30 px-6 pt-3 pb-10">
          <ul class="divide-y divide-white/10">
            ${mobileNavItems}
          </ul>
        </div>
      </div>
    </div>`;
}

function buildFooterMarkup({ root, currentPage }) {
  const href = (path) => resolveSiteHref(path, { root, currentPage });

  const columnsHtml = SITE_CONFIG.footerColumns
    .map((col) => {
      const linksHtml = col.links
        .map(
          (link) => `
          <li>
            <a class="font-body-md text-body-md text-on-surface-variant hover:underline decoration-tertiary transition-opacity duration-150"
              href="${escapeHtml(href(link.path))}">${escapeHtml(link.label)}</a>
          </li>`
        )
        .join('');

      const iconsHtml = col.showIcons
        ? `<li class="pt-4 flex gap-4">
            <span class="material-symbols-outlined text-primary-container" aria-hidden="true">mail</span>
            <span class="material-symbols-outlined text-primary-container" aria-hidden="true">language</span>
          </li>`
        : '';

      return `
        <div class="space-y-4">
          <h4 class="font-label-md text-label-md font-bold text-secondary">${escapeHtml(col.heading)}</h4>
          <ul class="space-y-2">${linksHtml}${iconsHtml}</ul>
        </div>`;
    })
    .join('');

  const legalHtml = SITE_CONFIG.legalLinks
    .map(
      (link) => `
        <a class="font-body-md text-body-md text-on-surface-variant hover:underline decoration-tertiary"
          href="${escapeHtml(href(link.path))}">${escapeHtml(link.label)}</a>`
    )
    .join('');

  return `
    <div class="w-full py-12 px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-4 gap-gutter max-w-container-max mx-auto">
      <div class="col-span-1 space-y-4">
        <div class="font-headline-sm text-headline-sm text-primary font-bold">
          ${escapeHtml(SITE_CONFIG.brand.archiveName)}
        </div>
        <p class="font-body-md text-body-md text-on-surface-variant">
          ${escapeHtml(SITE_CONFIG.brand.tagline)}
        </p>
      </div>
      ${columnsHtml}
    </div>
    <div class="w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 border-t border-outline-variant flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-4">
      <p class="font-body-md text-body-md text-on-surface-variant">
        ${escapeHtml(SITE_CONFIG.brand.copyright)}
      </p>
      <div class="flex gap-6">${legalHtml}</div>
    </div>`;
}

function readSavedZoomIndex() {
  try {
    const saved = parseFloat(window.localStorage.getItem(PAGE_ZOOM_STORAGE_KEY) || '');
    const idx = PAGE_ZOOM_STEPS.findIndex((step) => Math.abs(step - saved) < 0.01);
    return idx >= 0 ? idx : 0;
  } catch {
    return 0;
  }
}

function applyPageZoom(zoomValue) {
  const root = document.documentElement;
  const isLarge = zoomValue > 1;
  root.dataset.pageZoom = isLarge ? 'large' : 'normal';

  const supportsZoom =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('zoom', '1.15');

  if (supportsZoom) {
    root.style.zoom = zoomValue === 1 ? '' : String(zoomValue);
  } else {
    root.style.fontSize = zoomValue === 1 ? '' : `${Math.round(zoomValue * 100)}%`;
  }

  // Notify layout controllers (4:5 quote canvas, 16:9 course slide stage)
  window.dispatchEvent(new CustomEvent('kkgr:pagezoom', { detail: { zoom: zoomValue, isLarge } }));
  window.dispatchEvent(new Event('resize'));
}

export function wirePageZoomControl(headerEl, { variant = 'light' } = {}) {
  const btn = headerEl?.querySelector('#page-zoom-toggle');
  const iconEl = headerEl?.querySelector('#page-zoom-icon');
  const labelEl = headerEl?.querySelector('#page-zoom-label');
  let stepIndex = readSavedZoomIndex();
  const isDark = variant === 'dark';

  function syncZoom(persist) {
    const zoom = PAGE_ZOOM_STEPS[stepIndex];
    const pct = Math.round(zoom * 100);
    const nextZoom = PAGE_ZOOM_STEPS[(stepIndex + 1) % PAGE_ZOOM_STEPS.length];
    const nextPct = Math.round(nextZoom * 100);
    const isZoomed = stepIndex > 0;
    const isMax = stepIndex === PAGE_ZOOM_STEPS.length - 1;

    applyPageZoom(zoom);

    if (persist) {
      try {
        if (isZoomed) {
          window.localStorage.setItem(PAGE_ZOOM_STORAGE_KEY, String(zoom));
        } else {
          window.localStorage.removeItem(PAGE_ZOOM_STORAGE_KEY);
        }
      } catch {
        // Ignore storage restrictions in private browsing
      }
    }

    if (!btn) return;
    btn.setAttribute('aria-pressed', String(isZoomed));
    btn.setAttribute(
      'aria-label',
      isMax
        ? `Page size is ${pct}%. Activate to reset to 100%`
        : `Page size is ${pct}%. Activate to increase to ${nextPct}%`
    );
    btn.title = isMax
      ? `Reset page size to 100% (currently ${pct}%)`
      : `Increase page size to ${nextPct}%`;

    if (isDark) {
      btn.classList.toggle('bg-white', isZoomed);
      btn.classList.toggle('border-white', isZoomed);
      btn.classList.toggle('text-[var(--bio-burgundy,#840B31)]', isZoomed);
      btn.classList.toggle('hover:bg-white/90', isZoomed);

      btn.classList.toggle('bg-white/10', !isZoomed);
      btn.classList.toggle('border-white/30', !isZoomed);
      btn.classList.toggle('text-white', !isZoomed);
      btn.classList.toggle('hover:bg-white/20', !isZoomed);
    } else {
      btn.classList.toggle('bg-[#7C0F2E]', isZoomed);
      btn.classList.toggle('border-[#7C0F2E]', isZoomed);
      btn.classList.toggle('text-white', isZoomed);
      btn.classList.toggle('hover:bg-[#630C25]', isZoomed);
      btn.classList.toggle('hover:text-white', isZoomed);

      btn.classList.toggle('bg-white/80', !isZoomed);
      btn.classList.toggle('border-[#032A6E]/25', !isZoomed);
      btn.classList.toggle('text-[#032A6E]', !isZoomed);
      btn.classList.toggle('hover:bg-white', !isZoomed);
      btn.classList.toggle('hover:text-[#7C0F2E]', !isZoomed);
    }

    if (iconEl) {
      iconEl.textContent = isZoomed ? 'text_decrease' : 'text_increase';
    }
    if (labelEl) {
      labelEl.textContent = '';
      labelEl.classList.add('hidden');
    }
  }

  syncZoom(false);

  if (btn) {
    btn.addEventListener('click', () => {
      stepIndex = (stepIndex + 1) % PAGE_ZOOM_STEPS.length;
      syncZoom(true);
    });
  }
}

function wireHeaderControls(headerEl) {
  wirePageZoomControl(headerEl);

  window.addEventListener(
    'scroll',
    () => {
      headerEl.classList.toggle('shadow-md', window.scrollY > 20);
    },
    { passive: true }
  );

  const toggle = headerEl.querySelector('#mobile-menu-toggle');
  const menu = headerEl.querySelector('#mobile-menu');
  const icon = headerEl.querySelector('#mobile-menu-icon');
  const practiceToggle = headerEl.querySelector('#mobile-practice-toggle');
  const practiceSubmenu = headerEl.querySelector('#mobile-practice-submenu');
  const practiceIcon = headerEl.querySelector('#mobile-practice-icon');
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

/**
 * Renders the shared header & footer into #site-header and #site-footer and
 * attaches scroll & mobile-menu behaviors.
 *
 * @param {Object} [options]
 * @param {string} [options.root]
 * @param {string} [options.currentPage]
 * @param {string} [options.activeNav]
 * @param {string} [options.activePractice]
 */
export function initSiteChrome(options = {}) {
  const headerEl = document.getElementById('site-header');
  const footerEl = document.getElementById('site-footer');

  const context = {
    root: options.root ?? headerEl?.dataset.root ?? '.',
    currentPage: options.currentPage ?? headerEl?.dataset.page ?? '',
    activeNav: options.activeNav ?? headerEl?.dataset.active ?? '',
    activePractice: options.activePractice ?? headerEl?.dataset.activePractice ?? '',
  };

  if (headerEl) {
    headerEl.innerHTML = buildHeaderMarkup(context);
    wireHeaderControls(headerEl);
  }

  if (footerEl) {
    footerEl.innerHTML = buildFooterMarkup(context);
  }
}

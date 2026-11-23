/**
 * course/watch-chrome.js
 * Site-level chrome for /course/watch.html:
 *   - Populates the breadcrumb, "Teaching N of M" eyebrow, subtitle, and fallback H1
 *   - Renders Previous / Next Teaching navigation cards from lessons/index.js
 *   - Wires the shared landing-page sticky header & mobile dropdown menu
 *
 * Kept separate from player.js so the core kkgr-player engine stays untouched.
 */

import { LESSONS, lessonUrl, resolveLessonId } from './lessons/index.js';

function initWatchChrome() {
  const allLessons = Object.values(LESSONS);
  const injected = (typeof window !== 'undefined' && window.KKGR_LESSON) || null;
  const resolvedId = resolveLessonId();
  const activeLesson = injected || LESSONS[resolvedId] || allLessons[0];
  if (!activeLesson) return;

  const index = allLessons.findIndex((l) => l.id === activeLesson.id);
  const position = index >= 0 ? index + 1 : 1;
  const displayName = activeLesson.name || activeLesson.title || activeLesson.id;

  const breadcrumbEl = document.getElementById('breadcrumb-lesson');
  if (breadcrumbEl) breadcrumbEl.textContent = displayName;

  const badgeEl = document.getElementById('teaching-badge');
  if (badgeEl) {
    badgeEl.textContent = `Teaching ${position} of ${allLessons.length}`;
  }

  const nameEl = document.getElementById('lesson-name');
  if (nameEl && !nameEl.textContent.trim()) {
    nameEl.textContent = displayName;
    nameEl.hidden = false;
  }

  const subtitleEl = document.getElementById('teaching-subtitle');
  if (subtitleEl) {
    const teacher = activeLesson.title || 'Khenchen Rinpoche';
    const series = activeLesson.subtitle || 'Teachings on the Jewel Ornament of Liberation';
    subtitleEl.textContent = `${teacher} · ${series}`;
  }

  renderSeriesNav(allLessons, index);
}

function renderSeriesNav(allLessons, currentIndex) {
  const prevEl = document.getElementById('prev-teaching-link');
  const nextEl = document.getElementById('next-teaching-link');
  if (!prevEl || !nextEl || currentIndex < 0) return;

  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  if (prevLesson) {
    prevEl.href = lessonUrl(prevLesson.id);
    prevEl.classList.remove('opacity-45', 'pointer-events-none');
    prevEl.removeAttribute('aria-disabled');
    prevEl.innerHTML = `
      <span class="material-symbols-outlined text-[20px] text-[#7C0F2E] shrink-0 transition-transform group-hover:-translate-x-1" aria-hidden="true">arrow_back</span>
      <span class="min-w-0">
        <span class="block font-label-md text-[11px] font-semibold tracking-wider uppercase text-[#574143]">Previous · Teaching ${currentIndex}</span>
        <span class="block font-headline-sm text-[20px] font-semibold text-[#1A2744] group-hover:text-[#7C0F2E] truncate">${escapeHtml(prevLesson.name || prevLesson.id)}</span>
      </span>
    `;
  } else {
    prevEl.removeAttribute('href');
    prevEl.classList.add('opacity-45', 'pointer-events-none');
    prevEl.setAttribute('aria-disabled', 'true');
    prevEl.innerHTML = `
      <span class="material-symbols-outlined text-[20px] text-[#8A7173] shrink-0" aria-hidden="true">arrow_back</span>
      <span class="min-w-0">
        <span class="block font-label-md text-[11px] font-semibold tracking-wider uppercase text-[#8A7173]">Previous Teaching</span>
        <span class="block font-headline-sm text-[19px] text-[#8A7173]">Start of series</span>
      </span>
    `;
  }

  if (nextLesson) {
    nextEl.href = lessonUrl(nextLesson.id);
    nextEl.classList.remove('opacity-45', 'pointer-events-none');
    nextEl.removeAttribute('aria-disabled');
    nextEl.innerHTML = `
      <span class="min-w-0 text-right">
        <span class="block font-label-md text-[11px] font-semibold tracking-wider uppercase text-[#574143]">Next · Teaching ${currentIndex + 2}</span>
        <span class="block font-headline-sm text-[20px] font-semibold text-[#1A2744] group-hover:text-[#7C0F2E] truncate">${escapeHtml(nextLesson.name || nextLesson.id)}</span>
      </span>
      <span class="material-symbols-outlined text-[20px] text-[#7C0F2E] shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
    `;
  } else {
    nextEl.removeAttribute('href');
    nextEl.classList.add('opacity-45', 'pointer-events-none');
    nextEl.setAttribute('aria-disabled', 'true');
    nextEl.innerHTML = `
      <span class="min-w-0 text-right">
        <span class="block font-label-md text-[11px] font-semibold tracking-wider uppercase text-[#8A7173]">Next Teaching</span>
        <span class="block font-headline-sm text-[19px] text-[#8A7173]">More teachings coming soon</span>
      </span>
      <span class="material-symbols-outlined text-[20px] text-[#8A7173] shrink-0" aria-hidden="true">done_all</span>
    `;
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function initSiteHeaderControls() {
  window.addEventListener(
    'scroll',
    () => {
      const header = document.querySelector('header.site-topbar');
      if (!header) return;
      if (window.scrollY > 20) header.classList.add('shadow-md');
      else header.classList.remove('shadow-md');
    },
    { passive: true }
  );

  const toggle = document.getElementById('mobile-menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const icon = document.getElementById('mobile-menu-icon');
  const practiceToggle = document.getElementById('mobile-practice-toggle');
  const practiceSubmenu = document.getElementById('mobile-practice-submenu');
  const practiceIcon = document.getElementById('mobile-practice-icon');
  if (!toggle || !menu || !icon) return;

  let isOpen = false;
  let isPracticeOpen = false;

  function setPracticeOpen(open) {
    if (!practiceToggle || !practiceSubmenu || !practiceIcon) return;
    isPracticeOpen = open;
    practiceToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    practiceSubmenu.setAttribute('aria-hidden', open ? 'false' : 'true');
    practiceSubmenu.style.gridTemplateRows = open ? '1fr' : '0fr';
    practiceIcon.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
  }

  function setOpen(open) {
    isOpen = open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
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

initWatchChrome();
initSiteHeaderControls();

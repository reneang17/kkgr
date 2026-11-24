/**
 * course/watch-chrome.js
 * Site-level chrome for /course/watch.html:
 *   - Applies the shared Tailwind theme config & renders shared header/footer
 *   - Populates the breadcrumb, "Teaching N of M" badge, subtitle, and fallback H1
 *   - Renders Previous / Next Teaching navigation cards from lessons/index.js
 *
 * Kept separate from player.js so the core kkgr-player engine stays untouched.
 */

import '../shared/tailwind-config.js';
import { initSiteChrome } from '../shared/site-chrome.js';
import { LESSONS, lessonUrl, resolveLessonId } from './lessons/index.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

initSiteChrome();
initWatchChrome();

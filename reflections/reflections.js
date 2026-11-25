/**
 * reflections/reflections.js
 * Entry module for daily-reflection.html:
 *   - Applies shared Tailwind theme tokens & renders shared header/footer
 *   - Displays Today's Reflection (deterministic by date, or ?r=<id> permalink)
 *   - Provides prev/next/another navigation, Copy Quote, Share Link, and a
 *     calm 60-second Quiet Contemplation breathing timer
 *   - Renders theme filter pills and the full browsable collection grid
 */

import '../shared/tailwind-config.js';
import { initSiteChrome } from '../shared/site-chrome.js';
import {
  REFLECTION_THEMES,
  REFLECTIONS,
  getDailyReflectionIndex,
} from './reflections-data.js';

const dailyIndex = getDailyReflectionIndex(new Date(), REFLECTIONS.length);
let activeIndex = dailyIndex;
let activeTheme = 'all';

// Contemplation timer state (60 seconds)
const CONTEMPLATION_SECONDS = 60;
let timerInterval = null;
let timerRemaining = CONTEMPLATION_SECONDS;

// DOM references
const dateEl = document.getElementById('reflection-date');
const countEl = document.getElementById('reflection-count');
const eyebrowEl = document.getElementById('featured-eyebrow');
const themeBadgeEl = document.getElementById('featured-theme');
const indexBadgeEl = document.getElementById('featured-index');
const titleEl = document.getElementById('featured-title');
const quoteEl = document.getElementById('featured-quote');
const promptEl = document.getElementById('featured-prompt');
const sourceEl = document.getElementById('featured-source');
const watchLinkEl = document.getElementById('featured-watch-link');
const cardStageEl = document.getElementById('featured-card-stage');

const prevBtn = document.getElementById('reflection-prev');
const nextBtn = document.getElementById('reflection-next');
const randomBtn = document.getElementById('reflection-random');
const todayBtn = document.getElementById('reflection-today');
const copyBtn = document.getElementById('reflection-copy');
const copyLabelEl = document.getElementById('reflection-copy-label');

const timerBtn = document.getElementById('contemplation-toggle');
const timerIconEl = document.getElementById('contemplation-icon');
const timerLabelEl = document.getElementById('contemplation-label');
const timerBarWrapEl = document.getElementById('contemplation-bar-wrap');
const timerBarEl = document.getElementById('contemplation-bar');
const timerCueEl = document.getElementById('contemplation-cue');

const themeFiltersEl = document.getElementById('theme-filters');
const gridEl = document.getElementById('reflections-grid');
const gridCountEl = document.getElementById('grid-count');

function formatTodayDate() {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(new Date());
  } catch {
    return '';
  }
}

function resolveInitialIndex() {
  const requestedId = new URLSearchParams(window.location.search).get('r');
  if (requestedId) {
    const found = REFLECTIONS.findIndex((item) => item.id === requestedId);
    if (found >= 0) return found;
  }
  return dailyIndex;
}

function stopContemplationTimer() {
  if (timerInterval !== null) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRemaining = CONTEMPLATION_SECONDS;
  if (timerIconEl) timerIconEl.textContent = 'self_improvement';
  if (timerLabelEl) timerLabelEl.textContent = 'Pause & Reflect (1 min)';
  if (timerBtn) timerBtn.setAttribute('aria-pressed', 'false');
  if (timerBarWrapEl) timerBarWrapEl.classList.add('hidden');
  if (timerBarEl) timerBarEl.style.width = '0%';
}

function startContemplationTimer() {
  stopContemplationTimer();
  timerRemaining = CONTEMPLATION_SECONDS;
  if (timerIconEl) timerIconEl.textContent = 'stop_circle';
  if (timerBtn) timerBtn.setAttribute('aria-pressed', 'true');
  if (timerBarWrapEl) timerBarWrapEl.classList.remove('hidden');

  const updateTick = () => {
    const elapsed = CONTEMPLATION_SECONDS - timerRemaining;
    const pct = Math.min(100, (elapsed / CONTEMPLATION_SECONDS) * 100);
    if (timerBarEl) timerBarEl.style.width = `${pct}%`;

    const secStr = String(timerRemaining).padStart(2, '0');
    if (timerLabelEl) timerLabelEl.textContent = `Resting in silence · 0:${secStr}`;

    if (timerCueEl) {
      // Gentle 10-second alternating breath cue
      const phase = Math.floor(elapsed / 5) % 2;
      timerCueEl.textContent =
        phase === 0
          ? 'Inhale gently — welcome clarity and compassion…'
          : 'Exhale slowly — release tension and rest the mind…';
    }

    if (timerRemaining <= 0) {
      window.clearInterval(timerInterval);
      timerInterval = null;
      if (timerIconEl) timerIconEl.textContent = 'check_circle';
      if (timerLabelEl) timerLabelEl.textContent = 'Contemplation complete';
      if (timerCueEl) timerCueEl.textContent = 'May this moment of stillness benefit all sentient beings.';
      if (timerBtn) timerBtn.setAttribute('aria-pressed', 'false');
      return;
    }

    timerRemaining -= 1;
  };

  updateTick();
  timerInterval = window.setInterval(updateTick, 1000);
}

function renderFeatured(index, { updateUrl = false, scrollToStage = false } = {}) {
  activeIndex = ((index % REFLECTIONS.length) + REFLECTIONS.length) % REFLECTIONS.length;
  const item = REFLECTIONS[activeIndex];
  if (!item) return;

  const isToday = activeIndex === dailyIndex;

  if (eyebrowEl) {
    eyebrowEl.textContent = isToday ? 'Today’s Reflection' : 'Selected Reflection';
  }
  if (themeBadgeEl) {
    themeBadgeEl.textContent = item.themeLabel;
  }
  if (indexBadgeEl) {
    indexBadgeEl.textContent = `${activeIndex + 1} of ${REFLECTIONS.length}`;
  }
  if (titleEl) {
    titleEl.textContent = item.title;
  }
  if (quoteEl) {
    quoteEl.textContent = `“${item.quote}”`;
  }
  if (promptEl) {
    promptEl.textContent = item.prompt;
  }
  if (sourceEl) {
    sourceEl.textContent = item.sourceTitle;
  }
  if (watchLinkEl) {
    if (item.lessonId) {
      watchLinkEl.href = `course/watch.html?lesson=${encodeURIComponent(item.lessonId)}`;
      watchLinkEl.classList.remove('hidden');
    } else {
      watchLinkEl.classList.add('hidden');
    }
  }
  if (todayBtn) {
    todayBtn.classList.toggle('hidden', isToday);
  }

  if (updateUrl && window.history && typeof window.history.replaceState === 'function') {
    const url = new URL(window.location.href);
    if (isToday) {
      url.searchParams.delete('r');
    } else {
      url.searchParams.set('r', item.id);
    }
    window.history.replaceState({}, '', url.toString());
  }

  // Highlight matching card in the collection grid
  if (gridEl) {
    gridEl.querySelectorAll('[data-reflection-card]').forEach((card) => {
      const isSelected = card.getAttribute('data-reflection-card') === item.id;
      card.classList.toggle('border-[#285E51]', isSelected);
      card.classList.toggle('ring-1', isSelected);
      card.classList.toggle('ring-[#285E51]/30', isSelected);
      card.classList.toggle('bg-[#F5F9F7]', isSelected);
      card.classList.toggle('bg-white', !isSelected);
      card.setAttribute('aria-current', isSelected ? 'true' : 'false');
    });
  }

  if (scrollToStage && cardStageEl) {
    cardStageEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function renderThemeFilters() {
  if (!themeFiltersEl) return;

  const buttons = REFLECTION_THEMES.map((theme) => {
    const isActive = theme.id === activeTheme;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(isActive));
    btn.className = isActive
      ? 'px-4 py-2 rounded-full bg-[#285E51] text-white font-label-md text-xs font-semibold tracking-wider uppercase shadow-sm transition-all'
      : 'px-4 py-2 rounded-full bg-white border border-[#E5DEC9] text-[#574143] hover:border-[#285E51] hover:text-[#285E51] font-label-md text-xs font-semibold tracking-wider uppercase transition-all';
    btn.textContent = theme.label;
    btn.addEventListener('click', () => {
      activeTheme = theme.id;
      renderThemeFilters();
      renderCollectionGrid();
    });
    return btn;
  });

  themeFiltersEl.replaceChildren(...buttons);
}

function buildReflectionCard(item, index) {
  const isSelected = index === activeIndex;
  const isToday = index === dailyIndex;

  const card = document.createElement('article');
  card.setAttribute('data-reflection-card', item.id);
  card.setAttribute('aria-current', isSelected ? 'true' : 'false');
  card.className = [
    'group relative flex flex-col justify-between rounded-xl border p-6 shadow-sm hover:shadow-lg hover:border-[#285E51]/60 transition-all duration-300 hover:-translate-y-0.5',
    isSelected
      ? 'border-[#285E51] ring-1 ring-[#285E51]/30 bg-[#F5F9F7]'
      : 'border-[#E5DEC9] bg-white',
  ].join(' ');

  const top = document.createElement('div');

  const metaRow = document.createElement('div');
  metaRow.className = 'flex items-center justify-between gap-2 mb-3';

  const themePill = document.createElement('span');
  themePill.className =
    'inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#285E51]/10 text-[#285E51] font-label-md text-[11px] font-semibold tracking-wider uppercase';
  themePill.textContent = item.themeLabel;
  metaRow.appendChild(themePill);

  if (isToday) {
    const todayPill = document.createElement('span');
    todayPill.className =
      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAB75F]/25 text-[#3C2300] font-label-md text-[10px] font-semibold tracking-wider uppercase';
    todayPill.textContent = 'Today';
    metaRow.appendChild(todayPill);
  }

  const heading = document.createElement('h3');
  heading.className =
    'font-headline-sm text-[22px] leading-snug font-semibold text-[#1A2744] group-hover:text-[#285E51] transition-colors mb-3';
  heading.textContent = item.title;

  const blockquote = document.createElement('blockquote');
  blockquote.className = 'font-bitter italic text-[16px] leading-[1.6] text-[#1B1C19]/90 mb-5';
  blockquote.textContent = `“${item.quote}”`;

  top.append(metaRow, heading, blockquote);

  const footer = document.createElement('div');
  footer.className = 'pt-4 border-t border-[#E5DEC9]/80 flex items-center justify-between gap-3';

  const openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.className =
    'inline-flex items-center gap-1.5 text-[#285E51] hover:text-[#1A2744] font-label-md text-xs font-semibold tracking-wider uppercase transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#285E51] rounded';
  openBtn.innerHTML =
    '<span>Reflect on This</span><span class="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-0.5" aria-hidden="true">arrow_upward</span>';
  openBtn.addEventListener('click', () => {
    stopContemplationTimer();
    renderFeatured(index, { updateUrl: true, scrollToStage: true });
  });

  footer.appendChild(openBtn);

  if (item.lessonId) {
    const sourceLink = document.createElement('a');
    sourceLink.href = `course/watch.html?lesson=${encodeURIComponent(item.lessonId)}`;
    sourceLink.className =
      'inline-flex items-center gap-1 text-[#574143] hover:text-[#7C0F2E] font-label-md text-[11px] font-medium transition-colors';
    sourceLink.setAttribute('aria-label', `Watch source teaching for ${item.title}`);
    sourceLink.innerHTML =
      '<span class="material-symbols-outlined text-[15px]" aria-hidden="true">play_circle</span><span>Teaching</span>';
    footer.appendChild(sourceLink);
  }

  card.append(top, footer);
  return card;
}

function renderCollectionGrid() {
  if (!gridEl) return;

  const entries = REFLECTIONS.map((item, index) => ({ item, index })).filter(
    ({ item }) => activeTheme === 'all' || item.theme === activeTheme
  );

  if (gridCountEl) {
    gridCountEl.textContent =
      entries.length === 1 ? '1 reflection' : `${entries.length} reflections`;
  }

  gridEl.replaceChildren(...entries.map(({ item, index }) => buildReflectionCard(item, index)));
}

async function copyActiveReflection() {
  const item = REFLECTIONS[activeIndex];
  if (!item) return;
  const text = `“${item.quote}”\n— Most Venerable Khenchen Konchog Gyaltshen Rinpoche (${item.sourceTitle})`;

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    if (copyLabelEl) {
      copyLabelEl.textContent = 'Copied';
      window.setTimeout(() => {
        copyLabelEl.textContent = 'Copy Quote';
      }, 2200);
    }
  } catch {
    if (copyLabelEl) copyLabelEl.textContent = 'Copy Quote';
  }
}

// Wire controls
if (prevBtn) {
  prevBtn.addEventListener('click', () => {
    stopContemplationTimer();
    renderFeatured(activeIndex - 1, { updateUrl: true });
  });
}

if (nextBtn) {
  nextBtn.addEventListener('click', () => {
    stopContemplationTimer();
    renderFeatured(activeIndex + 1, { updateUrl: true });
  });
}

if (randomBtn) {
  randomBtn.addEventListener('click', () => {
    stopContemplationTimer();
    if (REFLECTIONS.length <= 1) return;
    let next = activeIndex;
    while (next === activeIndex) {
      next = Math.floor(Math.random() * REFLECTIONS.length);
    }
    renderFeatured(next, { updateUrl: true });
  });
}

if (todayBtn) {
  todayBtn.addEventListener('click', () => {
    stopContemplationTimer();
    renderFeatured(dailyIndex, { updateUrl: true });
  });
}

if (copyBtn) {
  copyBtn.addEventListener('click', copyActiveReflection);
}

if (timerBtn) {
  timerBtn.addEventListener('click', () => {
    if (timerInterval !== null) {
      stopContemplationTimer();
    } else {
      startContemplationTimer();
    }
  });
}

// Boot page
initSiteChrome();

if (dateEl) {
  const formatted = formatTodayDate();
  if (formatted) dateEl.textContent = formatted;
}
if (countEl) {
  countEl.textContent = String(REFLECTIONS.length);
}

activeIndex = resolveInitialIndex();
renderThemeFilters();
renderCollectionGrid();
renderFeatured(activeIndex, { updateUrl: false });

/**
 * course/course-landing.js
 * Renders the Jewel Ornament of Liberation course overview from lessons/index.js.
 *
 * Reads only pure lesson metadata (id, name, subtitle, videoId, segments, slides,
 * handout). Never imports player.js so the course index stays fast and does not
 * load the YouTube IFrame API.
 */

import { LESSONS, lessonUrl } from './lessons/index.js';

function thumbnailUrl(videoId) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/mqdefault.jpg`;
}

function parseTimestampSeconds(timeStr) {
  if (typeof timeStr === 'number') return timeStr;
  if (!timeStr || typeof timeStr !== 'string') return 0;
  const parts = timeStr.trim().split(':').map(Number);
  if (parts.some(isNaN)) return 0;
  if (parts.length === 4) return parts[0] * 3600 + parts[1] * 60 + parts[2] + parts[3] / 100;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0];
  return 0;
}

function estimateDurationMinutes(lesson) {
  let maxSec = 0;
  (lesson.segments || []).forEach((seg) => {
    const s = parseTimestampSeconds(seg.at);
    if (s > maxSec) maxSec = s;
  });
  (lesson.slides || []).forEach((slide) => {
    const s = parseTimestampSeconds(slide.at);
    if (s > maxSec) maxSec = s;
  });
  if (maxSec <= 0) return '';
  return `${Math.round(maxSec / 60)} min`;
}

function countTopics(lesson) {
  const slides = lesson.slides || [];
  const announcements = slides.filter((s) => s.kind === 'announcement' && s.segment !== false);
  return announcements.length;
}

function countTakeaways(lesson) {
  const slides = lesson.slides || [];
  return slides.filter((s) => s.kind === 'takeaways').length;
}

function buildTeachingCard(lesson, position) {
  const duration = estimateDurationMinutes(lesson);
  const topicCount = countTopics(lesson);
  const takeawayCount = countTakeaways(lesson);
  const hasHandout = Boolean(lesson.handout && lesson.handout.file);

  const card = document.createElement('a');
  card.href = lessonUrl(lesson.id);
  card.className =
    'group flex flex-col bg-white border border-[#E5DEC9] rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:border-[#7C0F2E]/50 transition-all duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C0F2E]';
  card.setAttribute('aria-label', `Watch Teaching ${position}: ${lesson.name || lesson.id}`);

  // Thumbnail stage
  const thumbWrap = document.createElement('div');
  thumbWrap.className = 'relative aspect-video w-full bg-[#043380]/10 overflow-hidden';

  if (lesson.videoId) {
    const img = document.createElement('img');
    img.src = thumbnailUrl(lesson.videoId);
    img.alt = '';
    img.loading = 'lazy';
    img.width = 320;
    img.height = 180;
    img.className = 'w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]';
    thumbWrap.appendChild(img);
  }

  // Subtle dark bottom scrim for crisp badges
  const scrim = document.createElement('div');
  scrim.setAttribute('aria-hidden', 'true');
  scrim.className =
    'pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A2744]/65 via-transparent to-[#1A2744]/20';
  thumbWrap.appendChild(scrim);

  // Bottom-left Teaching badge (avoids covering the lineage logo in the top-left of thumbnails)
  const badge = document.createElement('span');
  badge.className =
    'absolute bottom-3 left-3 inline-flex items-center px-2.5 py-1 rounded bg-[#7C0F2E]/95 text-white font-label-md text-[11px] font-semibold tracking-wider uppercase shadow';
  badge.textContent = `Teaching ${position}`;
  thumbWrap.appendChild(badge);

  // Bottom-right duration pill
  if (duration) {
    const durPill = document.createElement('span');
    durPill.className =
      'absolute bottom-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1B1C19]/85 text-white font-label-md text-[11px] font-medium backdrop-blur-sm';
    durPill.innerHTML = `<span class="material-symbols-outlined text-[13px]" aria-hidden="true">schedule</span><span>${duration}</span>`;
    thumbWrap.appendChild(durPill);
  }

  // Card body
  const body = document.createElement('div');
  body.className = 'flex-1 p-6 flex flex-col';

  const heading = document.createElement('h2');
  heading.className =
    'font-headline-sm text-[24px] leading-snug font-semibold text-[#1A2744] group-hover:text-[#7C0F2E] transition-colors mb-2';
  heading.textContent = lesson.name || lesson.id;

  const subtitle = document.createElement('p');
  subtitle.className = 'font-body-md text-[17px] leading-relaxed text-[#574143] mb-4';
  subtitle.textContent = lesson.subtitle || 'Teachings on the Jewel Ornament of Liberation';

  // Metadata pills (topics, takeaways, PDF handout)
  const metaRow = document.createElement('div');
  metaRow.className = 'flex flex-wrap items-center gap-2 mb-5 mt-auto';

  if (topicCount > 0) {
    const pill = document.createElement('span');
    pill.className =
      'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5F3EE] border border-[#E5DEC9] text-[#574143] font-label-md text-[11px] font-medium';
    pill.innerHTML = `<span class="material-symbols-outlined text-[14px] text-[#7C0F2E]" aria-hidden="true">bookmark</span><span>${topicCount} topics</span>`;
    metaRow.appendChild(pill);
  }

  if (takeawayCount > 0) {
    const pill = document.createElement('span');
    pill.className =
      'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5F3EE] border border-[#E5DEC9] text-[#574143] font-label-md text-[11px] font-medium';
    pill.innerHTML = `<span class="material-symbols-outlined text-[14px] text-[#032A6E]" aria-hidden="true">auto_awesome</span><span>${takeawayCount} takeaways</span>`;
    metaRow.appendChild(pill);
  }

  if (hasHandout) {
    const pill = document.createElement('span');
    pill.className =
      'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF9FA] border border-[#DDBFC2] text-[#7C0F2E] font-label-md text-[11px] font-medium';
    pill.innerHTML = `<span class="material-symbols-outlined text-[14px]" aria-hidden="true">description</span><span>PDF Handout</span>`;
    metaRow.appendChild(pill);
  }

  // Footer CTA
  const footer = document.createElement('div');
  footer.className =
    'pt-4 border-t border-[#F0EEE9] flex items-center justify-between text-[#7C0F2E] font-label-md text-xs font-semibold tracking-wider uppercase';
  footer.innerHTML = `
    <span>Watch Teaching</span>
    <span class="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
  `;

  body.append(heading, subtitle, metaRow, footer);
  card.append(thumbWrap, body);
  return card;
}

function initSiteHeaderControls() {
  window.addEventListener(
    'scroll',
    () => {
      const header = document.querySelector('header');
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

const grid = document.getElementById('lesson-grid');
const countEl = document.getElementById('teaching-count');
const lessons = Object.values(LESSONS);

if (countEl) {
  countEl.textContent = String(lessons.length);
}

if (grid) {
  grid.replaceChildren(...lessons.map((lesson, idx) => buildTeachingCard(lesson, idx + 1)));
}

initSiteHeaderControls();

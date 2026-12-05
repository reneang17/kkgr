/**
 * course/course-landing.js
 * Renders the Jewel Ornament of Liberation course overview from lessons/index.js.
 *
 * Reads only pure lesson metadata (id, name, subtitle, videoId, segments, slides,
 * handout). Never imports player.js so the course index stays fast and does not
 * load the YouTube IFrame API.
 */

import '../shared/tailwind-config.js';
import { initSiteChrome } from '../shared/site-chrome.js';
import { LESSONS, lessonUrl } from './lessons/index.js';
import { parseTimestamp } from './utils/time.js';

function thumbnailUrl(videoId) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/mqdefault.jpg`;
}

function estimateDurationMinutes(lesson) {
  let maxSec = 0;
  (lesson.segments || []).forEach((seg) => {
    const s = parseTimestamp(seg.at);
    if (s > maxSec) maxSec = s;
  });
  (lesson.slides || []).forEach((slide) => {
    const s = parseTimestamp(slide.at);
    if (s > maxSec) maxSec = s;
  });
  if (maxSec <= 0) return '';
  return `${Math.round(maxSec / 60)} min`;
}

function buildTeachingCard(lesson, position) {
  const duration = estimateDurationMinutes(lesson);

  const card = document.createElement('a');
  card.href = lessonUrl(lesson.id);
  card.className =
    'group flex flex-col bg-white border border-[#E5DEC9] rounded-lg overflow-hidden shadow-sm hover:shadow-md hover:border-[#7C0F2E]/50 transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C0F2E]';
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

  // Bottom-right duration pill
  if (duration) {
    const durPill = document.createElement('span');
    durPill.className =
      'absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1B1C19]/85 text-white font-label-md text-[10px] font-medium backdrop-blur-sm';
    durPill.innerHTML = `<span class="material-symbols-outlined text-[12px]" aria-hidden="true">schedule</span><span>${duration}</span>`;
    thumbWrap.appendChild(durPill);
  }

  // Card body: title only
  const body = document.createElement('div');
  body.className = 'flex-1 px-3 py-2.5';

  const heading = document.createElement('h3');
  heading.className =
    'font-headline-sm text-[16px] leading-snug font-semibold text-[#1A2744] group-hover:text-[#7C0F2E] transition-colors line-clamp-2';
  heading.textContent = `${position}. ${lesson.name || lesson.id}`;

  body.append(heading);
  card.append(thumbWrap, body);
  return card;
}

function buildComingSoonCard() {
  const card = document.createElement('div');
  card.className =
    'flex flex-col items-center justify-center text-center gap-1.5 p-4 rounded-lg border-2 border-dashed border-[#DDBFC2] bg-[#FFF9FA] text-[#7C0F2E] min-h-[140px]';
  card.innerHTML = `
    <span class="material-symbols-outlined text-[26px]" aria-hidden="true">hourglass_empty</span>
    <p class="font-headline-sm text-[16px] leading-snug font-semibold">More teachings coming soon</p>
    <p class="font-body-md text-[13px] leading-snug text-[#574143]">New sessions are added as they are processed.</p>
  `;
  return card;
}

const grid = document.getElementById('lesson-grid');
const lessons = Object.values(LESSONS);

if (grid) {
  grid.replaceChildren(
    ...lessons.map((lesson, idx) => buildTeachingCard(lesson, idx + 1)),
    buildComingSoonCard(),
  );
}

initSiteChrome();

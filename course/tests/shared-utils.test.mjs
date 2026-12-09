/**
 * course/tests/shared-utils.test.mjs
 * Zero-dependency checks for shared utilities:
 *   - course/utils/time.js (parseTimestamp, formatTime)
 *   - shared/site-config.js (resolveSiteHref, SITE_CONFIG structure)
 *
 * Run with: node course/tests/shared-utils.test.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTimestamp, formatTime } from '../utils/time.js';
import { SITE_CONFIG, resolveSiteHref } from '../../shared/site-config.js';
import { LESSONS } from '../lessons/index.js';
import * as ReflectionData from '../../reflections/reflections-data.js';
import {
  CANVAS_BACKGROUNDS,
  getDailyReflectionIndex,
  pickRandomBackground,
  pickRandomReflectionIndex,
} from '../../reflections/reflections-data.js';
import {
  REFLECTION_PAGE,
  hasMultipleParagraphs,
  tokenizeQuote,
  paginateText,
} from '../../reflections/quote-canvas.js';
import {
  TEACHINGS_IMAGE_DIR,
  TEACHING_LOCATIONS,
  MAP_REGIONS,
  buildTeachingPhotoSrc,
} from '../../biography/teachings-map-data.js';
import {
  WORLD_MAP_VIEWBOX,
  WORLD_COUNTRY_PATHS,
  projectLonLat,
} from '../../biography/world-map-paths.js';
import {
  MEDITATIONS,
  buildYouTubeEmbedUrl,
  buildYouTubeThumbnail,
  buildYouTubeWatchUrl,
} from '../../meditation/meditation-data.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

let failures = 0;
let checks = 0;

function check(name, condition, detail) {
  checks++;
  if (condition) {
    console.log(`  ok   ${name}`);
  } else {
    failures++;
    console.log(`  FAIL ${name}${detail ? '  -> ' + detail : ''}`);
  }
}

console.log('shared utilities & site config\n');

/* ---- Timestamp parsing & formatting ---- */
check('parseTimestamp handles m:ss', parseTimestamp('3:15') === 195);
check('parseTimestamp handles h:mm:ss.ms', Math.abs(parseTimestamp('00:53:43.100') - 3223.1) < 1e-6);
check('parseTimestamp handles h:mm:ss:cs', Math.abs(parseTimestamp('1:02:03:50') - 3723.5) < 1e-6);
check('parseTimestamp passes through finite numbers', parseTimestamp(42.5) === 42.5);
check('parseTimestamp returns 0 for invalid input', parseTimestamp('bad') === 0 && parseTimestamp(null) === 0);

check('formatTime formats sub-hour values as m:ss', formatTime(195) === '3:15');
check('formatTime pads single-digit seconds', formatTime(65) === '1:05');
check('formatTime formats >= 1 hour as h:mm:ss', formatTime(3665) === '1:01:05');
check('formatTime clamps negative and NaN to 0:00', formatTime(-5) === '0:00' && formatTime(NaN) === '0:00');

/* ---- Site href resolution ---- */
check('landing same-page root link resolves to #',
  resolveSiteHref('index.html', { root: '.', currentPage: 'index.html' }) === '#');
check('landing same-page anchor resolves to #about',
  resolveSiteHref('index.html#about', { root: '.', currentPage: 'index.html' }) === '#about');
check('landing course link resolves to course/index.html',
  resolveSiteHref('course/index.html', { root: '.', currentPage: 'index.html' }) === 'course/index.html');
check('course page link to landing anchor resolves to ../index.html#about',
  resolveSiteHref('index.html#about', { root: '..', currentPage: 'course/index.html' }) === '../index.html#about');
check('course watch page link to sibling course/index.html resolves to index.html',
  resolveSiteHref('course/index.html', { root: '..', currentPage: 'course/watch.html' }) === 'index.html');
check('external URLs pass through unchanged',
  resolveSiteHref('https://vajrapub.com', { root: '..', currentPage: 'course/watch.html' }) === 'https://vajrapub.com');

/* ---- Site config integrity ---- */
check('SITE_CONFIG defines brand name and 5 practice pathways',
  Boolean(SITE_CONFIG.brand.name) && SITE_CONFIG.practiceItems.length === 5);
check('SITE_CONFIG includes Jewel Ornament course link',
  SITE_CONFIG.practiceItems.some((item) => item.path === 'course/index.html'));
check('SITE_CONFIG includes Daily Reflection link',
  SITE_CONFIG.practiceItems.some((item) => item.path === 'daily-reflection.html'));
check('SITE_CONFIG includes Meditate link',
  SITE_CONFIG.practiceItems.some((item) => item.path === 'meditation.html'));

/* ---- Reflections data integrity ---- */
const teachingsJson = fs.readFileSync(path.join(REPO_ROOT, 'reflections', 'teachings.json'), 'utf8');
await ReflectionData.loadReflections('data:application/json,' + encodeURIComponent(teachingsJson));
const { REFLECTIONS, REFLECTION_THEMES } = ReflectionData;
const validThemes = new Set(REFLECTION_THEMES.map((t) => t.id));
const uniqueIds = new Set(REFLECTIONS.map((r) => r.id));
check('REFLECTIONS has unique ids for every entry', uniqueIds.size === REFLECTIONS.length && REFLECTIONS.length > 0);
check('every reflection uses a registered theme', REFLECTIONS.every((r) => r.themes.every((t) => validThemes.has(t))));
check('every reflection lessonId points to a registered lesson',
  REFLECTIONS.every((r) => !r.lessonId || Object.prototype.hasOwnProperty.call(LESSONS, r.lessonId)));
check('getDailyReflectionIndex is deterministic and stays in bounds', (() => {
  const d1 = getDailyReflectionIndex(new Date(2026, 10, 24), REFLECTIONS.length);
  const d2 = getDailyReflectionIndex(new Date(2026, 10, 24), REFLECTIONS.length);
  return d1 === d2 && d1 >= 0 && d1 < REFLECTIONS.length;
})());
check('CANVAS_BACKGROUNDS defines 8 unique 4:5 backdrops with existing images and excludes header hero photo', (() => {
  const ids = new Set(CANVAS_BACKGROUNDS.map((bg) => bg.id));
  const niranjan = CANVAS_BACKGROUNDS.find((bg) => bg.id === 'contemplative-niranjan');
  const wasis = CANVAS_BACKGROUNDS.find((bg) => bg.id === 'contemplative-wasis-riyan');
  const framedIds = ['mist-mountains', 'starry-night', 'teal-peaks', 'golden-peaks', 'cave-sky'];
  return (
    CANVAS_BACKGROUNDS.length === 8 &&
    ids.size === 8 &&
    CANVAS_BACKGROUNDS.every((bg) =>
      typeof bg.hasFrame === 'boolean' &&
      typeof bg.style === 'string' &&
      typeof bg.image === 'string' &&
      !bg.image.includes('jochen-van-wylick') &&
      fs.existsSync(path.join(REPO_ROOT, bg.image))
    ) &&
    framedIds.every((id) => CANVAS_BACKGROUNDS.find((bg) => bg.id === id)?.hasFrame === true) &&
    niranjan?.style === 'dark-frameless' &&
    niranjan?.hasFrame === false &&
    niranjan?.credit?.author === 'Niranjan _ Photographs' &&
    wasis?.style === 'dark-frameless' &&
    wasis?.hasFrame === false &&
    wasis?.credit?.author === 'Wasis Riyan'
  );
})());
check('pickRandomBackground returns a valid backdrop and avoids immediate repeats', (() => {
  const first = pickRandomBackground(null, () => 0);
  const avoided = CANVAS_BACKGROUNDS.every((bg) =>
    [0, 0.49, 0.99].every((r) => pickRandomBackground(bg.id, () => r).id !== bg.id)
  );
  return Boolean(first && first.id) && avoided;
})());
check('pickRandomReflectionIndex respects selected category and handles empty categories', (() => {
  const mindIdx = pickRandomReflectionIndex('nature-of-mind', -1, () => 0);
  const mindNext = pickRandomReflectionIndex('nature-of-mind', mindIdx, () => 0);
  const allNext = pickRandomReflectionIndex('all', 0, () => 0);
  const emptyCategory = pickRandomReflectionIndex('no-such-theme', 0, () => 0);
  return (
    REFLECTIONS[mindIdx]?.themes.includes('nature-of-mind') &&
    REFLECTIONS[mindNext]?.themes.includes('nature-of-mind') &&
    mindNext !== mindIdx &&
    allNext !== 0 &&
    emptyCategory === -1
  );
})());

/* ---- 4:5 portrait quote canvas & pagination ---- */
check('REFLECTION_PAGE keeps exact 4:5 ratio, emblem-safe margins, and positive inner text box',
  REFLECTION_PAGE.width === 800 &&
  REFLECTION_PAGE.height === 1000 &&
  REFLECTION_PAGE.width * 5 === REFLECTION_PAGE.height * 4 &&
  REFLECTION_PAGE.marginTop >= 150 &&
  REFLECTION_PAGE.panelWidth === REFLECTION_PAGE.width - 2 * REFLECTION_PAGE.marginX &&
  REFLECTION_PAGE.panelHeight === REFLECTION_PAGE.height - REFLECTION_PAGE.marginTop - REFLECTION_PAGE.marginBottom &&
  REFLECTION_PAGE.innerWidth === REFLECTION_PAGE.panelWidth - 2 * REFLECTION_PAGE.panelPadX &&
  REFLECTION_PAGE.innerHeight === REFLECTION_PAGE.panelHeight - 2 * REFLECTION_PAGE.panelPadY &&
  REFLECTION_PAGE.innerWidth > 0 && REFLECTION_PAGE.innerHeight > 0);
check('tokenizeQuote preserves paragraph breaks', (() => {
  const toks = tokenizeQuote('First paragraph.\n\nSecond paragraph.');
  return toks.length === 4 && toks[0].newParagraph === false && toks[2].newParagraph === true;
})());
check('hasMultipleParagraphs distinguishes single vs multi-paragraph quotes',
  hasMultipleParagraphs('Single paragraph quote.') === false &&
  hasMultipleParagraphs('First paragraph.\n\nSecond paragraph.') === true);
check('paginateText keeps short text on a single page', (() => {
  const pages = paginateText('Short Dharma reflection.', (paras) => paras.join('\n').length <= 60);
  return pages.length === 1 && pages[0][0] === 'Short Dharma reflection.';
})());
check('paginateText splits long text across multiple pages without dropping words', (() => {
  const sample = 'One two three four five six seven eight nine ten eleven twelve.';
  const pages = paginateText(sample, (paras) => paras.join(' ').length <= 25);
  const rejoined = pages.flat().join(' ');
  return pages.length >= 3 && rejoined === sample;
})());

/* ---- Biography World Map of Teachings ---- */
check('WORLD_COUNTRY_PATHS provides offline Natural Earth geometry',
  WORLD_COUNTRY_PATHS.length > 150 && WORLD_MAP_VIEWBOX.width === 1000 && WORLD_MAP_VIEWBOX.height === 484);
check('all teaching locations project cleanly inside map viewBox and have unique ids', (() => {
  const ids = new Set(TEACHING_LOCATIONS.map((l) => l.id));
  const validRegions = new Set(MAP_REGIONS.map((r) => r.id));
  return (
    ids.size === TEACHING_LOCATIONS.length &&
    TEACHING_LOCATIONS.every((l) => {
      const pt = projectLonLat(l.lon, l.lat);
      return (
        validRegions.has(l.region) &&
        pt.x >= 0 &&
        pt.x <= WORLD_MAP_VIEWBOX.width &&
        pt.y >= 0 &&
        pt.y <= WORLD_MAP_VIEWBOX.height
      );
    })
  );
})());
check('buildTeachingPhotoSrc encodes spaces, quotes, and accents while keeping commas/ampersands path-safe', (() => {
  const src = buildTeachingPhotoSrc('"The Jewel Ornament", A & B - avándaro.jpeg');
  return (
    src.startsWith('images/map%20of%20teachings/') &&
    !src.includes(' ') &&
    !src.includes('"') &&
    src.includes(',') &&
    src.includes('&') &&
    decodeURI(src) === `${TEACHINGS_IMAGE_DIR}/"The Jewel Ornament", A & B - avándaro.jpeg`
  );
})());
check('every local photo in images/map of teachings/ is referenced once and resolves on disk', (() => {
  const dirPath = path.join(REPO_ROOT, TEACHINGS_IMAGE_DIR);
  const diskFiles = fs.readdirSync(dirPath).filter((f) => !f.startsWith('.')).sort();
  const refFiles = TEACHING_LOCATIONS.flatMap((l) => l.events.flatMap((ev) => ev.photos));
  const refSet = new Set(refFiles);
  const diskSet = new Set(diskFiles);
  return (
    diskFiles.length > 0 &&
    refFiles.length === refSet.size &&
    diskFiles.length === refSet.size &&
    diskFiles.every((f) => refSet.has(f)) &&
    refFiles.every((f) => diskSet.has(f))
  );
})());

/* ---- Guided Meditations catalog ---- */
check('MEDITATIONS defines unique practices with valid 11-char YouTube IDs', (() => {
  const ids = new Set(MEDITATIONS.map((m) => m.id));
  const ytIds = new Set(MEDITATIONS.map((m) => m.youtubeId));
  return (
    MEDITATIONS.length >= 4 &&
    ids.size === MEDITATIONS.length &&
    ytIds.size === MEDITATIONS.length &&
    MEDITATIONS.every((m) => /^[A-Za-z0-9_-]{11}$/.test(m.youtubeId))
  );
})());
check('YouTube meditation embed URL stops at a passage end only when it is after the start', (() => {
  const passage = buildYouTubeEmbedUrl('OeliE8y-bHA', { startSeconds: 3498, endSeconds: 3923 });
  const bad = buildYouTubeEmbedUrl('OeliE8y-bHA', { startSeconds: 3498, endSeconds: 100 });
  return passage.includes('start=3498') && passage.includes('end=3923') && !bad.includes('end=');
})());
check('YouTube meditation embed, watch, and thumbnail URLs format start times cleanly', (() => {
  const embed = buildYouTubeEmbedUrl('L7jFjLNKc68', { startSeconds: 95, autoplay: true });
  const watch = buildYouTubeWatchUrl('L7jFjLNKc68', 95);
  const thumb = buildYouTubeThumbnail('L7jFjLNKc68');
  return (
    embed.startsWith('https://www.youtube-nocookie.com/embed/L7jFjLNKc68?') &&
    embed.includes('start=95') &&
    embed.includes('autoplay=1') &&
    watch === 'https://www.youtube.com/watch?v=L7jFjLNKc68&t=95s' &&
    thumb === 'https://i.ytimg.com/vi/L7jFjLNKc68/hqdefault.jpg'
  );
})());

console.log(`\n${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);

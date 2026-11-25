/**
 * course/tests/shared-utils.test.mjs
 * Zero-dependency checks for shared utilities:
 *   - course/utils/time.js (parseTimestamp, formatTime)
 *   - shared/site-config.js (resolveSiteHref, SITE_CONFIG structure)
 *
 * Run with: node course/tests/shared-utils.test.mjs
 */

import { parseTimestamp, formatTime } from '../utils/time.js';
import { SITE_CONFIG, resolveSiteHref } from '../../shared/site-config.js';
import { LESSONS } from '../lessons/index.js';
import {
  REFLECTION_THEMES,
  REFLECTIONS,
  getDailyReflectionIndex,
} from '../../reflections/reflections-data.js';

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

/* ---- Reflections data integrity ---- */
const validThemes = new Set(REFLECTION_THEMES.map((t) => t.id));
const uniqueIds = new Set(REFLECTIONS.map((r) => r.id));
check('REFLECTIONS has unique ids for every entry', uniqueIds.size === REFLECTIONS.length && REFLECTIONS.length > 0);
check('every reflection uses a registered theme', REFLECTIONS.every((r) => validThemes.has(r.theme)));
check('every reflection lessonId points to a registered lesson',
  REFLECTIONS.every((r) => !r.lessonId || Object.prototype.hasOwnProperty.call(LESSONS, r.lessonId)));
check('getDailyReflectionIndex is deterministic and stays in bounds', (() => {
  const d1 = getDailyReflectionIndex(new Date(2026, 10, 24), REFLECTIONS.length);
  const d2 = getDailyReflectionIndex(new Date(2026, 10, 24), REFLECTIONS.length);
  return d1 === d2 && d1 >= 0 && d1 < REFLECTIONS.length;
})());

console.log(`\n${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);

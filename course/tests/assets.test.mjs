/**
 * course/tests/assets.test.mjs
 * Checks that every asset referenced by every registered lesson exists in
 * public/course/ (served at /course/... by Vite dev and copied to dist/course/
 * by Vite build).
 *
 * No dependencies. Run with:  node course/tests/assets.test.mjs
 */

import { existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LESSONS } from '../lessons/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PUBLIC_COURSE = join(ROOT, 'public', 'course');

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

/** Every relative asset path a lesson descriptor points at. */
function assetPathsOf(lesson) {
  const paths = new Set();
  const add = (p) => { if (typeof p === 'string' && p && !/^(https?:)?\/\//.test(p)) paths.add(p); };

  add(lesson.slideBg);
  if (lesson.handout) add(lesson.handout.file);
  (lesson.slides || []).forEach((slide) => {
    add(slide.bg);
    add(slide.audio);
  });
  return [...paths];
}

console.log('lesson assets\n');

for (const [id, lesson] of Object.entries(LESSONS)) {
  const paths = assetPathsOf(lesson);
  check(`${id}: references at least one asset`, paths.length > 0, `${paths.length} found`);

  for (const rel of paths) {
    const served = join(PUBLIC_COURSE, rel);
    const servedOk = existsSync(served);
    check(`${rel} exists in public/course/`, servedOk);

    if (servedOk) {
      const size = statSync(served).size;
      check(`${rel} is non-empty`, size > 0, `${size} bytes`);
    }
  }
}

console.log(`\n${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);

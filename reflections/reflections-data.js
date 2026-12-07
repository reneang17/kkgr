/**
 * reflections/reflections-data.js
 * Pure data for the Daily Reflection page (daily-reflection.html).
 *
 * Quotes are loaded at runtime from reflections/teachings.json (teachings of
 * Khenchen Konchog Gyaltshen Rinpoche). Edit that file to change the
 * collection — daily rotation, theme filters and ?r=<id> links follow.
 */

export const DEFAULT_REFLECTION_AUTHOR = 'Khenchen Konchog Gyaltshen Rinpoche';

export const CANVAS_BACKGROUNDS = [
  {
    id: 'mist-mountains',
    label: 'Misty Peaks',
    style: 'framed',
    hasFrame: true,
    image: 'images/reflections/reflection-canvas-mist.png',
    credit: null,
  },
  {
    id: 'starry-night',
    label: 'Starry Night Peaks',
    style: 'framed',
    hasFrame: true,
    image: 'images/reflections/reflection-canvas-starry-night.jpg',
    credit: null,
  },
  {
    id: 'teal-peaks',
    label: 'Ivory Sky & Teal Peaks',
    style: 'framed-light',
    hasFrame: true,
    image: 'images/reflections/reflection-canvas-teal-peaks.jpg',
    credit: null,
  },
  {
    id: 'golden-peaks',
    label: 'Golden Mist Peaks',
    style: 'framed-light',
    hasFrame: true,
    image: 'images/reflections/reflection-canvas-golden-peaks.jpg',
    credit: null,
  },
  {
    id: 'cave-sky',
    label: 'Meditation Cave Vista',
    style: 'framed',
    hasFrame: true,
    image: 'images/reflections/reflection-canvas-cave-sky.jpg',
    credit: null,
  },
  {
    id: 'monastery-sky',
    label: 'Mountain Monastery',
    style: 'framed-light',
    hasFrame: true,
    image: 'images/reflections/reflection-canvas-monastery.png',
    credit: null,
  },
  {
    id: 'contemplative-niranjan',
    label: 'Contemplative Horizon I',
    style: 'dark-frameless',
    hasFrame: false,
    image: 'images/reflections/reflection-canvas-niranjan.jpg',
    credit: {
      author: 'Niranjan _ Photographs',
      via: 'Unsplash',
      viaUrl: 'https://unsplash.com/?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText',
    },
  },
  {
    id: 'contemplative-wasis-riyan',
    label: 'Contemplative Horizon II',
    style: 'dark-frameless',
    hasFrame: false,
    image: 'images/reflections/reflection-canvas-wasis-riyan.jpg',
    credit: {
      author: 'Wasis Riyan',
      via: 'Unsplash',
      viaUrl: 'https://unsplash.com/?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText',
    },
  },
];

/**
 * Picks a random canvas background from CANVAS_BACKGROUNDS, avoiding repeating
 * the immediately previous background when multiple options exist.
 *
 * @param {string|null} [previousId=null]
 * @param {() => number} [randomFn=Math.random]
 * @returns {{ id: string, label: string, style: string, hasFrame: boolean, image: string, credit: { author: string, via: string, viaUrl: string } | null }}
 */
export function pickRandomBackground(previousId = null, randomFn = Math.random) {
  const pool =
    CANVAS_BACKGROUNDS.length > 1 && previousId
      ? CANVAS_BACKGROUNDS.filter((bg) => bg.id !== previousId)
      : CANVAS_BACKGROUNDS;
  const idx = Math.floor(randomFn() * pool.length) % pool.length;
  return pool[idx];
}

/** Source of truth: reflections/teachings.json — a list of
 *  { title, teaching, source, source_url, date, tags[], example }. Replace that file to update
 *  the page; themes are derived from the tags automatically. */
export const TEACHINGS_URL = new URL('./teachings.json', import.meta.url).href;

/** The category list (and its order) shown in the dropdown. */
export const REFLECTION_TAGS = [
  'Nature of Mind',
  'Precious Human Life',
  'Impermanence',
  'Cause & Effect',
  'Sufferings of Samsara',
  'Four Immeasurables',
  'Refuge',
  'Bodhicitta',
  'Generosity',
  'Moral Ethics',
  'Patience',
  'Joyful Effort',
  'Meditative Concentration',
  'Wisdom',
  'Dedication',
  'Guru Devotion',
  'Buddha Activities & Qualities',
];

export let REFLECTION_THEMES = [{ id: 'all', label: 'All Categories' }];
export let REFLECTIONS = [];

const slugify = (s) =>
  String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Turns one raw JSON teaching into the reflection shape the page renders. */
export function toReflection(raw, idx) {
  const quote = String(raw.teaching || '')
    .replace(/\r\n?/g, '\n')
    .split(/\n+/)
    .map((p) => p.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n');
  const tags = Array.isArray(raw.tags) ? raw.tags : [];
  const themeLabel = tags[0] || '';
  return {
    id: `t${idx + 1}`,
    theme: slugify(themeLabel),
    themes: tags.map(slugify),
    themeLabel,
    title: String(raw.title || '').trim(),
    quote,
    prompt: String(raw.example || raw.prompt || '').trim(),
    sourceTitle: String(raw.source || '').trim(),
    sourceUrl: raw.source_url || '',
    date: raw.date || '',
  };
}

/** Fetches teachings.json and fills REFLECTIONS / REFLECTION_THEMES. */
export async function loadReflections(url = TEACHINGS_URL) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load teachings (${res.status})`);
  const data = await res.json();
  REFLECTIONS = data.map(toReflection).filter((r) => r.quote);
  REFLECTION_THEMES = [
    { id: 'all', label: 'All Categories' },
    ...REFLECTION_TAGS.map((label) => ({ id: slugify(label), label })),
  ];
  return REFLECTIONS;
}

/**
 * Deterministic daily index based on local calendar date so every visitor on
 * the same day receives the same "Today's Reflection".
 *
 * @param {Date} [date=new Date()]
 * @param {number} [count=REFLECTIONS.length]
 * @returns {number}
 */
export function getDailyReflectionIndex(date = new Date(), count = REFLECTIONS.length) {
  if (!count || count <= 0) return 0;
  // Same calendar date → same index for every visitor; dates are hashed so
  // consecutive days jump around the whole collection.
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  return hashString(key) % count;
}

/**
 * Picks a random reflection index from REFLECTIONS matching `themeId` (or any
 * theme when `themeId === 'all'`), avoiding `currentIndex` whenever another
 * matching reflection exists.
 *
 * @param {string} [themeId='all']
 * @param {number} [currentIndex=-1]
 * @param {() => number} [randomFn=Math.random]
 * @returns {number}
 */
export function pickRandomReflectionIndex(
  themeId = 'all',
  currentIndex = -1,
  randomFn = Math.random
) {
  const matching = REFLECTIONS.map((item, idx) => ({ item, idx })).filter(
    ({ item }) => !themeId || themeId === 'all' || (item.themes || [item.theme]).includes(themeId)
  );
  if (!matching.length) return -1;

  const withoutCurrent = matching.filter(({ idx }) => idx !== currentIndex);
  const pool = withoutCurrent.length ? withoutCurrent : matching;
  const pick = Math.floor(randomFn() * pool.length) % pool.length;
  return pool[pick].idx;
}

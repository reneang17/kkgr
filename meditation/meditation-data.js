/**
 * meditation/meditation-data.js
 * Pure data catalog for the Guided Meditations sanctuary (meditation.html).
 *
 * Each meditation entry may define:
 *   - `markers`: optional timestamp jump buttons (in seconds) for skipping between
 *     introductory explanation and guided practice
 *   - `resources`: optional external links (e.g., official Vajra Publications sadhana texts)
 *   - `practiceText`: optional structured prayer / sadhana text rendered in the
 *     collapsible Practice Text drawer below the player
 */

export const MEDITATIONS = [
  {
    id: 'guru-yoga-vajradhara',
    youtubeId: 'L7jFjLNKc68',
    title: 'Guru Yoga of Vajradhara',
    subtitle: 'Brief explanation followed by guided Guru Yoga practice',
    category: 'Guru Yoga',
    language: 'English',
    duration: '2h 22m',
    date: 'April 17, 2021',
    summary:
      'Khenchen Rinpoche opens with a brief explanation of Vajradhara Guru Yoga before guiding the meditation practice beginning at 1:35.',
    description: [
      'Recorded on April 17, 2021, this session begins with a brief introductory explanation of Vajradhara Guru Yoga before moving directly into the guided practice.',
      'Use the section markers below the player to begin from the opening explanation or jump straight to the start of the Guru Yoga practice at 1:35.',
    ],
    markers: [
      { label: 'Listen to the instructions first', timeLabel: '0:00', seconds: 0 },
      { label: 'Go directly to the meditation', timeLabel: '1:35', seconds: 95 },
    ],
    resources: [],
    practiceText: null,
  },
  {
    id: 'guided-vajradhara',
    youtubeId: 'mobaB2em2-8',
    title: 'Guided Meditation on Guru Vajradhara',
    subtitle: 'Compassion — Part 12 (Vajradhara Practice)',
    category: 'Guru Yoga',
    language: 'English',
    duration: '26m',
    date: '',
    summary:
      'A focused 26-minute guided meditation on Guru Vajradhara led by Khenchen Konchog Gyaltshen Rinpoche.',
    description: [
      'A concise, deeply grounded guided meditation on Guru Vajradhara from Rinpoche’s Compassion teaching series—well suited for a regular daily sitting.',
    ],
    markers: [],
    resources: [],
    practiceText: null,
  },
  {
    id: 'chenrezig-sadhana-en',
    youtubeId: 'AAZj1wXQdT4',
    title: 'OM AH HUNG Sadhana of Chenrezig',
    subtitle: 'Step-by-step guided practice composed by Khenchen Rinpoche',
    category: 'Chenrezig Sadhana',
    language: 'English',
    duration: '31m',
    date: '',
    summary:
      'A simple, step-by-step purification and accumulation practice featuring Chenrezig visualization and a Completion Stage resting in Mahamudra.',
    description: [
      'Composed by Khenchen Konchog Gyaltshen Rinpoche, this simple, step-by-step practice functions both as a method of purification and as a means for accomplishing the twofold accumulation of merit and wisdom.',
      'The visualization of Chenrezig—interchangeable with any yidam deity one may already practice—and the recitation of OM AH HUNG purify negative karma and obscurations of body, speech, and mind through the inseparability of meditative concentration and emptiness. Its Completion Stage nurtures Mahamudra, which Rinpoche describes simply as “the mind as such.”',
      'Inspired by a blessed vision of the name of Khunga Rinpoche—the great Mahasiddha who served as Rinpoche’s retreat master during his three-year solitary retreat in Ladakh—this sadhana carries the combined blessings of both masters.',
    ],
    markers: [],
    resources: [
      {
        label: 'Sadhana Text (English) — Vajra Publications',
        url: 'https://www.vajrapub.com/product/om-ah-hung-sadhana-of-chenrezig/',
        note: 'Free digital & print edition',
      },
      {
        label: 'Sadhana Text (Chinese) — Vajra Publications',
        url: 'https://www.vajrapub.com/product/om-ah-hung-sadhana-of-chenrezig-chinese/',
        note: 'Free digital & print edition',
      },
    ],
    practiceText: null,
  },
  {
    id: 'chenrezig-sadhana-en-es',
    youtubeId: 'vJvBVJAwCMk',
    title: 'OM AH HUNG Sadhana of Chenrezig (English & Spanish)',
    subtitle: 'Práctica guiada bilingüe · Bilingual guided practice',
    category: 'Chenrezig Sadhana',
    language: 'English & Español',
    duration: '31m',
    date: '',
    summary:
      'Bilingual English and Spanish guided session of Khenchen Rinpoche’s OM AH HUNG Sadhana of Chenrezig.',
    description: [
      'Esta práctica sencilla y paso a paso, OM AH HUNG Sadhana de Chenrezig, compuesta por Khenchen Konchog Gyaltshen Rinpoche, funciona tanto como método de purificación como medio para lograr la doble acumulación de mérito y sabiduría.',
      'La visualización de Chenrezig—intercambiable con cualquier deidad yidam que ya se esté practicando—y la recitación de OM AH HUNG purifican el karma negativo y los oscurecimientos del cuerpo, la palabra y la mente. Su etapa de culminación nutre el estado del Mahamudra: «la mente tal y como es».',
    ],
    markers: [],
    resources: [
      {
        label: 'Sadhana Text (English) — Vajra Publications',
        url: 'https://www.vajrapub.com/product/om-ah-hung-sadhana-of-chenrezig/',
        note: 'Free digital & print edition',
      },
      {
        label: 'Sadhana Text (Chinese) — Vajra Publications',
        url: 'https://www.vajrapub.com/product/om-ah-hung-sadhana-of-chenrezig-chinese/',
        note: 'Free digital & print edition',
      },
    ],
    practiceText: null,
  },
];

/**
 * Playlists shown as cards on meditation.html. Each opens
 * meditation-playlist.html?p=<id>, which lists its `items` (MEDITATIONS ids).
 * Titles, descriptions, images and items are placeholders to be replaced.
 */
export const PLAYLISTS = [
  {
    id: 'guided-meditations',
    title: 'Guided Meditations',
    image: 'images/meditate/siddharta-2.png',
    description:
      'Selected guided meditations led by Khenchen Rinpoche: settling the mind, cultivating kindness and compassion, and resting in the nature of mind.',
    items: ['guided-vajradhara', 'guru-yoga-vajradhara'],
  },
  {
    id: 'sadhanas',
    title: 'Sadhanas & Daily Practices',
    image: 'images/meditate/siddharta-3.png',
    description:
      'Recitations and deity-yoga sadhanas commonly practised on a daily basis, guided step by step by Khenchen Rinpoche.',
    items: ['chenrezig-sadhana-en', 'chenrezig-sadhana-en-es'],
  },
  {
    id: 'meditation-teachings',
    title: 'Teachings on Meditation',
    image: 'images/meditate/siddharta-4.png',
    description:
      'Instructions and supporting teachings on how to meditate, placed in the context of Khenchen Rinpoche’s wider teachings.',
    items: ['guru-yoga-vajradhara', 'chenrezig-sadhana-en'],
  },
];

/**
 * Returns the YouTube thumbnail URL for a meditation video.
 *
 * @param {string} youtubeId
 * @returns {string}
 */
export function buildYouTubeThumbnail(youtubeId) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(youtubeId)}/hqdefault.jpg`;
}

/**
 * Returns a privacy-enhanced YouTube embed URL with optional start time in seconds.
 *
 * @param {string} youtubeId
 * @param {Object} [opts]
 * @param {number} [opts.startSeconds=0]
 * @param {boolean} [opts.autoplay=false]
 * @returns {string}
 */
export function buildYouTubeEmbedUrl(youtubeId, { startSeconds = 0, autoplay = false } = {}) {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  });
  const sec = Math.max(0, Math.floor(Number(startSeconds) || 0));
  if (sec > 0) params.set('start', String(sec));
  if (autoplay) params.set('autoplay', '1');
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`;
}

/**
 * Returns the canonical YouTube watch URL (with optional start time).
 *
 * @param {string} youtubeId
 * @param {number} [startSeconds=0]
 * @returns {string}
 */
export function buildYouTubeWatchUrl(youtubeId, startSeconds = 0) {
  const sec = Math.max(0, Math.floor(Number(startSeconds) || 0));
  const suffix = sec > 0 ? `&t=${sec}s` : '';
  return `https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}${suffix}`;
}

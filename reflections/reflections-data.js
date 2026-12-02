/**
 * reflections/reflections-data.js
 * Pure data for the Daily Reflection page (daily-reflection.html).
 *
 * Every quote is drawn directly from Most Venerable Khenchen Konchog Gyaltshen
 * Rinpoche's teachings in this archive. To add a reflection, append a new
 * entry to REFLECTIONS — the page, daily rotation, theme filters, and shareable
 * links (?r=<id>) update automatically.
 */

export const DEFAULT_REFLECTION_AUTHOR = 'Khenchen Konchog Gyaltshen Rinpoché';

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
    style: 'monastery',
    hasFrame: false,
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

export const REFLECTION_THEMES = [
  { id: 'all', label: 'All Categories' },
  { id: 'nature-of-mind', label: 'Nature of Mind' },
  { id: 'precious-human-life', label: 'Precious Human Life' },
  { id: 'impermanence', label: 'Impermanence' },
  { id: 'cause-and-effect', label: 'Cause & Effect' },
  { id: 'sufferings-of-samsara', label: 'Sufferings of Samsara' },
  { id: 'four-immeasurables', label: 'Four Immeasurables' },
  { id: 'refuge', label: 'Refuge' },
  { id: 'bodhicitta', label: 'Bodhicitta' },
  { id: 'paramitas', label: 'Paramitas' },
  { id: 'guru-devotion', label: 'Guru Devotion' },
  { id: 'buddha-qualities', label: 'Buddha Qualities' },
];

export const REFLECTIONS = [
  {
    id: 'study-and-practice',
    theme: 'precious-human-life',
    themeLabel: 'Precious Human Life',
    title: 'Digesting the Teachings',
    quote:
      'Study and understand — then practice; without practice we can’t digest the teachings.',
    prompt:
      'Choose one line of Dharma you have already heard and look for one quiet moment today to put it directly into action.',
    sourceTitle: 'The Jewel Ornament of Liberation · Introduction Part 1',
    lessonId: 'jewel-ornament-01',
  },
  {
    id: 'joy-and-fearlessness',
    theme: 'precious-human-life',
    themeLabel: 'Precious Human Life',
    title: 'A Life Full of Meaning',
    quote:
      'Sometimes we think life is meaningless — but when you study and practice this the life is full of meaning. There is fearlessness. There is great joy. A joy comes from nowhere, yet it is there, and that joy is fearlessness.',
    prompt:
      'Pause and notice whether a quiet sense of fearlessness or warmth is already present beneath today’s busyness.',
    sourceTitle: 'The Jewel Ornament of Liberation · Introduction Part 2',
    lessonId: 'jewel-ornament-02',
  },
  {
    id: 'inhale-wisdom-exhale-tension',
    theme: 'nature-of-mind',
    themeLabel: 'Nature of Mind',
    title: 'Relaxing Like the Nature of Space',
    quote:
      'Take a deep breath: inhale fully, and exhale all our tension, physically and mentally. Inhale all the Buddha’s wisdom and compassion into us, and exhale all our confusion. Then the mind just relaxes like the nature of space.',
    prompt:
      'Take three slow, unhurried breaths — letting each exhale release tension and each inhale welcome clarity and kindness.',
    sourceTitle: 'The Jewel Ornament of Liberation · The Method',
    lessonId: 'jewel-ornament-06',
  },
  {
    id: 'impermanence-as-healing',
    theme: 'impermanence',
    themeLabel: 'Impermanence',
    title: 'Impermanence as Great Healing',
    quote:
      'Meditating on impermanence is great healing. It’s not a negative thing. When you have impermanence, you are prepared, and also you can live more peacefully. Now is the time we have total freedom about how to manage our mind.',
    prompt:
      'When a difficult emotion or worry arises today, gently remind yourself: this too is impermanent, changing, and passing.',
    sourceTitle: 'The Jewel Ornament of Liberation · Chapter 4: Impermanence',
    lessonId: 'jewel-ornament-07',
  },
  {
    id: 'rich-in-wisdom',
    theme: 'paramitas',
    themeLabel: 'Paramitas',
    title: 'True Wealth',
    quote:
      'One who studies, understands and practices is rich, not in wealth, but in wisdom and contentment.',
    prompt:
      'Notice one area of life where contentment is already enough, without needing anything extra to be added.',
    sourceTitle: 'The Jewel Ornament of Liberation · Introduction Part 1',
    lessonId: 'jewel-ornament-01',
  },
  {
    id: 'dharma-within-the-mind',
    theme: 'nature-of-mind',
    themeLabel: 'Nature of Mind',
    title: 'Not Outside Us',
    quote:
      'The noble Dharma is not outside us, not hidden — it is within the mind. Resolving the problem within the mind — that is what Dharma practice means.',
    prompt:
      'Before trying to rearrange outer circumstances today, turn attention gently inward for a few moments.',
    sourceTitle: 'The Jewel Ornament of Liberation · Introduction Part 1',
    lessonId: 'jewel-ornament-01',
  },
  {
    id: 'appreciate-and-rejoice',
    theme: 'precious-human-life',
    themeLabel: 'Precious Human Life',
    title: 'This Precious Human Life',
    quote:
      'When you get this message, take a deep breath and appreciate and rejoice yourself. We have this precious human life; so precious that we cannot get it from any other place.',
    prompt:
      'Begin or pause your day with a moment of genuine appreciation for having met the Dharma in this very life.',
    sourceTitle: 'The Jewel Ornament of Liberation · Introduction Part 2',
    lessonId: 'jewel-ornament-02',
  },
  {
    id: 'medicine-for-the-mind',
    theme: 'cause-and-effect',
    themeLabel: 'Cause & Effect',
    title: 'The Real Medicine',
    quote:
      'When a negative thought comes, immediately remember to practice Dharma and purify that — then you feel: Dharma is the real medicine to heal the mind.',
    prompt:
      'Meet the next moment of impatience or irritation not with self-criticism, but with immediate mindfulness and kindness.',
    sourceTitle: 'The Jewel Ornament of Liberation · Introduction Part 2',
    lessonId: 'jewel-ornament-02',
  },
  {
    id: 'buddha-nature-inspiration',
    theme: 'nature-of-mind',
    themeLabel: 'Nature of Mind',
    title: 'Inspiring Ourselves',
    quote:
      'We should inspire ourselves: “I have the Buddha nature. If I study and practice Dharma, I can make it. I’m so fortunate that now I have met the Dharma teachings in my life.”',
    prompt:
      'Recite this quiet encouragement to yourself once with sincerity, trusting your innate capacity for awakening.',
    sourceTitle: 'The Jewel Ornament of Liberation · Introduction Part 2',
    lessonId: 'jewel-ornament-02',
  },
  {
    id: 'unconfined-like-space',
    theme: 'nature-of-mind',
    themeLabel: 'Nature of Mind',
    title: 'Uncontrived Luminosity',
    quote:
      'Like space, the mind has no limit. This practice is not a belief system; it is the way to wake up and reveal our innate nature — uncontrived luminosity, pure, precious.',
    prompt:
      'Rest awareness for half a minute like an open sky, letting thoughts pass through without chasing or pushing them away.',
    sourceTitle: 'The Jewel Ornament of Liberation · Chapter 1: Buddha-Nature',
    lessonId: 'jewel-ornament-03',
  },
  {
    id: 'glimpse-your-mind',
    theme: 'nature-of-mind',
    themeLabel: 'Nature of Mind',
    title: 'Directly Glimpse a Thought',
    quote:
      'To achieve Buddhahood, we don’t seek outside of us; we have to look inside our mind. When any thought manifests, just directly see it. Where is it coming from? Where is it located? It is just an illusory nature.',
    prompt:
      'The next time a strong thought captures your attention, look directly at it and ask gently: what shape or color does it have?',
    sourceTitle: 'The Jewel Ornament of Liberation · Chapter 1: Buddha-Nature',
    lessonId: 'jewel-ornament-03',
  },
  {
    id: 'uplift-with-modesty',
    theme: 'precious-human-life',
    themeLabel: 'Precious Human Life',
    title: 'Uplift Yourself with Modesty',
    quote:
      'Appreciate, rejoice, uplift yourself: not out of arrogance, but out of modesty, out of wisdom, out of love and compassion.',
    prompt:
      'Rejoice in one sincere step of virtue or kindness you took recently, and dedicate it warmly to all beings.',
    sourceTitle: 'The Jewel Ornament of Liberation · Chapter 2: Precious Human Life',
    lessonId: 'jewel-ornament-04',
  },
  {
    id: 'gratitude-and-contentment',
    theme: 'four-immeasurables',
    themeLabel: 'Four Immeasurables',
    title: 'Gratitude in Ordinary Moments',
    quote:
      'When you get a bowl of porridge or a few pieces of bread, you appreciate, you rejoice: “It’s because of all the other people’s support that I got this. I’m so fortunate. I appreciate, I rejoice, I’m content with that.” And there’s great peace, joy, because you appreciate.',
    prompt:
      'At your next meal or cup of tea, pause for one breath to thank all the unseen hands that made it possible.',
    sourceTitle: 'The Jewel Ornament of Liberation · Chapter 4: Impermanence',
    lessonId: 'jewel-ornament-07',
  },
  {
    id: 'qualities-not-titles',
    theme: 'guru-devotion',
    themeLabel: 'Guru Devotion',
    title: 'Qualities, Not Titles',
    quote:
      'With or without a title doesn’t matter; the important thing is quality. With a good teacher, your quality, your ability of experiencing the teachings grows.',
    prompt:
      'Bring to mind a teacher or spiritual friend whose living example inspires your practice, and hold them in gratitude.',
    sourceTitle: 'The Jewel Ornament of Liberation · Chapter 3: The Spiritual Master',
    lessonId: 'jewel-ornament-05',
  },
  {
    id: 'unconfined-mind-cocoon',
    theme: 'bodhicitta',
    themeLabel: 'Bodhicitta',
    title: 'Breaking Out of the Cocoon',
    quote:
      'There is no self-liberation: our confusion, our self-grasping, will not disappear by itself. Look at our own minds — even after many years of Dharma practice, self-grasping is still so fresh, if not more.\n\nRight now our mind is in confinement, as if in a small room — the cocoon of self-grasping. Through the wisdom of emptiness and the wisdom of bodhicitta, we can expand our mind, break through that boundary, and realize the unconfined mind like space — the vastness of bodhicitta, the space of mahamudra.',
    prompt:
      'Notice where your mind feels tight or confined today, and gently open that small room with the warmth of bodhicitta.',
    sourceTitle: 'The Jewel Ornament of Liberation · Introduction Part 2',
    lessonId: 'jewel-ornament-02',
  },
  {
    id: 'impermanence-live-peacefully',
    theme: 'impermanence',
    themeLabel: 'Impermanence',
    title: 'Living Peacefully with Impermanence',
    quote:
      'Meditating on impermanence is great healing. It’s not a negative thing. Whether we contemplate on impermanence or not, we are impermanent anyway. Impermanence is not about being careless. You care for each other, you help each other, you support each other — but look at impermanence, practice.\n\nWhen you have impermanence, you are prepared, and also you can live more peacefully. “You are impermanent, I’m impermanent, let’s live peacefully, without fighting.” Now is the time we have total freedom about how to manage our mind.',
    prompt:
      'Bring to mind someone close to you and hold the gentle reflection: “We are both impermanent — let us live peacefully, with kindness.”',
    sourceTitle: 'The Jewel Ornament of Liberation · Chapter 4: Impermanence',
    lessonId: 'jewel-ornament-07',
  },
];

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
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diffMs = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diffMs / 86_400_000);
  return ((dayOfYear % count) + count) % count;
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
    ({ item }) => !themeId || themeId === 'all' || item.theme === themeId
  );
  if (!matching.length) return -1;

  const withoutCurrent = matching.filter(({ idx }) => idx !== currentIndex);
  const pool = withoutCurrent.length ? withoutCurrent : matching;
  const pick = Math.floor(randomFn() * pool.length) % pool.length;
  return pool[pick].idx;
}

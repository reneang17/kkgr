/**
 * biography/teachings-map-data.js
 * Structured catalog of Khenchen Konchog Gyaltshen Rinpoche's teaching locations
 * and local archival photographs stored in `images/map of teachings/`.
 *
 * Each event cleanly separates:
 *   - `teaching`: Name of the teaching, text, empowerment, or puja (empty string when only a venue/place is recorded)
 *   - `venue`: Temple, monastery, center, hall, society, university, or place where the event occurred
 *   - `year`: Year recorded (empty string if unspecified)
 *
 * All filenames match the local files verbatim and are resolved locally via
 * `encodeURI` — never uploaded to any external service.
 */

export const TEACHINGS_IMAGE_DIR = 'images/map of teachings';

/**
 * Builds a properly URL-encoded relative path for a local teaching photograph.
 * Uses `encodeURI` (plus `#` and `?` escaping) so spaces, quotes, and accented
 * characters are encoded while path-safe punctuation (`,`, `&`, `@`) stays
 * compatible with Vite dev/preview (`sirv`) and static file servers.
 *
 * @param {string} filename
 * @returns {string}
 */
export function buildTeachingPhotoSrc(filename) {
  return encodeURI(`${TEACHINGS_IMAGE_DIR}/${filename}`)
    .replace(/#/g, '%23')
    .replace(/\?/g, '%3F');
}

/**
 * Region focus presets for the SVG viewBox (used by the minimalist region switcher).
 */
export const MAP_REGIONS = [
  { id: 'world', label: 'World', viewBox: { x: 0, y: 0, width: 1000, height: 484 } },
  { id: 'americas', label: 'Americas', viewBox: { x: 70, y: 74, width: 470, height: 342 } },
  { id: 'europe', label: 'Europe', viewBox: { x: 448, y: 58, width: 196, height: 112 } },
  { id: 'asia-oceania', label: 'Asia & Oceania', viewBox: { x: 632, y: 122, width: 356, height: 304 } },
];

/**
 * Complete list of teaching map points, ordered west-to-east across regions.
 * Coordinates are [lon, lat] in decimal degrees.
 */
export const TEACHING_LOCATIONS = [
  // ---- North America (USA) ----
  {
    id: 'seattle-usa',
    city: 'Seattle',
    regionLabel: 'Washington, USA',
    country: 'United States',
    region: 'americas',
    lon: -122.33,
    lat: 47.61,
    years: '2022 – 2024',
    summary: 'Teachings on the Heart Sutra and Guru Yoga at Drikung Seattle.',
    events: [
      {
        teaching: 'Heart Sutra',
        venue: 'Drikung Seattle',
        year: '2022',
        photos: ['Heart Sutra - Drikung Seatle - 2022.jpeg'],
      },
      {
        teaching: 'A Guru Yoga That Brings the Dharmakaya Onto the Path',
        venue: 'Drikung Seattle',
        year: '2024',
        photos: [
          'A Guru Yoga That Brings the Dharmakaya Onto the Path Drikung Seatle 2024 - pic 1.jpeg',
          'A Guru Yoga That Brings the Dharmakaya Onto the Path Drikung Seatle 2024 - pic 2.jpeg',
        ],
      },
    ],
  },
  {
    id: 'sahuarita-usa',
    city: 'Sahuarita',
    regionLabel: 'Arizona, USA',
    country: 'United States',
    region: 'americas',
    lon: -110.96,
    lat: 31.96,
    years: '2016',
    summary: 'Teachings on The Jewel Ornament of Liberation in Sahuarita, Arizona.',
    events: [
      {
        teaching: 'The Jewel Ornament of Liberation',
        venue: 'Sahuarita, Arizona',
        year: '2016',
        photos: ['Jewel Ornament of Liberation Sahuarita arizona 2016.jpeg'],
      },
    ],
  },
  {
    id: 'albuquerque-usa',
    city: 'Albuquerque',
    regionLabel: 'New Mexico, USA',
    country: 'United States',
    region: 'americas',
    lon: -106.65,
    lat: 35.08,
    years: '2016',
    summary: 'Hosted by the RigDzin Dharma Foundation in Albuquerque.',
    events: [
      {
        teaching: '',
        venue: 'RigDzin Dharma Foundation',
        year: '2016',
        photos: ['RigDzin Dharma Foundation albuquerque 2016.jpeg'],
      },
    ],
  },
  {
    id: 'boulder-usa',
    city: 'Boulder',
    regionLabel: 'Colorado, USA',
    country: 'United States',
    region: 'americas',
    lon: -105.27,
    lat: 40.02,
    years: '2019',
    summary: 'Gatherings with the Colorado Ratnashri Sangha in Boulder.',
    events: [
      {
        teaching: '',
        venue: 'Colorado Ratnashri Sangha',
        year: '2019',
        photos: [
          'colorado ratnashri sangha 2019.jpeg',
          'ratnashri-sangha-boulder-colorado-us.jpeg',
        ],
      },
    ],
  },
  {
    id: 'austin-usa',
    city: 'Austin',
    regionLabel: 'Texas, USA',
    country: 'United States',
    region: 'americas',
    lon: -97.74,
    lat: 30.27,
    years: '2025',
    summary: 'Bodhicitta, Loving-Kindness & Wisdom for Modern Life at Austin Ratna Shri.',
    events: [
      {
        teaching: 'Bodhicitta, Loving-Kindness & Wisdom for Modern Life',
        venue: 'Austin Ratna Shri',
        year: '2025',
        photos: ['Bodhicitta, Loving Kindess & Wisdom for Modern Life - Austin Ratna Shri Austin TX 2025.jpeg'],
      },
    ],
  },
  {
    id: 'madison-usa',
    city: 'Madison',
    regionLabel: 'Wisconsin, USA',
    country: 'United States',
    region: 'americas',
    lon: -89.4,
    lat: 43.07,
    years: '2019',
    summary: 'Hosted by Drikung Kagyu Dharma Circles in Madison, Wisconsin.',
    events: [
      {
        teaching: '',
        venue: 'Drikung Kagyu Dharma Circles',
        year: '2019',
        photos: ['Drikung Kagyu Dharma Circles at Madison Wisconsin 2019.jpeg'],
      },
    ],
  },
  {
    id: 'chicago-usa',
    city: 'Chicago',
    regionLabel: 'Illinois, USA',
    country: 'United States',
    region: 'americas',
    lon: -87.63,
    lat: 41.88,
    years: '2022 – 2025',
    summary: 'Four Dharmas of Gampopa and Fivefold Path of Mahamudra at Chicago Ratna Shri Sangha.',
    events: [
      {
        teaching: 'Four Dharmas of Gampopa',
        venue: 'Chicago Ratna Shri Sangha',
        year: '2022',
        photos: ['four dharmas of gampopa - Chicago Ratna Shri sangha 2022.jpeg'],
      },
      {
        teaching: 'Heart Teachings on the Fivefold Path of Mahamudra',
        venue: 'Chicago Ratna Shri Sangha',
        year: '2025',
        photos: [' heart teachings on the Fivefold Path of Mahamudra - Chicago Ratna Shri sangha 2025.jpeg'],
      },
    ],
  },
  {
    id: 'asheville-usa',
    city: 'Asheville',
    regionLabel: 'North Carolina, USA',
    country: 'United States',
    region: 'americas',
    lon: -82.55,
    lat: 35.6,
    years: '2016',
    summary: 'Hosted by Urban Dharma in Asheville, North Carolina.',
    events: [
      {
        teaching: '',
        venue: 'Urban Dharma',
        year: '2016',
        photos: ['Urban dharma asheville 2016.jpeg'],
      },
    ],
  },
  {
    id: 'oakmont-usa',
    city: 'Oakmont',
    regionLabel: 'Pennsylvania, USA',
    country: 'United States',
    region: 'americas',
    lon: -79.84,
    lat: 40.52,
    years: '2026',
    summary: 'Shamatha and Vipashyana teachings at Three Rivers Tibetan Cultural Center.',
    events: [
      {
        teaching: 'Shamatha and Vipashyana',
        venue: 'Three Rivers Tibetan Cultural Center',
        year: '2026',
        photos: ['Shamata and Vipassana - Three rivers Tibetan Cultural Center - Oak, PA - 2026.jpeg'],
      },
    ],
  },

  // ---- Latin America ----
  {
    id: 'leon-mexico',
    city: 'León',
    regionLabel: 'Guanajuato, Mexico',
    country: 'Mexico',
    region: 'americas',
    lon: -101.68,
    lat: 21.12,
    years: '',
    summary: 'Teachings on the Heart Sutra at Casa Tibet León.',
    events: [
      {
        teaching: 'Heart Sutra',
        venue: 'Casa Tibet León',
        year: '',
        photos: [
          'heart sutra - casa tibet leon mexico pic 1.jpeg',
          'heart sutra - casa tibet leon mexico pic 2.jpeg',
        ],
      },
    ],
  },
  {
    id: 'avandaro-mexico',
    city: 'Avándaro',
    regionLabel: 'State of Mexico, Mexico',
    country: 'Mexico',
    region: 'americas',
    lon: -100.13,
    lat: 19.17,
    years: '2023',
    summary: 'Drikung Kagyu Empowerment of Shakyamuni with Casa Tibet Mexico.',
    events: [
      {
        teaching: 'Drikung Kagyu Empowerment of Shakyamuni',
        venue: 'Casa Tibet Mexico, Avándaro',
        year: '2023',
        photos: [
          'Drikung Kagyu empowerment of Shakyamuni - avándaro casa tibet mexico mexico 2023 - pic 1.jpeg',
          'Drikung Kagyu empowerment of Shakyamuni- avándaro casa tibet mexico mexico 2023 - pic 2.jpeg',
        ],
      },
    ],
  },
  {
    id: 'antigua-guatemala',
    city: 'Antigua',
    regionLabel: 'Guatemala',
    country: 'Guatemala',
    region: 'americas',
    lon: -90.73,
    lat: 14.56,
    years: '2023',
    summary: 'Teachings on the Chintamani Shastra in Antigua, Guatemala.',
    events: [
      {
        teaching: 'Chintamani Shastra',
        venue: 'Antigua, Guatemala',
        year: '2023',
        photos: [
          'antigua guatemala 2023 -  citamani shastra - pic 1.jpeg',
          'antigua guatemala 2023 -  citamani shastra- - pic 2.jpeg',
          'antigua guatemala 2023 -  citamani shastra- pic 3.jpeg',
        ],
      },
    ],
  },
  {
    id: 'lima-peru',
    city: 'Lima',
    regionLabel: 'Peru',
    country: 'Peru',
    region: 'americas',
    lon: -77.04,
    lat: -12.05,
    years: '',
    summary: 'Gathering with students in Lima, Peru.',
    events: [
      {
        teaching: '',
        venue: 'Lima, Peru',
        year: '',
        photos: ['lima-peru.jpeg'],
      },
    ],
  },
  {
    id: 'cusco-peru',
    city: 'Cusco',
    regionLabel: 'Peru',
    country: 'Peru',
    region: 'americas',
    lon: -71.97,
    lat: -13.53,
    years: '2020 – 2025',
    summary: 'Happiness and Suffering in the Palm of Your Hand (2020) and The Direct Path to Enlightenment (2025).',
    events: [
      {
        teaching: 'Happiness and Suffering in the Palm of Your Hand',
        venue: 'Cusco, Peru',
        year: '2020',
        photos: ['happines and suffering in the palm of your hand - cusco peru - 2020.jpeg'],
      },
      {
        teaching: 'The Direct Path to Enlightenment: Teachings from the Heart',
        venue: 'Cusco, Peru',
        year: '2025',
        photos: ['the direct path to enlightment teachings from teh heart - Cusco Peru 2025.jpeg'],
      },
    ],
  },
  {
    id: 'santiago-chile',
    city: 'Santiago',
    regionLabel: 'Chile',
    country: 'Chile',
    region: 'americas',
    lon: -70.67,
    lat: -33.45,
    years: '',
    summary: 'Gathering with students in Santiago, Chile.',
    events: [
      {
        teaching: '',
        venue: 'Santiago, Chile',
        year: '',
        photos: ['santiago-chile-2.jpeg'],
      },
    ],
  },

  // ---- Europe ----
  {
    id: 'churwalden-switzerland',
    city: 'Churwalden',
    regionLabel: 'Switzerland',
    country: 'Switzerland',
    region: 'europe',
    lon: 9.54,
    lat: 46.78,
    years: '2015',
    summary: 'Hosted at Ganden Chökhor in Churwalden, Switzerland.',
    events: [
      {
        teaching: '',
        venue: 'Ganden Chökhor',
        year: '2015',
        photos: [
          'Ganden Chokhor, Churwalden, Switzerland 2015 - pic 1.jpeg',
          'Ganden Chokhor, Churwalden, Switzerland 2015 - pic 2.jpeg',
        ],
      },
    ],
  },
  {
    id: 'lueneburg-germany',
    city: 'Lüneburg Heath',
    regionLabel: 'Lower Saxony, Germany',
    country: 'Germany',
    region: 'europe',
    lon: 9.94,
    lat: 53.17,
    years: '2013',
    summary: 'Dharma gathering in the Lüneburg Heath, Germany.',
    events: [
      {
        teaching: '',
        venue: 'Lüneburg Heath',
        year: '2013',
        photos: [
          'Luneburger Heath germany 2013 - pic 1.jpeg',
          'Luneburger Heath germany 2013 - pic 2.jpeg',
        ],
      },
    ],
  },
  {
    id: 'stockholm-sweden',
    city: 'Stockholm',
    regionLabel: 'Sweden',
    country: 'Sweden',
    region: 'europe',
    lon: 18.07,
    lat: 59.33,
    years: '2013 – 2015',
    summary: 'Hosted at Ratnashri Meditation Centre in Stockholm.',
    events: [
      {
        teaching: '',
        venue: 'Ratnashri Meditation Centre',
        year: '2013',
        photos: [
          'Stockholm sweden 2013.jpeg',
          'ratnashri meditation centre sweden 2013.jpeg',
        ],
      },
      {
        teaching: '',
        venue: 'Ratnashri Meditation Centre',
        year: '2015',
        photos: ['ratnashri meditation centre Stockholm sweden 2015 - pic 1.jpeg'],
      },
    ],
  },
  {
    id: 'warsaw-poland',
    city: 'Warsaw',
    regionLabel: 'Poland',
    country: 'Poland',
    region: 'europe',
    lon: 21.01,
    lat: 52.23,
    years: '2013',
    summary: 'Dharma gathering in Warsaw, Poland.',
    events: [
      {
        teaching: '',
        venue: 'Warsaw, Poland',
        year: '2013',
        photos: ['Warsaw 2013.jpeg'],
      },
    ],
  },
  {
    id: 'riga-latvia',
    city: 'Riga',
    regionLabel: 'Latvia',
    country: 'Latvia',
    region: 'europe',
    lon: 24.11,
    lat: 56.95,
    years: '2015',
    summary: 'Hosted at Drikung Ngaden Choling in Riga, Latvia.',
    events: [
      {
        teaching: '',
        venue: 'Drikung Ngaden Choling',
        year: '2015',
        photos: ['Riga Drikung Ngaden Choling Latvia 2015.jpeg'],
      },
    ],
  },
  {
    id: 'tallinn-estonia',
    city: 'Tallinn',
    regionLabel: 'Estonia',
    country: 'Estonia',
    region: 'europe',
    lon: 24.75,
    lat: 59.44,
    years: '2013 – 2024',
    summary: 'Samsara and Nirvana (2013), Gongchig (2019), and How to Live in Happiness (2024).',
    events: [
      {
        teaching: 'Samsara and Nirvana: Two Sides of One Hand',
        venue: 'Drikung Kagyu Estonia',
        year: '2013',
        photos: ['Samsara and Nirvana two sides of one hand - drikung estonia 2013.jpeg'],
      },
      {
        teaching: 'Gongchig (Single Intention)',
        venue: 'Drikung Kagyu Estonia',
        year: '2019',
        photos: ['Gongchig - Estonia Drikung Kagyu Estonia 2019.jpeg'],
      },
      {
        teaching: 'How to Live in Happiness',
        venue: 'Tallinn, Estonia',
        year: '2024',
        photos: ['How to Live in Happiness - Tallinn estonia 2024.jpeg'],
      },
    ],
  },
  {
    id: 'moscow-russia',
    city: 'Moscow',
    regionLabel: 'Russia',
    country: 'Russia',
    region: 'europe',
    lon: 37.62,
    lat: 55.76,
    years: '2013',
    summary: 'Dharma gathering with students in Moscow.',
    events: [
      {
        teaching: '',
        venue: 'Moscow, Russia',
        year: '2013',
        photos: [
          'moskow 2013 - pic 1.jpeg',
          'moscow 2013 - pic 2.jpeg',
          'moscow 2013 pic 3.jpeg',
        ],
      },
    ],
  },

  // ---- South & East Asia ----
  {
    id: 'mundgod-india',
    city: 'Mundgod',
    regionLabel: 'Karnataka, India',
    country: 'India',
    region: 'asia-oceania',
    lon: 75.04,
    lat: 14.97,
    years: '2014',
    summary: 'Padmasambhava Puja at Drikung Kagyu Dechen Choeku Ling Monastery.',
    events: [
      {
        teaching: 'Padmasambhava Puja',
        venue: 'Drikung Kagyu Dechen Choeku Ling Monastery',
        year: '2014',
        photos: [
          'Padmasambhava Puja - Drikung Kagyu Dechen Choeku Ling Monastery, Mundgod, Karnataka, INDIA 2014 - pic 1.jpeg',
          'Padmasambhava Puja - Drikung Kagyu Dechen Choeku Ling Monastery, Mundgod, Karnataka, INDIA 2014 - pic 2.jpeg',
        ],
      },
    ],
  },
  {
    id: 'kathmandu-nepal',
    city: 'Kathmandu Valley',
    regionLabel: 'Kathmandu & Nagarkot, Nepal',
    country: 'Nepal',
    region: 'asia-oceania',
    lon: 85.32,
    lat: 27.72,
    years: '2014 – 2026',
    summary: 'Rinchen Ling Monastery, Kathmandu, Rinchen Phel, and Nagarkot.',
    events: [
      {
        teaching: 'Chakrasamvara Five Deities Sadhana: Utter Illumination of the Innermost Essence',
        venue: 'Rinchen Ling Monastery',
        year: '2014',
        photos: [
          'The exceedingly concise sadhana of Chakrasamvara Five Deities called Utter illumination of the Innermost Essence - Rincheng ling nepal 2014 - pic 1.jpeg',
        ],
      },
      {
        teaching: 'Stages of the Path of Phagmodrupa',
        venue: 'Kathmandu',
        year: '2017',
        photos: ['Stages of the Path of Phagmodrupa - Katmandu Nepal 2017.jpeg'],
      },
      {
        teaching: '',
        venue: 'Rinchen Ling Monastery',
        year: '2017',
        photos: [
          'rinchen ling 2017.jpeg',
          'rinchen ling 2017 .jpeg',
          'nepal 2017.jpeg',
        ],
      },
      {
        teaching: '',
        venue: 'Rinchen Phel & Nagarkot',
        year: '2020',
        photos: [
          'Rinchen phel nepal 2020.jpeg',
          'Nagarkot nepal 2020 - pic 1.jpeg',
          'Nagarkot nepal 2020 - pic 2.jpeg',
          'Nagarkot nepal 2020 - pic 3.jpeg',
        ],
      },
      {
        teaching: '',
        venue: 'Rinchen Ling Monastery',
        year: '2026',
        photos: [
          'nepal rinchen ling 2026 - pic 1.jpeg',
          'nepal rinchen ling 2026 - pic 2.jpeg',
          'nepal rinchen ling 2026 - pic 3.jpeg',
          'nepal rinchen ling 2026 - pic 4.jpeg',
        ],
      },
    ],
  },
  {
    id: 'yushu-qinghai',
    city: 'Yushu',
    regionLabel: 'Qinghai (Eastern Tibet)',
    country: 'Tibet / China',
    region: 'asia-oceania',
    lon: 97.01,
    lat: 33.01,
    years: '2016',
    summary: 'Monastic gatherings in Yushu, Qinghai.',
    events: [
      {
        teaching: '',
        venue: 'Yushu, Qinghai',
        year: '2016',
        photos: [
          'Yushu, Qinghai 2016 - pic 1.jpeg',
          'Yushu, Qinghai 2016 - pic 2.jpeg',
          'Yushu, Qinghai 2016 - pic 3.jpeg',
        ],
      },
    ],
  },
  {
    id: 'seoul-korea',
    city: 'Seoul',
    regionLabel: 'South Korea',
    country: 'South Korea',
    region: 'asia-oceania',
    lon: 127.0,
    lat: 37.56,
    years: '2014',
    summary: 'Hosted at Dongguk University in Seoul.',
    events: [
      {
        teaching: '',
        venue: 'Dongguk University',
        year: '2014',
        photos: ['dongguk university seoul korea 2014.jpeg'],
      },
    ],
  },

  // ---- Southeast Asia ----
  {
    id: 'kedah-malaysia',
    city: 'Alor Setar',
    regionLabel: 'Kedah, Malaysia',
    country: 'Malaysia',
    region: 'asia-oceania',
    lon: 100.37,
    lat: 6.45,
    years: '2014 – 2018',
    summary: 'Jewel Ornament of Liberation, Four Dharmas of Gampopa, and Heart Essence of Mahayana Teachings in Kedah.',
    events: [
      {
        teaching: 'The Jewel Ornament of Liberation',
        venue: 'Kedah Drikung Kagyu Dharma Centre',
        year: '2014',
        photos: [
          'The Jewel Ornament of Liberation Malasya Kedah Drikung Kagyu Dharma Centre 2014 - pic 1.jpeg',
          'The Jewel Ornament of Liberation Malasya Kedah Drikung Kagyu Dharma Centre 2014 - pic 2.jpeg',
          'The Jewel Ornament of Liberation Malasya Kedah Drikung Kagyu Dharma Centre 2014 - pic 3.jpeg',
        ],
      },
      {
        teaching: 'Four Dharmas of Gampopa',
        venue: 'Alor Setar Drikung Kagyu Centre',
        year: '2016',
        photos: [
          'Alor Setar DK Centre Malaysia 2016 - Four Dharmas Of Gampopa - pic 1.jpeg',
          'Alor Setar DK Centre Malaysia 2016 - Four Dharmas Of Gampopa - pic 2.jpeg',
        ],
      },
      {
        teaching: '',
        venue: 'Kedah, Malaysia',
        year: '2016',
        photos: [
          'Malasya 2016 pic 1.jpeg',
          'Malasya 2016 pic 2.jpeg',
        ],
      },
      {
        teaching: 'Heart Essence of Mahayana Teachings',
        venue: 'Kedah Drikung Kagyu Dharma Centre',
        year: '2018',
        photos: ['Heart Essence of Mahayana Teaching at Kedah Drikung Kagyu Dharma Centre, Malaysia 2018.jpeg'],
      },
      {
        teaching: '',
        venue: 'Drigung Kagyu Drubgyu',
        year: '2018',
        photos: ['Drigung Kagyu Drubgyu kedah Malaysia 2018.jpeg'],
      },
    ],
  },
  {
    id: 'penang-malaysia',
    city: 'Penang',
    regionLabel: 'Malaysia',
    country: 'Malaysia',
    region: 'asia-oceania',
    lon: 100.33,
    lat: 5.15,
    years: '2015 – 2018',
    summary: 'Manjushri Vihara, Han Hsiang Temple, Karma Kagyu Centre, and Parit Buntar Buddhist Association.',
    events: [
      {
        teaching: 'The Jewel Ornament of Liberation',
        venue: 'Manjushri Vihara',
        year: '2015',
        photos: [
          '"The Jewel Ornament of Liberation" - 27th - 31st May at Manjushri Vihara, Penang, Malaysia 2015 - pic 1.jpeg',
          '"The Jewel Ornament of Liberation" - 27th - 31st May at Manjushri Vihara, Penang, Malaysia 2015 - pic 2.jpeg',
        ],
      },
      {
        teaching: 'How to Live in Happiness',
        venue: 'Karma Kagyu Centre, Penang',
        year: '2015',
        photos: ['how to live in happiness Karma Kagyu Penang Malaysia 2015.jpeg'],
      },
      {
        teaching: '',
        venue: 'Han Hsiang Temple',
        year: '2015',
        photos: ['HAN HSIANG TEMPLE Penang, Malaysia 2015.jpeg'],
      },
      {
        teaching: 'The Jewel Ornament of Liberation (Wisdom Chapter)',
        venue: 'Manjushri Vihara',
        year: '2018',
        photos: [
          'JOL wisdom at Manjushri Vihara Penang Malaysia 2018 - pic 1.jpeg',
          'JOL wisdom at Manjushri Vihara Penang Malaysia 2018 - pic 2.jpeg',
        ],
      },
      {
        teaching: 'The Jewel Ornament of Liberation',
        venue: 'Parit Buntar Buddhist Association',
        year: '',
        photos: [
          'The Jewel Ornament Of Liberation at Parit Buntar Buddhist Association, Penang, Malaysia pic 1.jpeg',
          'The Jewel Ornament Of Liberation at Parit Buntar Buddhist Association, Penang, Malaysia pic 2.jpeg',
        ],
      },
    ],
  },
  {
    id: 'kuala-lumpur-malaysia',
    city: 'Kuala Lumpur & Genting',
    regionLabel: 'Malaysia',
    country: 'Malaysia',
    region: 'asia-oceania',
    lon: 101.69,
    lat: 3.14,
    years: '2014 – 2018',
    summary: 'Chin Swee Caves Temple, Dharma House Society, and Ratnashri Buddhist Society.',
    events: [
      {
        teaching: 'The Jewel Ornament of Liberation',
        venue: 'Chin Swee Caves Temple',
        year: '2014',
        photos: [
          'The Jewel Ornament of Liberation Chin Swee Caves Temple malasya 2014 pic 1 .jpeg',
          'The Jewel Ornament of Liberation Chin Swee Caves Temple Malasya - pic 2.jpeg',
        ],
      },
      {
        teaching: 'Bodhicaryavatara',
        venue: 'Kuala Lumpur',
        year: '2014',
        photos: ['Bodhicaryavatara Kuala Lumpur Malasia 2014.jpeg'],
      },
      {
        teaching: '',
        venue: 'Dharma House Society',
        year: '2015',
        photos: ['Dharma House  Society Kuala Lumpur Malasya 2015.jpeg'],
      },
      {
        teaching: 'Bodhicaryavatara',
        venue: 'Genting Highlands',
        year: '2017',
        photos: ['Genting Malasya 2017 Bodhicaryavatara.jpeg'],
      },
      {
        teaching: 'Bodhicaryavatara',
        venue: 'Chin Swee Caves Temple, Genting',
        year: '2018',
        photos: [
          'bodhicaryavatara Chin Swee Cave Temple, Genting, Malaysia 2018 pic 1.jpeg',
          'bodhicaryavatara Chin Swee Cave Temple, Genting, Malaysia 2018 pic 2.jpeg',
        ],
      },
      {
        teaching: 'Bodhicaryavatara',
        venue: 'Ratnashri Buddhist Society, Kuala Lumpur',
        year: '2018',
        photos: [
          'bodhicaryavatara  Ratnashri Buddhist Society Kuala lumpur malaysia 2018 - pic 1.jpeg',
          'bodhicaryavatara Ratnashri Buddhist Society Kuala lumpur malaysia 2018 - pic 2.jpeg',
        ],
      },
    ],
  },
  {
    id: 'singapore',
    city: 'Singapore',
    regionLabel: 'Singapore',
    country: 'Singapore',
    region: 'asia-oceania',
    lon: 103.82,
    lat: 1.35,
    years: '2014 – 2017',
    summary: 'Drigar Thubten Dargye Ling, NTU Buddhist Society, Om Center, Tibetan Meditation Center, and Tibetan Buddhist Centre.',
    events: [
      {
        teaching: 'Fivefold Path of Mahamudra Preliminary Teachings',
        venue: 'Drigar Thubten Dargye Ling',
        year: '2014',
        photos: [
          'Five Fold Path of Mahamudra Preliminary Teaching - Drigar Thubten Dargye Ling Singapore 2014 pic 1.jpeg',
          'Five Fold Path of Mahamudra Preliminary Teaching - Drigar Thubten Dargye Ling Singapore 2014 pic 2.jpeg',
        ],
      },
      {
        teaching: '',
        venue: 'NTU Buddhist Society, Jurong West',
        year: '2014',
        photos: ['NTU Buddhist Society - Jurong West singapore 2014.jpeg'],
      },
      {
        teaching: '',
        venue: 'Drigar Thubten Dargye Ling',
        year: '2015',
        photos: ['Drigar Thubten Dargye Ling Singapore 2015.jpeg'],
      },
      {
        teaching: 'Gongchig (Single Intention)',
        venue: 'Tibetan Meditation Center',
        year: '2017',
        photos: [
          'Tibetan Meditation Center Singapore 2017 Gongchig - pic 1.jpeg',
          'Tibetan Meditation Center Singapore 2017 Gongchig - pic 2.jpeg',
        ],
      },
      {
        teaching: '',
        venue: 'Om Center',
        year: '2017',
        photos: [
          'Om Center singapore 2017 - pic 1.jpeg',
          'Om Center singapore 2017 - pic 2.jpeg',
          'Om Center singapore 2017 - pic 3.jpeg',
        ],
      },
      {
        teaching: '',
        venue: 'Tibetan Buddhist Centre',
        year: '2017',
        photos: ['Tibetan BC Singapore 2017 - pic 1.jpeg'],
      },
    ],
  },
  {
    id: 'jambi-indonesia',
    city: 'Jambi',
    regionLabel: 'Sumatra, Indonesia',
    country: 'Indonesia',
    region: 'asia-oceania',
    lon: 103.61,
    lat: -1.61,
    years: '2014',
    summary: 'Hosted at Jambi Monastery in Sumatra, Indonesia.',
    events: [
      {
        teaching: '',
        venue: 'Jambi Monastery',
        year: '2014',
        photos: [
          'Jambi Monastry Indonesia 2014.jpeg',
          'Jambi Monastry indonesia 2014 - pic 2.jpeg',
        ],
      },
    ],
  },
  {
    id: 'jakarta-indonesia',
    city: 'Jakarta',
    regionLabel: 'Indonesia',
    country: 'Indonesia',
    region: 'asia-oceania',
    lon: 106.85,
    lat: -6.21,
    years: '',
    summary: 'The Jewel Ornament of Liberation at Bina Nusantara University in Jakarta.',
    events: [
      {
        teaching: 'The Jewel Ornament of Liberation',
        venue: 'Bina Nusantara University',
        year: '',
        photos: ['Jewel Ornamente of Liberation in Jakarta Bina Nusantara University.jpeg'],
      },
    ],
  },

  // ---- Oceania (New Zealand) ----
  {
    id: 'auckland-nz',
    city: 'Auckland Region',
    regionLabel: 'Auckland & Tauhoa, New Zealand',
    country: 'New Zealand',
    region: 'asia-oceania',
    lon: 174.76,
    lat: -36.85,
    years: '2018',
    summary: 'Guan-Am Buddhist Monastery, Pu Shien Buddhist Temple, Palpung Thubten Lungtok Kunphen Choling, and Milarepa Retreat Centre.',
    events: [
      {
        teaching: 'Four Immeasurables and the Great Compassion of Guan Yin',
        venue: 'Guan-Am Buddhist Monastery',
        year: '2018',
        photos: [
          ' Four Immeasurables and the Great Compassion of Guan Yin Guan-Am Buddhist Monastery, Auckland NZ 2018 - pic 1.jpeg',
          ' Four Immeasurables and the Great Compassion of Guan Yin Guan-Am Buddhist Monastery, Auckland NZ 2018 - pic 2.jpeg',
        ],
      },
      {
        teaching: 'The Jewel Ornament of Liberation',
        venue: 'Pu Shien Buddhist Temple',
        year: '2018',
        photos: [
          ' Jewel Ornament of Liberation @ Pu Shien Buddhist Temple, Auckland NZ 2018 - pic 1.jpeg',
          ' Jewel Ornament of Liberation @ Pu Shien Buddhist Temple, Auckland NZ 2018 - pic 2.jpeg',
        ],
      },
      {
        teaching: 'Precious Human Life',
        venue: 'Palpung Thubten Lungtok Kunphen Choling',
        year: '2018',
        photos: [
          'Precious Human Life at Palpung Thubten Lungtok Kunphen Choling, Auckland NZ 2018 - pic 1.jpeg',
          'Precious Human Life at Palpung Thubten Lungtok Kunphen Choling, Auckland NZ 2018 - pic 2.jpeg',
        ],
      },
      {
        teaching: '',
        venue: 'Milarepa Retreat Centre, Tauhoa',
        year: '2018',
        photos: [
          'Milarepa Retreat Centre New Zealand 2018 - pic 1.jpeg',
          'Milarepa Retreat Centre New Zealand 2018 - pic 2.jpeg',
        ],
      },
    ],
  },
];

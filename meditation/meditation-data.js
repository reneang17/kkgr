/**
 * meditation/meditation-data.js
 * Pure data catalog for the Guided Meditations sanctuary (meditation.html).
 *
 * Each meditation entry may define:
 *   - `markers`: optional timestamp jump buttons (in seconds) for skipping between
 *     introductory explanation and guided practice. A marker with `endSeconds`
 *     (and `endLabel`) plays only that passage and stops there.
 *   - `passageOnly`: optional; when true the video always opens on its first
 *     marker's passage (for a guided meditation taken from a longer talk).
 *   - `resources`: optional external links (e.g., official Vajra Publications sadhana texts)
 *   - `practiceText`: optional structured prayer / sadhana text rendered in the
 *     collapsible Practice Text drawer below the player
 */

/**
 * Buttons shared by the videos of A Guru Yoga that Brings the Dharmakaya onto
 * the Path: listen to the instructions from the start of Part 1, or go directly
 * to the practice in Part 2. `video` names the video a button opens.
 */
const DHARMAKAYA_GURU_YOGA_MARKERS = [
  { label: 'Listen to the instructions first', timeLabel: 'Part 1 · 0:00', seconds: 0, video: 'dharmakaya-guru-yoga-commentary-1' },
  {
    label: 'Go directly to the practice',
    timeLabel: 'Part 2 · 1:07:38',
    seconds: 4058,
    endLabel: '1:16:02',
    endSeconds: 4562,
    video: 'dharmakaya-guru-yoga-commentary-2',
  },
];

export const MEDITATIONS = [
  {
    id: 'loving-kindness-four-vital-points',
    youtubeId: 'idvhX_GtgO4',
    title: 'Vital Points for the Cultivation of Loving-kindness',
    subtitle: 'Instructions by Kyobpa Jikten Sumgön, with commentary by Khenchen Rinpoche',
    category: 'Loving-kindness',
    language: 'English',
    duration: '2h 14m',
    date: '',
    summary:
      'The cultivation of loving-kindness as taught by Kyobpa Jikten Sumgön, founder of the Drikung Kagyu lineage, with commentary by Khenchen Rinpoche.',
    description: [
      'This teaching introduces the cultivation of loving-kindness through a short text of instructions by Kyobpa Jikten Sumgön, founder of the Drikung Kagyu lineage.',
      'Khenchen Rinpoche comments on the text and explains the way Jikten Sumgön taught loving-kindness to be developed in meditation and brought into daily life.',
      'The root text and a transcript of Rinpoche’s commentary can be downloaded below.',
    ],
    markers: [],
    resources: [
      {
        label: 'Transcript of the commentary by Khenchen Rinpoche',
        url: 'meditation/downloads/loving-kindness-commentary-khenchen-rinpoche.pdf',
        note: 'PDF',
      },
      {
        label: 'Root text: Instructions on Loving-kindness by Drikung Kyobpa',
        url: 'meditation/downloads/loving-kindness-root-text-drikung-kyobpa.pdf',
        note: 'PDF',
      },
    ],
    practiceText: null,
  },
  {
    id: 'loving-kindness-jewel-ornament',
    youtubeId: 'OeliE8y-bHA',
    title: 'Loving-kindness in the Jewel Ornament of Liberation',
    subtitle: 'Instruction with a guided meditation, by Khenchen Rinpoche',
    category: 'Loving-kindness',
    language: 'English',
    duration: '2h 11m',
    date: '',
    summary:
      'The cultivation of loving-kindness as presented in Gampopa’s Jewel Ornament of Liberation, explained by Khenchen Rinpoche, with a short guided meditation.',
    description: [
      'In this class from his series on the Essence of Gampopa’s Jewel Ornament of Liberation, Khenchen Rinpoche teaches the chapter on loving-kindness and compassion, explaining how Gampopa presents the cultivation of loving-kindness.',
      'Within the instruction, Rinpoche leads a short guided meditation on the kindness of our mother, as the Jewel Ornament of Liberation describes it: “There are four: the kindness of giving you a body, the kindness of undergoing hardships for you, the kindness of giving you life, and the kindness of showing you the world.”',
      'You can find more details on this meditation in chapter seven, on loving-kindness and compassion, of the book itself, Gampopa’s Jewel Ornament of Liberation, in the English translation by Khenchen Rinpoche.',
      'Use the buttons at the top of this panel to watch the whole class, or to play only the guided meditation.',
    ],
    markers: [
      { label: 'Watch the whole instruction', timeLabel: '0:00', seconds: 0 },
      {
        label: 'Only the guided meditation',
        timeLabel: '58:18',
        seconds: 3498,
        endLabel: '1:05:23',
        endSeconds: 3923,
      },
    ],
    resources: [],
    practiceText: null,
  },
  {
    id: 'loving-kindness-bodhicitta-meditation',
    youtubeId: 'Bn1umNGNR9w',
    title: 'Guided Meditation on Loving-kindness Towards All',
    subtitle: 'From a teaching on the cultivation of bodhicitta by Jikten Sumgön',
    category: 'Loving-kindness',
    language: 'English',
    duration: '11m',
    date: '',
    passageOnly: true,
    summary:
      'A guided meditation on recognizing that all beings seek peace and happiness, and on cultivating loving-kindness towards all of them.',
    description: [
      'In this guided meditation, Khenchen Rinpoche leads us to become aware that all beings, just like us, seek peace and happiness, and to cultivate loving-kindness towards all of them.',
      'It was given as part of a teaching on the cultivation of bodhicitta according to Kyobpa Jikten Sumgön, and so it encourages us to develop this same mind even towards those individuals we find difficult.',
    ],
    markers: [
      {
        label: 'Play the guided meditation',
        timeLabel: '35:54',
        seconds: 2154,
        endLabel: '47:10',
        endSeconds: 2830,
      },
    ],
    resources: [],
    practiceText: null,
  },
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
      'Khenchen Rinpoche opens with a brief explanation of Vajradhara Guru Yoga before guiding the meditation practice beginning at 1:35:35.',
    description: [
      'Recorded on April 17, 2021, this session begins with a brief introductory explanation of Vajradhara Guru Yoga before moving directly into the guided practice.',
      'Use the section markers below the player to begin from the opening explanation or jump straight to the start of the Guru Yoga practice at 1:35:35.',
    ],
    markers: [
      { label: 'Listen to the instructions first', timeLabel: '0:00', seconds: 0 },
      { label: 'Go directly to the meditation', timeLabel: '1:35:35', seconds: 5735 },
    ],
    resources: [
      {
        label: 'Printed version of this practice: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
    practiceText: null,
  },
  {
    id: 'guru-yoga-vajradhara-tibetan-english',
    youtubeId: 'Uvh-HWmz7Bk',
    title: 'Guru Yoga of Vajradhara (Tibetan & English)',
    subtitle: 'The same practice, chanted in Tibetan and English',
    category: 'Guru Yoga',
    language: 'Tibetan & English',
    duration: '57m',
    date: 'June 2024',
    summary:
      'The same Vajradhara Guru Yoga as the first video, chanted in Tibetan as well as English. Recorded by Ratnashri Meditation Center, Sweden.',
    description: [
      'This is the same practice as in the first video of this playlist. In this recording, it is chanted not only in English but also in Tibetan, so you can follow the practice in both languages.',
      'Recorded by Ratnashri Meditation Center, Sweden, in June 2024.',
    ],
    markers: [],
    resources: [
      {
        label: 'Printed version of this practice: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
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
    youtubeId: '4dHxH1lsXdE',
    title: 'Om Ah Hum Sadhana of Chenrezig',
    subtitle: 'Step-by-step guided practice composed by Khenchen Rinpoche',
    category: 'Chenrezig Sadhana',
    language: 'English',
    duration: '33m',
    date: '',
    summary:
      'A simple, step-by-step purification and accumulation practice featuring Chenrezig visualization and a Completion Stage resting in Mahamudra.',
    description: [
      'You can follow this video as a guided meditation. It is also a transmission of the practice from Rinpoche.',
      'This same practice may also be performed as Chenrezig, White Tara or Green Tara.',
      'Start by taking refuge and generating bodhicitta:',
      'In the presence of all the Buddhas and Bodhisattvas of the ten directions,\nI take refuge in the Three Jewels — Buddha, Dharma, and Sangha —\nuntil I attain full enlightenment.',
      'Through the merit of this practice,\nmay I accomplish the supreme realization of Chenrezig,\nand lead all sentient beings to that same state.',
      'And at the end, dedicate with:',
      'The Generation Stage practice is the cause to attain the two Rupakayas,\nand the Dissolution Stage practice is the cause to attain the Dharmakaya.\nThus, by this practice of Generation and Dissolution Stages,\nmay I and all sentient beings swiftly attain perfect enlightenment.',
      'May the light of loving-kindness, compassion, and bodhicitta\npervade the ten directions,\ntransforming all worlds into pure lands\nand all sentient beings into Chenrezig.',
      'Composed by Khenchen Konchog Gyaltshen Rinpoche, this simple, step-by-step practice functions both as a method of purification and as a means for accomplishing the twofold accumulation of merit and wisdom.',
      'The visualization of Chenrezig—interchangeable with any yidam deity one may already practice—and the recitation of Om Ah Hum purify negative karma and obscurations of body, speech, and mind through the inseparability of meditative concentration and emptiness. Its Completion Stage nurtures Mahamudra, which Rinpoche describes simply as “the mind as such.”',
      'Inspired by a blessed vision of the name of Khunga Rinpoche—the great Mahasiddha who served as Rinpoche’s retreat master during his three-year solitary retreat in Ladakh—this sadhana carries the combined blessings of both masters.',
    ],
    markers: [],
    resources: [
      {
        label: 'Teaching session in which this practice was transmitted',
        url: 'https://www.youtube.com/watch?v=AZMfVL6gZrQ&list=PLl4FHE4hEovOqqAMiTJFikjVicF0BweQV&index=4',
        note: 'YouTube',
      },
      {
        label: 'Playlist of the complete teachings in which this practice was transmitted',
        url: 'https://www.youtube.com/playlist?list=PLl4FHE4hEovOqqAMiTJFikjVicF0BweQV',
        note: 'YouTube playlist',
      },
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
    id: 'tara-sadhana-en',
    youtubeId: 'LxCKvWX6A_M',
    title: 'Om Ah Hum Sadhana with Tara',
    subtitle: 'The same practice, performed with White Tara or Green Tara',
    category: 'Chenrezig Sadhana',
    language: 'English',
    duration: '33m',
    date: '',
    summary:
      'Khenchen Rinpoche’s Om Ah Hum Sadhana, practised with the visualization of Tara.',
    description: [
      'You can follow this video as a guided meditation. It is also a transmission of the practice from Rinpoche.',
      'This same practice may also be performed as Chenrezig, White Tara or Green Tara. In this recording, the image on screen helps you visualize the deity as Tara.',
      'Start by taking refuge and generating bodhicitta:',
      'In the presence of all the Buddhas and Bodhisattvas of the ten directions,\nI take refuge in the Three Jewels — Buddha, Dharma, and Sangha —\nuntil I attain full enlightenment.',
      'Through the merit of this practice,\nmay I accomplish the supreme realization of Chenrezig,\nand lead all sentient beings to that same state.',
      'And at the end, dedicate with:',
      'The Generation Stage practice is the cause to attain the two Rupakayas,\nand the Dissolution Stage practice is the cause to attain the Dharmakaya.\nThus, by this practice of Generation and Dissolution Stages,\nmay I and all sentient beings swiftly attain perfect enlightenment.',
      'May the light of loving-kindness, compassion, and bodhicitta\npervade the ten directions,\ntransforming all worlds into pure lands\nand all sentient beings into Chenrezig.',
    ],
    markers: [],
    resources: [
      {
        label: 'Teaching session in which this practice was transmitted',
        url: 'https://www.youtube.com/watch?v=AZMfVL6gZrQ&list=PLl4FHE4hEovOqqAMiTJFikjVicF0BweQV&index=4',
        note: 'YouTube',
      },
      {
        label: 'Playlist of the complete teachings in which this practice was transmitted',
        url: 'https://www.youtube.com/playlist?list=PLl4FHE4hEovOqqAMiTJFikjVicF0BweQV',
        note: 'YouTube playlist',
      },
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
    title: 'Om Ah Hum Sadhana of Chenrezig (English & Spanish)',
    subtitle: 'The same sadhana in English, followed by the Spanish translation',
    category: 'Chenrezig Sadhana',
    language: 'English & Español',
    duration: '31m',
    date: '',
    summary:
      'Bilingual English and Spanish guided session of Khenchen Rinpoche’s Om Ah Hum Sadhana of Chenrezig.',
    description: [
      'You can follow this video as a guided meditation. It is also a transmission of the practice from Rinpoche.',
      'Taught as part of the teachings The Letter of Drakpa Dorje — Stages of Mahamudra, organized by the Garchen Sangha MX at the Stupa of Loma Bonita.',
      'Esta práctica sencilla y paso a paso, Om Ah Hum Sadhana de Chenrezig, compuesta por Khenchen Konchog Gyaltshen Rinpoche, funciona tanto como método de purificación como medio para lograr la doble acumulación de mérito y sabiduría.',
      'La visualización de Chenrezig—intercambiable con cualquier deidad yidam que ya se esté practicando—y la recitación de Om Ah Hum purifican el karma negativo y los oscurecimientos del cuerpo, la palabra y la mente. Su etapa de culminación nutre el estado del Mahamudra: «la mente tal y como es».',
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
  // The Treasury of All Blessings: videos for the guru yoga practice pages.
  // Descriptions are brief placeholders, to be replaced.
  {
    id: 'dharmakaya-guru-yoga-commentary-1',
    youtubeId: 'OqpJdroX9uE',
    title: 'Commentary on A Guru Yoga that Brings the Dharmakaya onto the Path — Part 1',
    subtitle: 'Commentary by Khenchen Rinpoche',
    category: 'Guru Yoga',
    language: 'English',
    duration: '1h 30m',
    date: '',
    summary: 'Part 1 of Khenchen Rinpoche’s commentary on the practice A Guru Yoga that Brings the Dharmakaya onto the Path.',
    description: [
      'Part 1 of Khenchen Rinpoche’s commentary on the practice A Guru Yoga that Brings the Dharmakaya onto the Path.',
    ],
    markers: DHARMAKAYA_GURU_YOGA_MARKERS,
    resources: [
      {
        label: 'Printed version of this practice: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
    practiceText: null,
  },
  {
    id: 'dharmakaya-guru-yoga-commentary-2',
    youtubeId: 'Ef5CGTmwDHY',
    title: 'Commentary on A Guru Yoga that Brings the Dharmakaya onto the Path — Part 2',
    subtitle: 'Commentary by Khenchen Rinpoche',
    category: 'Guru Yoga',
    language: 'English',
    duration: '1h 43m',
    date: '',
    summary: 'Part 2 of Khenchen Rinpoche’s commentary on the practice A Guru Yoga that Brings the Dharmakaya onto the Path.',
    description: [
      'Part 2 of Khenchen Rinpoche’s commentary on the practice A Guru Yoga that Brings the Dharmakaya onto the Path.',
    ],
    markers: DHARMAKAYA_GURU_YOGA_MARKERS,
    resources: [
      {
        label: 'Printed version of this practice: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
    practiceText: null,
  },
  {
    id: 'dharmakaya-guru-yoga-rigdzin-2024',
    youtubeId: 'NGn2X4bSCo8',
    title: 'A Guru Yoga that Brings the Dharmakaya onto the Path — Instruction and Practice (Tibetan & English)',
    subtitle: 'From the teachings on refuge and the bodhisattva vow at RigDzin Dharma Foundation, December 2024',
    category: 'Guru Yoga',
    language: 'Tibetan & English',
    duration: '2h 10m',
    date: '8 December 2024',
    summary:
      'Khenchen Rinpoche teaches on A Guru Yoga that Brings the Dharmakaya onto the Path and guides the practice, singing each stanza in Tibetan and then reciting it in English. Recorded by RigDzin Dharma Foundation.',
    description: [
      'Khenchen Rinpoche teaches on A Guru Yoga that Brings the Dharmakaya onto the Path, and from 1:38:42 to 2:08:36 he guides the practice, singing each stanza in Tibetan, then reciting it in English. Use the buttons at the top of this panel to watch the teaching from the beginning, or to go directly to the practice.',
      'The first stanza of the practice was not recorded. Please read it three times from the practice text before starting the practice.',
      'Given as part of a series of teachings on refuge and the bodhisattva vow at RigDzin Dharma Foundation, on 8 December 2024.',
    ],
    markers: [
      { label: 'Watch the teaching from the beginning', timeLabel: '0:00', seconds: 0 },
      {
        label: 'Go directly to the practice',
        timeLabel: '1:38:42',
        seconds: 5922,
        endLabel: '2:08:36',
        endSeconds: 7716,
      },
    ],
    resources: [
      {
        label: 'Practice text (PDF) — RigDzin Dharma Foundation',
        url: 'http://www.rigdzindharma.org/uploads/6/9/5/6/6956478/a_guru_yoga_that_brings_the_dharmakaya_onto_the_path.pdf',
        note: 'Free digital edition',
      },
      {
        label: 'Printed version of this practice: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
    practiceText: null,
  },
  {
    id: 'dharmakaya-guru-yoga-tucson-2025',
    youtubeId: 'v_EIMwZ_MWs',
    title: 'A Guru Yoga that Brings the Dharmakaya onto the Path — Instruction and Practice (Tibetan & English)',
    subtitle: 'Guru Yoga and Bodhichitta, Part 4 of 4 — from the teachings on The Sublime Speech of Drikung Kyobpa',
    category: 'Guru Yoga',
    language: 'Tibetan & English',
    duration: '2h 28m',
    date: '11 May 2025',
    summary:
      'Khenchen Rinpoche teaches on guru yoga and guides A Guru Yoga that Brings the Dharmakaya onto the Path, as part of his teachings on The Sublime Speech of Drikung Kyobpa.',
    description: [
      'This teaching was given as part of a series on texts translated from the collected teachings of Kyobpa Jikten Sumgön, published as The Sublime Speech of Drikung Kyobpa.',
      'Khenchen Rinpoche guides A Guru Yoga that Brings the Dharmakaya onto the Path in Tibetan and English, from 1:24:19 to 2:01:35. Use the buttons at the top of this panel to watch the teaching from the beginning, or to go directly to the practice.',
      'Recorded by Drikung Namgyal Ling Buddhist Center of Tucson, at Red Tree Meditation Center in Tucson, Arizona, on 11 May 2025.',
    ],
    markers: [
      { label: 'Watch the teaching from the beginning', timeLabel: '0:00', seconds: 0 },
      {
        label: 'Go directly to the practice',
        timeLabel: '1:24:19',
        seconds: 5059,
        endLabel: '2:01:35',
        endSeconds: 7295,
      },
    ],
    resources: [
      {
        label: 'Practice text (PDF) — Drikung Namgyal Ling, Tucson',
        url: 'https://www.drikungtucson.org/wp-content/uploads/2025/05/Guru-Yoga.pdf',
        note: 'Free digital edition',
      },
      {
        label: 'The Sublime Speech of Drikung Kyobpa — Tibetan Spirit',
        url: 'https://tibetanspirit.com/products/sublime-speech-of-drikung-kyobpa',
        note: 'Book',
      },
      {
        label: 'The whole series on YouTube — Drikung Namgyal Ling Buddhist Center of Tucson',
        url: 'https://www.youtube.com/@drikungnamgyallingbuddhist509',
        note: '',
      },
      {
        label: 'Printed version of this practice: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
    practiceText: null,
  },
  {
    id: 'milarepa-guru-yoga-teachings-1',
    youtubeId: 'IxpA7o-hrZI',
    title: 'Milarepa Guru Yoga, Innermost Devotion — Instructions, Part 1',
    subtitle: 'From the teachings on the Guru Yoga of Milarepa and the Heart Sutra, Ratnashri Meditation Center, Sweden, June 2023',
    category: 'Guru Yoga',
    language: 'English',
    duration: '2h 1m',
    date: 'June 2023',
    summary: 'Part 1 of Khenchen Rinpoche’s instructions on the Milarepa Guru Yoga, Innermost Devotion.',
    description: [
      'Part 1 of Khenchen Rinpoche’s instructions on the Milarepa Guru Yoga, Innermost Devotion, from The Treasury of All Blessings.',
      'Given as part of a series of teachings on the Guru Yoga of Milarepa and the Heart Sutra at Ratnashri Meditation Center, Sweden, in June 2023.',
    ],
    markers: [],
    resources: [
      {
        label: 'Printed version of this practice: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
    practiceText: null,
  },
  {
    id: 'milarepa-guru-yoga-teachings-2',
    youtubeId: 'F-ZYH2THkgE',
    title: 'Milarepa Guru Yoga, Innermost Devotion — Instructions, Part 2',
    subtitle: 'From the teachings on the Guru Yoga of Milarepa and the Heart Sutra, Ratnashri Meditation Center, Sweden, June 2023',
    category: 'Guru Yoga',
    language: 'English',
    duration: '1h 15m',
    date: 'June 2023',
    summary: 'Part 2 of Khenchen Rinpoche’s instructions on the Milarepa Guru Yoga, Innermost Devotion.',
    description: [
      'Part 2 of Khenchen Rinpoche’s instructions on the Milarepa Guru Yoga, Innermost Devotion, from The Treasury of All Blessings.',
      'Given as part of a series of teachings on the Guru Yoga of Milarepa and the Heart Sutra at Ratnashri Meditation Center, Sweden, in June 2023.',
    ],
    markers: [],
    resources: [
      {
        label: 'Printed version of this practice: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
    practiceText: null,
  },
  {
    id: 'milarepa-guru-yoga',
    youtubeId: 'A9pwaPKrYSE',
    title: 'Milarepa Guru Yoga, Innermost Devotion — The Practice',
    subtitle: 'From the teachings on the Guru Yoga of Milarepa and the Heart Sutra, Ratnashri Meditation Center, Sweden, June 2023',
    category: 'Guru Yoga',
    language: 'English',
    duration: '29m',
    date: 'June 2023',
    summary: 'Khenchen Rinpoche guides the practice of the Milarepa Guru Yoga, Innermost Devotion.',
    description: [
      'Khenchen Rinpoche guides the practice of the Milarepa Guru Yoga, Innermost Devotion, from The Treasury of All Blessings. This video is the practice only; the instructions are in the first two videos of this playlist.',
      'Given as part of a series of teachings on the Guru Yoga of Milarepa and the Heart Sutra at Ratnashri Meditation Center, Sweden, in June 2023.',
    ],
    markers: [],
    resources: [
      {
        label: 'Printed version of this practice: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
    practiceText: null,
  },
  {
    id: 'milarepa-guru-yoga-teachings-4',
    youtubeId: 'pEn_K1FR5nY',
    title: 'Milarepa Guru Yoga, Innermost Devotion — Further Teachings and Concluding Remarks',
    subtitle: 'From the teachings on the Guru Yoga of Milarepa and the Heart Sutra, Ratnashri Meditation Center, Sweden, June 2023',
    category: 'Guru Yoga',
    language: 'English',
    duration: '1h 25m',
    date: 'June 2023',
    summary: 'Further teachings by Khenchen Rinpoche and his concluding remarks on the Milarepa Guru Yoga, Innermost Devotion.',
    description: [
      'Further teachings by Khenchen Rinpoche, and his concluding remarks on this session of teachings on the Milarepa Guru Yoga, Innermost Devotion.',
      'Given as part of a series of teachings on the Guru Yoga of Milarepa and the Heart Sutra at Ratnashri Meditation Center, Sweden, in June 2023.',
    ],
    markers: [],
    resources: [
      {
        label: 'Printed version of this practice: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
    practiceText: null,
  },
];

/** Placeholder picture for playlists and practices that have no picture yet. */
const PLACEHOLDER_IMAGE = 'images/meditate/placeholder-practice.svg';

/**
 * Playlists shown as cards on meditation.html. Each opens
 * meditation-playlist.html?p=<id>, which lists its `items` (MEDITATIONS ids).
 * Titles, descriptions, images and items are placeholders to be replaced.
 */
export const PLAYLISTS = [
  {
    id: 'loving-kindness',
    title: 'Loving-kindness, practices & instructions',
    image: 'images/meditate/maitri-dog-and-cat.jpg',
    // Playlist page only: its own picture below the yellow banner (the card
    // above keeps `image`), shown whole rather than cropped to the banner's
    // width, with a blurred copy filling any space left over.
    bannerImage: 'images/meditate/loving-kindness-mother-and-child.jpg',
    bannerAspect: 1672 / 941,
    imageFit: 'contain',
    description:
      'Teachings and guided meditations by Khenchen Rinpoche on loving-kindness, the wish that all beings may be happy. Drawing on Kyobpa Jikten Sumgön and Gampopa’s Jewel Ornament of Liberation, they show how to cultivate it in meditation and bring it into daily life.',
    items: ['loving-kindness-four-vital-points', 'loving-kindness-jewel-ornament', 'loving-kindness-bodhicitta-meditation'],
  },
  {
    id: 'sadhanas',
    title: 'Om Ah Hum Sadhana with Chenrezig & Tara',
    image: 'images/meditate/siddharta-3.png',
    // Playlist page only: pictures below the yellow banner, shown whole and
    // taking turns (a carousel) instead of the single `image`.
    bannerImages: [
      { src: 'images/meditate/chenrezig-om-ah-hum.webp', alt: 'Chenrezig with the syllables Om, Ah and Hum at forehead, throat and heart' },
      { src: 'images/meditate/tara-om-ah-hum.webp', alt: 'Green Tara with the syllables Om, Ah and Hum at forehead, throat and heart' },
    ],
    bannerAspect: 16 / 9,
    description:
      'A simple yet profound sadhana composed by Khenchen Rinpoche, rooted in loving-kindness and compassion. Practised with Chenrezig or Tara, it gently cultivates bodhicitta, meditative concentration and the wisdom of emptiness.',
    // Playlist page only: a "Brief Introduction" shown above the player.
    intro: {
      heading: 'Brief Introduction',
      paragraphs: [
        'This simple yet profound practice was composed and taught by His Eminence Khensur Konchog Gyaltsen Rinpoche during his teachings on The Letter of Drakpa Dorje — Stages of Mahamudra at Drikung Kyobpa Choling and shared on Zoom on 9 November 2025.',
        'Rooted in loving-kindness and compassion, this sadhana offers a guided method for cultivating bodhicitta, meditative concentration, and the wisdom of emptiness. It provides an accessible entry for beginners and a refreshing renewal for experienced practitioners, helping to overcome mental laxity and distraction.',
      ],
    },
    items: ['chenrezig-sadhana-en', 'tara-sadhana-en', 'chenrezig-sadhana-en-es'],
  },
  {
    id: 'treasury-of-all-blessings',
    title: 'The Treasury of All Blessings',
    image: 'images/meditate/vajradhara.jpg',
    // Playlist page only: the lineage picture below the yellow banner, shown
    // whole (1452 × 885) with a blurred copy filling any space left over.
    bannerImage: 'images/meditate/drikung-lineage.jpg',
    imageAlt: 'The Drikung Kagyu lineage',
    imageFit: 'contain',
    bannerAspect: 1452 / 885,
    // Covers both pictures (card and banner): shown under the banner picture
    // and in the Meditate page's image attributions.
    imageCredit: {
      text:
        'Courtesy of Jason Gan. This image is part of a refuge thangka of the Drikung Kagyu lineage, modelled on the refuge tree used at Drikung Thil for training in the practice of refuge. Khenchen Rinpoche recommended training with this image.',
    },
    /*
     * Kept for later use with images/meditate/Milarepa-Object-062_Fig-08b.jpg.
     * A playlist with an `imageCredit` shows it under its picture and in the
     * Meditate page's image attributions; card option `cardImageFit: 'contain'`
     * shows a picture whole on its card.
     *
     * imageCredit: {
     *   text: 'The Hundred Thousand Songs of Milarepa (1540). Image courtesy Wellcome Institute, Tibetan 6.',
     *   note: 'Imagen adaptada.',
     *   noteLang: 'es',
     *   licenseLabel: 'CC BY 4.0',
     *   licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
     *   sourceLabel: 'Project Himalayan Art, Rubin Museum',
     *   sourceUrl:
     *     'https://rubinmuseum.org/projecthimalayanart/related/first-folio-from-the-hundred-thousand-songs-of-milarepa-and-detail-with-milarepa/',
     * },
     */
    description:
      'Short guru yogas composed by Khenchen Rinpoche for daily practice, connecting us with the great Tibetan Kagyu masters so that their qualities may emerge within ourselves.',
    intro: {
      heading: 'About the Practices',
      paragraphs: [
        'The Treasury of All Blessings is a collection of short guru yogas connecting us with the great Tibetan Kagyu masters and thus enabling their qualities to emerge within ourselves.',
        'Khenchen Konchog Gyaltshen Rinpoche composed these texts for daily practice in the years between 2008 and 2021. Under his guidance, the practices were rendered into English, and Chinese and German translations were also created.',
        'Although they are kept very concise in order to fit into the busy daily lives of today’s practitioners, the guru yogas are very profound and inspiring. This impression is further confirmed by listening to Rinpoche’s explanations on them.',
      ],
    },
    // Playlist page only: cards for the individual guru yoga practices
    // (ids of the playlists below marked `parent: 'treasury-of-all-blessings'`).
    practices: ['vajradhara-guru-yoga', 'jikten-sumgon-guru-yoga', 'milarepa-guru-yoga'],
    // Playlist page only: links shown under the introduction.
    links: [
      {
        label: 'Printed version: The Treasury of All Blessings — Vajra Publications',
        url: 'https://www.vajrapub.com/product/treasury-all-blessings/',
        note: 'Print edition',
      },
    ],
    items: [],
  },
  /*
   * The Treasury of All Blessings: one page per guru yoga practice. They are
   * playlists not listed on the Meditate page (`listed: false`), shown as
   * cards on their parent's page instead. Pictures and descriptions are
   * placeholders, to be replaced.
   */
  {
    id: 'vajradhara-guru-yoga',
    parent: 'treasury-of-all-blessings',
    listed: false,
    title: 'Vajradhara Guru Yoga',
    subtitle: 'Resting the Mind in its Natural State',
    image: PLACEHOLDER_IMAGE,
    imageFit: 'contain',
    bannerAspect: 16 / 9,
    description: 'Instructions & Practice',
    items: ['guru-yoga-vajradhara', 'guru-yoga-vajradhara-tibetan-english'],
  },
  {
    id: 'jikten-sumgon-guru-yoga',
    parent: 'treasury-of-all-blessings',
    listed: false,
    title: 'Jikten Sumgön Guru Yoga',
    subtitle: 'A Guru Yoga that Brings the Dharmakaya onto the Path',
    image: PLACEHOLDER_IMAGE,
    imageFit: 'contain',
    bannerAspect: 16 / 9,
    description: 'Instructions & Practice',
    items: [
      'dharmakaya-guru-yoga-commentary-1',
      'dharmakaya-guru-yoga-commentary-2',
      'dharmakaya-guru-yoga-rigdzin-2024',
      'dharmakaya-guru-yoga-tucson-2025',
    ],
  },
  {
    id: 'milarepa-guru-yoga',
    parent: 'treasury-of-all-blessings',
    listed: false,
    title: 'Milarepa Guru Yoga',
    subtitle: 'Innermost Devotion',
    image: PLACEHOLDER_IMAGE,
    imageFit: 'contain',
    bannerAspect: 16 / 9,
    description: 'Instructions & Practice',
    items: [
      'milarepa-guru-yoga-teachings-1',
      'milarepa-guru-yoga-teachings-2',
      'milarepa-guru-yoga',
      'milarepa-guru-yoga-teachings-4',
    ],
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
 * @param {number} [opts.endSeconds=0] stop playback here (0 = play to the end)
 * @param {boolean} [opts.autoplay=false]
 * @returns {string}
 */
export function buildYouTubeEmbedUrl(youtubeId, { startSeconds = 0, endSeconds = 0, autoplay = false } = {}) {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    // Lets meditation.js control the player (keeping playback inside a passage).
    enablejsapi: '1',
  });
  if (typeof window !== 'undefined' && window.location && /^https?:$/.test(window.location.protocol)) {
    params.set('origin', window.location.origin);
  }
  const sec = Math.max(0, Math.floor(Number(startSeconds) || 0));
  if (sec > 0) params.set('start', String(sec));
  // YouTube stops playback here, so a marker can play just one passage.
  const end = Math.floor(Number(endSeconds) || 0);
  if (end > sec) params.set('end', String(end));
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

/**
 * shared/site-config.js
 * Pure data describing site-wide brand identity, top navigation, Practice
 * dropdown pathways, and footer links.
 *
 * Edit this file to add a top-level page, update a nav item, or change footer
 * links — every page using shared/site-chrome.js picks up the change at once.
 *
 * All `path` values are authored relative to the repository root (e.g.
 * 'index.html#about', 'course/index.html'). `resolveSiteHref()` translates them
 * for whichever directory the current page lives in.
 */

export const SITE_CONFIG = {
  brand: {
    name: 'Khenchen Rinpoche',
    archiveName: 'Khenchen Archive',
    tagline: 'A digital sanctum for the preservation of Drikung Kagyu Buddhist heritage.',
    logoAlt: 'Khenchen Rinpoche Logo',
    copyright: '© 2024 Khenchen Konchog Gyaltshen Rinpoche Archive. All rights reserved.',
  },

  practiceItems: [
    {
      id: 'vajra-publication',
      label: 'Vajra Publication',
      path: 'index.html#pathways',
      dotColor: '#1A2744',
    },
    {
      id: 'listen',
      label: 'Listen',
      path: 'index.html#pathways',
      dotColor: '#FFFFFF',
      dotBorder: true,
    },
    {
      id: 'jewel-ornament',
      label: 'The Jewel Ornament of Liberation',
      path: 'course/index.html',
      dotColor: '#7C0F2E',
    },
    {
      id: 'reflect',
      label: 'Reflect',
      path: 'daily-reflection.html',
      dotColor: '#285E51',
    },
    {
      id: 'meditate',
      label: 'Meditate',
      path: 'index.html#pathways',
      dotColor: '#FAB75F',
    },
  ],

  navItems: [
    { id: 'welcome', label: 'Welcome', path: 'index.html' },
    { id: 'biography', label: 'Biography', path: 'index.html#about' },
    { id: 'practice', label: 'Practice', path: 'index.html#pathways', hasDropdown: true },
    { id: 'news', label: 'News', path: 'index.html#announcements' },
    { id: 'support', label: 'Support', path: 'index.html#support' },
  ],

  footerColumns: [
    {
      heading: 'Institutional Links',
      links: [
        { label: 'Drikung Kagyu Foundation', path: 'index.html' },
        { label: 'Garchen Institute', path: 'index.html' },
        { label: 'Tibetan Heritage Fund', path: 'index.html' },
      ],
    },
    {
      heading: 'Support/Offerings',
      links: [
        { label: 'General Fund', path: 'index.html#support' },
        { label: 'Sponsorship Program', path: 'index.html#support' },
        { label: 'Volunteer', path: 'index.html#support' },
      ],
    },
    {
      heading: 'Contact',
      links: [
        { label: 'Archive Enquiries', path: 'index.html#support' },
        { label: 'Technical Support', path: 'index.html#support' },
      ],
      showIcons: true,
    },
  ],

  legalLinks: [
    { label: 'Terms of Use', path: 'index.html' },
    { label: 'Privacy Policy', path: 'index.html' },
  ],
};

/**
 * Resolves a repo-root-relative path (like 'index.html#about' or
 * 'course/index.html') into a relative href for the current page.
 *
 * @param {string} targetPath  - path relative to repo root
 * @param {Object} [opts]
 * @param {string} [opts.root='.']       - relative path from current page to repo root ('.', '..', '../..')
 * @param {string} [opts.currentPage=''] - current page path relative to repo root (e.g. 'index.html', 'course/index.html')
 * @returns {string}
 */
export function resolveSiteHref(targetPath, { root = '.', currentPage = '' } = {}) {
  if (!targetPath) return '#';
  if (/^(https?:|mailto:|tel:|#)/.test(targetPath)) return targetPath;

  const [filePart, hashPart] = targetPath.split('#');
  const hash = hashPart ? `#${hashPart}` : '';

  // Same-page links stay as clean in-page anchors ('#' or '#section')
  if (currentPage && filePart === currentPage) {
    return hash || '#';
  }

  // If the current page is inside a subdirectory (e.g. 'course/watch.html')
  // and the target is in the same directory ('course/index.html'), emit a
  // sibling path ('index.html') instead of '../course/index.html'.
  const currentDir = currentPage.includes('/')
    ? currentPage.slice(0, currentPage.lastIndexOf('/') + 1)
    : '';
  if (currentDir && filePart.startsWith(currentDir)) {
    return `${filePart.slice(currentDir.length)}${hash}`;
  }

  const normalizedRoot = !root || root === '.' ? '' : `${root.replace(/\/+$/, '')}/`;
  return `${normalizedRoot}${filePart}${hash}`;
}

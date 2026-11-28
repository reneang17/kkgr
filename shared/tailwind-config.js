/**
 * shared/tailwind-config.js
 * Single source of truth for the Khenchen Archive Tailwind CSS theme tokens.
 *
 * Loaded as an ES module right after the Tailwind Play CDN script on every page.
 * Works identically in Vite dev, Vite production builds, and direct static
 * repo-root hosting (e.g. GitHub Pages).
 */

export const TAILWIND_CONFIG = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Material Design 3 semantic tokens (from Stitch design system)
        primary: '#7c0f2e',
        'primary-container': '#7c0f2e',
        'on-primary': '#ffffff',
        'on-primary-container': '#ff8397',
        'primary-fixed': '#ffd9dd',
        'primary-fixed-dim': '#ffb2bb',
        'on-primary-fixed': '#400012',
        'on-primary-fixed-variant': '#881a36',
        'inverse-primary': '#ffb2bb',

        secondary: '#3f5aab',
        'secondary-container': '#8ea8fe',
        'on-secondary': '#ffffff',
        'on-secondary-container': '#1b3989',
        'secondary-fixed': '#dbe1ff',
        'secondary-fixed-dim': '#b5c4ff',
        'on-secondary-fixed': '#00164d',
        'on-secondary-fixed-variant': '#244191',

        tertiary: '#3c2300',
        'tertiary-container': '#593700',
        'on-tertiary': '#ffffff',
        'on-tertiary-container': '#dc9d48',
        'tertiary-fixed': '#ffddb7',
        'tertiary-fixed-dim': '#fdba61',
        'on-tertiary-fixed': '#2a1700',
        'on-tertiary-fixed-variant': '#653e00',

        background: '#fbf9f4',
        'on-background': '#1b1c19',
        surface: '#fbf9f4',
        'surface-bright': '#fbf9f4',
        'surface-dim': '#dbdad5',
        'surface-tint': '#a8334c',
        'surface-variant': '#e4e2dd',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f5f3ee',
        'surface-container': '#f0eee9',
        'surface-container-high': '#eae8e3',
        'surface-container-highest': '#e4e2dd',
        'on-surface': '#1b1c19',
        'on-surface-variant': '#574143',
        'inverse-surface': '#30312e',
        'inverse-on-surface': '#f2f1ec',

        outline: '#8a7173',
        'outline-variant': '#ddbfc2',
        error: '#ba1a1a',
        'on-error': '#ffffff',
        'error-container': '#ffdad6',
        'on-error-container': '#93000a',

        // Named archive accents (replaces ad-hoc hex literals across pages)
        'monastic-blue': '#032a6e',
        'hero-blue': '#043380',
        'monastic-navy': '#1a2744',
        'monastic-forest': '#285e51',
        'monastic-saffron': '#fab75f',
        'monastic-gold': '#f7c343',
        'monastic-umber': '#2a1700',
        'parchment-nav': '#f7f1e5',
        'parchment-border': '#e5dec9',
      },
      spacing: {
        'margin-mobile': '16px',
        'margin-desktop': '64px',
        unit: '8px',
        gutter: '24px',
        'container-max': '1200px',
        'reading-width': '720px',
      },
      fontFamily: {
        'headline-sm': ['EB Garamond', 'serif'],
        'label-md': ['Inter', 'sans-serif'],
        'body-md': ['EB Garamond', 'serif'],
        'display-lg': ['EB Garamond', 'serif'],
        caption: ['EB Garamond', 'serif'],
        'body-lg': ['EB Garamond', 'serif'],
        'headline-md': ['EB Garamond', 'serif'],
        'display-lg-mobile': ['EB Garamond', 'serif'],
        bitter: ['Bitter', 'serif'],
        poppins: ['Poppins', 'sans-serif'],
        raleway: ['Raleway', 'sans-serif'],
      },
      fontSize: {
        'headline-sm': ['24px', { lineHeight: '32px', fontWeight: '500' }],
        'label-md': ['14px', { lineHeight: '20px', letterSpacing: '0.05em', fontWeight: '500' }],
        'body-md': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'display-lg': ['48px', { lineHeight: '56px', letterSpacing: '-0.01em', fontWeight: '600' }],
        caption: ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'body-lg': ['20px', { lineHeight: '32px', fontWeight: '400' }],
        'headline-md': ['32px', { lineHeight: '40px', fontWeight: '500' }],
        'display-lg-mobile': ['32px', { lineHeight: '40px', fontWeight: '600' }],
      },
    },
  },
};

if (typeof window !== 'undefined' && window.tailwind) {
  window.tailwind.config = TAILWIND_CONFIG;
}

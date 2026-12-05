/**
 * landing/landing.js
 * Entry module for index.html:
 *   - Applies the shared Tailwind theme config
 *   - Renders the shared site header and footer
 *   - Runs section scroll-reveal animations
 *   - Runs the Hero photo carousel and Study & Practice ambient carousels
 *   - Wires the accessible Announcements poster lightbox modal
 */

import '../shared/tailwind-config.js';
import { initSiteChrome } from '../shared/site-chrome.js';

/**
 * Scroll-triggered fade-in for landing sections below the hero.
 */
function initScrollReveal() {
  const targets = document.querySelectorAll('main > section:not(:first-child) > div');
  if (!targets.length || typeof IntersectionObserver !== 'function') return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100');
          entry.target.classList.remove('opacity-0', 'translate-y-10');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  targets.forEach((el) => {
    el.classList.add('transition-all', 'duration-1000', 'opacity-0', 'translate-y-10');
    observer.observe(el);
  });
}

/**
 * Generic crossfade carousel respecting `prefers-reduced-motion`.
 * Used for the Hero photograph stage (with optional dot buttons) as well as
 * the Study & Practice ambient photo and quote carousels.
 *
 * @param {Object} opts
 * @param {string} opts.slideSelector
 * @param {number} opts.intervalMs
 * @param {string} opts.durationClass
 * @param {string} [opts.dotSelector]
 * @param {Element|null} [opts.pauseContainer]
 * @param {boolean} [opts.togglePointerAuto=false]
 * @param {boolean} [opts.autoStart=true]
 */
function initCrossfadeCarousel({
  slideSelector,
  intervalMs,
  durationClass,
  dotSelector = null,
  pauseContainer = null,
  togglePointerAuto = false,
  autoStart = true,
}) {
  const slides = Array.from(document.querySelectorAll(slideSelector));
  if (!slides.length) return null;

  const dots = dotSelector ? Array.from(document.querySelectorAll(dotSelector)) : [];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let currentIndex = 0;
  let timerId = null;

  function applyMotionPreference() {
    const reduced = prefersReducedMotion.matches;
    slides.forEach((slide) => {
      slide.classList.toggle('duration-0', reduced);
      slide.classList.toggle(durationClass, !reduced);
    });
  }

  function showSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const isActive = i === currentIndex;
      slide.classList.toggle('opacity-100', isActive);
      slide.classList.toggle('opacity-0', !isActive);
      if (togglePointerAuto) {
        slide.classList.toggle('pointer-events-auto', isActive);
      }
      slide.classList.toggle('pointer-events-none', !isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });

    dots.forEach((dot, i) => {
      const isActive = i === currentIndex;
      dot.setAttribute('aria-current', String(isActive));
      dot.classList.toggle('bg-white/90', isActive);
      dot.classList.toggle('bg-white/30', !isActive);
    });
  }

  function stop() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function start() {
    stop();
    if (!prefersReducedMotion.matches) {
      timerId = window.setInterval(() => showSlide(currentIndex + 1), intervalMs);
    }
  }

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      showSlide(index);
      start();
    });
  });

  if (pauseContainer) {
    pauseContainer.addEventListener('mouseenter', stop);
    pauseContainer.addEventListener('mouseleave', start);
  }

  prefersReducedMotion.addEventListener('change', () => {
    applyMotionPreference();
    start();
  });

  applyMotionPreference();
  showSlide(0);
  if (autoStart) start();

  return {
    showSlide,
    getCurrentIndex: () => currentIndex,
    start,
    stop,
  };
}

/**
 * Accessible Poster Lightbox Modal for the Announcements section.
 */
function initPosterLightbox() {
  const modal = document.getElementById('poster-lightbox');
  const img = document.getElementById('poster-lightbox-img');
  const titleEl = document.getElementById('poster-lightbox-title');
  const metaEl = document.getElementById('poster-lightbox-meta');
  const linkEl = document.getElementById('poster-lightbox-link');
  const linkLabelEl = document.getElementById('poster-lightbox-link-label');
  const closeBtn = document.getElementById('poster-lightbox-close');
  if (!modal || !img || !closeBtn) return;

  let lastTrigger = null;

  function openPoster(trigger) {
    lastTrigger = trigger;
    const cardImg = trigger.closest('article')?.querySelector('img');
    const src =
      cardImg?.currentSrc ||
      cardImg?.getAttribute('src') ||
      trigger.getAttribute('data-poster-src') ||
      '';
    const title = trigger.getAttribute('data-poster-title') || 'Announcement Poster';
    const meta = trigger.getAttribute('data-poster-meta') || '';
    const href = trigger.getAttribute('data-poster-link') || '';
    const label = trigger.getAttribute('data-poster-link-label') || 'Learn More';

    img.src = src;
    img.alt = `${title} poster`;
    if (titleEl) titleEl.textContent = title;
    if (metaEl) metaEl.textContent = meta;

    if (linkEl && linkLabelEl) {
      if (href) {
        linkEl.href = href;
        const isExternal = href.startsWith('http');
        linkEl.target = isExternal ? '_blank' : '_self';
        linkEl.rel = isExternal ? 'noopener noreferrer' : '';
        linkLabelEl.textContent = label;
        linkEl.classList.remove('hidden');
      } else {
        linkEl.classList.add('hidden');
      }
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closePoster() {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  document.querySelectorAll('[data-open-poster]').forEach((btn) => {
    btn.addEventListener('click', () => openPoster(btn));
  });

  closeBtn.addEventListener('click', closePoster);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closePoster();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
      closePoster();
    }
  });
}

// Boot landing page
initSiteChrome();
initScrollReveal();

/* ============================================================================
 * HERO SECTION CAROUSELS & TEMPORARY VERSION COMPARISON (Current vs. Previous)
 *
 * CLEANUP GUIDE (once you choose which hero version to keep):
 *   If keeping CURRENT hero:
 *     1. Remove [HERO-COMPARE] and [HERO-VARIANT: PREVIOUS] from index.html.
 *     2. Replace the hero setup below with a single initCrossfadeCarousel({
 *          slideSelector: '[data-hero-slide]',
 *          dotSelector: '[data-hero-dot]',
 *          intervalMs: 5500,
 *          durationClass: 'duration-700',
 *          togglePointerAuto: true,
 *        });
 *     3. Keep initHeroSymmetricalOffset().
 *     4. Delete initHeroVersionComparison().
 *
 *   If keeping PREVIOUS (pre-merge) hero:
 *     1. Remove [HERO-COMPARE] and [HERO-VARIANT: CURRENT] from index.html,
 *        and remove the "hidden" class on [data-hero-variant="previous"].
 *     2. Replace the hero setup below with a single initCrossfadeCarousel({
 *          slideSelector: '[data-hero-slide]',
 *          dotSelector: '[data-hero-dot]',
 *          intervalMs: 5500,
 *          durationClass: 'duration-700',
 *          togglePointerAuto: true,
 *        });
 *     3. Delete initHeroSymmetricalOffset() and initHeroVersionComparison().
 * ============================================================================ */
const currentHeroCarousel = initCrossfadeCarousel({
  slideSelector: '[data-hero-variant="current"] [data-hero-slide]',
  dotSelector: '[data-hero-variant="current"] [data-hero-dot]',
  intervalMs: 5500,
  durationClass: 'duration-700',
  togglePointerAuto: true,
  autoStart: true,
});

const previousHeroCarousel = initCrossfadeCarousel({
  slideSelector: '[data-hero-variant="previous"] [data-hero-slide]',
  dotSelector: '[data-hero-variant="previous"] [data-hero-dot]',
  intervalMs: 5500,
  durationClass: 'duration-700',
  togglePointerAuto: true,
  autoStart: false,
});

function initHeroSymmetricalOffset() {
  const section = document.querySelector('[data-hero-section]');
  const leftGroup = document.querySelector('[data-hero-left-group]');
  const textBlock = document.querySelector('[data-hero-text-block]');
  const slideGroup = document.querySelector('[data-hero-slide-group]');
  const slide1Img = document.querySelector('[data-hero-variant="current"] [data-hero-slide="0"] img');
  if (!section || !textBlock || !slideGroup || !slide1Img) return null;

  const BASE_CONTAINER_WIDTH = 1440;

  function applyOffset() {
    if (leftGroup) leftGroup.style.transform = '';
    slideGroup.style.transform = '';
    if (window.innerWidth < 768) return;

    const sectionRect = section.getBoundingClientRect();

    // Symmetrical outward spread on wide screens (> 1440px), capped at --hero-max-width (16-inch laptop)
    if (leftGroup && sectionRect.width > BASE_CONTAINER_WIDTH) {
      const styles = window.getComputedStyle(section);
      const spread = Math.max(0, parseFloat(styles.getPropertyValue('--hero-spread')) || 0);
      const maxWidth = Math.max(
        BASE_CONTAINER_WIDTH + 1,
        parseFloat(styles.getPropertyValue('--hero-max-width')) || 1728
      );
      const effectiveWidth = Math.min(sectionRect.width, maxWidth);
      const progress = Math.min(
        1,
        Math.max(0, (effectiveWidth - BASE_CONTAINER_WIDTH) / (maxWidth - BASE_CONTAINER_WIDTH))
      );
      const maxSafeShift = Math.max(0, (effectiveWidth - BASE_CONTAINER_WIDTH) / 2 + 24);
      const outwardShift = Math.min(spread * progress, maxSafeShift);
      if (outwardShift > 0) {
        leftGroup.style.transform = `translateX(${-outwardShift}px)`;
      }
    }

    const textRect = textBlock.getBoundingClientRect();
    const slide1Rect = slide1Img.getBoundingClientRect();
    if (!slide1Rect.width) return;

    const leftMargin = textRect.left - sectionRect.left;
    const rightMargin = sectionRect.right - slide1Rect.right;
    const shiftX = rightMargin - leftMargin;

    slideGroup.style.transform = `translateX(${shiftX}px)`;
  }

  if (slide1Img.complete) {
    applyOffset();
  } else {
    slide1Img.addEventListener('load', applyOffset, { once: true });
  }

  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => applyOffset());
    observer.observe(section);
  } else {
    window.addEventListener('resize', applyOffset);
  }

  return { applyOffset };
}

const heroSymmetricalOffset = initHeroSymmetricalOffset();

function initHeroVersionComparison() {
  const toggleBtn = document.querySelector('[data-hero-version-toggle]');
  const toggleLabel = document.querySelector('[data-hero-toggle-label]');
  const currentVariant = document.querySelector('[data-hero-variant="current"]');
  const previousVariant = document.querySelector('[data-hero-variant="previous"]');
  if (!toggleBtn || !currentVariant || !previousVariant) return;

  let showingPrevious = false;

  toggleBtn.addEventListener('click', () => {
    showingPrevious = !showingPrevious;

    const outgoingCarousel = showingPrevious ? currentHeroCarousel : previousHeroCarousel;
    const incomingCarousel = showingPrevious ? previousHeroCarousel : currentHeroCarousel;
    const activeSlideIndex = outgoingCarousel ? outgoingCarousel.getCurrentIndex() : 0;

    outgoingCarousel?.stop();

    currentVariant.classList.toggle('hidden', showingPrevious);
    previousVariant.classList.toggle('hidden', !showingPrevious);

    toggleBtn.setAttribute('aria-pressed', String(showingPrevious));
    if (toggleLabel) {
      toggleLabel.textContent = showingPrevious ? 'Hero: Previous' : 'Hero: Current';
    }

    if (incomingCarousel) {
      incomingCarousel.showSlide(activeSlideIndex);
      incomingCarousel.start();
    }

    if (!showingPrevious && heroSymmetricalOffset) {
      window.requestAnimationFrame(() => heroSymmetricalOffset.applyOffset());
    }
  });
}

initHeroVersionComparison();

const studyCarouselContainer = document.querySelector('[data-study-quote-carousel]');
initCrossfadeCarousel({
  slideSelector: '[data-study-photo]',
  intervalMs: 7500,
  durationClass: 'duration-[1400ms]',
});
initCrossfadeCarousel({
  slideSelector: '[data-study-quote]',
  intervalMs: 11000,
  durationClass: 'duration-1000',
  pauseContainer: studyCarouselContainer,
});

initPosterLightbox();

# Archived: 4-Panel Siddhartha Artwork Gallery (`meditation.html`)

Saved reference for the responsive 4-panel Siddhartha strip (`siddharta-1.png` through `siddharta-4.png`) that displays 4 equal-width side-by-side panels when `width >= 810px` (each panel `>= 9:16`) and switches to a full-height single-image carousel on narrower screens.

## 1. HTML (`meditation.html`, directly below the saffron hero `<section>`)

```html
        <!-- Full-Height Contemplative Siddhartha Artwork (4-Panel Strip on wide/intermediate screens >= 9:16 per panel, Single-Image Carousel on narrower screens) -->
        <section aria-label="Contemplative Siddhartha artwork" class="med-hero-gallery" data-med-hero-gallery
            data-mode="strip">
            <div class="med-hero-track">
                <figure class="med-hero-slide is-active" data-med-hero-slide="0">
                    <img src="images/meditate/siddharta-1.png" alt="Siddhartha contemplative artwork, panel 1 of 4"
                        class="med-hero-img" decoding="async" fetchpriority="high" />
                </figure>
                <figure class="med-hero-slide" data-med-hero-slide="1">
                    <img src="images/meditate/siddharta-2.png" alt="Siddhartha contemplative artwork, panel 2 of 4"
                        class="med-hero-img" decoding="async" />
                </figure>
                <figure class="med-hero-slide" data-med-hero-slide="2">
                    <img src="images/meditate/siddharta-3.png" alt="Siddhartha contemplative artwork, panel 3 of 4"
                        class="med-hero-img" decoding="async" />
                </figure>
                <figure class="med-hero-slide" data-med-hero-slide="3">
                    <img src="images/meditate/siddharta-4.png" alt="Siddhartha contemplative artwork, panel 4 of 4"
                        class="med-hero-img" decoding="async" />
                </figure>
            </div>
            <div role="group" aria-label="Artwork slide selector" class="med-hero-dots">
                <button type="button" class="med-hero-dot is-active" data-med-hero-dot="0"
                    aria-label="Show artwork 1 of 4" aria-current="true"></button>
                <button type="button" class="med-hero-dot" data-med-hero-dot="1"
                    aria-label="Show artwork 2 of 4" aria-current="false"></button>
                <button type="button" class="med-hero-dot" data-med-hero-dot="2"
                    aria-label="Show artwork 3 of 4" aria-current="false"></button>
                <button type="button" class="med-hero-dot" data-med-hero-dot="3"
                    aria-label="Show artwork 4 of 4" aria-current="false"></button>
            </div>
        </section>
```

## 2. CSS (`meditation/meditation.css`)

```css
/* Full-height 4-panel Siddhartha artwork banner (strip when width >= 810px so each panel is >= 9:16, carousel otherwise) */
.med-hero-gallery {
  position: relative;
  width: 100%;
  height: calc(100vh - 80px);
  height: calc(100svh - 80px);
  min-height: 360px;
  overflow: hidden;
  background-color: #2a1700;
}

/* In 4-panel strip mode, cap height at width / 2.25 (4 * 9/16) so no panel is ever narrower than 9:16 */
.med-hero-gallery[data-mode="strip"] {
  height: min(calc(100vh - 80px), calc(100vw / 2.25));
  height: min(calc(100svh - 80px), calc(100vw / 2.25));
}

.med-hero-track {
  position: relative;
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.med-hero-slide {
  position: relative;
  width: 100%;
  height: 100%;
  margin: 0;
  overflow: hidden;
}

.med-hero-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
}

.med-hero-dots {
  display: none;
  position: absolute;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 999px;
  background-color: rgba(42, 23, 0, 0.55);
  backdrop-filter: blur(4px);
}

.med-hero-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background-color: rgba(255, 255, 255, 0.38);
  cursor: pointer;
  transition: background-color 200ms ease, transform 200ms ease;
}

.med-hero-dot:hover,
.med-hero-dot:focus-visible {
  background-color: rgba(255, 255, 255, 0.78);
  outline: 2px solid var(--med-saffron);
  outline-offset: 2px;
}

.med-hero-dot.is-active {
  background-color: #ffffff;
  transform: scale(1.15);
}

.med-hero-gallery[data-mode="carousel"] .med-hero-track {
  display: block;
}

.med-hero-gallery[data-mode="carousel"] .med-hero-slide {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  transition: opacity 700ms ease-in-out;
}

.med-hero-gallery[data-mode="carousel"] .med-hero-slide.is-active {
  opacity: 1;
  pointer-events: auto;
}

.med-hero-gallery[data-mode="carousel"] .med-hero-dots {
  display: flex;
}

@media (prefers-reduced-motion: reduce) {
  .med-hero-gallery[data-mode="carousel"] .med-hero-slide {
    transition: none;
  }
}
```

## 3. JS (`meditation/meditation.js`)

Call `initMeditationHeroGallery();` inside `if (typeof document !== 'undefined') { ... }`:

```js
function initMeditationHeroGallery() {
  const galleryEl = document.querySelector('[data-med-hero-gallery]');
  if (!galleryEl) return;

  const slides = Array.from(galleryEl.querySelectorAll('[data-med-hero-slide]'));
  const dots = Array.from(galleryEl.querySelectorAll('[data-med-hero-dot]'));
  if (slides.length === 0) return;

  const MIN_PANEL_ASPECT = 9 / 16; // 0.5625: minimum width-to-height ratio per panel in 4-panel strip
  const MIN_STRIP_HEIGHT = 360;    // minimum banner height (px) for 4-panel strip mode
  const MIN_STRIP_WIDTH = MIN_STRIP_HEIGHT * slides.length * MIN_PANEL_ASPECT; // 810px for 4 panels at 9:16
  const INTERVAL_MS = 5000;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeIndex = 0;
  let timerId = null;
  let isPaused = false;

  function setActiveSlide(index) {
    activeIndex = ((index % slides.length) + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const isActive = i === activeIndex;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', galleryEl.dataset.mode === 'carousel' ? String(!isActive) : 'false');
    });
    dots.forEach((dot, i) => {
      const isActive = i === activeIndex;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  }

  function stopCarousel() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startCarousel() {
    stopCarousel();
    if (prefersReducedMotion || isPaused || galleryEl.dataset.mode !== 'carousel') return;
    timerId = window.setInterval(() => {
      setActiveSlide(activeIndex + 1);
    }, INTERVAL_MS);
  }

  function updateLayoutMode() {
    const width = galleryEl.clientWidth;
    if (!width) return;

    const nextMode = width >= MIN_STRIP_WIDTH ? 'strip' : 'carousel';
    if (galleryEl.dataset.mode !== nextMode) {
      galleryEl.dataset.mode = nextMode;
      setActiveSlide(activeIndex);
    }

    if (nextMode === 'carousel') {
      startCarousel();
    } else {
      stopCarousel();
    }
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      setActiveSlide(i);
      startCarousel();
    });
  });

  galleryEl.addEventListener('mouseenter', () => {
    isPaused = true;
    stopCarousel();
  });

  galleryEl.addEventListener('mouseleave', () => {
    isPaused = false;
    startCarousel();
  });

  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => updateLayoutMode());
    observer.observe(galleryEl);
  } else {
    window.addEventListener('resize', updateLayoutMode);
  }

  updateLayoutMode();
}
```

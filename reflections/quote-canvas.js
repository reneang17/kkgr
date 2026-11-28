/**
 * reflections/quote-canvas.js
 * Deterministic 1:1 square page layout & automatic multi-page paginator.
 *
 * Works like viewing a square printed PDF page:
 *   - Fixed logical canvas: 800 x 800 logical px
 *   - Balanced four-sided margins (80px = 10% per side) with comfortable inner padding
 *   - Inner text frame: 560 x 568 logical px, vertically centered, justified Raleway
 *   - Optional title (supports untitled quotes gracefully)
 *   - Uniform CSS transform scaling via ResizeObserver so line breaks and page
 *     breaks NEVER reflow when the browser window resizes
 *   - When a quote is longer than the available inner height, binary-search
 *     pagination splits it cleanly at word boundaries into multiple pages
 */

export const SQUARE_PAGE = {
  size: 800,
  margin: 80,       // Balanced outer margin on all four sides (10% each side)
  panelPadX: 40,    // Horizontal breathing room inside the translucent card
  panelPadY: 36,    // Vertical breathing room inside the translucent card
  get panelSize() {
    return this.size - this.margin * 2; // 640 x 640 max card footprint
  },
  get innerWidth() {
    return this.panelSize - this.panelPadX * 2; // 560 logical px text width
  },
  get innerHeight() {
    return this.panelSize - this.panelPadY * 2; // 568 logical px max text height
  },
};

/**
 * Returns true when a reflection quote contains two or more paragraphs
 * separated by blank lines (`\n\n`).
 *
 * @param {string} text
 * @returns {boolean}
 */
export function hasMultipleParagraphs(text) {
  return (
    String(text || '')
      .trim()
      .split(/\n\s*\n+/)
      .map((p) => p.trim())
      .filter(Boolean).length > 1
  );
}

/**
 * Splits text into paragraph-aware word tokens so pagination preserves explicit
 * paragraph breaks (`\n\n`) while breaking cleanly on word boundaries.
 *
 * @param {string} text
 * @returns {Array<{ word: string, newParagraph: boolean }>}
 */
export function tokenizeQuote(text) {
  const normalized = String(text || '').trim();
  if (!normalized) return [];

  const paragraphs = normalized
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const tokens = [];
  paragraphs.forEach((paragraph, pIdx) => {
    const words = paragraph.split(/\s+/).filter(Boolean);
    words.forEach((word, wIdx) => {
      tokens.push({
        word,
        newParagraph: pIdx > 0 && wIdx === 0,
      });
    });
  });

  return tokens;
}

/**
 * Joins a slice of tokens back into paragraph strings.
 *
 * @param {Array<{ word: string, newParagraph: boolean }>} tokens
 * @returns {string[]} array of paragraph strings for one page
 */
export function tokensToParagraphs(tokens) {
  if (!tokens.length) return [];
  const paragraphs = [];
  let current = [];

  tokens.forEach((tok, idx) => {
    if (idx > 0 && tok.newParagraph) {
      paragraphs.push(current.join(' '));
      current = [tok.word];
    } else {
      current.push(tok.word);
    }
  });

  if (current.length) {
    paragraphs.push(current.join(' '));
  }
  return paragraphs;
}

/**
 * Pure, dependency-free paginator driven by an injected `fits(paragraphs)`
 * predicate. Uses binary search so each page takes O(log N) measurements.
 *
 * @param {string} text
 * @param {(paragraphs: string[]) => boolean} fits
 * @returns {string[][]} array of pages, each an array of paragraph strings
 */
export function paginateText(text, fits) {
  const tokens = tokenizeQuote(text);
  if (!tokens.length) return [['']];

  const allParagraphs = tokensToParagraphs(tokens);
  if (fits(allParagraphs)) {
    return [allParagraphs];
  }

  const pages = [];
  let start = 0;

  while (start < tokens.length) {
    // Fast path: check if the entire remainder fits on this page
    const remainder = tokensToParagraphs(tokens.slice(start));
    if (fits(remainder)) {
      pages.push(remainder);
      break;
    }

    // Binary search for the largest end index in [start + 1, tokens.length - 1]
    // that fits within the available square height.
    let lo = start + 1;
    let hi = tokens.length - 1;
    let best = start + 1; // Always take at least one word so the loop terminates

    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const candidate = tokensToParagraphs(tokens.slice(start, mid));
      if (fits(candidate)) {
        best = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }

    pages.push(tokensToParagraphs(tokens.slice(start, best)));
    start = best;
  }

  return pages;
}

/**
 * Renders paragraph strings into a container element safely using textContent.
 *
 * @param {HTMLElement} container
 * @param {string[]} paragraphs
 */
export function renderParagraphs(container, paragraphs) {
  const nodes = paragraphs.map((text) => {
    const p = document.createElement('p');
    p.className = 'quote-page-paragraph';
    p.textContent = text;
    return p;
  });

  container.replaceChildren(...nodes);
}

/**
 * Creates a live 1:1 square quote page controller that:
 *   1. Keeps the 800x800 logical canvas uniformly scaled to fit `frame`
 *   2. Measures exact rendered height of (optional title + quote paragraphs)
 *      inside the inner text box
 *   3. Splits any overflowing quote into pages and reveals the frame (if any),
 *      title first (if present), and then the whole phrase smoothly together
 *
 * @param {Object} refs
 * @param {HTMLElement} refs.frame     - Outer responsive 1:1 aspect-ratio box
 * @param {HTMLElement} refs.canvas    - Logical 800x800 scaled sheet
 * @param {HTMLElement} refs.body      - Container receiving rendered quote paragraphs
 * @param {HTMLElement} [refs.cardEl]  - Enclosing `.quote-page-body` frame container
 * @param {HTMLElement} [refs.titleEl] - Optional heading element inside the card
 * @param {(state: { pageIndex: number, pageCount: number }) => void} [refs.onPageChange]
 */
export function createSquareQuoteCanvas({
  frame,
  canvas,
  body,
  cardEl = null,
  titleEl = null,
  onPageChange,
}) {
  let currentTitle = '';
  let currentText = '';
  let currentHasFrame = true;
  let pages = [['']];
  let pageIndex = 0;

  // Contemplative reveal timings (ms):
  //   1) Translucent frame fades in (when hasFrame is true)
  //   2) Title fades in first (when the quote has a title)
  //   3) Whole phrase fades in second
  const FRAME_FADE_MS = 520;
  const TITLE_LEAD_WITH_FRAME_MS = 380;
  const TITLE_LEAD_NO_FRAME_MS = 100;
  const PHRASE_LEAD_AFTER_TITLE_MS = 560;
  const PHRASE_LEAD_NO_TITLE_WITH_FRAME_MS = 420;
  const PHRASE_LEAD_NO_TITLE_NO_FRAME_MS = 120;
  const PAGE_TURN_PHRASE_LEAD_MS = 80;

  function applyScale() {
    if (!frame || !canvas) return;
    // Use clientWidth (unzoomed local layout px) so CSS page zoom scales cleanly without clipping
    const width = frame.clientWidth || frame.getBoundingClientRect().width;
    if (!(width > 0)) return;
    const scale = width / SQUARE_PAGE.size;
    frame.style.setProperty('--quote-page-scale', String(scale));
  }

  // Hidden off-flow mirror inside the logical canvas matching title + paragraphs 1:1
  const measureBox = document.createElement('div');
  measureBox.className = 'quote-page-measure';
  measureBox.setAttribute('aria-hidden', 'true');

  const measureTitle = document.createElement('div');
  measureTitle.className = 'quote-page-title';
  const measureParagraphs = document.createElement('div');
  measureParagraphs.className = 'quote-page-paragraphs';

  measureBox.append(measureTitle, measureParagraphs);
  canvas.appendChild(measureBox);

  function fitsInSquare(paragraphs) {
    const hasTitle = Boolean(currentTitle);
    measureTitle.textContent = currentTitle;
    measureTitle.hidden = !hasTitle;
    renderParagraphs(measureParagraphs, paragraphs);
    // scrollHeight is untransformed logical px on the 800x800 canvas
    return measureBox.scrollHeight <= SQUARE_PAGE.innerHeight + 1;
  }

  function applyRevealAnimation({ animateFrame, animateTitle, animatePhrase }) {
    if (!cardEl) return;
    cardEl.classList.remove('is-revealed', 'animate-frame', 'animate-title', 'animate-phrase');
    // Force reflow so CSS keyframe animations restart cleanly on each change
    void cardEl.offsetWidth;

    const hasTitle = Boolean(currentTitle);
    const titleDelay = animateFrame ? TITLE_LEAD_WITH_FRAME_MS : TITLE_LEAD_NO_FRAME_MS;

    let phraseDelay = PAGE_TURN_PHRASE_LEAD_MS;
    if (animateTitle && hasTitle) {
      phraseDelay = titleDelay + PHRASE_LEAD_AFTER_TITLE_MS;
    } else if (animateFrame) {
      phraseDelay = PHRASE_LEAD_NO_TITLE_WITH_FRAME_MS;
    } else if (!hasTitle && animateTitle) {
      phraseDelay = PHRASE_LEAD_NO_TITLE_NO_FRAME_MS;
    }

    cardEl.style.setProperty('--frame-fade-ms', `${FRAME_FADE_MS}ms`);
    cardEl.style.setProperty('--title-delay', `${titleDelay}ms`);
    cardEl.style.setProperty('--phrase-delay', `${phraseDelay}ms`);

    if (animateFrame) cardEl.classList.add('animate-frame');
    if (animateTitle && hasTitle) cardEl.classList.add('animate-title');
    if (animatePhrase) cardEl.classList.add('animate-phrase');
  }

  function showPage(index, { animate = true, animateFrame = false, animateTitle = false } = {}) {
    pageIndex = Math.max(0, Math.min(pages.length - 1, index));
    const hasTitle = Boolean(currentTitle);

    if (titleEl) {
      titleEl.textContent = currentTitle;
      titleEl.hidden = !hasTitle;
    }

    renderParagraphs(body, pages[pageIndex] || ['']);

    if (animate) {
      applyRevealAnimation({
        animateFrame,
        animateTitle,
        animatePhrase: true,
      });
    } else if (cardEl) {
      cardEl.classList.remove('animate-frame', 'animate-title', 'animate-phrase');
      cardEl.classList.add('is-revealed');
    }

    if (typeof onPageChange === 'function') {
      onPageChange({ pageIndex, pageCount: pages.length });
    }
  }

  function setQuote(
    text,
    { title = currentTitle, hasFrame = currentHasFrame, resetPage = true, animate = true } = {}
  ) {
    currentTitle = String(title || '').trim();
    currentText = String(text || '').trim();
    currentHasFrame = Boolean(hasFrame);

    const isMultiParagraph = hasMultipleParagraphs(currentText);
    measureParagraphs.classList.toggle('is-multi-paragraph', isMultiParagraph);
    body.classList.toggle('is-multi-paragraph', isMultiParagraph);

    pages = paginateText(currentText, fitsInSquare);
    const targetPage = resetPage ? 0 : Math.min(pageIndex, pages.length - 1);
    showPage(targetPage, {
      animate,
      animateFrame: animate && currentHasFrame,
      animateTitle: animate,
    });
  }

  function repaginate() {
    if (!currentText) return;
    // Re-measure silently after fonts load without replaying the whole animation
    pages = paginateText(currentText, fitsInSquare);
    const clamped = Math.min(pageIndex, pages.length - 1);
    if (clamped !== pageIndex) {
      showPage(clamped, { animate: false });
    } else if (typeof onPageChange === 'function') {
      onPageChange({ pageIndex, pageCount: pages.length });
    }
  }

  // Clicking the canvas gently skips to the fully revealed state if the reader wants it immediately
  frame.addEventListener('click', () => {
    if (cardEl && !cardEl.classList.contains('is-revealed')) {
      cardEl.classList.add('is-revealed');
    }
  });

  // Uniform viewport scaling on resize
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(applyScale).observe(frame);
  } else {
    window.addEventListener('resize', applyScale);
  }
  applyScale();

  // Re-measure once web fonts (Bitter + Raleway) finish loading
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      applyScale();
      repaginate();
    });
  }

  return {
    setQuote,
    goToPage: (idx) => showPage(idx, { animate: true, animateFrame: false, animateTitle: false }),
    nextPage: () => showPage(pageIndex + 1, { animate: true, animateFrame: false, animateTitle: false }),
    prevPage: () => showPage(pageIndex - 1, { animate: true, animateFrame: false, animateTitle: false }),
    getPageCount: () => pages.length,
    getPageIndex: () => pageIndex,
    getCurrentPageParagraphs: () => pages[pageIndex] || [''],
    isMultiParagraph: () => hasMultipleParagraphs(currentText),
    refresh: applyScale,
  };
}

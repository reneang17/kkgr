/**
 * reflections/quote-canvas.js
 * Deterministic 4:5 portrait page layout & automatic multi-page paginator.
 *
 * Works like viewing a 4:5 printed PDF page:
 *   - Fixed logical canvas: 800 x 1000 logical px (exact 4:5 aspect ratio)
 *   - Desktop/tablet (>= 640px): floating rounded card (marginX 68px + panelPadX 40px = 584px text width)
 *   - Small devices (< 640px): full side-to-side translucent band (marginX 0px + panelPadX 64px = 672px text width)
 *     giving generous left/right margins inside the frosted band while maximizing readability
 *   - Optional title and author attribution
 *   - Uniform CSS transform scaling via ResizeObserver so line breaks and page
 *     breaks NEVER reflow within a breakpoint, and automatically re-paginate if
 *     crossing the mobile/desktop breakpoint or toggling accessibility zoom
 */

export const REFLECTION_PAGE = {
  width: 800,
  height: 1000,         // Strict 4:5 portrait logical canvas
  marginX: 68,          // Desktop horizontal outer margin around the floating card
  mobileMarginX: 0,     // Small-screen (< 640px) full side-to-side translucent band
  marginTop: 156,       // Clears the sacred top emblem across all Canva paintings
  marginBottom: 172,    // Preserves bottom mountain artwork & centers card in the sky
  panelPadX: 40,        // Desktop horizontal breathing room inside the translucent card
  mobilePanelPadX: 64,  // Small-screen generous left/right margins inside the full-width band
  panelPadY: 36,        // Vertical breathing room inside the translucent card
  get panelWidth() {
    return this.width - this.marginX * 2; // 664 logical px desktop card width
  },
  get panelHeight() {
    return this.height - this.marginTop - this.marginBottom; // 672 logical px max card height
  },
  get innerWidth() {
    return this.panelWidth - this.panelPadX * 2; // 584 logical px desktop text width (672 on mobile)
  },
  get innerHeight() {
    return this.panelHeight - this.panelPadY * 2; // 600 logical px max text height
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
 * Creates a live 4:5 portrait quote page controller that:
 *   1. Keeps the 800x1000 logical canvas uniformly scaled to fit `frame`
 *   2. Measures exact rendered height of (optional title + quote paragraphs)
 *      inside the inner text box
 *   3. Splits any overflowing quote into pages and reveals the frame (if any),
 *      title first (if present), and then the whole phrase smoothly together
 *
 * @param {Object} refs
 * @param {HTMLElement} refs.frame     - Outer responsive 4:5 aspect-ratio box
 * @param {HTMLElement} refs.canvas    - Logical 800x1000 scaled sheet
 * @param {HTMLElement} refs.body      - Container receiving rendered quote paragraphs
 * @param {HTMLElement} [refs.cardEl]   - Enclosing `.quote-page-body` frame container
 * @param {HTMLElement} [refs.titleEl]  - Optional heading element inside the card
 * @param {HTMLElement} [refs.authorEl] - Optional author attribution element inside the card
 * @param {(state: { pageIndex: number, pageCount: number }) => void} [refs.onPageChange]
 */
export function createQuoteCanvas({
  frame,
  canvas,
  body,
  cardEl = null,
  titleEl = null,
  authorEl = null,
  onPageChange,
}) {
  let currentTitle = '';
  let currentText = '';
  let currentAuthor = '';
  let currentHasFrame = true;
  let pages = [['']];
  let pageIndex = 0;

  // Contemplative reveal timings (ms):
  //   1) Translucent frame fades in (when hasFrame is true)
  //   2) Title fades in first (when the quote has a title)
  //   3) Whole phrase fades in second
  //   4) Author signature fades in gently after the phrase
  const FRAME_FADE_MS = 520;
  const TITLE_LEAD_WITH_FRAME_MS = 380;
  const TITLE_LEAD_NO_FRAME_MS = 100;
  const PHRASE_LEAD_AFTER_TITLE_MS = 560;
  const PHRASE_LEAD_NO_TITLE_WITH_FRAME_MS = 420;
  const PHRASE_LEAD_NO_TITLE_NO_FRAME_MS = 120;
  const AUTHOR_LEAD_AFTER_PHRASE_MS = 340;
  const PAGE_TURN_PHRASE_LEAD_MS = 80;

  let lastMeasureWidth = 0;

  function applyScale() {
    if (!frame || !canvas) return;
    // Use clientWidth (unzoomed local layout px) so CSS page zoom scales cleanly without clipping
    const width = frame.clientWidth || frame.getBoundingClientRect().width;
    if (!(width > 0)) return;
    const scale = width / REFLECTION_PAGE.width;
    frame.style.setProperty('--quote-page-scale', String(scale));

    // If crossing the < 640px mobile full-band breakpoint changed the logical text width, re-paginate
    const mWidth = measureBox ? measureBox.clientWidth : 0;
    if (mWidth > 0) {
      if (lastMeasureWidth > 0 && lastMeasureWidth !== mWidth) {
        lastMeasureWidth = mWidth;
        repaginate();
      } else {
        lastMeasureWidth = mWidth;
      }
    }
  }

  // Hidden off-flow mirror inside the logical canvas matching title + paragraphs + author 1:1
  const measureBox = document.createElement('div');
  measureBox.className = 'quote-page-measure';
  measureBox.setAttribute('aria-hidden', 'true');

  const measureTitle = document.createElement('div');
  measureTitle.className = 'quote-page-title';
  const measureParagraphs = document.createElement('div');
  measureParagraphs.className = 'quote-page-paragraphs';
  const measureAuthor = document.createElement('p');
  measureAuthor.className = 'quote-page-author';

  measureBox.append(measureTitle, measureParagraphs, measureAuthor);
  canvas.appendChild(measureBox);

  function fitsInCanvas(paragraphs) {
    const hasTitle = Boolean(currentTitle);
    const hasAuthor = Boolean(currentAuthor);
    measureTitle.textContent = currentTitle;
    measureTitle.hidden = !hasTitle;
    renderParagraphs(measureParagraphs, paragraphs);
    measureAuthor.textContent = currentAuthor;
    measureAuthor.hidden = !hasAuthor;
    // scrollHeight is untransformed logical px on the 800x1000 canvas
    return measureBox.scrollHeight <= REFLECTION_PAGE.innerHeight + 1;
  }

  function applyRevealAnimation({ animateFrame, animateTitle, animatePhrase, animateAuthor }) {
    if (!cardEl) return;
    cardEl.classList.remove('is-revealed', 'animate-frame', 'animate-title', 'animate-phrase', 'animate-author');
    // Force reflow so CSS keyframe animations restart cleanly on each change
    void cardEl.offsetWidth;

    const hasTitle = Boolean(currentTitle);
    const hasAuthor = Boolean(currentAuthor);
    const titleDelay = animateFrame ? TITLE_LEAD_WITH_FRAME_MS : TITLE_LEAD_NO_FRAME_MS;

    let phraseDelay = PAGE_TURN_PHRASE_LEAD_MS;
    if (animateTitle && hasTitle) {
      phraseDelay = titleDelay + PHRASE_LEAD_AFTER_TITLE_MS;
    } else if (animateFrame) {
      phraseDelay = PHRASE_LEAD_NO_TITLE_WITH_FRAME_MS;
    } else if (!hasTitle && animateTitle) {
      phraseDelay = PHRASE_LEAD_NO_TITLE_NO_FRAME_MS;
    }

    const authorDelay = phraseDelay + AUTHOR_LEAD_AFTER_PHRASE_MS;

    cardEl.style.setProperty('--frame-fade-ms', `${FRAME_FADE_MS}ms`);
    cardEl.style.setProperty('--title-delay', `${titleDelay}ms`);
    cardEl.style.setProperty('--phrase-delay', `${phraseDelay}ms`);
    cardEl.style.setProperty('--author-delay', `${authorDelay}ms`);

    if (animateFrame) cardEl.classList.add('animate-frame');
    if (animateTitle && hasTitle) cardEl.classList.add('animate-title');
    if (animatePhrase) cardEl.classList.add('animate-phrase');
    if (animateAuthor && hasAuthor) cardEl.classList.add('animate-author');
  }

  function showPage(index, { animate = true, animateFrame = false, animateTitle = false } = {}) {
    pageIndex = Math.max(0, Math.min(pages.length - 1, index));
    const hasTitle = Boolean(currentTitle);
    const hasAuthor = Boolean(currentAuthor);

    if (titleEl) {
      titleEl.textContent = currentTitle;
      titleEl.hidden = !hasTitle;
    }

    renderParagraphs(body, pages[pageIndex] || ['']);

    if (authorEl) {
      authorEl.textContent = currentAuthor;
      authorEl.hidden = !hasAuthor;
    }

    if (animate) {
      applyRevealAnimation({
        animateFrame,
        animateTitle,
        animatePhrase: true,
        animateAuthor: animateTitle,
      });
    } else if (cardEl) {
      cardEl.classList.remove('animate-frame', 'animate-title', 'animate-phrase', 'animate-author');
      cardEl.classList.add('is-revealed');
    }

    if (typeof onPageChange === 'function') {
      onPageChange({ pageIndex, pageCount: pages.length });
    }
  }

  function setQuote(
    text,
    { title = currentTitle, author = currentAuthor, hasFrame = currentHasFrame, resetPage = true, animate = true } = {}
  ) {
    currentTitle = String(title || '').trim();
    currentText = String(text || '').trim();
    currentAuthor = String(author || '').trim();
    currentHasFrame = Boolean(hasFrame);

    const isMultiParagraph = hasMultipleParagraphs(currentText);
    measureParagraphs.classList.toggle('is-multi-paragraph', isMultiParagraph);
    body.classList.toggle('is-multi-paragraph', isMultiParagraph);

    pages = paginateText(currentText, fitsInCanvas);
    const targetPage = resetPage ? 0 : Math.min(pageIndex, pages.length - 1);
    showPage(targetPage, {
      animate,
      animateFrame: animate && currentHasFrame,
      animateTitle: animate,
    });
  }

  function repaginate() {
    if (!currentText) return;
    // Re-measure silently (after web fonts load or accessibility zoom toggles)
    // and update the visible page + continuation bar without replaying entrance fade
    pages = paginateText(currentText, fitsInCanvas);
    const clamped = Math.min(pageIndex, pages.length - 1);
    showPage(clamped, { animate: false });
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

  // Re-scale and re-paginate whenever the header accessibility zoom toggle changes
  window.addEventListener('kkgr:pagezoom', () => {
    applyScale();
    repaginate();
  });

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
    getAllPageParagraphs: () => pages.map((page) => page || ['']),
    isMultiParagraph: () => hasMultipleParagraphs(currentText),
    refresh: applyScale,
  };
}

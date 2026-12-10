/**
 * reflections/reflections.js
 * Entry module for daily-reflection.html:
 *   - Applies shared Tailwind theme tokens & renders shared header/footer
 *   - Displays Today's Reflection on a pure 4:5 portrait canvas with a randomly
 *     selected artwork backdrop and calm title-then-phrase reveal
 *   - Displays photo attribution whenever an Unsplash backdrop is active
 *   - Provides a "Show another" button paired with a topic selector; choosing a
 *     topic shows a reflection from it at once
 *   - Automatically reveals a page-switching menu ONLY when a quote spans 2+ pages
 *   - Copies the quote together with its rendered 4:5 canvas image; a multi-page
 *     quote is shared as one image per page (share sheet, or page-by-page copy)
 *   - Provides a 1-minute Pause & Reflect contemplation timer
 *   - Treasury of Reflections grid is intentionally disabled/hidden for now
 */

import '../shared/tailwind-config.js';
import { initSiteChrome } from '../shared/site-chrome.js';
import {
  DEFAULT_REFLECTION_AUTHOR,
  getDailyReflectionIndex,
  loadReflections,
  pickRandomBackground,
  pickRandomReflectionIndex,
} from './reflections-data.js';
import * as Data from './reflections-data.js';
import { createQuoteCanvas } from './quote-canvas.js';
import {
  renderQuoteCanvasBlob,
  copyQuoteWithCanvas,
  canShareImageFiles,
  copyImageToClipboard,
  downloadBlobs,
} from './quote-export.js';

let REFLECTIONS = [];
let REFLECTION_THEMES = [];
let dailyIndex = 0;
let activeIndex = 0;
let activeBackdrop = null;

// The "Example for today's contemplation" box is hidden for now because the
// examples were AI-generated. Set to true to show them again.
const SHOW_CONTEMPLATION_EXAMPLES = false;

// Contemplation timer state (60 seconds)
const CONTEMPLATION_SECONDS = 60;
let timerInterval = null;
let timerRemaining = CONTEMPLATION_SECONDS;

// DOM references
const titleEl = document.getElementById('featured-title');
const authorEl = document.getElementById('featured-author');
const promptEl = document.getElementById('featured-prompt');
const sourceWrapEl = document.getElementById('featured-source-wrap');
const sourceEl = document.getElementById('featured-source');
const photoCreditWrapEl = document.getElementById('featured-photo-credit-wrap');
const photoCreditAuthorEl = document.getElementById('featured-photo-credit-author');
const photoCreditViaEl = document.getElementById('featured-photo-credit-via');

// 4:5 Portrait Page Canvas & Continuation Page Menu
const cardStageEl = document.getElementById('featured-card-stage');
const quoteCanvasEl = document.getElementById('quote-page-canvas');
const quoteCardEl = document.getElementById('quote-page-body');
const quoteParagraphsEl = document.getElementById('quote-page-paragraphs');
const quotePageMenuEl = document.getElementById('quote-page-menu');
const quotePagePrevBtn = document.getElementById('quote-page-prev');
const quotePageNextBtn = document.getElementById('quote-page-next');
const quotePageButtonsEl = document.getElementById('quote-page-buttons');
const quotePageStatusEl = document.getElementById('quote-page-status');

// Above-canvas once-only random chooser + category dropdown
const randomBtn = document.getElementById('reflection-random');
const randomLabelEl = document.getElementById('reflection-random-label');
const categorySelectEl = document.getElementById('reflection-category');
const categoryNoteEl = document.getElementById('reflection-category-note');

// Below-canvas actions
const copyBtn = document.getElementById('reflection-copy');
const copyLabelEl = document.getElementById('reflection-copy-label');
const copyHintEl = document.getElementById('reflection-copy-hint');
const timerBtn = document.getElementById('contemplation-toggle');
const timerIconEl = document.getElementById('contemplation-icon');
const timerLabelEl = document.getElementById('contemplation-label');
const timerBarWrapEl = document.getElementById('contemplation-bar-wrap');
const timerBarEl = document.getElementById('contemplation-bar');
const timerCueEl = document.getElementById('contemplation-cue');

function resolveInitialIndex() {
  const requestedId = new URLSearchParams(window.location.search).get('r');
  if (requestedId) {
    const found = REFLECTIONS.findIndex((item) => item.id === requestedId);
    if (found >= 0) return found;
  }
  return dailyIndex;
}

function populateCategoryDropdown() {
  if (!categorySelectEl) return;
  const options = REFLECTION_THEMES.map((theme) => {
    const opt = document.createElement('option');
    opt.value = theme.id;
    opt.textContent = theme.id === 'all' ? 'Any topic' : theme.label;
    return opt;
  });
  categorySelectEl.replaceChildren(...options);
}

/**
 * Renders the quote continuation menu ONLY when the current quote spans 2+ pages.
 */
function updateQuotePageMenu({ pageIndex, pageCount }) {
  if (!quotePageMenuEl) return;

  const isMultiPage = pageCount > 1;
  quotePageMenuEl.hidden = !isMultiPage;
  quotePageMenuEl.classList.toggle('hidden', !isMultiPage);
  quotePageMenuEl.classList.toggle('flex', isMultiPage);
  if (!isMultiPage) return;

  if (quotePagePrevBtn) {
    quotePagePrevBtn.disabled = pageIndex <= 0;
  }
  if (quotePageNextBtn) {
    quotePageNextBtn.disabled = pageIndex >= pageCount - 1;
  }
  if (quotePageStatusEl) {
    const suffix = pageIndex < pageCount - 1 ? ' · Continues' : '';
    quotePageStatusEl.textContent = `Page ${pageIndex + 1} of ${pageCount}${suffix}`;
  }
  if (quotePageButtonsEl) {
    const buttons = Array.from({ length: pageCount }, (_, idx) => {
      const isCurrent = idx === pageIndex;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = String(idx + 1);
      btn.setAttribute('aria-label', `Go to page ${idx + 1} of ${pageCount}`);
      btn.setAttribute('aria-current', isCurrent ? 'page' : 'false');
      btn.className = isCurrent
        ? 'w-9 h-9 rounded-full bg-[#285E51] text-white font-poppins text-[15px] font-medium transition-colors'
        : 'w-9 h-9 rounded-full bg-[#F5F3EE] hover:bg-[#E5DEC9] text-[#1A2744] font-poppins text-[15px] font-normal transition-colors';
      btn.addEventListener('click', () => quoteCanvas?.goToPage(idx));
      return btn;
    });
    quotePageButtonsEl.replaceChildren(...buttons);
  }
}

const quoteCanvas =
  cardStageEl && quoteCanvasEl && quoteParagraphsEl
    ? createQuoteCanvas({
      frame: cardStageEl,
      canvas: quoteCanvasEl,
      body: quoteParagraphsEl,
      cardEl: quoteCardEl,
      titleEl,
      authorEl,
      onPageChange: updateQuotePageMenu,
    })
    : null;

function stopContemplationTimer() {
  if (timerInterval !== null) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRemaining = CONTEMPLATION_SECONDS;
  if (timerIconEl) timerIconEl.textContent = 'self_improvement';
  if (timerLabelEl) timerLabelEl.textContent = 'Pause & Reflect (1 min)';
  if (timerBtn) timerBtn.setAttribute('aria-pressed', 'false');
  if (timerBarWrapEl) timerBarWrapEl.classList.add('hidden');
  if (timerBarEl) timerBarEl.style.width = '0%';
}

function startContemplationTimer() {
  stopContemplationTimer();
  timerRemaining = CONTEMPLATION_SECONDS;
  if (timerIconEl) timerIconEl.textContent = 'stop_circle';
  if (timerBtn) timerBtn.setAttribute('aria-pressed', 'true');
  if (timerBarWrapEl) timerBarWrapEl.classList.remove('hidden');

  const updateTick = () => {
    const elapsed = CONTEMPLATION_SECONDS - timerRemaining;
    const pct = Math.min(100, (elapsed / CONTEMPLATION_SECONDS) * 100);
    if (timerBarEl) timerBarEl.style.width = `${pct}%`;

    const secStr = String(timerRemaining).padStart(2, '0');
    if (timerLabelEl) timerLabelEl.textContent = `Resting in silence · 0:${secStr}`;

    if (timerCueEl) {
      const phase = Math.floor(elapsed / 5) % 2;
      timerCueEl.textContent =
        phase === 0
          ? 'Inhale gently — welcome clarity and compassion…'
          : 'Exhale slowly — release tension and rest the mind…';
    }

    if (timerRemaining <= 0) {
      window.clearInterval(timerInterval);
      timerInterval = null;
      if (timerIconEl) timerIconEl.textContent = 'check_circle';
      if (timerLabelEl) timerLabelEl.textContent = 'Contemplation complete';
      if (timerCueEl) timerCueEl.textContent = 'May this moment of stillness benefit all sentient beings.';
      if (timerBtn) timerBtn.setAttribute('aria-pressed', 'false');
      return;
    }

    timerRemaining -= 1;
  };

  updateTick();
  timerInterval = window.setInterval(updateTick, 1000);
}

function renderFeatured(index, { updateUrl = false } = {}) {
  activeIndex = ((index % REFLECTIONS.length) + REFLECTIONS.length) % REFLECTIONS.length;
  const item = REFLECTIONS[activeIndex];
  if (!item) return;

  const isToday = activeIndex === dailyIndex;

  // A different reflection: drop any half-finished page-by-page copy
  if (pageShare) resetPageShare();

  // Randomly pick a canvas backdrop from the stack (avoiding immediate repeats)
  activeBackdrop = pickRandomBackground(activeBackdrop?.id || null);
  if (cardStageEl) {
    cardStageEl.dataset.backdrop = activeBackdrop.id;
    cardStageEl.dataset.backdropStyle = activeBackdrop.style || 'framed';
    cardStageEl.dataset.theme = item.theme || '';
  }

  if (photoCreditWrapEl) {
    const credit = activeBackdrop?.credit || null;
    const hasCredit = Boolean(credit && credit.author);
    if (hasCredit) {
      if (photoCreditAuthorEl) photoCreditAuthorEl.textContent = credit.author;
      if (photoCreditViaEl) {
        photoCreditViaEl.textContent = credit.via || 'Unsplash';
        if (credit.viaUrl) photoCreditViaEl.href = credit.viaUrl;
      }
    }
    photoCreditWrapEl.hidden = !hasCredit;
    photoCreditWrapEl.classList.toggle('hidden', !hasCredit);
  }

  const authorName = item.author === '' ? '' : (item.author || DEFAULT_REFLECTION_AUTHOR);
  const authorLine = authorName ? `— ${authorName}` : '';

  if (quoteCanvas) {
    quoteCanvas.setQuote(item.quote, {
      title: item.title || '',
      author: authorLine,
      hasFrame: activeBackdrop.hasFrame,
      resetPage: true,
      animate: true,
    });
  } else {
    if (titleEl) {
      titleEl.textContent = item.title || '';
      titleEl.hidden = !item.title;
    }
    if (authorEl) {
      authorEl.textContent = authorLine;
      authorEl.hidden = !authorLine;
    }
  }

  if (promptEl) {
    promptEl.textContent = item.prompt || '';
    const promptBox = promptEl.closest('.mt-5');
    if (promptBox) {
      const show = SHOW_CONTEMPLATION_EXAMPLES && Boolean(item.prompt);
      promptBox.hidden = !show;
      promptBox.classList.toggle('hidden', !show);
    }
  }

  const cleanSource = String(item.sourceTitle || '').trim();
  if (sourceEl) {
    const url = /^https?:\/\//i.test(item.sourceUrl || '') ? item.sourceUrl : '';
    if (url && cleanSource) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = cleanSource;
      link.className = 'underline decoration-[#285E51]/40 underline-offset-2 hover:text-[#285E51] hover:decoration-[#285E51]';
      sourceEl.replaceChildren(link);
    } else {
      sourceEl.textContent = cleanSource;
    }
  }
  if (sourceWrapEl) {
    sourceWrapEl.hidden = !cleanSource;
    sourceWrapEl.classList.toggle('hidden', !cleanSource);
  }

  if (updateUrl && window.history && typeof window.history.replaceState === 'function') {
    const url = new URL(window.location.href);
    if (isToday) {
      url.searchParams.delete('r');
    } else {
      url.searchParams.set('r', item.id);
    }
    window.history.replaceState({}, '', url.toString());
  }
}

const COPY_LABEL = 'Copy to share';
const PAGE_SHARE_IDLE_MS = 3 * 60 * 1000;
let copyLabelTimer = null;

// A multi-page reflection whose page images are ready to hand out:
// { key, blobs, files, nextPage, shareRetried, idleTimer }
let pageShare = null;

function setCopyLabel(text, { thenText = null } = {}) {
  window.clearTimeout(copyLabelTimer);
  if (copyLabelEl) copyLabelEl.textContent = text;
  if (thenText !== null) {
    copyLabelTimer = window.setTimeout(() => {
      if (copyLabelEl) copyLabelEl.textContent = thenText;
    }, 2400);
  }
}

function setCopyHint(text) {
  if (!copyHintEl) return;
  copyHintEl.textContent = text || '';
  copyHintEl.hidden = !text;
  copyHintEl.classList.toggle('hidden', !text);
}

/** Forgets any half-finished page-by-page share and restores the button. */
function resetPageShare({ keepLabel = false } = {}) {
  if (pageShare) window.clearTimeout(pageShare.idleTimer);
  pageShare = null;
  setCopyHint('');
  if (!keepLabel) setCopyLabel(COPY_LABEL);
}

function finishPageShare(doneLabel, hint = '') {
  if (pageShare) window.clearTimeout(pageShare.idleTimer);
  pageShare = null;
  setCopyHint(hint);
  setCopyLabel(doneLabel, { thenText: COPY_LABEL });
  if (hint) {
    window.setTimeout(() => {
      if (!pageShare) setCopyHint('');
    }, 8000);
  }
}

function buildPlainText(item, authorLine) {
  const cleanSource = String(item.sourceTitle || '').trim();
  const plainTextParts = [item.quote];
  if (authorLine) plainTextParts.push(authorLine);
  if (cleanSource) plainTextParts.push(`Source: ${cleanSource}`);
  return plainTextParts.join('\n\n');
}

function renderPageBlob(item, authorLine, paragraphs, isMultiParagraph) {
  return renderQuoteCanvasBlob({
    canvasEl: quoteCanvasEl,
    backdropId: activeBackdrop?.id || 'mist-mountains',
    backdropStyle: activeBackdrop?.style || 'framed',
    hasFrame: activeBackdrop ? activeBackdrop.hasFrame : true,
    title: item.title || '',
    author: authorLine,
    paragraphs,
    isMultiParagraph,
  });
}

/** A short reflection: one image, copied to the clipboard as before. */
async function copySinglePage(item, authorLine, plainText, paragraphs, isMultiParagraph) {
  const imageBlob = await renderPageBlob(item, authorLine, paragraphs, isMultiParagraph);
  const outcome = await copyQuoteWithCanvas({
    imageBlob,
    plainText,
    filename: `reflection-${item.id}.png`,
  });
  setCopyLabel(
    outcome === 'image' ? 'Copied with Canvas' : outcome === 'download' ? 'Saved Canvas Image' : 'Copied Text',
    { thenText: COPY_LABEL },
  );
}

/**
 * A reflection spanning several pages: every page is its own image. Where the
 * browser has a share sheet that takes files (phones), all pages go out in one
 * share. Otherwise the clipboard can hold only one picture at a time, so each
 * press copies the next page; if images cannot be copied at all, the pages are
 * saved as separate files.
 */
async function sharePages(item, authorLine, pages, isMultiParagraph) {
  const count = pages.length;
  const key = JSON.stringify([item.id, activeBackdrop?.id || '', pages]);

  if (!pageShare || pageShare.key !== key) {
    resetPageShare({ keepLabel: true });
    setCopyLabel('Preparing…');
    const blobs = [];
    for (const paragraphs of pages) {
      blobs.push(await renderPageBlob(item, authorLine, paragraphs, isMultiParagraph));
    }
    const files = blobs.map(
      (blob, i) =>
        new File([blob], `reflection-${item.id}-page-${i + 1}-of-${count}.png`, { type: 'image/png' }),
    );
    pageShare = { key, blobs, files, nextPage: 0, shareRetried: false, idleTimer: null };
  }

  const state = pageShare;
  window.clearTimeout(state.idleTimer);
  state.idleTimer = window.setTimeout(() => {
    if (pageShare === state) resetPageShare();
  }, PAGE_SHARE_IDLE_MS);

  // 1. Share sheet: all pages as separate pictures in one go.
  if (state.nextPage === 0 && canShareImageFiles(state.files)) {
    try {
      await navigator.share({ files: state.files });
      finishPageShare(`Shared ${count} pages`);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        // The share sheet was closed without sending.
        resetPageShare();
        return;
      }
      if (err && err.name === 'NotAllowedError' && !state.shareRetried) {
        // Preparing the pictures took too long for the browser to still count
        // this as the tap that asked to share; the next tap shares at once.
        state.shareRetried = true;
        setCopyLabel(`Tap to share ${count} pages`);
        setCopyHint(`The ${count} pages are ready as separate pictures. Tap the button again to share them.`);
        return;
      }
      // Any other failure: fall back to copying page by page.
    }
  }

  // 2. Clipboard: one page per press.
  const i = state.nextPage;
  const copied = await copyImageToClipboard(state.blobs[i]);
  if (!copied) {
    // 3. No image clipboard: save the remaining pages as separate files.
    const remaining = count - i;
    await downloadBlobs(
      state.blobs.slice(i),
      state.files.slice(i).map((f) => f.name),
    );
    finishPageShare(
      remaining === count ? `Saved ${count} pages` : `Saved pages ${i + 1}–${count}`,
      `This browser cannot copy pictures, so the pages were saved to your downloads as ${remaining === 1 ? 'a picture' : 'separate pictures'}. Attach them to your message from there.`,
    );
    return;
  }

  state.nextPage = i + 1;
  if (state.nextPage >= count) {
    finishPageShare(`Page ${count} of ${count} copied`, `All ${count} pages have been copied. Paste the last one into your message.`);
    return;
  }
  setCopyLabel(`Page ${i + 1} of ${count} copied`, { thenText: `Copy page ${i + 2} of ${count}` });
  setCopyHint(
    `This reflection has ${count} pages, and a browser can copy only one picture at a time. ` +
      `Paste page ${i + 1} into your message, then press the button again for page ${i + 2}.`,
  );
}

async function copyActiveReflection() {
  const item = REFLECTIONS[activeIndex];
  if (!item || !copyBtn || copyBtn.disabled) return;

  const authorName = item.author === '' ? '' : (item.author || DEFAULT_REFLECTION_AUTHOR);
  const authorLine = authorName ? `— ${authorName}` : '';
  const plainText = buildPlainText(item, authorLine);

  copyBtn.disabled = true;

  try {
    // Every page of the quote (one for a short quote), drawn as it looks on screen.
    const pages = quoteCanvas ? quoteCanvas.getAllPageParagraphs() : [[item.quote]];
    const isMultiParagraph = quoteCanvas ? quoteCanvas.isMultiParagraph() : false;

    if (pages.length > 1) {
      await sharePages(item, authorLine, pages, isMultiParagraph);
    } else {
      setCopyLabel('Preparing…');
      await copySinglePage(item, authorLine, plainText, pages[0], isMultiParagraph);
    }
  } catch {
    resetPageShare({ keepLabel: true });
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(plainText);
      } catch {
        // Ignore fallback failure
      }
    }
    setCopyLabel('Copied Text', { thenText: COPY_LABEL });
  } finally {
    copyBtn.disabled = false;
  }
}

// Wire quote-page continuation buttons
if (quotePagePrevBtn) {
  quotePagePrevBtn.addEventListener('click', () => quoteCanvas?.prevPage());
}
if (quotePageNextBtn) {
  quotePageNextBtn.addEventListener('click', () => quoteCanvas?.nextPage());
}

function showCategoryNote(message) {
  if (!categoryNoteEl) return;
  const hasMessage = Boolean(message);
  categoryNoteEl.textContent = message || '';
  categoryNoteEl.hidden = !hasMessage;
  categoryNoteEl.classList.toggle('hidden', !hasMessage);
}

// Wire "Choose Randomly" button (usable up to 3 times) paired with the category selector
if (categorySelectEl) {
  // Choosing a topic shows a reflection from it right away
  categorySelectEl.addEventListener('change', () => {
    showCategoryNote('');
    if (categorySelectEl.value !== 'all') showAnotherReflection();
  });
}

function showAnotherReflection() {
    if (REFLECTIONS.length <= 1) return;

    const selectedCategory = categorySelectEl?.value || 'all';
    const nextIndex = pickRandomReflectionIndex(selectedCategory, activeIndex);
    if (nextIndex < 0) {
      const theme = REFLECTION_THEMES.find((t) => t.id === selectedCategory);
      const label = theme ? theme.label : 'this topic';
      showCategoryNote(`Reflections on ${label} are coming soon. Please choose another topic.`);
      return;
    }

    showCategoryNote('');
    stopContemplationTimer();

    renderFeatured(nextIndex, { updateUrl: true });

    // Bring the new reflection into view if its top has scrolled off screen
    const stage = document.getElementById('featured-card-stage');
    if (stage && stage.getBoundingClientRect().top < 0) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
}

if (randomBtn) {
  randomBtn.addEventListener('click', showAnotherReflection);
}

if (copyBtn) {
  copyBtn.addEventListener('click', copyActiveReflection);
}

if (timerBtn) {
  timerBtn.addEventListener('click', () => {
    if (timerInterval !== null) {
      stopContemplationTimer();
    } else {
      startContemplationTimer();
    }
  });
}

// Keyboard navigation: turn pages inside a multi-page quote only
document.addEventListener('keydown', (e) => {
  if (e.target instanceof Element && e.target.closest('input, textarea, select')) return;
  if (e.key === 'ArrowRight' && quoteCanvas && quoteCanvas.getPageIndex() < quoteCanvas.getPageCount() - 1) {
    quoteCanvas.nextPage();
  } else if (e.key === 'ArrowLeft' && quoteCanvas && quoteCanvas.getPageIndex() > 0) {
    quoteCanvas.prevPage();
  }
});

// Boot page (Treasury of Reflections grid is intentionally skipped while hidden)
initSiteChrome();
try {
  await loadReflections();
  ({ REFLECTIONS, REFLECTION_THEMES } = Data);
  dailyIndex = getDailyReflectionIndex(new Date(), REFLECTIONS.length);
  populateCategoryDropdown();
  activeIndex = resolveInitialIndex();
  renderFeatured(activeIndex, { updateUrl: false });
} catch (err) {
  console.error(err);
}

// Tell the CSS how far down the page the hero photo starts (site header + green
// banner vary by screen size) so it fills exactly the rest of the first screen.
(() => {
  const photo = document.querySelector('.reflection-hero-photo');
  if (!photo) return;
  const sync = () => {
    const top = Math.round(photo.getBoundingClientRect().top + window.scrollY);
    photo.style.setProperty('--hero-top', `${top}px`);
  };
  sync();
  window.addEventListener('resize', sync, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
})();

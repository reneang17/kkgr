/**
 * reflections/quote-export.js
 * Renders the currently visible 1:1 Daily Reflection square canvas (background artwork,
 * optional translucent frame, uppercase Bitter title, and justified Raleway quote)
 * to a crisp high-resolution PNG Blob and copies it to the clipboard (with plain-text
 * and download fallbacks when clipboard image APIs are unavailable).
 */

import { SQUARE_PAGE } from './quote-canvas.js';

const EXPORT_SCALE = 1.5; // 800 * 1.5 = 1200 x 1200 px crisp PNG

/**
 * Extracts a clean URL from a CSS `background-image` computed value.
 *
 * @param {HTMLElement|null} el
 * @returns {string|null}
 */
function extractBackgroundUrl(el) {
  if (!el) return null;
  const bg = window.getComputedStyle(el).backgroundImage || '';
  const match = bg.match(/url\((['"]?)(.*?)\1\)/);
  return match && match[2] && match[2] !== 'none' ? match[2] : null;
}

/**
 * Loads an image from a same-origin URL.
 *
 * @param {string} src
 * @returns {Promise<HTMLImageElement>}
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Draws an image into a target box using CSS `background-size: cover`.
 */
function drawCoverImage(ctx, img, boxW, boxH, alignY = 'center') {
  const scale = Math.max(boxW / img.naturalWidth, boxH / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const dx = (boxW - drawW) / 2;
  const dy = alignY === 'bottom' ? boxH - drawH : (boxH - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

/**
 * Traces a rounded rectangle path.
 */
function traceRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Measures text width including custom letter spacing.
 */
function measureTrackedWidth(ctx, text, letterSpacing) {
  if (!text) return 0;
  const base = ctx.measureText(text).width;
  if (!letterSpacing || text.length <= 1) return base;
  return base + letterSpacing * (text.length - 1);
}

/**
 * Draws text with optional letter spacing.
 */
function drawTrackedText(ctx, text, x, y, letterSpacing) {
  if (!letterSpacing) {
    ctx.fillText(text, x, y);
    return;
  }
  let cursorX = x;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    ctx.fillText(ch, cursorX, y);
    cursorX += ctx.measureText(ch).width + letterSpacing;
  }
}

/**
 * Wraps a string into word-boundary lines fitting `maxWidth`.
 */
function wrapWords(ctx, text, maxWidth, letterSpacing = 0) {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return [];

  const spaceW = ctx.measureText(' ').width + letterSpacing;
  const lines = [];
  let current = [words[0]];
  let currentW = measureTrackedWidth(ctx, words[0], letterSpacing);

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const wordW = measureTrackedWidth(ctx, word, letterSpacing);
    if (currentW + spaceW + wordW <= maxWidth) {
      current.push(word);
      currentW += spaceW + wordW;
    } else {
      lines.push(current);
      current = [word];
      currentW = wordW;
    }
  }
  lines.push(current);
  return lines;
}

/**
 * Parses a numeric CSS custom property from :root with a safe fallback.
 */
function readRootFloat(styles, prop, fallback) {
  const raw = styles.getPropertyValue(prop).trim();
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Renders the current square quote canvas into a high-resolution PNG Blob.
 *
 * @param {Object} opts
 * @param {HTMLElement} opts.canvasEl         - `#quote-page-canvas` element (used to read active background URL)
 * @param {string} opts.backdropId            - Active backdrop ID (`mist-mountains`, `luminous-bokeh`, `monastery-sky`)
 * @param {boolean} opts.hasFrame             - Whether this backdrop draws the translucent stone-gray frame
 * @param {string} [opts.title='']            - Optional reflection title
 * @param {string[]} opts.paragraphs          - Paragraphs currently visible on this page
 * @param {boolean} opts.isMultiParagraph     - Whether the full quote has multiple paragraphs
 * @returns {Promise<Blob>}
 */
export async function renderQuoteCanvasBlob({
  canvasEl,
  backdropId = 'mist-mountains',
  hasFrame = true,
  title = '',
  paragraphs = [],
  isMultiParagraph = false,
}) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const size = SQUARE_PAGE.size; // 800
  const innerWidth = SQUARE_PAGE.innerWidth; // 560
  const rootStyles = window.getComputedStyle(document.documentElement);

  const cardRgb = rootStyles.getPropertyValue('--quote-card-rgb').trim() || '98, 96, 94';
  const cardOpacity = readRootFloat(rootStyles, '--quote-card-opacity', 0.6);
  const cardBlur = readRootFloat(rootStyles, '--quote-card-blur', 1);
  const cardBrightness = readRootFloat(rootStyles, '--quote-card-brightness', 0.94);
  const cardBorderOpacity = readRootFloat(rootStyles, '--quote-card-border-opacity', 0.22);
  const lineHeightRatio = readRootFloat(rootStyles, '--quote-line-height', 1.52);
  const bodyFontSize = isMultiParagraph
    ? readRootFloat(rootStyles, '--quote-font-size-multi', 22)
    : readRootFloat(rootStyles, '--quote-font-size', 24);

  const isMonastery = backdropId === 'monastery-sky';
  const isBokeh = backdropId === 'luminous-bokeh';

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(size * EXPORT_SCALE);
  canvas.height = Math.round(size * EXPORT_SCALE);
  const ctx = canvas.getContext('2d');
  ctx.scale(EXPORT_SCALE, EXPORT_SCALE);

  // 1. Background color + artwork
  ctx.fillStyle = isMonastery ? '#faf2ec' : isBokeh ? '#0d161b' : '#a19e9c';
  ctx.fillRect(0, 0, size, size);

  const bgUrl = extractBackgroundUrl(canvasEl);
  let bgImg = null;
  if (bgUrl) {
    try {
      bgImg = await loadImage(bgUrl);
      drawCoverImage(ctx, bgImg, size, size, isMonastery ? 'bottom' : 'center');
    } catch {
      bgImg = null;
    }
  }

  if (isBokeh) {
    ctx.fillStyle = 'rgba(8, 14, 18, 0.24)';
    ctx.fillRect(0, 0, size, size);
  }

  // 2. Measure title + body paragraphs using exact logical geometry
  const cleanTitle = String(title || '').trim().toUpperCase();
  const titleFontSize = 22;
  const titleLineH = titleFontSize * 1.35;
  const titleLetterSpacing = titleFontSize * 0.05;
  const titleBottomGap = 22;

  let titleLines = [];
  if (cleanTitle) {
    ctx.font = `500 ${titleFontSize}px "Bitter", Georgia, serif`;
    titleLines = wrapWords(ctx, cleanTitle, innerWidth, titleLetterSpacing);
  }

  const bodyLineH = bodyFontSize * lineHeightRatio;
  const bodyLetterSpacing = bodyFontSize * 0.01;
  const paragraphGap = 16;

  ctx.font = `400 ${bodyFontSize}px "Raleway", sans-serif`;
  const wrappedParagraphs = paragraphs
    .map((p) => wrapWords(ctx, p, innerWidth, bodyLetterSpacing))
    .filter((lines) => lines.length > 0);

  const titleBlockH = titleLines.length ? titleLines.length * titleLineH + titleBottomGap : 0;
  const bodyBlockH = wrappedParagraphs.reduce((sum, lines, idx) => {
    return sum + lines.length * bodyLineH + (idx > 0 ? paragraphGap : 0);
  }, 0);
  const totalContentH = titleBlockH + bodyBlockH;

  // Vertical centering zone matches CSS padding
  const textX = 120; // (800 - 560) / 2
  const zoneTop = isMonastery ? 48 : SQUARE_PAGE.margin;
  const zoneBottom = isMonastery ? size - 184 : size - SQUARE_PAGE.margin;
  const zoneH = zoneBottom - zoneTop;

  // 3. Draw optional translucent stone-gray frame (mist-mountains)
  if (hasFrame) {
    const cardW = SQUARE_PAGE.panelSize; // 640
    const cardX = SQUARE_PAGE.margin; // 80
    const cardH = Math.min(SQUARE_PAGE.panelSize, totalContentH + SQUARE_PAGE.panelPadY * 2);
    const cardY = zoneTop + (zoneH - cardH) / 2;

    // Soft outer card drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(24, 28, 30, 0.14)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 12;
    traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 14);
    ctx.fillStyle = `rgba(${cardRgb}, ${cardOpacity})`;
    ctx.fill();
    ctx.restore();

    // Clipped frosted backdrop + stone-gray veil
    ctx.save();
    traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 14);
    ctx.clip();
    if (bgImg) {
      ctx.filter = `blur(${cardBlur}px) brightness(${cardBrightness})`;
      drawCoverImage(ctx, bgImg, size, size, 'center');
      ctx.filter = 'none';
    }
    ctx.fillStyle = `rgba(${cardRgb}, ${cardOpacity})`;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.restore();

    // Subtle hairline border
    ctx.save();
    traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 14);
    ctx.strokeStyle = `rgba(255, 255, 255, ${cardBorderOpacity})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // 4. Render title & justified quote paragraphs
  let cursorY = zoneTop + (zoneH - totalContentH) / 2;
  ctx.textBaseline = 'middle';

  const applyTextShadow = () => {
    if (isMonastery) {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    } else if (isBokeh) {
      ctx.shadowColor = 'rgba(5, 10, 14, 0.78)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 2;
    } else {
      ctx.shadowColor = 'rgba(18, 22, 24, 0.48)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 1;
    }
  };

  if (titleLines.length) {
    ctx.save();
    ctx.font = `500 ${titleFontSize}px "Bitter", Georgia, serif`;
    ctx.fillStyle = isMonastery ? '#285e51' : '#ffffff';
    applyTextShadow();

    titleLines.forEach((words) => {
      const lineStr = words.join(' ');
      const lineW = measureTrackedWidth(ctx, lineStr, titleLetterSpacing);
      const lineX = textX + (innerWidth - lineW) / 2;
      drawTrackedText(ctx, lineStr, lineX, cursorY + titleLineH / 2, titleLetterSpacing);
      cursorY += titleLineH;
    });
    cursorY += titleBottomGap;
    ctx.restore();
  }

  if (wrappedParagraphs.length) {
    ctx.save();
    ctx.font = `400 ${bodyFontSize}px "Raleway", sans-serif`;
    ctx.fillStyle = isMonastery ? '#1f2421' : '#ffffff';
    applyTextShadow();

    const normalSpaceW = ctx.measureText(' ').width + bodyLetterSpacing;

    wrappedParagraphs.forEach((lines, pIdx) => {
      if (pIdx > 0) cursorY += paragraphGap;

      lines.forEach((words, lIdx) => {
        const isLastLine = lIdx === lines.length - 1;
        const centerY = cursorY + bodyLineH / 2;

        if (isLastLine || words.length <= 1) {
          drawTrackedText(ctx, words.join(' '), textX, centerY, bodyLetterSpacing);
        } else {
          const wordWidths = words.map((w) => measureTrackedWidth(ctx, w, bodyLetterSpacing));
          const totalWordsW = wordWidths.reduce((a, b) => a + b, 0);
          const gapW = Math.max(normalSpaceW, (innerWidth - totalWordsW) / (words.length - 1));
          let wx = textX;
          words.forEach((word, wIdx) => {
            drawTrackedText(ctx, word, wx, centerY, bodyLetterSpacing);
            wx += wordWidths[wIdx] + gapW;
          });
        }

        cursorY += bodyLineH;
      });
    });

    ctx.restore();
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not export quote canvas image'));
    }, 'image/png');
  });
}

/**
 * Copies the rendered reflection canvas image (and plain text when supported)
 * to the clipboard. Falls back to saving the PNG + copying plain text if the
 * browser restricts image clipboard writes.
 *
 * @param {Object} opts
 * @param {Blob} opts.imageBlob
 * @param {string} opts.plainText
 * @param {string} opts.filename
 * @returns {Promise<'image'|'download'|'text'>}
 */
export async function copyQuoteWithCanvas({ imageBlob, plainText, filename = 'daily-reflection.png' }) {
  const canWriteImage =
    typeof ClipboardItem === 'function' &&
    navigator.clipboard &&
    typeof navigator.clipboard.write === 'function';

  if (canWriteImage && imageBlob) {
    // 1. Best case: copy BOTH PNG canvas image and plain text together
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': imageBlob,
          'text/plain': new Blob([plainText], { type: 'text/plain' }),
        }),
      ]);
      return 'image';
    } catch {
      // 2. Fallback: copy PNG canvas image alone (some Safari/Chrome policies prefer single MIME)
      try {
        await navigator.clipboard.write([
          new ClipboardItem({
            'image/png': imageBlob,
          }),
        ]);
        return 'image';
      } catch {
        // Proceed to text + download fallback
      }
    }
  }

  // 3. Fallback when image clipboard is unavailable: copy text and save PNG image
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(plainText);
    } catch {
      // Ignore text clipboard failure if we can still download
    }
  }

  if (imageBlob) {
    const url = URL.createObjectURL(imageBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'download';
  }

  return 'text';
}

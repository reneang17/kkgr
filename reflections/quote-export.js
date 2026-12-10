/**
 * reflections/quote-export.js
 * Renders the currently visible 4:5 Daily Reflection portrait canvas (background artwork,
 * optional translucent frame, uppercase Bitter title, and left-aligned Literata quote)
 * to a crisp high-resolution PNG Blob and copies it to the clipboard (with plain-text
 * and download fallbacks when clipboard image APIs are unavailable). Pages of a
 * multi-page reflection stay separate images: shared together through the system
 * share sheet where possible, otherwise copied or saved one by one.
 */

import { REFLECTION_PAGE } from './quote-canvas.js';

const EXPORT_SCALE = 1.5; // 800x1000 * 1.5 = 1200 x 1500 px crisp 4:5 PNG
const JUSTIFY_QUOTE_TEXT = false; // left-aligned quote text, matching the page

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
 * Renders the current 4:5 portrait quote canvas into a high-resolution PNG Blob.
 *
 * @param {Object} opts
 * @param {HTMLElement} opts.canvasEl         - `#quote-page-canvas` element (used to read active background URL)
 * @param {string} opts.backdropId            - Active backdrop ID
 * @param {string} [opts.backdropStyle='framed'] - Backdrop preset style (`framed`, `dark-frameless`, `monastery`)
 * @param {boolean} opts.hasFrame             - Whether this backdrop draws the translucent stone-gray frame
 * @param {string} [opts.title='']            - Optional reflection title
 * @param {string} [opts.author='']           - Optional author signature shown below the quote
 * @param {string[]} opts.paragraphs          - Paragraphs currently visible on this page
 * @param {boolean} opts.isMultiParagraph     - Whether the full quote has multiple paragraphs
 * @returns {Promise<Blob>}
 */
export async function renderQuoteCanvasBlob({
  canvasEl,
  backdropId = 'mist-mountains',
  backdropStyle = 'framed',
  hasFrame = true,
  title = '',
  author = '',
  paragraphs = [],
  isMultiParagraph = false,
}) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = REFLECTION_PAGE.width; // 800
  const height = REFLECTION_PAGE.height; // 1000
  const canvasStyles = canvasEl
    ? window.getComputedStyle(canvasEl)
    : window.getComputedStyle(document.documentElement);

  const marginX = readRootFloat(canvasStyles, '--quote-margin-x', REFLECTION_PAGE.marginX);
  const panelPadX = readRootFloat(canvasStyles, '--quote-pad-x', REFLECTION_PAGE.panelPadX);
  const cardW = width - marginX * 2;
  const innerWidth = cardW - panelPadX * 2;

  const isMonastery = backdropStyle === 'monastery' || backdropId === 'monastery-sky';
  const isDarkFrameless = backdropStyle === 'dark-frameless';
  const isFramedLight = backdropStyle === 'framed-light';
  const isLightInk = isMonastery || isFramedLight;

  const bgFallback =
    canvasStyles.getPropertyValue('--quote-bg-fallback').trim() ||
    (isMonastery ? '#faf2ec' : isDarkFrameless ? '#0d161b' : '#a19e9c');
  const cardRgb = canvasStyles.getPropertyValue('--quote-card-rgb').trim() || '98, 96, 94';
  const cardOpacity = readRootFloat(canvasStyles, '--quote-card-opacity', 0.6);
  const cardBlur = readRootFloat(canvasStyles, '--quote-card-blur', 1);
  const cardBrightness = readRootFloat(canvasStyles, '--quote-card-brightness', 0.94);
  const cardBorderRgb =
    canvasStyles.getPropertyValue('--quote-card-border-rgb').trim() || '255, 255, 255';
  const cardBorderOpacity = readRootFloat(canvasStyles, '--quote-card-border-opacity', 0.22);
  const titleColor =
    canvasStyles.getPropertyValue('--quote-title-color').trim() ||
    (isLightInk ? '#285e51' : '#ffffff');
  const bodyColor =
    canvasStyles.getPropertyValue('--quote-body-color').trim() ||
    (isLightInk ? '#1f2421' : '#ffffff');
  const authorColor =
    canvasStyles.getPropertyValue('--quote-author-color').trim() ||
    (isLightInk ? '#285e51' : 'rgba(255, 255, 255, 0.92)');
  const lineHeightRatio = readRootFloat(canvasStyles, '--quote-line-height', 1.50);
  const bodyFontSize = isMultiParagraph
    ? readRootFloat(canvasStyles, '--quote-font-size-multi', 23.5)
    : readRootFloat(canvasStyles, '--quote-font-size', 29);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * EXPORT_SCALE);
  canvas.height = Math.round(height * EXPORT_SCALE);
  const ctx = canvas.getContext('2d');
  ctx.scale(EXPORT_SCALE, EXPORT_SCALE);

  // 1. Background color + artwork
  ctx.fillStyle = bgFallback;
  ctx.fillRect(0, 0, width, height);

  const bgUrl = extractBackgroundUrl(canvasEl);
  let bgImg = null;
  if (bgUrl) {
    try {
      bgImg = await loadImage(bgUrl);
      drawCoverImage(ctx, bgImg, width, height, isMonastery ? 'bottom' : 'center');
    } catch {
      bgImg = null;
    }
  }

  if (isDarkFrameless) {
    ctx.fillStyle = 'rgba(8, 14, 18, 0.24)';
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Measure title + body paragraphs using exact logical geometry
  const cleanTitle = String(title || '').trim().toUpperCase();
  const titleFontSize = readRootFloat(canvasStyles, '--quote-title-size', 23);
  const titleLineH = titleFontSize * 1.35;
  const titleLetterSpacing = titleFontSize * 0.05;
  const titleBottomGap = 22;

  let titleLines = [];
  if (cleanTitle) {
    ctx.font = `500 ${titleFontSize}px "Bitter", Georgia, serif`;
    titleLines = wrapWords(ctx, cleanTitle, innerWidth, titleLetterSpacing);
  }

  const bodyLineH = bodyFontSize * lineHeightRatio;
  const bodyLetterSpacing = 0;
  const paragraphGap = 16;

  ctx.font = `400 ${bodyFontSize}px "Literata", Georgia, serif`;
  const wrappedParagraphs = paragraphs
    .map((p) => wrapWords(ctx, p, innerWidth, bodyLetterSpacing))
    .filter((lines) => lines.length > 0);

  const titleBlockH = titleLines.length ? titleLines.length * titleLineH + titleBottomGap : 0;
  const bodyBlockH = wrappedParagraphs.reduce((sum, lines, idx) => {
    return sum + lines.length * bodyLineH + (idx > 0 ? paragraphGap : 0);
  }, 0);

  const cleanAuthor = String(author || '').trim();
  const authorFontSize = readRootFloat(canvasStyles, '--quote-author-size', 19.5);
  const authorLineH = authorFontSize * 1.4;
  const authorLetterSpacing = authorFontSize * 0.02;
  const authorTopGap = 26;
  const authorBlockH = cleanAuthor ? authorTopGap + authorLineH : 0;

  const totalContentH = titleBlockH + bodyBlockH + authorBlockH;

  // Vertical centering zone matches CSS padding
  const textX = marginX + panelPadX;
  const zoneTop = REFLECTION_PAGE.marginTop; // 156
  const zoneBottom = height - REFLECTION_PAGE.marginBottom;
  const zoneH = zoneBottom - zoneTop;

  // 3. Draw optional translucent sky-tinted frame (floating rounded card on >= 640px, full-width band on < 640px)
  if (hasFrame) {
    const cardX = marginX;
    const isFullWidthBand = marginX <= 0;
    const cardRadius = isFullWidthBand ? 0 : 14;
    const cardH = Math.min(REFLECTION_PAGE.panelHeight, totalContentH + REFLECTION_PAGE.panelPadY * 2);
    const cardY = zoneTop + (zoneH - cardH) / 2;

    // Soft outer card drop shadow
    ctx.save();
    ctx.shadowColor = isFramedLight ? 'rgba(48, 38, 26, 0.09)' : 'rgba(24, 28, 30, 0.14)';
    ctx.shadowBlur = isFramedLight ? 32 : 34;
    ctx.shadowOffsetY = 12;
    traceRoundedRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
    ctx.fillStyle = `rgba(${cardRgb}, ${cardOpacity})`;
    ctx.fill();
    ctx.restore();

    // Clipped frosted backdrop + sky-tinted veil
    ctx.save();
    traceRoundedRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
    ctx.clip();
    if (bgImg) {
      ctx.filter = `blur(${cardBlur}px) brightness(${cardBrightness})`;
      drawCoverImage(ctx, bgImg, width, height, isMonastery ? 'bottom' : 'center');
      ctx.filter = 'none';
    }
    ctx.fillStyle = `rgba(${cardRgb}, ${cardOpacity})`;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.restore();

    // Subtle hairline border (top & bottom only when spanning full side-to-side width)
    ctx.save();
    ctx.strokeStyle = `rgba(${cardBorderRgb}, ${cardBorderOpacity})`;
    ctx.lineWidth = 1;
    if (isFullWidthBand) {
      ctx.beginPath();
      ctx.moveTo(0, cardY + 0.5);
      ctx.lineTo(width, cardY + 0.5);
      ctx.moveTo(0, cardY + cardH - 0.5);
      ctx.lineTo(width, cardY + cardH - 0.5);
      ctx.stroke();
    } else {
      traceRoundedRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Render title, left-aligned quote paragraphs & author signature
  let cursorY = zoneTop + (zoneH - totalContentH) / 2;
  ctx.textBaseline = 'middle';

  const applyTextShadow = () => {
    if (isLightInk) {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    } else if (isDarkFrameless) {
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
    ctx.fillStyle = titleColor;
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
    ctx.font = `400 ${bodyFontSize}px "Literata", Georgia, serif`;
    ctx.fillStyle = bodyColor;
    applyTextShadow();

    const normalSpaceW = ctx.measureText(' ').width + bodyLetterSpacing;

    wrappedParagraphs.forEach((lines, pIdx) => {
      if (pIdx > 0) cursorY += paragraphGap;

      lines.forEach((words, lIdx) => {
        const isLastLine = lIdx === lines.length - 1;
        const centerY = cursorY + bodyLineH / 2;

        // Left-aligned to match the page; set JUSTIFY_QUOTE_TEXT to true to justify
        if (!JUSTIFY_QUOTE_TEXT || isLastLine || words.length <= 1) {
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

  if (cleanAuthor) {
    cursorY += authorTopGap;
    ctx.save();
    ctx.font = `italic 400 ${authorFontSize}px "Bitter", Georgia, serif`;
    ctx.fillStyle = authorColor;
    applyTextShadow();

    const authorW = measureTrackedWidth(ctx, cleanAuthor, authorLetterSpacing);
    const authorX = textX + innerWidth - authorW;
    drawTrackedText(ctx, cleanAuthor, authorX, cursorY + authorLineH / 2, authorLetterSpacing);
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
 * Whether this browser can hand these image files to the system share sheet
 * (Web Share API with files: phones, and some desktop browsers).
 *
 * @param {File[]} files
 * @returns {boolean}
 */
export function canShareImageFiles(files) {
  try {
    return (
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files })
    );
  } catch {
    return false;
  }
}

/**
 * Copies one PNG image to the clipboard. Browsers' clipboards hold only one
 * image at a time, so several pages must be copied (and pasted) one by one.
 *
 * @param {Blob} imageBlob
 * @returns {Promise<boolean>} whether the image was copied
 */
export async function copyImageToClipboard(imageBlob) {
  const canWriteImage =
    typeof ClipboardItem === 'function' &&
    navigator.clipboard &&
    typeof navigator.clipboard.write === 'function';
  if (!canWriteImage || !imageBlob) return false;
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': imageBlob })]);
    return true;
  } catch {
    return false;
  }
}

/**
 * Saves each Blob as its own file download, a moment apart so the browser
 * does not drop any of them.
 *
 * @param {Blob[]} blobs
 * @param {string[]} filenames
 */
export async function downloadBlobs(blobs, filenames) {
  for (let i = 0; i < blobs.length; i++) {
    const url = URL.createObjectURL(blobs[i]);
    const link = document.createElement('a');
    link.href = url;
    link.download = filenames[i];
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (i < blobs.length - 1) await new Promise((r) => window.setTimeout(r, 350));
  }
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

/**
 * course/utils/time.js
 * Shared timestamp parsing and formatting utilities for the course overview
 * and interactive video player.
 */

/**
 * Parses a timestamp string ("m:ss", "mm:ss", "h:mm:ss", "h:mm:ss.ms",
 * or "h:mm:ss:cs") or numeric seconds into float seconds.
 *
 * @param {string|number} timeStr
 * @returns {number}
 */
export function parseTimestamp(timeStr) {
  if (typeof timeStr === 'number') return Number.isFinite(timeStr) ? timeStr : 0;
  if (!timeStr || typeof timeStr !== 'string') return 0;
  const parts = timeStr.trim().split(':').map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 4) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2] + parts[3] / 100;
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 1) {
    return parts[0];
  }
  return 0;
}

/**
 * Formats seconds into "m:ss" or "h:mm:ss".
 *
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) totalSeconds = 0;
  const s = Math.floor(totalSeconds);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const secStr = secs < 10 ? `0${secs}` : `${secs}`;

  if (hrs > 0) {
    const minStr = mins < 10 ? `0${mins}` : `${mins}`;
    return `${hrs}:${minStr}:${secStr}`;
  }
  return `${mins}:${secStr}`;
}

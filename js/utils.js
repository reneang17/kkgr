/**
 * Shared utility functions for Khenchen Archive course module.
 */

/**
 * Parses a timestamp string formatted as "m:ss", "mm:ss", "h:mm:ss", or "hh:mm:ss"
 * into total seconds as a number.
 * 
 * @param {string} timeStr - Timestamp string (e.g., "3:24", "1:15:30")
 * @returns {number} Total seconds (e.g., 204)
 */
function parseTimestamp(timeStr) {
  if (typeof timeStr !== 'string') return 0;
  const parts = timeStr.trim().split(':').map(Number);
  if (parts.some(isNaN)) return 0;

  if (parts.length === 2) {
    // mm:ss or m:ss
    const [minutes, seconds] = parts;
    return (minutes * 60) + seconds;
  } else if (parts.length === 3) {
    // h:mm:ss or hh:mm:ss
    const [hours, minutes, seconds] = parts;
    return (hours * 3600) + (minutes * 60) + seconds;
  } else if (parts.length === 1) {
    return parts[0];
  }
  return 0;
}

/**
 * Formats seconds into "m:ss" or "h:mm:ss".
 * 
 * @param {number} totalSeconds
 * @returns {string} Formatted timestamp string
 */
function formatTimestamp(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const seconds = sec % 60;

  const paddedSec = seconds.toString().padStart(2, '0');
  if (hours > 0) {
    const paddedMin = minutes.toString().padStart(2, '0');
    return `${hours}:${paddedMin}:${paddedSec}`;
  }
  return `${minutes}:${paddedSec}`;
}

/**
 * Loads the chapters data list from data/chapters.json
 * 
 * @returns {Promise<Array>} Array of chapter objects
 */
async function loadChapters() {
  try {
    const response = await fetch('/data/chapters.json');
    if (!response.ok) {
      throw new Error(`Failed to load chapters: HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching chapters data:', error);
    return [];
  }
}

// Attach scroll header shadow listener
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }, { passive: true });
  }
});

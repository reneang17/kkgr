/**
 * Course Series List View Logic (/course/index.html)
 */

document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('chaptersGrid');
  if (!container) return;

  try {
    const chapters = await loadChapters();
    if (!chapters || chapters.length === 0) {
      container.innerHTML = '<p class="text-on-surface-variant">No chapters available at this time.</p>';
      return;
    }

    container.innerHTML = chapters.map(chapter => {
      const isAvailable = Boolean(chapter.available);
      const thumbnailSrc = chapter.thumbnail || '/images/hero-portrait.jpg';
      const durationText = chapter.duration || '';

      if (isAvailable) {
        return `
          <a href="/course/${encodeURIComponent(chapter.slug)}.html" class="chapter-card" aria-label="Watch Chapter ${chapter.number}: ${chapter.title}">
            <div class="chapter-card-thumb-wrapper">
              <img src="${thumbnailSrc}" alt="Thumbnail for Chapter ${chapter.number}" class="chapter-card-thumb" loading="lazy" />
              <div class="chapter-badge-number">Chapter ${chapter.number}</div>
              ${durationText ? `
                <div class="chapter-badge-duration">
                  <span class="material-symbols-outlined">schedule</span>
                  <span>${durationText}</span>
                </div>
              ` : ''}
            </div>
            <div class="chapter-card-body">
              <h2 class="chapter-card-title">${chapter.title}</h2>
              <p class="chapter-card-blurb">${chapter.blurb}</p>
              <div class="chapter-card-footer">
                <span class="chapter-cta">
                  Watch Chapter
                  <span class="material-symbols-outlined">arrow_forward</span>
                </span>
              </div>
            </div>
          </a>
        `;
      } else {
        return `
          <div class="chapter-card is-disabled" aria-disabled="true">
            <div class="chapter-card-thumb-wrapper">
              <img src="${thumbnailSrc}" alt="Upcoming Chapter ${chapter.number}" class="chapter-card-thumb" loading="lazy" />
              <div class="chapter-badge-number">Chapter ${chapter.number}</div>
              <div class="chapter-badge-status">Coming soon</div>
              ${durationText ? `
                <div class="chapter-badge-duration">
                  <span class="material-symbols-outlined">schedule</span>
                  <span>${durationText}</span>
                </div>
              ` : ''}
            </div>
            <div class="chapter-card-body">
              <h2 class="chapter-card-title">${chapter.title}</h2>
              <p class="chapter-card-blurb">${chapter.blurb}</p>
              <div class="chapter-card-footer">
                <span class="chapter-status-text">Coming soon</span>
              </div>
            </div>
          </div>
        `;
      }
    }).join('');

  } catch (error) {
    console.error('Failed to initialize chapters grid:', error);
    container.innerHTML = '<p class="text-on-surface-variant">Unable to load course chapters. Please refresh the page.</p>';
  }
});

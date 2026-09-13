/**
 * ============================================================================
 * Chapter Video Player & Interactive Segments Logic (/course/chapter-1.html)
 * ============================================================================
 * 
 * Features:
 * 1. H5P Standalone Interactive Video initialisation.
 * 2. Graceful fallback to YouTube iframe (enablejsapi=1) if H5P folder is not found.
 * 3. Interactive segment seeking: seeks H5P instance video or sends postMessage to YouTube.
 * 4. Tabular timestamp formatting, keyboard accessibility (Enter/Space), active highlight.
 * 5. Dynamic loading of chapter data, prev/next navigation links.
 */

let h5pInstance = null;
let activePlayerType = 'none'; // 'h5p' | 'youtube'

document.addEventListener('DOMContentLoaded', async () => {
  const currentSlug = 'chapter-1';
  
  // 1. Fetch chapter list and find current chapter
  const chapters = await loadChapters();
  const chapter = chapters.find(c => c.slug === currentSlug) || chapters[0];
  if (!chapter) return;

  // 2. Populate page metadata, segments, and navigation
  renderChapterDetails(chapter);
  renderSegments(chapter.segments);
  renderChapterNavigation(chapters, chapter);

  // 3. Initialise player (H5P with YouTube fallback)
  initPlayer(chapter);
});

/**
 * Renders chapter title, intro paragraph, and breadcrumbs.
 * @param {Object} chapter 
 */
function renderChapterDetails(chapter) {
  const titleEl = document.getElementById('chapterTitle');
  const blurbEl = document.getElementById('chapterBlurb');
  const eyebrowEl = document.getElementById('chapterEyebrow');
  
  if (titleEl) titleEl.textContent = chapter.title;
  if (blurbEl) blurbEl.textContent = chapter.blurb;
  if (eyebrowEl) eyebrowEl.textContent = `Chapter ${chapter.number} • ${chapter.duration || ''}`;
}

/**
 * Initialises the video player.
 * Attempts to load H5P standalone first; if /h5p/chapter-1 is missing or fails,
 * it seamlessly mounts a responsive YouTube iframe player with JS API enabled.
 * 
 * @param {Object} chapter 
 */
async function initPlayer(chapter) {
  const playerContainer = document.getElementById('videoPlayerContainer');
  const playerNotice = document.getElementById('playerNotice');
  if (!playerContainer) return;

  const h5pPath = chapter.h5pPath || `/h5p/${chapter.slug}`;
  const youtubeId = chapter.youtubeId || 'OYxOe_v7ZL0';

  // --- H5P Initialisation Check ---
  // Check if H5P package directory exists by testing for h5p.json
  let h5pAvailable = false;
  try {
    const h5pCheck = await fetch(`${h5pPath}/h5p.json`, { method: 'GET' });
    if (h5pCheck.ok) {
      h5pAvailable = true;
    }
  } catch (err) {
    // Network or fetch error: directory is not yet deployed
    h5pAvailable = false;
  }

  if (h5pAvailable && window.H5PStandalone && window.H5PStandalone.H5P) {
    try {
      // Clear container and mount H5P standalone
      playerContainer.innerHTML = '';
      
      const options = {
        h5pJsonPath: h5pPath,
        frameJs: 'https://cdn.jsdelivr.net/npm/h5p-standalone@3.8.0/dist/frame.bundle.js',
        frameCss: 'https://cdn.jsdelivr.net/npm/h5p-standalone@3.8.0/dist/styles/h5p.css'
      };

      // Initialise H5P standalone instance
      h5pInstance = new window.H5PStandalone.H5P(playerContainer, options);
      activePlayerType = 'h5p';

      // Ensure generated iframe / wrapper scales to 100% of the 16:9 container
      const observer = new MutationObserver(() => {
        const iframe = playerContainer.querySelector('iframe');
        if (iframe) {
          iframe.style.width = '100%';
          iframe.style.height = '100%';
          iframe.style.position = 'absolute';
          iframe.style.top = '0';
          iframe.style.left = '0';
          iframe.style.border = 'none';
        }
      });
      observer.observe(playerContainer, { childList: true, subtree: true });

      if (playerNotice) {
        playerNotice.style.display = 'none';
      }
      return;
    } catch (h5pError) {
      console.warn('H5P Standalone initialisation failed, falling back to YouTube:', h5pError);
    }
  }

  // --- Graceful YouTube Fallback ---
  // Render YouTube iframe with enablejsapi=1 so segment seeking works
  activePlayerType = 'youtube';
  playerContainer.innerHTML = `
    <iframe
      id="youtubePlayerIframe"
      src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?enablejsapi=1&rel=0&modestbranding=1"
      title="${chapter.title}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen>
    </iframe>
  `;

  if (playerNotice) {
    playerNotice.style.display = 'flex';
    playerNotice.innerHTML = `
      <span class="material-symbols-outlined">info</span>
      <span>Interactive video mode will load automatically once the H5P package is unzipped into <code>${h5pPath}/</code>.</span>
    `;
  }
}

/**
 * Renders the interactive segment rows with tabular timestamps.
 * @param {Array} segments 
 */
function renderSegments(segments) {
  const segmentListEl = document.getElementById('segmentList');
  if (!segmentListEl) return;

  if (!segments || segments.length === 0) {
    segmentListEl.innerHTML = '<li class="text-on-surface-variant">No segments cataloged for this chapter.</li>';
    return;
  }

  segmentListEl.innerHTML = segments.map((seg, index) => {
    const seconds = parseTimestamp(seg.at);
    return `
      <li>
        <button
          type="button"
          class="segment-btn"
          data-seconds="${seconds}"
          data-index="${index}"
          aria-label="Seek to ${seg.at} - ${seg.title}">
          <span class="segment-time-badge">
            <span class="material-symbols-outlined">play_arrow</span>
            <span>${seg.at}</span>
          </span>
          <div class="segment-info">
            <span class="segment-title">${seg.title}</span>
            ${seg.note ? `<span class="segment-note">${seg.note}</span>` : ''}
          </div>
          <span class="material-symbols-outlined segment-icon">arrow_forward</span>
        </button>
      </li>
    `;
  }).join('');

  // Attach click & keyboard listeners to segment buttons
  const buttons = segmentListEl.querySelectorAll('.segment-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const seconds = Number(btn.getAttribute('data-seconds')) || 0;
      seekToTime(seconds, btn);
    });
  });
}

/**
 * Seeks the video to the specified timestamp and triggers playback.
 * Supports both H5P instance API and YouTube iframe postMessage API with safe error guards.
 * 
 * @param {number} seconds - Position in seconds to seek to
 * @param {HTMLElement} activeBtn - The clicked segment button element
 */
function seekToTime(seconds, activeBtn) {
  try {
    // 1. Update visual highlight on active segment button
    const allButtons = document.querySelectorAll('.segment-btn');
    allButtons.forEach(btn => {
      btn.classList.remove('is-active');
      btn.removeAttribute('aria-current');
    });

    if (activeBtn) {
      activeBtn.classList.add('is-active');
      activeBtn.setAttribute('aria-current', 'true');
    }

    // 2. Seek within H5P instance if active
    if (activePlayerType === 'h5p') {
      let seekSuccess = false;

      // Method A: Check global H5P instances array
      if (window.H5P && window.H5P.instances && window.H5P.instances.length > 0) {
        const inst = window.H5P.instances[0];
        if (inst && inst.video && typeof inst.video.seek === 'function') {
          inst.video.seek(seconds);
          if (typeof inst.video.play === 'function') inst.video.play();
          seekSuccess = true;
        }
      }

      // Method B: Check inside the embedded H5P iframe
      if (!seekSuccess) {
        const iframe = document.querySelector('#videoPlayerContainer iframe');
        if (iframe && iframe.contentWindow && iframe.contentWindow.H5P && iframe.contentWindow.H5P.instances) {
          const innerInst = iframe.contentWindow.H5P.instances[0];
          if (innerInst && innerInst.video && typeof innerInst.video.seek === 'function') {
            innerInst.video.seek(seconds);
            if (typeof innerInst.video.play === 'function') innerInst.video.play();
            seekSuccess = true;
          }
        }
      }

      if (seekSuccess) return;
    }

    // 3. Fallback / YouTube Player seek via postMessage
    const ytIframe = document.getElementById('youtubePlayerIframe') || document.querySelector('#videoPlayerContainer iframe');
    if (ytIframe && ytIframe.contentWindow) {
      // Send seekTo command to YouTube iframe player
      ytIframe.contentWindow.postMessage(JSON.stringify({
        event: 'command',
        func: 'seekTo',
        args: [seconds, true]
      }), '*');

      // Send playVideo command
      ytIframe.contentWindow.postMessage(JSON.stringify({
        event: 'command',
        func: 'playVideo',
        args: []
      }), '*');
    }

  } catch (seekError) {
    // Gracefully handle any security / origin / undefined errors without crashing
    console.warn('Unable to seek video player:', seekError);
  }
}

/**
 * Renders Previous / Next chapter navigation cards.
 * @param {Array} chapters 
 * @param {Object} currentChapter 
 */
function renderChapterNavigation(chapters, currentChapter) {
  const prevNavEl = document.getElementById('prevChapterNav');
  const nextNavEl = document.getElementById('nextChapterNav');
  if (!prevNavEl || !nextNavEl) return;

  const currentIndex = chapters.findIndex(c => c.slug === currentChapter.slug);
  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;

  // Previous link
  if (prevChapter && prevChapter.available) {
    prevNavEl.href = `/course/${prevChapter.slug}.html`;
    prevNavEl.classList.remove('is-disabled');
    prevNavEl.innerHTML = `
      <span class="material-symbols-outlined">arrow_back</span>
      <div class="chapter-nav-content">
        <span class="chapter-nav-sub">Previous</span>
        <span class="chapter-nav-title">Chapter ${prevChapter.number}: ${prevChapter.title}</span>
      </div>
    `;
  } else {
    prevNavEl.classList.add('is-disabled');
    prevNavEl.removeAttribute('href');
    prevNavEl.innerHTML = `
      <span class="material-symbols-outlined">arrow_back</span>
      <div class="chapter-nav-content">
        <span class="chapter-nav-sub">Previous</span>
        <span class="chapter-nav-title">No previous chapter</span>
      </div>
    `;
  }

  // Next link
  if (nextChapter && nextChapter.available) {
    nextNavEl.href = `/course/${nextChapter.slug}.html`;
    nextNavEl.classList.remove('is-disabled');
    nextNavEl.innerHTML = `
      <div class="chapter-nav-content">
        <span class="chapter-nav-sub">Next</span>
        <span class="chapter-nav-title">Chapter ${nextChapter.number}: ${nextChapter.title}</span>
      </div>
      <span class="material-symbols-outlined">arrow_forward</span>
    `;
  } else if (nextChapter && !nextChapter.available) {
    nextNavEl.classList.add('is-disabled');
    nextNavEl.removeAttribute('href');
    nextNavEl.innerHTML = `
      <div class="chapter-nav-content">
        <span class="chapter-nav-sub">Next Chapter</span>
        <span class="chapter-nav-title">Chapter ${nextChapter.number} (Coming soon)</span>
      </div>
      <span class="material-symbols-outlined">lock</span>
    `;
  } else {
    nextNavEl.classList.add('is-disabled');
    nextNavEl.removeAttribute('href');
    nextNavEl.innerHTML = `
      <div class="chapter-nav-content">
        <span class="chapter-nav-sub">Next</span>
        <span class="chapter-nav-title">End of Series</span>
      </div>
      <span class="material-symbols-outlined">done_all</span>
    `;
  }
}

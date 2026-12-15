import { cpSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Copies course runtime assets (slides/, audio/, handouts/) from jewel/ into
 * dist/jewel/ on production builds. Keeping the single source of truth under
 * jewel/ ensures the site works identically across:
 *   - Vite dev server (`npm run dev`)
 *   - Vite production builds (`npm run build` / `dist/`)
 *   - Static repo-root deployments (e.g. GitHub Pages serving `main`)
 */
function copyCourseAssets() {
  return {
    name: 'copy-course-assets',
    closeBundle() {
      for (const dir of ['slides', 'audio', 'handouts']) {
        const src = resolve(__dirname, 'jewel', dir);
        const dest = resolve(__dirname, 'dist', 'jewel', dir);
        if (existsSync(src)) {
          cpSync(src, dest, { recursive: true });
        }
      }

      // Playlist pictures are referenced from JS data (meditation-data.js), so
      // Vite cannot see them; copy the folder as-is.
      const meditateSrc = resolve(__dirname, 'images', 'meditate');
      if (existsSync(meditateSrc)) {
        cpSync(meditateSrc, resolve(__dirname, 'dist', 'images', 'meditate'), { recursive: true });
      }

      // Downloadable PDFs (transcripts, root texts) linked from meditation-data.js.
      const meditationDownloadsSrc = resolve(__dirname, 'meditation', 'downloads');
      if (existsSync(meditationDownloadsSrc)) {
        cpSync(meditationDownloadsSrc, resolve(__dirname, 'dist', 'meditation', 'downloads'), { recursive: true });
      }

      const teachingsMapSrc = resolve(__dirname, 'images', 'map of teachings');
      const teachingsMapDest = resolve(__dirname, 'dist', 'images', 'map of teachings');
      if (existsSync(teachingsMapSrc)) {
        cpSync(teachingsMapSrc, teachingsMapDest, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [copyCourseAssets()],
  server: {
    port: 3000,
    strictPort: false,
  },
  preview: {
    port: 3000,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        biography: resolve(__dirname, 'biography.html'),
        dailyReflection: resolve(__dirname, 'daily-reflection.html'),
        meditation: resolve(__dirname, 'meditation.html'),
        meditationPlaylist: resolve(__dirname, 'meditation-playlist.html'),
        jewel: resolve(__dirname, 'jewel/index.html'),
        watch: resolve(__dirname, 'jewel/watch.html'),
        // Forwarding pages for old /course/ links
        legacyCourse: resolve(__dirname, 'course/index.html'),
        legacyCourseWatch: resolve(__dirname, 'course/watch.html'),
      },
    },
  },
});

import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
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
        course: resolve(__dirname, 'course/index.html'),
        chapter1: resolve(__dirname, 'course/chapter-1.html'),
      },
    },
  },
});

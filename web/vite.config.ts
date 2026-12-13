import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';

// `npm run dev` serves the app and sends everything else to the running stack.
const stack = 'http://localhost:8080';

export default defineConfig({
  plugins: [svelte(), tailwindcss()],
  server: {
    proxy: {
      '/api': stack,
      '/hls': stack,
      '^/.*/whip': stack,
    },
  },
});

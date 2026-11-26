import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The CV is served from /public; only the single-file build embeds it.
  define: { __CV_EMBED__: JSON.stringify('') },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'optional-local-fonts',
      enforce: 'pre',
      transform(css, id) {
        if (!id.endsWith('/styles/tokens.css')) return;
        // Public checkouts ship only the open font. Don't request missing local assets.
        return css.replace(/@font-face\s*\{[^}]*\}/g, face => {
          const file = face.match(/url\(['"]?\/(fonts\/yekan-bakh\/[\w-]+\.ttf)/)?.[1];
          return file && !existsSync(join('public', file)) ? '' : face;
        });
      },
    },
  ],
  server: {
    host: true,
    port: 5175,
    strictPort: true,
  },
  preview: {
    host: true,
    port: 5175,
    strictPort: true,
  },
});

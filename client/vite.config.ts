import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Dev only: mimic the server's runtime config injection (server/src/lib/appConfig.ts)
 * so the urgent-safety panel and Quick Exit work under `vite` too.
 */
function devAppConfig(): Plugin {
  return {
    name: 'safebridge-dev-app-config',
    apply: 'serve',
    transformIndexHtml(html) {
      let emergencyContacts: unknown[] = [];
      try {
        const raw = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../server/config/emergency.json'), 'utf8'));
        emergencyContacts = (raw.contacts ?? []).filter((c: { verified?: boolean }) => c.verified === true);
      } catch {
        /* none */
      }
      const cfg = {
        quickExitUrl: process.env.QUICK_EXIT_URL ?? 'https://www.google.com',
        idleLockMinutes: Number(process.env.IDLE_LOCK_MINUTES ?? 10),
        emergencyContacts,
      };
      return html.replace('<!--APP_CONFIG-->', `<script>window.__APP_CONFIG__=${JSON.stringify(cfg)}</script>`);
    },
  };
}

export default defineConfig({
  plugins: [react(), devAppConfig()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@shared': path.resolve(__dirname, '../server/src/shared'),
    },
  },
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3000' },
    fs: { allow: ['..'] },
  },
  build: { outDir: 'dist', sourcemap: false, chunkSizeWarningLimit: 700 },
});

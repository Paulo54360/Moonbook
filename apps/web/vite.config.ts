/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/** La CSP n'autorise que les serveurs de synchro réellement configurés ; sans compte, aucun hôte externe. */
function connectSources(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const hosts = [env.VITE_API_URL, env.VITE_COLLAB_URL, env.VITE_AUTH_AUTHORITY]
    .filter(Boolean)
    .map((url) => new URL(url!).origin)
    .flatMap((origin) => [origin, origin.replace(/^http/, 'ws')]);
  return {
    name: 'moonbook-csp',
    transformIndexHtml: (html) => html.replace('__CONNECT_SRC__', ["'self'", 'blob:', 'data:', ...hosts].join(' ')),
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [
    connectSources(mode),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Moonbook',
        short_name: 'Moonbook',
        lang: 'fr',
        theme_color: '#171210',
        background_color: '#171210',
        display: 'standalone',
        icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'], maximumFileSizeToCacheInBytes: 6_000_000 },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
}));

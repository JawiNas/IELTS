import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// "native" is the build that goes inside the Windows, Mac, Android and iOS apps:
// no service worker and no download page, because everything is already on the device.
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __NATIVE__: JSON.stringify(mode === 'native') },
  plugins: [react(), VitePWA({
    disable: mode === 'native',
    registerType: 'autoUpdate',
    includeAssets: ['icon.svg', 'apple-touch-icon.png'],
    manifest: {
      name: 'IELTS Guide and Practice', short_name: 'IELTS Practice', start_url: './', scope: './', display: 'standalone',
      description: 'Tips and timed practice for all four IELTS papers.', theme_color: '#ffcb2e', background_color: '#ffcb2e',
      icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    },
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,mp3,json}'], globIgnores: ['downloads/**'], maximumFileSizeToCacheInBytes: 5e6, navigateFallbackDenylist: [/^\/downloads\//],
      // Safari asks for audio in byte ranges, and the cached copy must answer them.
      runtimeCaching: [{ urlPattern: /\.mp3$/, handler: 'CacheFirst', options: { cacheName: 'audio', rangeRequests: true, cacheableResponse: { statuses: [200] } } }] },
  })],
}))

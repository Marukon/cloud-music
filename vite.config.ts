import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  base: '/cloud-music/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      base: '/cloud-music/',
      scope: '/cloud-music/',
      includeAssets: [
        'favicon.svg',
        'icons.svg',
        'logo_192x192.png',
        'logo_512x512.png',
        'pwa-maskable-512x512.png'
      ],
      manifest: {
        name: '云音乐 · Cloud Music',
        short_name: '云音乐',
        description:
          '免费在线听音乐播放器，支持搜索歌曲、同步歌词与播放列表。',
        lang: 'zh-CN',
        start_url: '/cloud-music/',
        scope: '/cloud-music/',
        display: 'standalone',
        orientation: 'portrait-primary',
        background_color: '#121212',
        theme_color: '#32454d',
        icons: [
          {
            src: 'logo_192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'logo_512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // 首访即可接管页面，满足 Chrome 可安装条件
        clientsClaim: true,
        navigateFallback: '/cloud-music/index.html',
        globPatterns: ['**/*.{js,css,html,ico,svg,png,woff2,webmanifest}'],
        // 不拦截跨域 API / 音频，播放地址易过期且体积大
        runtimeCaching: [
          {
            urlPattern: ({ request, sameOrigin }) =>
              sameOrigin && request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'same-origin-images',
              expiration: {
                maxEntries: 64,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    host: '0.0.0.0',
  },
})

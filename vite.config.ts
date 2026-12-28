import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'

import { pathLanguage } from './src/i18n/language'

function rewriteAppEntry(url: string | undefined, preview = false) {
  if (url === undefined) return url

  const [pathname, search] = url.split('?', 2)

  const language = pathLanguage(pathname!)
  const query = search === undefined ? '' : '?' + search
  if (language && language !== 'en') {
    return (preview ? '/' + language : '') + '/index.html' + query
  }
  if (pathname === '/app' || pathname === '/app/') return '/app/index.html' + query
  return url
}

function appHtmlRouting(): Plugin {
  return {
    name: 'motionlab-app-html-routing',
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        request.url = rewriteAppEntry(request.url)
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((request, _response, next) => {
        request.url = rewriteAppEntry(request.url, true)
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), appHtmlRouting()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/\/i18n\/[^/]+\.json$/.test(id)) return 'translations'
        },
      },
      input: {
        app: fileURLToPath(new URL('./app/index.html', import.meta.url)),
        landing: fileURLToPath(new URL('./index.html', import.meta.url)),
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
})

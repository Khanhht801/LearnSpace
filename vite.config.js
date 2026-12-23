import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { documentApi } from './server/documents.mjs'
import { feedbackApi } from './server/feedback.mjs'

// https://vite.dev/config/
export default defineConfig({
  // Keep localhost and 127.0.0.1 on one dev server instead of sharing a cache
  // between two servers bound to different loopback interfaces.
  server: { host: '127.0.0.1', strictPort: true },
  optimizeDeps: { include: ['embla-carousel-react'] },
  plugins: [react(), {
    name: 'learnspace-documents',
    configureServer(server) { server.middlewares.use(feedbackApi()); server.middlewares.use(documentApi()); },
    configurePreviewServer(server) { server.middlewares.use(feedbackApi()); server.middlewares.use(documentApi()); },
  }],
})

import { defineConfig, transformWithEsbuild } from 'vite'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // This SDK logs signed WebSocket URLs and full transcript messages by
  // default. Remove its console calls in development and production.
  optimizeDeps: { exclude: ['@sarvam/voice-agents-sdk'] },
  plugins: [
    react(),
    {
      name: 'offline-classroom',
      apply: 'build',
      generateBundle() {
        if (process.env.VERCEL_GIT_COMMIT_SHA) {
          this.emitFile({
            type: 'asset',
            fileName: 'version.json',
            source: JSON.stringify({ version: process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 12) }),
          })
        }
        this.emitFile({
          type: 'asset',
          fileName: 'shift-pack.html',
          source: readFileSync('docs/Shift.html'),
        })
      },
    },
    {
      name: 'private-voice-sessions',
      enforce: 'pre',
      transform(code, id) {
        if (!id.includes('/@sarvam/voice-agents-sdk/dist/') || !id.endsWith('.js')) return
        return transformWithEsbuild(code, id, { loader: 'js', drop: ['console'] })
      },
    },
  ],
})

import { defineConfig, transformWithEsbuild } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // This SDK logs signed WebSocket URLs and full transcript messages by
  // default. Remove its console calls in development and production.
  optimizeDeps: { exclude: ['@sarvam/voice-agents-sdk'] },
  plugins: [
    react(),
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

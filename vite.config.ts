import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Listen on every interface so other devices on the same network can open the app.
  server: { host: true },
  preview: { host: true },
  build: {
    rolldownOptions: {
      output: {
        // Charting code changes less often than the app, so it gets its own cacheable chunk.
        advancedChunks: {
          groups: [{ name: 'charts', test: /node_modules[\\/](recharts|d3-|victory-vendor|es-toolkit|immer|redux|reselect)/ }],
        },
      },
    },
  },
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
})

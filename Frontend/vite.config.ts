import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../shared'),
      // Explicitly resolve decimal.js from Frontend's node_modules
      'decimal.js': path.resolve(__dirname, 'node_modules/decimal.js'),
    },
    // Ensure node_modules resolution works for shared directory imports
    dedupe: ['decimal.js'],
  },
  optimizeDeps: {
    // Pre-bundle decimal.js to ensure it's available
    include: ['decimal.js'],
  },
})

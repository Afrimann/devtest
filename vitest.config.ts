import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: 'jsdom',
    setupFiles: ['__tests__/setup.ts'],
    globals: true,
    env: {
      NEXT_PUBLIC_API_URL: 'https://harvest-track-backend.onrender.com',
    },
    // Exclude node_modules and playwright e2e tests
    exclude: ['node_modules', 'tests/e2e/**'],
  },
})

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative asset URLs, so the build works from any path: GitHub Pages serves it at /<repo>/ and code-server at a proxy path.
  base: './',
  plugins: [react()],
  test: {
    // Only the app's own tests; the agent skills in .claude/ and .agents/ ship scripts with their own runner.
    include: ['src/**/*.test.ts'],
  },
})

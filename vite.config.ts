import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    // Only the app's own tests; the agent skills in .claude/ and .agents/ ship scripts with their own runner.
    include: ['src/**/*.test.ts'],
  },
})

/**
 * Unit tests run outside Nuxt, so its auto-import aliases are resolved by hand:
 * `#shared` points at ./shared, and `#components` at a stub, because
 * app/utils/table.ts imports UButton at load time but no test renders it.
 */
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '#shared': path('./shared'),
      '#components': path('./test/stubs/components.ts'),
    },
  },
  test: {
    coverage: {
      include: ['server/core/**/*.ts', 'shared/**/*.ts', 'app/utils/**/*.ts'],
      // These only work against a live database or are build-time tables.
      exclude: [
        '**/*.test.ts',
        'server/core/{board,finance,market,match-session,matchday,matchday-ai,news,projection,results-server,save,season,sponsors,stadium}.ts',
        'app/utils/{theme-definitions,themes}.ts',
      ],
      // A floor against regression, set a little below the measured numbers.
      thresholds: { statements: 70, branches: 63, functions: 70, lines: 70 },
    },
  },
})

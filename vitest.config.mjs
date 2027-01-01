import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Each test builds its own page with jsdom (tests/support/openGame.js).
    environment: 'node',
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      // Only the five game files. The libraries in js/ and bootstrap4/ are left out.
      include: ['game/*.js'],
      // The table shows the five files even when all of them are at 100%.
      reporter: [['text', { skipFull: false }], 'html'],
      reportsDirectory: 'coverage',
      thresholds: {
        statements: 99,
        branches: 99,
        functions: 99,
        lines: 99,
      },
    },
  },
});

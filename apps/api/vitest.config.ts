import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    include: ['test/**/*.spec.ts'],
    testTimeout: 20_000,
    hookTimeout: 60_000,
    // A shared Postgres (CI) must not be truncated by two files at once.
    fileParallelism: !process.env.TEST_DATABASE_URL,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/main.ts', 'src/database/seed.ts'],
      thresholds: { lines: 90, functions: 90, statements: 90, branches: 85 },
    },
  },
});

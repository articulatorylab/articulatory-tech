import { defineConfig } from 'vitest/config';

// Two groups: `unit` (plain functions, no build) and `site` (needs the built site: checks on the HTML, and the
// admin page in a browser). `npx vitest run --project unit` is the quick loop; `npm test` runs both.
export default defineConfig({
  test: {
    testTimeout: 30_000,
    projects: [
      { test: { name: 'unit', include: ['tests/unit/**/*.test.ts'] } },
      { test: { name: 'site', include: ['tests/regression/**/*.test.ts', 'tests/browser/**/*.test.ts'], globalSetup: ['tests/setup/build.ts'], testTimeout: 30_000 } },
    ],
  },
});

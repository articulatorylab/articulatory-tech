import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/setup/build.ts'], // builds the site once into a temp folder for tests/regression and tests/browser
    testTimeout: 30_000,
  },
});

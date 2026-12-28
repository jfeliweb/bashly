import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Vite 8 resolves tsconfig `paths` (e.g. `@/*`) natively.
    tsconfigPaths: true,
  },
  test: {
    globals: true, // This is needed by @testing-library to be cleaned up after each test
    coverage: {
      include: ['src/**/*'],
      exclude: ['src/**/*.stories.{js,jsx,ts,tsx}', '**/*.d.ts'],
    },
    setupFiles: ['./vitest-setup.ts'],
    env: loadEnv('', process.cwd(), ''),
    // Component and hook tests run in jsdom; everything else runs in Node.
    // (Replaces `environmentMatchGlobs`, which Vitest removed.)
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.test.{js,ts}'],
          exclude: ['src/hooks/**'],
        },
      },
      {
        extends: true,
        test: {
          name: 'ui',
          environment: 'jsdom',
          include: ['src/**/*.test.{jsx,tsx}', 'src/hooks/**/*.test.{js,ts}'],
        },
      },
      // Storybook stories, rendered in headless Chromium (replaces @storybook/test-runner).
      // It doesn't extend the root config: the Storybook plugin brings the Next.js Vite
      // setup, and the unit-test setup file (fail on any console output) isn't meant for
      // rendering whole stories. Run with `npm run test:storybook`.
      {
        plugins: [
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});

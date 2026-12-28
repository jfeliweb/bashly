import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// The Storybook plugin loads next.config.mjs, which validates the environment
// (src/libs/Env.ts). Next.js skips `.env.local` when NODE_ENV is "test", as it is
// under Vitest, so load the `.env` files here the way `next dev` would. Variables
// that are already set (CI's placeholders, your shell) are left alone.
for (const [key, value] of Object.entries(loadEnv('', process.cwd(), ''))) {
  process.env[key] ??= value;
}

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

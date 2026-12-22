import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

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
    ],
  },
});

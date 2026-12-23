import sharedConfig from '@saas/tailwind-config';
import type { Config } from 'tailwindcss';

const config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  // eslint-disable-next-line ts/no-require-imports -- nativewind/preset ships no ES module typings
  presets: [sharedConfig as Config, require('nativewind/preset')],
} satisfies Config;

export default config;

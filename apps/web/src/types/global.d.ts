// Use type safe message keys with `next-intl`
import type messages from '../locales/en.json';

declare module 'next-intl' {
  // eslint-disable-next-line ts/consistent-type-definitions
  interface AppConfig {
    Messages: typeof messages;
  }
}

import antfu from '@antfu/eslint-config';
import expoPlugin from 'eslint-plugin-expo';
import simpleImportSort from 'eslint-plugin-simple-import-sort';

// Same base preset and import sorting as apps/web, plus Expo's own rules.
export default antfu({
  react: true,
  typescript: true,

  lessOpinionated: true,
  isInEditor: false,

  stylistic: {
    semi: true,
  },

  ignores: [
    '.expo/**',
    'dist/**',
    'expo-env.d.ts',
    'nativewind-env.d.ts',
  ],
}, {
  languageOptions: {
    globals: {
      __DEV__: 'readonly', // React Native's development flag
    },
  },
}, {
  plugins: {
    'simple-import-sort': simpleImportSort,
  },
  rules: {
    'simple-import-sort/imports': 'error',
    'simple-import-sort/exports': 'error',
  },
}, {
  // The rules Expo's own config (eslint-config-expo) turns on. `EXPO_PUBLIC_*` variables are
  // inlined at build time, so they must be read as `process.env.EXPO_PUBLIC_NAME`.
  plugins: {
    expo: expoPlugin,
  },
  rules: {
    'expo/no-dynamic-env-var': 'error',
    'expo/no-env-var-destructuring': 'error',
    'expo/use-dom-exports': 'error',
  },
}, {
  rules: {
    'import/order': 'off', // Avoid conflicts with `simple-import-sort` plugin
    'sort-imports': 'off', // Avoid conflicts with `simple-import-sort` plugin
    'perfectionist/sort-imports': 'off', // Avoid conflicts with `simple-import-sort` plugin
    'style/brace-style': ['error', '1tbs'], // Use the default brace style
    'ts/consistent-type-definitions': ['error', 'type'], // Use `type` instead of `interface`
    'react/prefer-destructuring-assignment': 'off',
    'node/prefer-global/process': 'off', // Allow using `process.env`
  },
});

// Installs the Git hooks in .husky for local development (runs on `npm install`).
// Skipped in CI and production installs, and when husky itself isn't installed:
// Netlify installs only the apps/web workspace, without the root devDependencies.
if (process.env.CI === 'true' || process.env.NODE_ENV === 'production') {
  process.exit(0);
}

try {
  const { default: husky } = await import('husky');
  const message = husky();
  if (message) {
    console.log(message);
  }
} catch (error) {
  if (error?.code !== 'ERR_MODULE_NOT_FOUND') {
    throw error;
  }
}

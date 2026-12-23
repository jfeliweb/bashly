const path = require('node:path');

// Run each app's own ESLint config from its folder on the staged files.
function eslintIn(app) {
  return (filenames) => {
    if (filenames.length === 0) return [];
    const appRoot = path.join(__dirname, 'apps', app);
    const relativePaths = filenames.map((f) => path.relative(appRoot, f));
    return [`cd apps/${app} && npx eslint --fix ${relativePaths.map((p) => `"${p}"`).join(' ')}`];
  };
}

module.exports = {
  'apps/web/**/*.{js,ts,jsx,tsx,mjs,cjs}': eslintIn('web'),
  'apps/mobile/**/*.{js,ts,jsx,tsx,mjs,cjs}': eslintIn('mobile'),
  '**/*.ts?(x)': () => 'npm run check-types',
};

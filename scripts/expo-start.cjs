const path = require('node:path');
const { spawnSync } = require('node:child_process');

const expoPackage = require.resolve('expo/package.json');
const expoCli = path.join(path.dirname(expoPackage), 'bin', 'cli');

const result = spawnSync(
  process.execPath,
  [expoCli, 'start', ...process.argv.slice(2)],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      // SDK 54's online dependency doctor can consume the same fetch body twice on Node 24.
      // Dependencies are verified separately with `expo install --check`.
      EXPO_NO_DEPENDENCY_VALIDATION: '1',
    },
  },
);

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);

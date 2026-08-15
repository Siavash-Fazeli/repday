const path = require('node:path');
const { spawnSync } = require('node:child_process');

const expoPackage = require.resolve('expo/package.json');
const expoCli = path.join(path.dirname(expoPackage), 'bin', 'cli');

const result = spawnSync(
  process.execPath,
  [expoCli, 'start', ...process.argv.slice(2)],
  {
    stdio: 'inherit',
    env: process.env,
  },
);

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);

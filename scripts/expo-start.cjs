const path = require('node:path');
const { spawnSync } = require('node:child_process');

const expoPackage = require.resolve('expo/package.json');
const expoCli = path.join(path.dirname(expoPackage), 'bin', 'cli');
const developmentFlag = '--repday-development';
const requestedArgs = process.argv.slice(2);
const development = requestedArgs.includes(developmentFlag);
const expoArgs = requestedArgs.filter((argument) => argument !== developmentFlag);

if (development && !expoArgs.includes('--dev-client')) {
  expoArgs.unshift('--dev-client');
}

const result = spawnSync(
  process.execPath,
  [expoCli, 'start', ...expoArgs],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      ...(development ? { APP_VARIANT: 'development' } : {}),
    },
  },
);

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);

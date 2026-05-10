import { spawnSync } from 'node:child_process';

const result = spawnSync(
  'npx',
  ['electron-builder', '--mac'],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      CSC_IDENTITY_AUTO_DISCOVERY: 'false',
    },
  }
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const releaseDir = new URL('../release/', import.meta.url);

for (const entry of readdirSync(releaseDir)) {
  if (
    entry.startsWith('Live Translator-Setup-') &&
    (entry.endsWith('.exe') || entry.endsWith('.exe.blockmap'))
  ) {
    rmSync(join(releaseDir.pathname, entry), { force: true });
  }
}

rmSync(join(releaseDir.pathname, 'win-unpacked'), {
  force: true,
  recursive: true,
});

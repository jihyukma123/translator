import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const releaseDir = new URL('../release/', import.meta.url);

for (const entry of readdirSync(releaseDir)) {
  if (
    entry === 'tr_mac.dmg' ||
    entry === 'tr_mac.dmg.blockmap' ||
    (entry.startsWith('Live Translator-') &&
      (entry.endsWith('.dmg') || entry.endsWith('.dmg.blockmap')))
  ) {
    rmSync(join(releaseDir.pathname, entry), { force: true });
  }
}

rmSync(join(releaseDir.pathname, 'mac-arm64'), {
  force: true,
  recursive: true,
});
rmSync(join(releaseDir.pathname, 'mac'), {
  force: true,
  recursive: true,
});

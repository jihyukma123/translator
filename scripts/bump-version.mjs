import { readFileSync, writeFileSync } from 'node:fs';

function bumpPatch(version) {
  const parts = version.split('.');
  if (parts.length !== 3) {
    throw new Error(`Unsupported version format: ${version}`);
  }
  const [major, minor, patch] = parts;
  return `${major}.${minor}.${Number(patch) + 1}`;
}

function updateJsonFile(path, transform) {
  const json = JSON.parse(readFileSync(path, 'utf8'));
  transform(json);
  writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`);
}

const packageJsonPath = new URL('../package.json', import.meta.url);
const packageLockPath = new URL('../package-lock.json', import.meta.url);

const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
const nextVersion = bumpPatch(packageJson.version);

updateJsonFile(packageJsonPath, (json) => {
  json.version = nextVersion;
});

updateJsonFile(packageLockPath, (json) => {
  json.version = nextVersion;
  if (json.packages?.['']) {
    json.packages[''].version = nextVersion;
  }
});

console.log(`Bumped version: ${packageJson.version} -> ${nextVersion}`);

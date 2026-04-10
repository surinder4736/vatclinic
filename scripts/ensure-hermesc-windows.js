/**
 * Verifies Windows hermesc from npm `hermes-compiler` (RN aligns via package.json overrides).
 * RN 0.84's default transitive hermes-compiler@250829098.0.7 does not ship win64 — use 0.10+.
 *
 * Run: npm install   then: npm run setup:hermes-windows
 */
/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const destDir = path.join(
  root,
  'node_modules',
  'hermes-compiler',
  'hermesc',
  'win64-bin',
);
const destExe = path.join(destDir, 'hermesc.exe');

function main() {
  if (process.platform !== 'win32') {
    process.exit(0);
  }

  const pkg = path.join(root, 'node_modules', 'hermes-compiler', 'package.json');
  if (fs.existsSync(pkg)) {
    const v = JSON.parse(fs.readFileSync(pkg, 'utf8')).version;
    console.log('[hermes] hermes-compiler version:', v);
    const patch = /^250829098\.0\.(\d+)$/.exec(v);
    if (patch && Number(patch[1]) < 9) {
      console.warn(
        '[hermes] 250829098.0.7 and earlier npm tarballs omit win64. Use overrides -> 250829098.0.10.',
      );
    }
  }

  if (fs.existsSync(destExe)) {
    console.log('[hermes] OK —', destExe);
    process.exit(0);
  }

  console.error(
    '[hermes] Missing hermesc.exe. From project root run:\n' +
      '  npm install\n' +
      'Ensure package.json has "overrides": { "hermes-compiler": "250829098.0.10" }',
  );
  process.exit(1);
}

main();

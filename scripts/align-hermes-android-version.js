/**
 * React Native reads HERMES_V1_VERSION_NAME from node_modules/react-native/sdks/hermes-engine/version.properties
 * to pin com.facebook.hermes:hermes-android. Default 250829098.0.7 matches npm hermes-compiler@0.7,
 * which does not ship Windows hermesc. package.json overrides hermes-compiler to 250829098.0.10 — align
 * the Android artifact the same way (postinstall runs after npm install).
 */
/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const RN_VERSION_FILE = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native',
  'sdks',
  'hermes-engine',
  'version.properties',
);

// Keep in sync with package.json overrides["hermes-compiler"]
const HERMES_V1 = '250829098.0.10';

function main() {
  if (!fs.existsSync(RN_VERSION_FILE)) {
    console.warn('[hermes] skip: react-native sdks/hermes-engine/version.properties not found yet');
    return;
  }
  let text = fs.readFileSync(RN_VERSION_FILE, 'utf8');
  const next = text.replace(
    /^HERMES_V1_VERSION_NAME=.*$/m,
    `HERMES_V1_VERSION_NAME=${HERMES_V1}`,
  );
  if (next === text) {
    return;
  }
  fs.writeFileSync(RN_VERSION_FILE, next, 'utf8');
  console.log('[hermes] aligned HERMES_V1_VERSION_NAME ->', HERMES_V1, 'in react-native version.properties');
}

main();

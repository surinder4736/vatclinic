/**
 * Removes CMake/.cxx caches that can reference stale react-android Prefab paths after Gradle
 * transform cache changes. Run before `gradlew clean` if you see:
 *   Imported target "ReactAndroid::jsi" includes non-existent path .../transforms/.../react-android-*-debug/prefab/...
 *
 * Usage: npm run android:deep-clean
 */
/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function rm(p) {
  if (fs.existsSync(p)) {
    fs.rmSync(p, { recursive: true, force: true });
    console.log('[deep-clean] removed', p);
  }
}

function walkAndroidCxx(dir) {
  if (!fs.existsSync(dir)) {
    return;
  }
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    let st;
    try {
      st = fs.statSync(p);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      if (name === '.cxx') {
        rm(p);
      } else {
        walkAndroidCxx(p);
      }
    }
  }
}

function main() {
  rm(path.join(root, 'android', 'app', '.cxx'));
  const nm = path.join(root, 'node_modules');
  if (fs.existsSync(nm)) {
    for (const pkg of fs.readdirSync(nm)) {
      const android = path.join(nm, pkg, 'android');
      walkAndroidCxx(android);
    }
  }
  console.log('[deep-clean] done');
}

main();

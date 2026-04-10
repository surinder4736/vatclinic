# Hermes on Windows (React Native)

## What was wrong

1. **`createBundleReleaseJsAndAssets`** compiles JS to Hermes bytecode using **`hermesc`**. The npm package `hermes-compiler` only includes **`linux64-bin`** and **`osx-bin`** — not **`win64-bin`** — so Gradle could not find `hermesc.exe`.
2. **JSC-only crashes** were often compounded by missing **`react-native-gesture-handler`** at the entry file, **`react-native-bootsplash`** not calling **`RNBootSplash.init`** on Android, and a **missing logo** asset referenced by `require()`.

## What we fixed in the repo

- **`scripts/ensure-hermesc-windows.js`** — downloads the official **`hermes-cli-windows.tar.gz`** (GitHub release), extracts **`hermesc.exe`** into  
  `node_modules/hermes-compiler/hermesc/win64-bin/hermesc.exe`  
  (the path the React Native Gradle plugin looks for on Windows).
- **`npm run setup:hermes-windows`** — run once on Windows after `npm install` (downloads the Windows Hermes CLI tarball).
- **`android/app/build.gradle`** — sets **`react.hermesCommand`** when that `hermesc.exe` exists.
- **`MainActivity` + `BootTheme`** — required **`RNBootSplash.init`** and **`RNScreensFragmentFactory`** for `react-native-screens` + BootSplash.
- **`index.js`** — `import 'react-native-gesture-handler'` first.
- Use a **single** logo file under `src/assets/images/` (e.g. `logo.jpg`). Do not keep both `logo.jpg` and `logo.png` — Android merges assets by base name and will report duplicate resources.

## Hermes CLI version note

The Windows tarball used by the script is from the **Hermes v0.13.0** GitHub release (ships a Windows CLI). Your app runtime uses the **Hermes engine** bundled in **`hermes-android`** via React Native. If you ever see **bytecode / Hermes version** errors on device, prefer:

- Building release on **macOS/Linux** (full `hermesc` in npm), or  
- **WSL** / **CI**, or  
- Setting **`react.hermesCommand`** in `android/app/build.gradle` to a **`hermesc.exe`** that matches your RN version (advanced).

## Temporary fallback

Set in **`android/gradle.properties`**:

```properties
hermesEnabled=false
```

to use **JSC** for local Windows release builds (no `hermesc` step). Re-enable Hermes for production once the compiler is available as above.

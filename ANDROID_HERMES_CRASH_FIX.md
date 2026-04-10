# Android Hermes Build & Runtime Fix

## Root cause

### 1. Release build failure when Hermes is enabled

- The task `createBundleReleaseJsAndAssets` runs the **Hermes compiler** (`hermesc`) to turn the JS bundle into Hermes bytecode (`.hbc`).
- The React Native Gradle plugin looks for `hermesc` in this order:
  1. `react.hermesCommand` in `android/app/build.gradle` (if set)
  2. Built from source: `node_modules/react-native/ReactAndroid/hermes-engine/build/hermes/bin/hermesc`
  3. NPM: `node_modules/hermes-compiler/hermesc/<OS-BIN>/hermesc` (e.g. `win64-bin/hermesc.exe` on Windows)
- The **hermes-compiler** npm package (used by React Native 0.84) only ships **linux64-bin** and **osx-bin**. It does **not** ship **win64-bin**.
- So on **Windows**, options 2 and 3 fail → "Couldn't determine Hermesc location".

### 2. Runtime crash when Hermes is disabled

- With `hermesEnabled=false`, the app uses **JavaScriptCore (JSC)** instead of Hermes.
- React Native 0.82+ enables **New Architecture** by default; 0.84 is tuned for **Hermes** as the default engine.
- With JSC + New Architecture, compatibility and packaging can cause startup or runtime crashes (e.g. missing or wrong native libs, or engine mismatch).
- So the **recommended path** is to keep Hermes enabled and fix the Windows build by providing `hermesc` on Windows.

---

## Files changed

### 1. `android/gradle.properties`

- **Change:** `hermesEnabled=false` → `hermesEnabled=true`
- **Reason:** Use Hermes so the app runs reliably and matches RN 0.84’s default stack.

### 2. `android/app/build.gradle`

- **Removed:** Stray `def enableHermes= true;` (unused, and Hermes is controlled by `gradle.properties`).
- **Added (Hermes):** In the `react { }` block, on Windows only, if `node_modules/hermes-compiler/hermesc/win64-bin/hermesc.exe` exists, set:
  - `hermesCommand = <absolute path to that exe>`
- **Added (packaging):** `packaging { jniLibs { useLegacyPackaging = true } }` so native libs (Hermes/JSC) are packaged correctly and avoid runtime issues.

### 3. `android/app/proguard-rules.pro`

- **Added:** Keep rules for React Native, Hermes, JNI, and JSC so that if you enable ProGuard later, these aren’t stripped and don’t cause crashes.

### 4. `scripts/ensure-hermesc-windows.ps1`

- **New script:** Creates `node_modules/hermes-compiler/hermesc/win64-bin/` and prints instructions to obtain `hermesc.exe` (build from source or copy from CI) and then run the release build.

---

## Recommended Hermes setting

- **Use `hermesEnabled=true`** in `android/gradle.properties` (already set in this fix).
- This gives:
  - A single, supported engine (Hermes) for both debug and release.
  - No JSC + New Arch mismatch and fewer runtime crashes.
  - Release builds that work once `hermesc` is available on the build machine (see below for Windows).

---

## Clean and rebuild steps

### All platforms (including Windows once hermesc exists)

```bash
# From project root
cd android
.\gradlew clean
.\gradlew assembleRelease
# or
.\gradlew app:installDebug
```

### Windows: making release build work with Hermes

1. **Provide `hermesc.exe`** (one of):
   - Build from Hermes source: [BuildingAndRunning.md](https://github.com/facebook/hermes/blob/main/doc/BuildingAndRunning.md) (Windows with Visual Studio and CMake).
   - Copy from a Linux/CI build that already produces `hermesc`.
   - Use the helper script and then place the binary:
     ```powershell
     .\scripts\ensure-hermesc-windows.ps1
     # Then put hermesc.exe in node_modules\hermes-compiler\hermesc\win64-bin\
     ```
2. **Build release:**
   ```bash
   cd android
   .\gradlew clean
   .\gradlew assembleRelease
   ```

### If you must use JSC (hermesEnabled=false)

- Set in `android/gradle.properties`: `hermesEnabled=false`
- Clean and rebuild as above.
- Release build will succeed (no `hermesc` needed), but you may still see runtime crashes with New Architecture + JSC; if so, prefer fixing the Windows Hermes build and using Hermes.

---

## Summary

| Issue | Cause | Fix |
|-------|--------|-----|
| Release build fails with Hermes | No Windows `hermesc` (hermes-compiler has no win64-bin) | Set `hermesCommand` when `hermesc.exe` is present; provide `hermesc.exe` on Windows (build or copy). |
| App crashes with Hermes disabled | JSC + New Arch / packaging | Use Hermes (`hermesEnabled=true`), and use `packaging.jniLibs.useLegacyPackaging` and ProGuard keep rules as in this fix. |

**Final recommended setting:** `hermesEnabled=true`, and on Windows provide `hermesc.exe` under `node_modules/hermes-compiler/hermesc/win64-bin/` so release builds and runtime stay stable.

# Release APK crashes but debug works

## Why this happens

| Debug (`run-android`) | Release APK |
|----------------------|-------------|
| Loads JavaScript from **Metro** on your PC | Loads the **bundled** JS/Hermes output from the Gradle build |
| Always matches your latest code | Can use a **wrong or stale** bundle if one was committed |

## Fix applied in this repo

1. **Removed** `android/app/src/main/assets/index.android.bundle` from source control.  
   That file was a **pre-generated Metro bundle**. Release builds must get the bundle from **`assembleRelease`** (Hermes bytecode + correct pipeline). A committed `.bundle` can be merged into the APK and **crash Hermes** right after the splash when the runtime loads incompatible or duplicate JS.

2. **`manifestPlaceholders`** for `usesCleartextTraffic` was set in `android/app/build.gradle` so the `${usesCleartextTraffic}` placeholder in `AndroidManifest.xml` always resolves (avoids subtle release-only manifest issues).

## What you should do after pulling these changes

```bash
cd android
.\gradlew.bat clean
cd ..
npx react-native run-android --mode release
# or: cd android && .\gradlew.bat assembleRelease
```

Uninstall the old app from the device first, then install the new APK.

## Hermes vs JSC (release on Windows)

Debug uses **Metro** (plain JS). Release with **`hermesEnabled=true`** compiles bytecode with **`hermesc`**. On Windows that binary is often an **older** Hermes CLI than the **Hermes runtime** inside `hermes-android` for your RN version → **native crash after splash** (black screen).

This project sets **`hermesEnabled=false`** (JSC) for reliable release APKs from Windows. Turn Hermes back on when building release on **macOS / Linux / WSL / CI** where npm’s `hermesc` matches the runtime.

## If it still crashes

1. Capture **`adb logcat`** (filter: `adb logcat *:E ReactNative:V ReactNativeJS:V`).
2. Confirm **`hermesEnabled`** in `android/gradle.properties` matches what you expect.
3. See `docs/ANDROID_HERMES_WINDOWS.md`.

Do **not** commit `index.android.bundle` into `android/app/src/main/assets/` again.

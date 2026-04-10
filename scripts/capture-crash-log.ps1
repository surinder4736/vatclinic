# Capture Android crash log. Run with device connected.
# Usage: .\scripts\capture-crash-log.ps1
# Then open the app, let it crash, press Ctrl+C, and check crash-log.txt

$logFile = "crash-log.txt"
Write-Host "Clearing old log and starting capture. Open the app and let it crash, then press Ctrl+C."
Write-Host "Log will be saved to $logFile"
adb logcat -c
adb logcat *:E AndroidRuntime:E ReactNative:V ReactNativeJS:V | Tee-Object -FilePath $logFile

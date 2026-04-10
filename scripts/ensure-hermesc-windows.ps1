# Verifies npm `hermes-compiler` ships hermesc.exe for Windows (RN 0.84+).
# Run from project root: .\scripts\ensure-hermesc-windows.ps1
# If missing: run `npm ci` or `npm install` — do not paste an old Hermes v0.13 CLI from GitHub.

$ErrorActionPreference = "Stop"
$exe = "node_modules\hermes-compiler\hermesc\win64-bin\hermesc.exe"

if (Test-Path $exe) {
    Write-Host "OK — hermesc present: $((Resolve-Path $exe).Path)"
    exit 0
}

Write-Host "ERROR: Missing $exe"
Write-Host "Reinstall node_modules: npm ci   (or npm install)"
exit 1

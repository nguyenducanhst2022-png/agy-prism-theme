param(
  [ValidateSet("install", "build", "doctor", "status", "start", "stop", "uninstall")]
  [string]$Action = "install"
)

$ErrorActionPreference = "Stop"
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Bin = Join-Path $Root "target\release\agy-prism.exe"

if (-not (Test-Path $Bin)) {
  Write-Host "Building agy-prism release binaries..." -ForegroundColor Cyan
  cargo build --release --manifest-path (Join-Path $Root "Cargo.toml")
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

& $Bin $Action --root $Root
exit $LASTEXITCODE

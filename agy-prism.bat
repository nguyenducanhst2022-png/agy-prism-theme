@echo off
setlocal
set "ROOT=%~dp0"
set "BIN=%ROOT%target\release\agy-prism.exe"
if not exist "%BIN%" (
  echo Building agy-prism release binaries...
  cargo build --release --manifest-path "%ROOT%Cargo.toml" || exit /b 1
)
if "%~1"=="" (
  "%BIN%" help
  exit /b 0
)
"%BIN%" %* --root "%ROOT%"

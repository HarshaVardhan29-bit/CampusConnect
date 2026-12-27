@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24.15 or newer first. See README.md.
  pause
  exit /b 1
)
if not exist "node_modules\express\package.json" (
  echo Extract all files first. For a source-only copy, run npm ci.
  pause
  exit /b 1
)
echo Keep this window open during your demonstration.
echo When the server prints its address, open that address in a browser.
echo If you have lost the generated demo password, stop the server and run npm run seed:demo
node server/start.mjs demo
if errorlevel 1 pause

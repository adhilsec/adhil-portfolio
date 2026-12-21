@echo off
cd /d "%~dp0"
if not exist node_modules\three\build\three.module.js call npm.cmd ci --ignore-scripts
node local-server.mjs
pause

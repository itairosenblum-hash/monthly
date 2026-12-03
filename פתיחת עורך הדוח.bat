@echo off
chcp 65001 >nul
title Monthly report editor
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install it from https://nodejs.org and try again.
  pause
  exit /b 1
)
node "app\server.js"
if errorlevel 1 pause

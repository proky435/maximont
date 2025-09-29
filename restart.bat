@echo off
echo Maximont weboldal újraindítása...
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul
npm run dev

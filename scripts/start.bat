@echo off
echo Maximont Kft. Weboldal Indítása
echo ================================

echo Ellenőrzés: Node.js telepítve van-e...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo HIBA: Node.js nincs telepítve!
    echo Kérjük telepítse a Node.js-t: https://nodejs.org
    pause
    exit /b 1
)

echo Node.js verzió:
node --version

echo.
echo NPM függőségek telepítése...
call npm install

if %errorlevel% neq 0 (
    echo HIBA: NPM telepítés sikertelen!
    pause
    exit /b 1
)

echo.
echo Környezeti változók ellenőrzése...
if not exist .env (
    echo FIGYELEM: .env fájl nem található!
    echo Másolja át a .env.example fájlt .env néven és töltse ki a megfelelő értékekkel.
    echo.
    copy .env.example .env
    echo .env fájl létrehozva a példa alapján.
    echo Kérjük szerkessze meg a .env fájlt a megfelelő beállításokkal!
    pause
)

echo.
echo Weboldal indítása...
echo A weboldal elérhető lesz: http://localhost:3000
echo.
echo Nyomja meg a Ctrl+C billentyűkombinációt a leállításhoz.
echo.

call npm start

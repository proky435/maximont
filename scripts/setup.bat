@echo off
echo Maximont Kft. Weboldal Telepítő
echo ================================

echo 1. Node.js függőségek telepítése...
call npm install

echo.
echo 2. Környezeti változók beállítása...
if not exist .env (
    copy .env.example .env
    echo .env fájl létrehozva.
) else (
    echo .env fájl már létezik.
)

echo.
echo 3. Könyvtárak létrehozása...
if not exist "uploads" mkdir uploads
if not exist "logs" mkdir logs

echo.
echo 4. Adatbázis séma információk...
echo MySQL adatbázis beállításához futtassa az alábbi parancsot:
echo mysql -u root -p ^< database/schema.sql
echo.
echo Vagy importálja a database/schema.sql fájlt a MySQL admin felületen.

echo.
echo 5. Telepítés kész!
echo.
echo Következő lépések:
echo - Szerkessze a .env fájlt a megfelelő adatbázis és email beállításokkal
echo - Hozza létre a MySQL adatbázist a schema.sql fájl alapján
echo - Töltse fel a szükséges képeket a public/images/ mappába
echo - Indítsa el a weboldalt: npm start vagy scripts/start.bat
echo.

pause

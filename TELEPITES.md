# Maximont Kft. Weboldal - Telepítési Útmutató

## Gyors Telepítés

### 1. Automatikus telepítés (Windows)
Futtassa a `scripts/setup.bat` fájlt, amely automatikusan elvégzi a telepítést.

### 2. Manuális telepítés

#### Előfeltételek
- Node.js (v16 vagy újabb)
- MySQL (v8.0 vagy újabb)
- Git (opcionális)

#### Lépések

1. **Függőségek telepítése**
   ```bash
   npm install
   ```

2. **Környezeti változók**
   - Másolja át a `.env.example` fájlt `.env` néven
   - Töltse ki a megfelelő értékekkel (adatbázis, email stb.)

3. **MySQL adatbázis**
   ```sql
   mysql -u root -p < database/schema.sql
   ```

4. **Képek feltöltése**
   - Helyezze el a logót: `public/images/logo.png`
   - Projekt képek: `public/images/projektek/projekt-1.jpg` stb.
   - Csapat fotó: `public/images/company-team.jpg`

5. **Indítás**
   ```bash
   npm start
   ```

## Részletes Beállítások

### .env fájl kitöltése

```env
# Szerver
PORT=3000

# Adatbázis
DB_HOST=localhost
DB_USER=maximont_web
DB_PASSWORD=az_ön_jelszava
DB_NAME=maximont_website

# Email (Gmail példa)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
EMAIL_USER=info@maximont.hu
EMAIL_PASS=alkalmazás_jelszó
```

### MySQL felhasználó létrehozása

```sql
CREATE USER 'maximont_web'@'localhost' IDENTIFIED BY 'biztonságos_jelszó';
GRANT SELECT, INSERT, UPDATE ON maximont_website.* TO 'maximont_web'@'localhost';
FLUSH PRIVILEGES;
```

### Email beállítás (Gmail)

1. Engedélyezze a 2-faktoros hitelesítést
2. Hozzon létre alkalmazás-specifikus jelszót
3. Használja ezt az `EMAIL_PASS` értékként

## Hibaelhárítás

### "Cannot connect to database" hiba
- Ellenőrizze a MySQL szerver fut-e
- Ellenőrizze az adatbázis kapcsolati adatokat a `.env` fájlban

### "Port already in use" hiba
- Változtassa meg a PORT értéket a `.env` fájlban
- Vagy állítsa le a másik alkalmazást a 3000-es porton

### Email küldési hiba
- Ellenőrizze az SMTP beállításokat
- Gmail esetén használjon alkalmazás-specifikus jelszót

## Éles Környezet

### Ajánlott beállítások
- `NODE_ENV=production`
- HTTPS tanúsítvány
- Reverse proxy (nginx)
- Process manager (PM2)

### PM2 telepítés és használat
```bash
npm install -g pm2
pm2 start app.js --name maximont-website
pm2 startup
pm2 save
```

## Támogatás

Problémák esetén ellenőrizze:
1. Node.js és MySQL verziókat
2. .env fájl beállításait
3. Adatbázis kapcsolatot
4. Portok elérhetőségét

További segítségért vegye fel a kapcsolatot a fejlesztő csapattal.

# Maximont Kft. Weboldal

Maximont Kft. vállalati weboldala Node.js és EJS technológiákkal építve.

## Technológiai Stack

- **Backend**: Node.js, Express.js
- **Sablonmotor**: EJS (Embedded JavaScript Templates)
- **Adatbázis**: MySQL
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Stílus**: Modern, reszponzív design

## Projekt Struktúra

```
maximont/
├── app.js                 # Fő alkalmazás fájl
├── package.json           # NPM függőségek
├── .env.example          # Környezeti változók példa
├── README.md             # Projekt dokumentáció
├── data/                 # JSON adatfájlok
│   ├── content.json      # Általános tartalmak
│   ├── services.json     # Szolgáltatások
│   ├── projects.json     # Projektek
│   └── jobs.json         # Állásajánlatok
├── database/             # Adatbázis fájlok
│   ├── schema.sql        # MySQL séma
│   └── connection.js     # Adatbázis kapcsolat
├── views/                # EJS sablonok
│   ├── layout.ejs        # Fő layout
│   ├── index.ejs         # Főoldal
│   ├── szolgaltatas.ejs  # Szolgáltatás oldal
│   ├── projektek.ejs     # Projektek oldal
│   ├── rolunk.ejs        # Rólunk oldal
│   ├── karrier.ejs       # Karrier oldal
│   ├── kapcsolat.ejs     # Kapcsolat oldal
│   ├── 404.ejs          # 404 hiba oldal
│   ├── 500.ejs          # 500 hiba oldal
│   └── partials/         # Részleges sablonok
│       ├── header.ejs    # Fejléc
│       └── footer.ejs    # Lábléc
└── public/               # Statikus fájlok
    ├── css/
    │   └── style.css     # Fő stíluslap
    ├── js/
    │   └── main.js       # Kliens oldali JavaScript
    └── images/           # Képek (létrehozandó)
```

## Telepítés és Indítás

### 1. Függőségek telepítése

```bash
npm install
```

### 2. Környezeti változók beállítása

Másolja át a `.env.example` fájlt `.env` néven és töltse ki a megfelelő értékekkel:

```bash
cp .env.example .env
```

### 3. MySQL adatbázis beállítása

1. Hozzon létre egy MySQL adatbázist
2. Futtassa a `database/schema.sql` fájlt az adatbázis struktúra létrehozásához:

```sql
mysql -u root -p < database/schema.sql
```

3. Hozzon létre egy felhasználót a webalkalmazás számára:

```sql
CREATE USER 'maximont_web'@'localhost' IDENTIFIED BY 'secure_password';
GRANT SELECT, INSERT, UPDATE ON maximont_website.* TO 'maximont_web'@'localhost';
FLUSH PRIVILEGES;
```

### 4. Alkalmazás indítása

Fejlesztési módban (nodemon-nal):
```bash
npm run dev
```

Éles módban:
```bash
npm start
```

Az alkalmazás elérhető lesz a `http://localhost:3000` címen.

## Funkciók

### Publikus oldalak
- **Főoldal**: Hero szekció, szolgáltatások, előnyök, kiemelt projektek
- **Szolgáltatások**: Részletes szolgáltatás oldalak (acélszerkezet, csőszerelés, hegesztés)
- **Projektek**: Szűrhető projekt galéria
- **Rólunk**: Céginformációk, statisztikák
- **Karrier**: Állásajánlatok listája
- **Kapcsolat**: Kapcsolatfelvételi űrlap, elérhetőségek

### Adatkezelés
- Kapcsolatfelvételi űrlapok adatbázisba mentése
- Állásjelentkezések kezelése
- Projekt érdeklődések nyomon követése
- Alapvető látogatottsági statisztikák

### Technikai jellemzők
- Reszponzív design (mobil, tablet, desktop)
- SEO optimalizált
- Gyors betöltési idő
- Modern UI/UX
- Biztonságos űrlapkezelés
- Email értesítések

## Adatbázis Struktúra

### Fő táblák:
- `contact_submissions`: Kapcsolatfelvételi űrlapok
- `job_applications`: Állásjelentkezések
- `project_inquiries`: Projekt érdeklődések
- `newsletter_subscriptions`: Hírlevél feliratkozások
- `page_views`: Oldal megtekintések
- `admin_users`: Admin felhasználók
- `system_settings`: Rendszer beállítások

## Konfigurációs Lehetőségek

### Email beállítások
Az alkalmazás nodemailer-t használ email küldéshez. Állítsa be a SMTP beállításokat a `.env` fájlban.

### Fájl feltöltés
A kapcsolatfelvételi űrlapokon lehetőség van fájlok csatolására (pl. műszaki rajzok).

### Analytics
Alapvető látogatottsági statisztikák gyűjtése és Google Analytics integráció lehetősége.

## Biztonság

- SQL injection védelem (parameterized queries)
- XSS védelem (EJS automatikus escape)
- CSRF védelem implementálható
- Rate limiting a spam ellen
- Fájl feltöltés validáció

## Karbantartás

### Adatbázis karbantartás
```sql
-- Régi page_views törlése (30 napnál régebbiek)
DELETE FROM page_views WHERE viewed_at < DATE_SUB(NOW(), INTERVAL 30 DAY);

-- Feldolgozott kapcsolatfelvételek archiválása
-- (implementálandó szükség szerint)
```

### Log fájlok
Az alkalmazás konzolra ír, éles környezetben ajánlott log fájlokba irányítani:

```bash
npm start > logs/app.log 2>&1
```

## Fejlesztési Útmutató

### Új oldal hozzáadása
1. Hozzon létre új route-ot az `app.js`-ben
2. Készítsen EJS sablont a `views/` mappában
3. Adjon hozzá navigációs linket a `header.ejs`-ben
4. Frissítse a `content.json`-t ha szükséges

### Új szolgáltatás hozzáadása
1. Bővítse a `data/services.json` fájlt
2. A route automatikusan működni fog
3. Adjon hozzá navigációs linket a dropdown menübe

### Új projekt hozzáadása
1. Bővítse a `data/projects.json` fájlt
2. Töltse fel a projekt képét a `public/images/projektek/` mappába

## Támogatás

A weboldal karbantartásával és fejlesztésével kapcsolatos kérdések esetén vegye fel a kapcsolatot a fejlesztő csapattal.

## Licenc

Ez a projekt a Maximont Kft. tulajdona. Minden jog fenntartva.

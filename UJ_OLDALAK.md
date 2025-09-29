# Új Oldalak - Maximont Kft. Weboldal

## ✅ Elkészült Oldalak

### 1. **Pályázatok Oldal** (`/palyazatok`)
- **Fájl:** `views/palyazatok.ejs`
- **Route:** `app.get('/palyazatok')`
- **Tartalom:**
  - Pályázati tapasztalatok bemutatása
  - Sikeres pályázatok timeline-ja
  - Pályázati területek (technológiai fejlesztés, képzés, környezetvédelem, stb.)
  - Pályázati szolgáltatások
  - Modern, responsive design

### 2. **Tanúsítványok Oldal** (`/tanusitvanyok`)
- **Fájl:** `views/tanusitvanyok.ejs`
- **Route:** `app.get('/tanusitvanyok')`
- **Tartalom:**
  - Interaktív tanúsítvány galéria
  - ISO 9001, SCC, EN ISO 3834-2, EN 1090-2, AD 2000-HP0, EN ISO 15614
  - Minőségpolitika bemutatása
  - Minősítési területek részletes leírása
  - Hover effektek és modern UI

## 📁 Képek Integrálása

### Tanúsítványok:
- `ISO_2022_HU.png` - ISO 9001:2015 tanúsítvány
- `eZertifikat_SCC_VAZ_2021_4007.png` - SCC munkavédelmi tanúsítvány
- `2102_H_CPR2_22_0717_Tanusitvan.png` - EN ISO 3834-2 hegesztési minőségbiztosítás
- `2102_H_RH1_22_0713_Tanusitvany.png` - EN 1090-2 acélszerkezetek
- `2102_H_RH2_22_0714_Tanusitvany.png` - AD 2000-HP0 nyomástartó berendezések
- `2102_H_RH6_22_0716_Tanusitvany.png` - EN ISO 15614 hegesztési eljárás

### Projekt Képek:
- `00f5eb8e.jpg` - Projekt 2 (Ipari csarnok, Ausztria)
- `0233010e.jpg` - Projekt 3 (Vegyipari üzem, Hollandia)
- `242ba51b.jpg` - Projekt 4 (Élelmiszeripari üzem, Magyarország)
- `42c59991.jpg` - Projekt 5 (Hídszerkezet, Csehország)
- `44ebfe0e.jpg` - Projekt 6 (Olajfinomító, Szlovákia)

### Pályázatok:
- `kep400x300.png` - Pályázatok oldal illusztráció

## 🔧 Technikai Változtatások

### Navigáció Frissítése:
- **Header:** Új menüpontok hozzáadva (Pályázatok, Tanúsítványok)
- **Footer:** Linkek frissítve az új oldalakkal

### Route-ok:
```javascript
app.get('/palyazatok', (req, res) => { ... });
app.get('/tanusitvanyok', (req, res) => { ... });
```

### Fájlok Másolása:
- `osszeskep/` → `public/images/`
- `palyazatokTartalom/` → `public/images/palyazatok/`

## 🎨 Design Elemek

### Pályázatok Oldal:
- Timeline design sikeres pályázatokhoz
- Feature card-ok pályázati területekhez
- CTA szekció kapcsolatfelvételhez
- Responsive grid layout

### Tanúsítványok Oldal:
- Interaktív tanúsítvány galéria hover effektekkel
- Minőségstatisztikák
- Minősítési kártyák érvényességi dátumokkal
- Minőségpolitika szekció ikonokkal

## 📱 Responsive Design
- Mindkét oldal teljes mértékben reszponzív
- Mobile-first approach
- Tablet és desktop optimalizáció
- Touch-friendly interakciók

## 🚀 Következő Lépések
1. Tesztelje az új oldalakat: `/palyazatok` és `/tanusitvanyok`
2. Ellenőrizze a képek betöltődését
3. Tesztelje a reszponzív designt különböző eszközökön
4. Szükség esetén finomhangolás a tartalmon

## 📞 Kapcsolat
Ha további módosításokra van szükség, vagy új funkciókat szeretne hozzáadni, jelezze!

require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const fs = require('fs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');
// const csrf = require('csrf'); // Már nem használjuk
const cookieParser = require('cookie-parser');
const crypto = require('crypto');
const session = require('express-session');
const morgan = require('morgan');
const cors = require('cors');
const os = require('os');
const { db, testConnection } = require('./database/connection');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize DOMPurify
const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);

// CSRF protection már nem használja a csrf csomagot
// const tokens = new csrf();

// Get local IP address
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
      if (interface.family === 'IPv4' && !interface.internal) {
        return interface.address;
      }
    }
  }
  return 'localhost';
}

const LOCAL_IP = getLocalIP();

// Set EJS as template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:", "http:"],
      connectSrc: ["'self'"],
      frameSrc: ["'self'", "https://www.google.com"]
    }
  } : false, // Fejlesztési módban kikapcsoljuk a CSP-t
  crossOriginOpenerPolicy: false,
  originAgentCluster: false,
  hsts: false
}));

// CORS configuration
app.use(cors({
  origin: [`http://localhost:${PORT}`, `http://${LOCAL_IP}:${PORT}`],
  credentials: true
}));

// Logging middleware
app.use(morgan('combined'));

// Custom request logging
app.use((req, res, next) => {
  const timestamp = new Date().toLocaleString('hu-HU');
  console.log(`📡 [${timestamp}] ${req.method} ${req.url} - ${req.ip}`);
  next();
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Túl sok kérés érkezett erről az IP címről, próbálja újra később.',
  standardHeaders: true,
  legacyHeaders: false,
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // limit each IP to 5 contact form submissions per hour
  message: 'Túl sok kapcsolatfelvételi üzenet érkezett. Próbálja újra 1 óra múlva.',
});

app.use(limiter);

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'maximont-secret-key-change-in-production',
  resave: false,
  saveUninitialized: true, // Változtatás: true-ra állítjuk CSRF miatt
  name: 'maximont.sid',
  cookie: {
    secure: false, // set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: 'lax' // CSRF védelem javítása
  }
}));

app.use(cookieParser());

// Body parsing middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use(bodyParser.json({ limit: '10mb' }));

// Egyszerűbb CSRF protection middleware
app.use((req, res, next) => {
  // Egyszerű token generálás session alapján
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    console.log('🔑 Új CSRF token létrehozva session-höz:', req.sessionID);
  }
  
  res.locals.csrfToken = req.session.csrfToken;
  
  // Debug információ
  if (req.method === 'POST' && req.url === '/kapcsolat') {
    console.log('🔐 CSRF middleware:', {
      sessionId: req.sessionID,
      sessionToken: req.session.csrfToken ? req.session.csrfToken.substring(0, 8) + '...' : 'nincs',
      formToken: req.body._csrf ? req.body._csrf.substring(0, 8) + '...' : 'nincs'
    });
  }
  
  next();
});

// Development-friendly headers
app.use((req, res, next) => {
  // Fejlesztési környezetben engedékenyebb beállítások
  if (process.env.NODE_ENV !== 'production') {
    res.removeHeader('Content-Security-Policy');
    res.removeHeader('Cross-Origin-Opener-Policy');
    res.removeHeader('Origin-Agent-Cluster');
    res.removeHeader('Strict-Transport-Security');
    
    // Alapvető biztonsági headerek megtartása
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    // HTTP protokoll kényszerítése fejlesztési módban
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  }
  next();
});

// HTML sanitization helper
function sanitizeHtml(dirty) {
  return DOMPurify.sanitize(dirty, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
}

// Helper function to load JSON data
const loadData = (filename) => {
  try {
    const data = fs.readFileSync(path.join(__dirname, 'data', filename), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error loading ${filename}:`, error);
    return {};
  }
};

// Routes
app.get('/', (req, res) => {
  const content = loadData('content.json');
  const projects = loadData('projects.json');
  const featuredProjects = projects.filter(project => project.kiemelt);
  
  res.render('layout', {
    template: 'index',
    content,
    featuredProjects,
    title: 'Maximont Kft. - Precizitás és megbízhatóság az ipari kivitelezésben'
  });
});

app.get('/szolgaltatasok/:slug', (req, res) => {
  const services = loadData('services.json');
  const service = services.find(s => s.slug === req.params.slug);
  
  if (!service) {
    return res.status(404).render('404', { title: 'Oldal nem található' });
  }
  
  res.render('layout', {
    template: 'szolgaltatas',
    service,
    title: `${service.title} - Maximont Kft.`
  });
});

app.get('/projektek', (req, res) => {
  const projects = loadData('projects.json');
  const category = req.query.kategoria;
  
  let filteredProjects = projects;
  if (category && category !== 'minden') {
    filteredProjects = projects.filter(project => 
      project.kategoria.toLowerCase().includes(category.toLowerCase())
    );
  }
  
  res.render('layout', {
    template: 'projektek',
    projects: filteredProjects,
    selectedCategory: category || 'minden',
    title: 'Projektek - Maximont Kft.'
  });
});

app.get('/projektek/:id', (req, res) => {
  const projects = loadData('projects.json');
  const project = projects.find(p => p.id === req.params.id);
  
  if (!project) {
    return res.status(404).render('404', { title: 'Projekt nem található' });
  }
  
  res.render('layout', {
    template: 'projekt-reszletek',
    project,
    title: `${project.nev} - Maximont Kft.`
  });
});

app.get('/rolunk', (req, res) => {
  const content = loadData('content.json');
  
  res.render('layout', {
    template: 'rolunk',
    content: content.about,
    title: 'Rólunk - Maximont Kft.'
  });
});

app.get('/jovokep', (req, res) => {
  res.render('layout', {
    template: 'jovokep',
    title: 'Jövőkép - Maximont Kft.'
  });
});

app.get('/ebkm-politika', (req, res) => {
  res.render('layout', {
    template: 'ebkm-politika',
    title: 'EBKM Politika - Maximont Kft.'
  });
});

app.get('/referenciak', (req, res) => {
  res.render('layout', {
    template: 'referenciak',
    title: 'Referenciák - Maximont Kft.'
  });
});

app.get('/karrier', (req, res) => {
  const content = loadData('content.json');
  const jobs = loadData('jobs.json');
  
  res.render('layout', {
    template: 'karrier',
    content: content.career,
    jobs,
    title: 'Karrier - Maximont Kft.'
  });
});

app.get('/palyazatok', (req, res) => {
  res.render('layout', {
    template: 'palyazatok',
    title: 'Pályázatok - Maximont Kft.'
  });
});

app.get('/tanusitvanyok', (req, res) => {
  res.render('layout', {
    template: 'tanusitvanyok',
    title: 'Tanúsítványok - Maximont Kft.'
  });
});

app.get('/adatvedelmi-tajekoztato', (req, res) => {
  res.render('layout', {
    template: 'adatvedelmi-tajekoztato',
    title: 'Adatvédelmi Tájékoztató - Maximont Kft.'
  });
});

app.get('/visszaeles-bejelentes', (req, res) => {
  res.render('layout', {
    template: 'visszaeles-bejelentes',
    title: 'Visszaélés-bejelentés - Maximont Kft.'
  });
});

app.get('/cookie-kezeles', (req, res) => {
  res.render('layout', {
    template: 'cookie-kezeles',
    title: 'Cookie Kezelés - Maximont Kft.'
  });
});

app.get('/impresszum', (req, res) => {
  res.render('layout', {
    template: 'impresszum',
    title: 'Impresszum - Maximont Kft.'
  });
});

app.get('/kapcsolat', (req, res) => {
  const content = loadData('content.json');
  
  res.render('layout', {
    template: 'kapcsolat',
    content: content.contact,
    title: 'Kapcsolat - Maximont Kft.',
    message: null
  });
});

app.post('/kapcsolat', 
  contactLimiter,
  [
    body('nev').trim().isLength({ min: 2, max: 100 }).escape().withMessage('A név 2-100 karakter között kell legyen'),
    body('cegnev').optional().trim().isLength({ max: 100 }).escape(),
    body('email').isEmail().normalizeEmail().withMessage('Érvényes email címet adjon meg'),
    body('telefon').optional().trim().isMobilePhone('hu-HU').withMessage('Érvényes telefonszámot adjon meg'),
    body('targy').isIn(['Ajánlatkérés', 'Általános érdeklődés', 'Karrier']).withMessage('Válasszon érvényes tárgyat'),
    body('uzenet').trim().isLength({ min: 10, max: 2000 }).withMessage('Az üzenet 10-2000 karakter között kell legyen')
  ],
  async (req, res) => {
  // Egyszerűbb CSRF token validation
  const token = req.body._csrf;
  console.log('🔐 CSRF ellenőrzés:', {
    formToken: token ? token.substring(0, 8) + '...' : 'nincs',
    sessionToken: req.session.csrfToken ? req.session.csrfToken.substring(0, 8) + '...' : 'nincs',
    sessionId: req.sessionID,
    match: token === req.session.csrfToken
  });
  
  if (!token || !req.session.csrfToken || token !== req.session.csrfToken) {
    console.log('❌ CSRF token érvénytelen');
    const content = loadData('content.json');
    return res.render('layout', {
      template: 'kapcsolat',
      content: content.contact,
      title: 'Kapcsolat - Maximont Kft.',
      message: { type: 'error', text: 'Biztonsági hiba történt. Kérjük, töltse újra az oldalt és próbálja újra.' }
    });
  }
  
  console.log('✅ CSRF token érvényes');

  // Validation errors check
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const content = loadData('content.json');
    return res.render('layout', {
      template: 'kapcsolat',
      content: content.contact,
      title: 'Kapcsolat - Maximont Kft.',
      message: { type: 'error', text: 'Kérjük, javítsa ki a hibákat: ' + errors.array().map(e => e.msg).join(', ') }
    });
  }

  // Sanitize input data
  const sanitizedData = {
    nev: sanitizeHtml(req.body.nev.trim()),
    cegnev: req.body.cegnev ? sanitizeHtml(req.body.cegnev.trim()) : '',
    email: req.body.email.toLowerCase().trim(),
    telefon: req.body.telefon ? sanitizeHtml(req.body.telefon.trim()) : '',
    targy: req.body.targy,
    uzenet: sanitizeHtml(req.body.uzenet.trim())
  };

  const content = loadData('content.json');
  
  try {
    // Ethereal Email teszt konfiguráció
    let transporter;
    
    if (process.env.NODE_ENV === 'production' && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      // Produkciós email beállítások
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: process.env.SMTP_PORT || 587,
        secure: false,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
    } else {
      // Ethereal teszt email
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransporter({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      console.log('📧 Ethereal teszt email fiók:', testAccount.user);
      console.log('🌐 Üzenetek megtekintése: https://ethereal.email/messages');
    }
    
    const mailOptions = {
      from: process.env.NODE_ENV === 'production' ? process.env.EMAIL_USER : 'test@ethereal.email',
      to: 'info@maximont.hu',
      subject: `Weboldal üzenet: ${sanitizedData.targy}`,
      html: `
        <h3>Új üzenet a weboldalról</h3>
        <p><strong>Név:</strong> ${sanitizedData.nev}</p>
        <p><strong>Cégnév:</strong> ${sanitizedData.cegnev || 'Nincs megadva'}</p>
        <p><strong>Email:</strong> ${sanitizedData.email}</p>
        <p><strong>Telefon:</strong> ${sanitizedData.telefon || 'Nincs megadva'}</p>
        <p><strong>Tárgy:</strong> ${sanitizedData.targy}</p>
        <p><strong>Üzenet:</strong></p>
        <p>${sanitizedData.uzenet}</p>
        <p><strong>IP cím:</strong> ${req.ip}</p>
        <p><strong>Időpont:</strong> ${new Date().toLocaleString('hu-HU')}</p>
      `
    };
    
    // Email küldés
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email elküldve:', sanitizedData.email);
    
    // Ethereal esetén az előnézeti URL logolása
    if (process.env.NODE_ENV !== 'production') {
      console.log('📧 Ethereal email előnézet:', nodemailer.getTestMessageUrl(info));
    }
    
    // Adatbázisba mentés
    try {
      const contactId = await db.insertContactSubmission({
        ...sanitizedData,
        ip_address: req.ip,
        user_agent: req.get('User-Agent')
      });
      console.log('✅ Kapcsolatfelvétel mentve az adatbázisba, ID:', contactId);
    } catch (dbError) {
      console.error('❌ Adatbázis mentési hiba:', dbError.message);
      // Folytatjuk, mert az email már elment
    }
    
    res.render('layout', {
      template: 'kapcsolat',
      content: content.contact,
      title: 'Kapcsolat - Maximont Kft.',
      message: { type: 'success', text: 'Üzenetét sikeresen elküldtük! Hamarosan felvesszük Önnel a kapcsolatot.' }
    });
    
  } catch (error) {
    console.error('Email sending error:', error);
    res.render('layout', {
      template: 'kapcsolat',
      content: content.contact,
      title: 'Kapcsolat - Maximont Kft.',
      message: { type: 'error', text: 'Hiba történt az üzenet küldése során. Kérjük, próbálja újra később.' }
    });
  }
});

// Visszaélés-bejelentés POST
app.post('/visszaeles-bejelentes', [
    body('vezetekNev').optional().trim().isLength({ max: 50 }).escape(),
    body('keresztNev').optional().trim().isLength({ max: 50 }).escape(),
    body('email').optional().isEmail().normalizeEmail(),
    body('telefon').optional().trim().isMobilePhone('hu-HU'),
    body('bejelentes').trim().isLength({ min: 10, max: 5000 }).withMessage('A bejelentés 10-5000 karakter között kell legyen')
  ],
  async (req, res) => {
  // CSRF token validation
  const token = req.body._csrf;
  if (!token || !req.session.csrfToken || token !== req.session.csrfToken) {
    console.log('❌ CSRF token érvénytelen a visszaélés-bejelentésnél');
    return res.render('layout', {
      template: 'visszaeles-bejelentes',
      title: 'Visszaélés-bejelentés - Maximont Kft.',
      message: { type: 'error', text: 'Biztonsági hiba történt. Kérjük, töltse újra az oldalt és próbálja újra.' }
    });
  }

  // Validation errors check
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('layout', {
      template: 'visszaeles-bejelentes',
      title: 'Visszaélés-bejelentés - Maximont Kft.',
      message: { type: 'error', text: 'Kérjük, javítsa ki a hibákat: ' + errors.array().map(e => e.msg).join(', ') }
    });
  }

  try {
    // Adatok mentése adatbázisba
    const bejelentesData = {
      vezetekNev: req.body.vezetekNev || null,
      keresztNev: req.body.keresztNev || null,
      email: req.body.email || null,
      telefon: req.body.telefon || null,
      bejelentes: req.body.bejelentes,
      ip_address: req.ip,
      user_agent: req.get('User-Agent')
    };

    // Adatbázisba mentés (ha elérhető)
    try {
      const insertId = await db.query(
        'INSERT INTO whistleblowing_reports (vezetekNev, keresztNev, email, telefon, bejelentes, ip_address, user_agent, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())',
        [bejelentesData.vezetekNev, bejelentesData.keresztNev, bejelentesData.email, bejelentesData.telefon, bejelentesData.bejelentes, bejelentesData.ip_address, bejelentesData.user_agent]
      );
      console.log('✅ Visszaélés-bejelentés mentve adatbázisba, ID:', insertId);
    } catch (dbError) {
      console.log('⚠️ Adatbázis nem elérhető, bejelentés logolva:', dbError.message);
    }

    // Email küldés Ethereal-lal
    try {
      // Ethereal teszt email beállítás
      let transporter;
      
      if (process.env.NODE_ENV === 'production' && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port: process.env.SMTP_PORT || 587,
          secure: false,
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        });
      } else {
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransporter({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass
          }
        });
      }

      const emailText = `
Új visszaélés-bejelentés érkezett:

Bejelentő adatok:
- Vezetéknév: ${bejelentesData.vezetekNev || 'Nem megadott'}
- Keresztnév: ${bejelentesData.keresztNev || 'Nem megadott'}
- Email: ${bejelentesData.email || 'Nem megadott'}
- Telefon: ${bejelentesData.telefon || 'Nem megadott'}

Bejelentés tartalma:
${bejelentesData.bejelentes}

Technikai adatok:
- IP cím: ${bejelentesData.ip_address}
- User Agent: ${bejelentesData.user_agent}
- Időpont: ${new Date().toLocaleString('hu-HU')}
      `;

      const info = await transporter.sendMail({
        from: process.env.NODE_ENV === 'production' ? process.env.EMAIL_USER : 'whistleblowing@ethereal.email',
        to: 'compliance@maximont.hu',
        subject: 'Új visszaélés-bejelentés - Maximont Kft.',
        text: emailText
      });
      
      console.log('✅ Visszaélés-bejelentés email elküldve');
      
      // Ethereal esetén az előnézeti URL logolása
      if (process.env.NODE_ENV !== 'production') {
        console.log('📧 Visszaélés-bejelentés email előnézet:', nodemailer.getTestMessageUrl(info));
      }
    } catch (emailError) {
      console.log('⚠️ Email küldési hiba:', emailError.message);
    }

    res.render('layout', {
      template: 'visszaeles-bejelentes',
      title: 'Visszaélés-bejelentés - Maximont Kft.',
      message: { 
        type: 'success', 
        text: 'Bejelentése sikeresen elküldve! Köszönjük, hogy jelzést tett. A bejelentést 7 napon belül visszaigazoljuk, és 30 napon belül kivizsgáljuk.' 
      }
    });

  } catch (error) {
    console.error('❌ Hiba a visszaélés-bejelentés feldolgozásában:', error);
    res.render('layout', {
      template: 'visszaeles-bejelentes',
      title: 'Visszaélés-bejelentés - Maximont Kft.',
      message: { type: 'error', text: 'Hiba történt a bejelentés küldése során. Kérjük, próbálja újra később.' }
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).render('layout', { template: '404', title: 'Oldal nem található' });
});

// Error handler
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).render('layout', { template: '500', title: 'Szerver hiba' });
});

app.listen(PORT, '0.0.0.0', async () => {
  console.log('🚀 Maximont Kft. Weboldal elindult!');
  console.log('================================');
  console.log(`📍 Lokális elérés: http://localhost:${PORT}`);
  console.log(`🌐 Hálózati elérés: http://${LOCAL_IP}:${PORT}`);
  console.log('================================');
  
  // Adatbázis kapcsolat tesztelése
  console.log('🗄️  Adatbázis kapcsolat tesztelése...');
  const dbConnected = await testConnection();
  if (dbConnected) {
    console.log('   ✅ MySQL adatbázis kapcsolat sikeres');
  } else {
    console.log('   ❌ MySQL adatbázis kapcsolat sikertelen');
    console.log('   ⚠️  A weboldal működni fog, de az űrlapok nem mentődnek');
    console.log('   💡 Adatbázis létrehozásához futtasd: npm run init-db');
  }
  
  // Email beállítások ellenőrzése
  console.log('📧 Email beállítások ellenőrzése...');
  if (process.env.NODE_ENV === 'production' && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    console.log('   ✅ Produkciós email beállítások konfigurálva');
  } else {
    console.log('   ✅ Ethereal teszt email szolgáltatás használatban');
    console.log('   📧 Fejlesztési módban minden email Ethereal-ra kerül');
    console.log('   🌐 Üzenetek megtekintése: https://ethereal.email/messages');
  }
  
  console.log('================================');
  console.log('🔒 Biztonsági funkciók:');
  if (process.env.NODE_ENV === 'production') {
    console.log('   ✅ Teljes Helmet védelem (CSP, HSTS, stb.)');
  } else {
    console.log('   ⚠️  Fejlesztési mód - CSP kikapcsolva');
    console.log('   ✅ Alapvető XSS védelem');
  }
  console.log('   ✅ Rate limiting');
  console.log('   ✅ Input sanitization');
  console.log('   ✅ CSRF token védelem');
  console.log('   ✅ Session kezelés');
  console.log('================================');
  console.log('📊 Státusz információk:');
  console.log(`   Node.js verzió: ${process.version}`);
  console.log(`   Környezet: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   PID: ${process.pid}`);
  console.log('================================');
  console.log('⚡ A szerver fut és kész a kérések fogadására!');
  console.log('   Ctrl+C a leállításhoz');
  console.log('');
});

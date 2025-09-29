// Adatbázis inicializáló script
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function initializeDatabase() {
  console.log('🗄️  Adatbázis inicializálása...');
  
  try {
    // Kapcsolódás MySQL-hez (root felhasználóval)
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: 'root', // Root felhasználó az adatbázis létrehozásához
      password: process.env.MYSQL_ROOT_PASSWORD || '', // Root jelszó
      charset: 'utf8mb4'
    });
    
    console.log('✅ MySQL kapcsolat létrehozva');
    
    // Schema fájl beolvasása
    const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // SQL utasítások szétválasztása
    const statements = schema.split(';').filter(stmt => stmt.trim().length > 0);
    
    console.log(`📝 ${statements.length} SQL utasítás végrehajtása...`);
    
    // SQL utasítások végrehajtása
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i].trim();
      if (statement) {
        try {
          await connection.execute(statement);
          console.log(`   ✅ ${i + 1}/${statements.length} utasítás végrehajtva`);
        } catch (error) {
          if (!error.message.includes('already exists')) {
            console.error(`   ❌ Hiba a ${i + 1}. utasításnál:`, error.message);
          }
        }
      }
    }
    
    await connection.end();
    console.log('🎉 Adatbázis inicializálása befejezve!');
    
  } catch (error) {
    console.error('❌ Adatbázis inicializálási hiba:', error.message);
    console.log('');
    console.log('💡 Segítség:');
    console.log('1. Ellenőrizd, hogy a MySQL szerver fut-e');
    console.log('2. Állítsd be a MYSQL_ROOT_PASSWORD környezeti változót');
    console.log('3. Vagy futtasd manuálisan: mysql -u root -p < database/schema.sql');
    process.exit(1);
  }
}

// Script futtatása ha közvetlenül hívják
if (require.main === module) {
  require('dotenv').config();
  initializeDatabase();
}

module.exports = { initializeDatabase };

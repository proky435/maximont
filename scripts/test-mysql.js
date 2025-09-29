// MySQL kapcsolat tesztelő script
require('dotenv').config();
const mysql = require('mysql2/promise');

async function testMySQL() {
  console.log('🔍 MySQL kapcsolat tesztelése...');
  console.log('================================');
  
  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    connectTimeout: 5000
  };
  
  console.log('Kapcsolódási adatok:');
  console.log(`   Host: ${config.host}`);
  console.log(`   User: ${config.user}`);
  console.log(`   Password: ${config.password ? '***' : '(üres)'}`);
  console.log('');
  
  try {
    console.log('📡 Kapcsolódás MySQL szerverhez...');
    const connection = await mysql.createConnection(config);
    
    console.log('✅ MySQL szerver kapcsolat sikeres!');
    
    // MySQL verzió lekérdezése
    const [rows] = await connection.execute('SELECT VERSION() as version');
    console.log(`   MySQL verzió: ${rows[0].version}`);
    
    // Adatbázisok listázása
    console.log('');
    console.log('📋 Elérhető adatbázisok:');
    const [databases] = await connection.execute('SHOW DATABASES');
    databases.forEach(db => {
      const dbName = Object.values(db)[0];
      if (dbName === (process.env.DB_NAME || 'maximont_website')) {
        console.log(`   ✅ ${dbName} (célAdatbázis)`);
      } else {
        console.log(`   📁 ${dbName}`);
      }
    });
    
    // Ellenőrizzük a cél adatbázist
    const targetDb = process.env.DB_NAME || 'maximont_website';
    const [targetDbResult] = await connection.execute(`SHOW DATABASES LIKE '${targetDb}'`);
    
    if (targetDbResult.length > 0) {
      console.log('');
      console.log(`✅ A '${targetDb}' adatbázis létezik!`);
      
      // Kapcsolódás a cél adatbázishoz
      await connection.changeUser({ database: targetDb });
      
      // Táblák listázása
      const [tables] = await connection.execute('SHOW TABLES');
      if (tables.length > 0) {
        console.log('📋 Táblák az adatbázisban:');
        tables.forEach(table => {
          const tableName = Object.values(table)[0];
          console.log(`   📊 ${tableName}`);
        });
      } else {
        console.log('⚠️  Az adatbázis üres (nincsenek táblák)');
        console.log('💡 Futtasd: npm run init-db');
      }
    } else {
      console.log('');
      console.log(`❌ A '${targetDb}' adatbázis nem létezik!`);
      console.log('💡 Futtasd: npm run init-db');
    }
    
    await connection.end();
    console.log('');
    console.log('🎉 MySQL teszt befejezve!');
    
  } catch (error) {
    console.error('❌ MySQL kapcsolat hiba:', error.message);
    console.log('');
    console.log('🔧 Lehetséges megoldások:');
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('1. Ellenőrizd a felhasználónevet és jelszót');
      console.log('2. Próbáld meg üres jelszóval (DB_PASSWORD=)');
      console.log('3. Vagy hozz létre új MySQL felhasználót');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('1. Indítsd el a MySQL szervert');
      console.log('2. Ellenőrizd a host címet és portot');
    } else if (error.code === 'ENOTFOUND') {
      console.log('1. Ellenőrizd a host címet');
      console.log('2. Próbáld meg: localhost vagy 127.0.0.1');
    }
    
    process.exit(1);
  }
}

testMySQL();

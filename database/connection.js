// MySQL Database Connection Configuration
const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'maximont_website',
    charset: 'utf8mb4',
    timezone: '+02:00', // Budapest timezone
    connectTimeout: 60000
    // Eltávolítjuk az elavult opciókat
    // acquireTimeout: 60000,  // Pool-specifikus opció
    // timeout: 60000,  // Elavult MySQL2-ben
    // reconnect: true  // Elavult MySQL2-ben
};

// Create connection pool for better performance
const pool = mysql.createPool({
    ...dbConfig,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    acquireTimeout: 60000  // Pool-specifikus timeout
});

// Test database connection
async function testConnection() {
    try {
        // Először próbáljunk kapcsolódni MySQL szerverhez (adatbázis nélkül)
        const testConfig = {
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            charset: 'utf8mb4',
            connectTimeout: 10000
        };
        
        const testConnection = await mysql.createConnection(testConfig);
        await testConnection.ping();
        
        // Ellenőrizzük, hogy létezik-e az adatbázis
        const dbName = process.env.DB_NAME || 'maximont_website';
        const [databases] = await testConnection.execute(`SHOW DATABASES LIKE '${dbName}'`);
        
        if (databases.length === 0) {
            console.log('⚠️  Adatbázis nem létezik, létrehozás szükséges');
            await testConnection.end();
            return false;
        }
        
        await testConnection.end();
        
        // Most próbáljunk kapcsolódni a konkrét adatbázishoz
        const connection = await pool.getConnection();
        await connection.ping();
        connection.release();
        
        console.log('✅ Database connected successfully');
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        
        if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('💡 Segítség: Ellenőrizd a MySQL felhasználónevet és jelszót a .env fájlban');
        } else if (error.code === 'ECONNREFUSED') {
            console.log('💡 Segítség: Ellenőrizd, hogy a MySQL szerver fut-e');
        }
        
        return false;
    }
}

// Database helper functions
const db = {
    // Execute query with parameters
    async query(sql, params = []) {
        try {
            const [rows] = await pool.execute(sql, params);
            return rows;
        } catch (error) {
            console.error('Database query error:', error);
            throw error;
        }
    },

    // Insert contact submission
    async insertContactSubmission(data) {
        const sql = `
            INSERT INTO contact_submissions 
            (nev, cegnev, email, telefon, targy, uzenet, ip_address, user_agent)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            data.nev,
            data.cegnev || null,
            data.email,
            data.telefon || null,
            data.targy,
            data.uzenet,
            data.ip_address || null,
            data.user_agent || null
        ];
        
        const result = await this.query(sql, params);
        return result.insertId;
    },

    // Insert job application
    async insertJobApplication(data) {
        const sql = `
            INSERT INTO job_applications 
            (job_id, job_title, nev, email, telefon, cv_filename, cv_path, cover_letter, ip_address, user_agent)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            data.job_id,
            data.job_title,
            data.nev,
            data.email,
            data.telefon || null,
            data.cv_filename || null,
            data.cv_path || null,
            data.cover_letter || null,
            data.ip_address || null,
            data.user_agent || null
        ];
        
        const result = await this.query(sql, params);
        return result.insertId;
    },

    // Insert project inquiry
    async insertProjectInquiry(data) {
        const sql = `
            INSERT INTO project_inquiries 
            (nev, cegnev, email, telefon, project_type, project_description, budget_range, timeline, location, drawings_attached, drawings_path)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            data.nev,
            data.cegnev || null,
            data.email,
            data.telefon || null,
            data.project_type,
            data.project_description,
            data.budget_range || null,
            data.timeline || null,
            data.location || null,
            data.drawings_attached || false,
            data.drawings_path || null
        ];
        
        const result = await this.query(sql, params);
        return result.insertId;
    },

    // Track page view
    async trackPageView(data) {
        const sql = `
            INSERT INTO page_views 
            (page_url, page_title, referrer, user_agent, ip_address, session_id)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        const params = [
            data.page_url,
            data.page_title || null,
            data.referrer || null,
            data.user_agent || null,
            data.ip_address || null,
            data.session_id || null
        ];
        
        await this.query(sql, params);
    },

    // Get contact submissions
    async getContactSubmissions(limit = 50, offset = 0) {
        const sql = `
            SELECT * FROM contact_submissions 
            ORDER BY created_at DESC 
            LIMIT ? OFFSET ?
        `;
        return await this.query(sql, [limit, offset]);
    },

    // Get unprocessed contact submissions
    async getUnprocessedContacts() {
        const sql = `
            SELECT * FROM contact_submissions 
            WHERE processed = FALSE 
            ORDER BY created_at DESC
        `;
        return await this.query(sql);
    },

    // Mark contact as processed
    async markContactProcessed(id, processedBy, notes = null) {
        const sql = `
            UPDATE contact_submissions 
            SET processed = TRUE, processed_at = NOW(), processed_by = ?, notes = ?
            WHERE id = ?
        `;
        await this.query(sql, [processedBy, notes, id]);
    },

    // Get project inquiries by status
    async getProjectInquiriesByStatus(status = null) {
        let sql = 'SELECT * FROM project_inquiries';
        let params = [];
        
        if (status) {
            sql += ' WHERE status = ?';
            params.push(status);
        }
        
        sql += ' ORDER BY created_at DESC';
        return await this.query(sql, params);
    },

    // Get system setting
    async getSetting(key) {
        const sql = 'SELECT setting_value, setting_type FROM system_settings WHERE setting_key = ?';
        const result = await this.query(sql, [key]);
        
        if (result.length === 0) return null;
        
        const { setting_value, setting_type } = result[0];
        
        switch (setting_type) {
            case 'boolean':
                return setting_value === 'true';
            case 'number':
                return parseFloat(setting_value);
            case 'json':
                return JSON.parse(setting_value);
            default:
                return setting_value;
        }
    },

    // Update system setting
    async updateSetting(key, value, updatedBy) {
        const sql = `
            UPDATE system_settings 
            SET setting_value = ?, updated_by = ?, updated_at = NOW()
            WHERE setting_key = ?
        `;
        await this.query(sql, [value.toString(), updatedBy, key]);
    },

    // Get analytics data
    async getAnalytics(startDate, endDate) {
        const sql = `
            SELECT 
                DATE(viewed_at) as date,
                page_url,
                COUNT(*) as views,
                COUNT(DISTINCT ip_address) as unique_visitors
            FROM page_views 
            WHERE viewed_at BETWEEN ? AND ?
            GROUP BY DATE(viewed_at), page_url
            ORDER BY date DESC, views DESC
        `;
        return await this.query(sql, [startDate, endDate]);
    },

    // Close pool connection
    async close() {
        await pool.end();
    }
};

// Ne teszteljük automatikusan a kapcsolatot modul betöltéskor
// testConnection();

module.exports = {
    db,
    testConnection,
    pool
};

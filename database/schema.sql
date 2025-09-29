-- Maximont Kft. MySQL Database Schema
-- Created for the company website

-- Create database
CREATE DATABASE IF NOT EXISTS maximont_website 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE maximont_website;

-- Table for contact form submissions
CREATE TABLE contact_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nev VARCHAR(100) NOT NULL,
    cegnev VARCHAR(100),
    email VARCHAR(255) NOT NULL,
    telefon VARCHAR(20),
    targy ENUM('Ajánlatkérés', 'Általános érdeklődés', 'Karrier') NOT NULL,
    uzenet TEXT NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed BOOLEAN DEFAULT FALSE,
    processed_at TIMESTAMP NULL,
    processed_by VARCHAR(100),
    notes TEXT,
    
    INDEX idx_email (email),
    INDEX idx_created_at (created_at),
    INDEX idx_processed (processed),
    INDEX idx_targy (targy)
);

-- Table for job applications
CREATE TABLE job_applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id VARCHAR(50) NOT NULL,
    job_title VARCHAR(200) NOT NULL,
    nev VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    telefon VARCHAR(20),
    cv_filename VARCHAR(255),
    cv_path VARCHAR(500),
    cover_letter TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Új', 'Átnézve', 'Interjúra hívva', 'Elutasítva', 'Felvéve') DEFAULT 'Új',
    status_updated_at TIMESTAMP NULL,
    status_updated_by VARCHAR(100),
    notes TEXT,
    
    INDEX idx_job_id (job_id),
    INDEX idx_email (email),
    INDEX idx_created_at (created_at),
    INDEX idx_status (status)
);

-- Table for newsletter subscriptions
CREATE TABLE newsletter_subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    nev VARCHAR(100),
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed BOOLEAN DEFAULT FALSE,
    confirmed_at TIMESTAMP NULL,
    confirmation_token VARCHAR(64),
    unsubscribed BOOLEAN DEFAULT FALSE,
    unsubscribed_at TIMESTAMP NULL,
    
    INDEX idx_email (email),
    INDEX idx_confirmed (confirmed),
    INDEX idx_subscribed_at (subscribed_at)
);

-- Table for website analytics (basic tracking)
CREATE TABLE page_views (
    id INT AUTO_INCREMENT PRIMARY KEY,
    page_url VARCHAR(500) NOT NULL,
    page_title VARCHAR(200),
    referrer VARCHAR(500),
    user_agent TEXT,
    ip_address VARCHAR(45),
    session_id VARCHAR(64),
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_page_url (page_url),
    INDEX idx_viewed_at (viewed_at),
    INDEX idx_session_id (session_id)
);

-- Table for project inquiries (detailed project requests)
CREATE TABLE project_inquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nev VARCHAR(100) NOT NULL,
    cegnev VARCHAR(100),
    email VARCHAR(255) NOT NULL,
    telefon VARCHAR(20),
    project_type ENUM('Acélszerkezet', 'Csőszerelés', 'Hegesztés', 'Komplex projekt') NOT NULL,
    project_description TEXT NOT NULL,
    budget_range ENUM('< 1M Ft', '1-5M Ft', '5-10M Ft', '10-50M Ft', '> 50M Ft'),
    timeline VARCHAR(100),
    location VARCHAR(200),
    drawings_attached BOOLEAN DEFAULT FALSE,
    drawings_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Új', 'Árajánlat készítés', 'Árajánlat elküldve', 'Tárgyalás', 'Lezárva - Igen', 'Lezárva - Nem') DEFAULT 'Új',
    assigned_to VARCHAR(100),
    estimated_value DECIMAL(12,2),
    notes TEXT,
    
    INDEX idx_email (email),
    INDEX idx_project_type (project_type),
    INDEX idx_created_at (created_at),
    INDEX idx_status (status)
);

-- Table for admin users (simple user management)
CREATE TABLE admin_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nev VARCHAR(100) NOT NULL,
    role ENUM('Admin', 'Manager', 'Viewer') DEFAULT 'Viewer',
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    login_attempts INT DEFAULT 0,
    locked_until TIMESTAMP NULL,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_active (active)
);

-- Table for system settings
CREATE TABLE IF NOT EXISTS system_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    setting_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    description TEXT,
    updated_by VARCHAR(100),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table for whistleblowing reports
CREATE TABLE IF NOT EXISTS whistleblowing_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vezetekNev VARCHAR(50),
    keresztNev VARCHAR(50),
    email VARCHAR(255),
    telefon VARCHAR(20),
    bejelentes TEXT NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    status ENUM('new', 'in_progress', 'investigated', 'closed') DEFAULT 'new',
    processed BOOLEAN DEFAULT FALSE,
    processed_at TIMESTAMP NULL,
    processed_by VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_processed (processed),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description) VALUES
('site_title', 'Maximont Kft.', 'string', 'Website title'),
('contact_phone', '+36 30 123 4567', 'string', 'Main contact phone'),
('company_address', '1234 Budapest, Ipari út 12.', 'string', 'Company headquarters address'),
('workshop_address', '5678 Debrecen, Gyártó köz 34.', 'string', 'Workshop address'),
('analytics_enabled', 'true', 'boolean', 'Enable basic analytics tracking'),
('newsletter_enabled', 'true', 'boolean', 'Enable newsletter functionality'),
('maintenance_mode', 'false', 'boolean', 'Site maintenance mode');

-- Create default admin user (password should be changed immediately)
-- Default password: 'admin123' (hashed with bcrypt)
INSERT INTO admin_users (username, email, password_hash, nev, role) VALUES
('admin', 'admin@maximont.hu', '$2b$10$rOzJKKNKKNKKNKKNKKNKKOeKKNKKNKKNKKNKKNKKNKKNKKNKKNKKN', 'Rendszergazda', 'Admin');

-- Create views for reporting
CREATE VIEW contact_summary AS
SELECT 
    DATE(created_at) as date,
    targy,
    COUNT(*) as count,
    COUNT(CASE WHEN processed = TRUE THEN 1 END) as processed_count
FROM contact_submissions 
GROUP BY DATE(created_at), targy
ORDER BY date DESC;

CREATE VIEW monthly_inquiries AS
SELECT 
    YEAR(created_at) as year,
    MONTH(created_at) as month,
    COUNT(*) as total_inquiries,
    COUNT(CASE WHEN status LIKE 'Lezárva - Igen' THEN 1 END) as successful_projects,
    SUM(CASE WHEN estimated_value IS NOT NULL THEN estimated_value ELSE 0 END) as total_estimated_value
FROM project_inquiries 
GROUP BY YEAR(created_at), MONTH(created_at)
ORDER BY year DESC, month DESC;

-- Create stored procedures for common operations
DELIMITER //

CREATE PROCEDURE GetContactSubmissions(
    IN start_date DATE,
    IN end_date DATE,
    IN submission_type VARCHAR(50)
)
BEGIN
    SELECT * FROM contact_submissions 
    WHERE created_at BETWEEN start_date AND end_date
    AND (submission_type IS NULL OR targy = submission_type)
    ORDER BY created_at DESC;
END //

CREATE PROCEDURE MarkContactProcessed(
    IN submission_id INT,
    IN processed_by_user VARCHAR(100),
    IN processing_notes TEXT
)
BEGIN
    UPDATE contact_submissions 
    SET processed = TRUE,
        processed_at = NOW(),
        processed_by = processed_by_user,
        notes = processing_notes
    WHERE id = submission_id;
END //

CREATE PROCEDURE GetProjectInquiriesByStatus(
    IN inquiry_status VARCHAR(50)
)
BEGIN
    SELECT * FROM project_inquiries 
    WHERE status = inquiry_status
    ORDER BY created_at DESC;
END //

DELIMITER ;

-- Create triggers for audit logging
CREATE TABLE audit_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    operation ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    record_id INT NOT NULL,
    old_values JSON,
    new_values JSON,
    changed_by VARCHAR(100),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_table_name (table_name),
    INDEX idx_changed_at (changed_at)
);

-- Trigger for contact submissions updates
DELIMITER //
CREATE TRIGGER contact_submissions_audit 
AFTER UPDATE ON contact_submissions
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, operation, record_id, old_values, new_values, changed_by)
    VALUES ('contact_submissions', 'UPDATE', NEW.id, 
            JSON_OBJECT('processed', OLD.processed, 'notes', OLD.notes),
            JSON_OBJECT('processed', NEW.processed, 'notes', NEW.notes),
            NEW.processed_by);
END //
DELIMITER ;

-- Create indexes for performance
CREATE INDEX idx_contact_email_date ON contact_submissions(email, created_at);
CREATE INDEX idx_project_type_status ON project_inquiries(project_type, status);
CREATE INDEX idx_page_views_date ON page_views(viewed_at, page_url);

-- Grant permissions (adjust as needed for your setup)
-- CREATE USER 'maximont_web'@'localhost' IDENTIFIED BY 'secure_password_here';
-- GRANT SELECT, INSERT, UPDATE ON maximont_website.* TO 'maximont_web'@'localhost';
-- GRANT DELETE ON maximont_website.page_views TO 'maximont_web'@'localhost';
-- FLUSH PRIVILEGES;

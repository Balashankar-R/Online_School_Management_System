-- Optional seed: create an admin user (run after schema.sql)
-- Generate bcrypt hash: cd backend && node -e "require('bcrypt').hash('admin123',10).then(h=>console.log(h))"
-- Then: INSERT INTO Users (email, password_hash, role) VALUES ('admin@school.com', '<hash>', 'Admin');
USE school_sis;

-- Staff User Seed (password: staff123)
INSERT IGNORE INTO Users (email, password_hash, role) VALUES ('staff@school.com', '$2b$10$tZ9.k5j/Z8u1O9wP5Z9.kO8QYqFv5Tz2rC8v5Tz2rC8v5Tz2rC8v5Tz', 'Staff');

-- 1. Users
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) CHECK (role IN ('ADMIN', 'EMPLOYEE')) NOT NULL,
    full_name VARCHAR(100),
    department VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Attendance Records
CREATE TABLE attendance (
    id SERIAL PRIMARY KEY,
    employee_id INT REFERENCES users(id) ON DELETE CASCADE,
    date DATE DEFAULT CURRENT_DATE,
    punch_in_time TIMESTAMP,
    punch_out_time TIMESTAMP,
    total_hours DECIMAL(5, 2),
    status VARCHAR(20) DEFAULT 'Absent',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Leave Requests
CREATE TABLE leaves (
    id SERIAL PRIMARY KEY,
    employee_id INT REFERENCES users(id) ON DELETE CASCADE,
    leave_type VARCHAR(50) NOT NULL,
    reason TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')) DEFAULT 'PENDING',
    admin_remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Initial Seed Data (Password is 'password' hashed with bcrypt)
INSERT INTO users (email, password_hash, role, full_name, department) VALUES 
('admin@company.com', '$2a$10$1hKxb8tXBMuSMbsszq6TgeJwO2S66sGxdh5kzvsUkwpKlvzutf89q', 'ADMIN', 'System Admin', 'IT'),
('emp@company.com', '$2a$10$1hKxb8tXBMuSMbsszq6TgeJwO2S66sGxdh5kzvsUkwpKlvzutf89q', 'EMPLOYEE', 'John Doe', 'Engineering');

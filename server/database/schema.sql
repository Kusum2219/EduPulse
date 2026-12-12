
CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20),
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(80),
    duration_weeks INT DEFAULT 4,
    fee NUMERIC(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS leads (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150),
    phone VARCHAR(20),
    source VARCHAR(50),
    status VARCHAR(30) DEFAULT 'New',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS enrollments (
    id SERIAL PRIMARY KEY,
    student_id INT REFERENCES students(id) ON DELETE CASCADE,
    course_id INT REFERENCES courses(id) ON DELETE CASCADE,
    progress INT DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
    status VARCHAR(30) DEFAULT 'Ongoing',
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO students (name, email, phone) VALUES
('Aarav Sharma', 'aarav@example.com', '9876543210'),
('Priya Verma', 'priya@example.com', '9876543211'),
('Rahul Singh', 'rahul@example.com', '9876543212'),
('Ananya Gupta', 'ananya@example.com', '9876543213'),
('Rohan Mehta', 'rohan@example.com', '9876543214')
ON CONFLICT (email) DO NOTHING;

INSERT INTO courses (title, category, duration_weeks, fee) VALUES
('Python for Data Science', 'Data Science', 8, 5999),
('Full Stack Web Development', 'Development', 12, 8999),
('Machine Learning Basics', 'AI/ML', 10, 7499),
('SQL and Business Analytics', 'Analytics', 6, 3999);

INSERT INTO leads (name, email, phone, source, status) VALUES
('Karan Malhotra', 'karan@example.com', '9811111111', 'Website', 'New'),
('Simran Kaur', 'simran@example.com', '9822222222', 'Referral', 'Contacted'),
('Aditya Jain', 'aditya@example.com', '9833333333', 'Instagram', 'Converted'),
('Megha Rao', 'megha@example.com', '9844444444', 'Website', 'New');

INSERT INTO enrollments (student_id, course_id, progress, status) VALUES
(1, 1, 75, 'Ongoing'),
(2, 2, 40, 'Ongoing'),
(3, 3, 100, 'Completed'),
(4, 1, 20, 'Ongoing'),
(5, 4, 60, 'Ongoing');

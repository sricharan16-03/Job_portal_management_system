
CREATE DATABASE IF NOT EXISTS jobportal_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE jobportal_db;

CREATE TABLE IF NOT EXISTS users (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100) NOT NULL,
  email           VARCHAR(255) NOT NULL UNIQUE,
  password        VARCHAR(255) NOT NULL,
  role            ENUM('STUDENT', 'EMPLOYER', 'ADMIN') NOT NULL,
  phone           VARCHAR(20),
  location        VARCHAR(100),
  bio             TEXT,
  resume_url      VARCHAR(500),
  company_name    VARCHAR(200),
  company_website VARCHAR(300),
  google_uid      VARCHAR(255),
  email_verified  TINYINT(1) DEFAULT 0,
  trust_score     INT DEFAULT 0,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS jobs (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  skills      TEXT,
  salary      VARCHAR(100),
  category    VARCHAR(100) NOT NULL,
  location    VARCHAR(100),
  latitude    DOUBLE,
  longitude   DOUBLE,
  experience  VARCHAR(50),
  active      TINYINT(1) NOT NULL DEFAULT 1,
  employer_id BIGINT NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_jobs_employer FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id   BIGINT NOT NULL,
  job_id       BIGINT NOT NULL,
  status       ENUM('APPLIED', 'SHORTLISTED', 'REJECTED') NOT NULL DEFAULT 'APPLIED',
  cover_letter TEXT,
  applied_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_applications_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_applications_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT uq_student_job UNIQUE (student_id, job_id)
);


CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_jobs_employer ON jobs(employer_id);
CREATE INDEX idx_jobs_category ON jobs(category);
CREATE INDEX idx_jobs_active ON jobs(active);
CREATE INDEX idx_jobs_created_at ON jobs(created_at DESC);
CREATE INDEX idx_applications_student ON applications(student_id);
CREATE INDEX idx_applications_job ON applications(job_id);
CREATE INDEX idx_applications_status ON applications(status);



-- 5.1 Get all active jobs
SELECT j.id, j.title, j.description, j.skills, j.salary, j.category,
       j.location, j.experience, j.active, j.created_at,
       u.id AS employer_id, u.name AS employer_name, u.company_name
FROM jobs j
INNER JOIN users u ON j.employer_id = u.id
WHERE j.active = 1
ORDER BY j.created_at DESC;

-- 5.2 Filter jobs by category, location, experience, keyword
SELECT j.id, j.title, j.description, j.skills, j.salary, j.category,
       j.location, j.experience, j.active, j.created_at,
       u.name AS employer_name, u.company_name
FROM jobs j
INNER JOIN users u ON j.employer_id = u.id
WHERE j.active = 1
  AND (? IS NULL OR j.category = ?)
  AND (? IS NULL OR LOWER(j.location) LIKE LOWER(CONCAT('%', ?, '%')))
  AND (? IS NULL OR j.experience = ?)
  AND (
    ? IS NULL OR
    LOWER(j.title) LIKE LOWER(CONCAT('%', ?, '%')) OR
    LOWER(j.description) LIKE LOWER(CONCAT('%', ?, '%'))
  )
ORDER BY j.created_at DESC;

-- 5.3 Get job by ID
SELECT j.*, u.name AS employer_name, u.company_name,
       COUNT(a.id) AS application_count
FROM jobs j
INNER JOIN users u ON j.employer_id = u.id
LEFT JOIN applications a ON a.job_id = j.id
WHERE j.id = ?
GROUP BY j.id;

-- 5.4 Get user by email
SELECT id, name, email, password, role, phone, location, bio,
       resume_url, company_name, company_website, created_at
FROM users
WHERE email = ?;

-- 5.5 Check if email already exists
SELECT COUNT(*) FROM users WHERE email = ?;

-- 5.6 Get employer job listings
SELECT j.*, COUNT(a.id) AS application_count
FROM jobs j
LEFT JOIN applications a ON a.job_id = j.id
WHERE j.employer_id = ?
GROUP BY j.id
ORDER BY j.created_at DESC;

-- 5.7 Get all applications for a student
SELECT a.id, a.status, a.cover_letter, a.applied_at,
       j.id AS job_id, j.title AS job_title,
       u.company_name
FROM applications a
INNER JOIN jobs j ON a.job_id = j.id
INNER JOIN users u ON j.employer_id = u.id
WHERE a.student_id = ?
ORDER BY a.applied_at DESC;

-- 5.8 Get all applicants for a job
SELECT a.id, a.status, a.cover_letter, a.applied_at,
       u.id AS student_id, u.name AS student_name,
       u.email AS student_email, u.resume_url
FROM applications a
INNER JOIN users u ON a.student_id = u.id
WHERE a.job_id = ?
ORDER BY a.applied_at DESC;

-- 5.9 Check if student already applied for a job
SELECT COUNT(*) FROM applications
WHERE student_id = ? AND job_id = ?;

-- 5.10 Admin: count users by role
SELECT role, COUNT(*) AS count FROM users GROUP BY role;

-- 5.11 Admin: get all users
SELECT id, name, email, role, phone, location, company_name, created_at
FROM users
ORDER BY created_at DESC;

-- 5.12 Admin: get all applications with details
SELECT a.id, a.status, a.applied_at,
       u1.name AS student_name, u1.email AS student_email,
       j.title AS job_title,
       u2.company_name
FROM applications a
INNER JOIN users u1 ON a.student_id = u1.id
INNER JOIN jobs j ON a.job_id = j.id
INNER JOIN users u2 ON j.employer_id = u2.id
ORDER BY a.applied_at DESC;


UPDATE applications SET status = 'SHORTLISTED' WHERE id = ?;
UPDATE applications SET status = 'REJECTED' WHERE id = ?;

UPDATE users
SET name = ?, phone = ?, location = ?, bio = ?
WHERE id = ?;

UPDATE users
SET resume_url = ?
WHERE id = ?;

UPDATE jobs
SET title = ?, description = ?, skills = ?, salary = ?,
    category = ?, location = ?, experience = ?
WHERE id = ? AND employer_id = ?;

UPDATE jobs
SET active = 0
WHERE id = ? AND employer_id = ?;

UPDATE users
SET company_name = ?, company_website = ?
WHERE id = ? AND role = 'EMPLOYER';


DELETE FROM jobs WHERE id = ?;
DELETE FROM applications WHERE id = ?;
DELETE FROM users WHERE id = ?;



SELECT
  SUM(CASE WHEN status = 'APPLIED' THEN 1 ELSE 0 END) AS applied,
  SUM(CASE WHEN status = 'SHORTLISTED' THEN 1 ELSE 0 END) AS shortlisted,
  SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) AS rejected,
  COUNT(*) AS total
FROM applications;

SELECT category, COUNT(*) AS job_count
FROM jobs
WHERE active = 1
GROUP BY category
ORDER BY job_count DESC;

SELECT j.id, j.title, COUNT(a.id) AS application_count
FROM jobs j
LEFT JOIN applications a ON a.job_id = j.id
GROUP BY j.id
ORDER BY application_count DESC
LIMIT 10;

SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS jobs_posted
FROM jobs
GROUP BY month
ORDER BY month DESC;

SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,
       role, COUNT(*) AS registrations
FROM users
GROUP BY month, role
ORDER BY month DESC;


CREATE OR REPLACE VIEW v_active_jobs AS
SELECT
  j.id, j.title, j.description, j.skills, j.salary,
  j.category, j.location, j.experience, j.created_at,
  u.id AS employer_id, u.name AS employer_name, u.company_name,
  COUNT(a.id) AS application_count
FROM jobs j
INNER JOIN users u ON j.employer_id = u.id
LEFT JOIN applications a ON a.job_id = j.id
WHERE j.active = 1
GROUP BY j.id;

CREATE OR REPLACE VIEW v_application_details AS
SELECT
  a.id, a.status, a.cover_letter, a.applied_at,
  u1.id AS student_id, u1.name AS student_name, u1.email AS student_email,
  u1.resume_url AS student_resume_url,
  j.id AS job_id, j.title AS job_title,
  u2.id AS employer_id, u2.company_name
FROM applications a
INNER JOIN users u1 ON a.student_id = u1.id
INNER JOIN jobs j ON a.job_id = j.id
INNER JOIN users u2 ON j.employer_id = u2.id;



INSERT INTO users (name, email, password, role, company_name) 
SELECT 'Tech Corp', 'admin@techcorp.com', '$2a$10$D8bH/pYdKx1Rj3ZgH2wJ3Oq3I5xYj8G7aZ1wD8bH/pYdKx1Rj3Zg', 'EMPLOYER', 'Tech Corp Inc.'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@techcorp.com');

INSERT INTO users (name, email, password, role, company_name)
SELECT 'Global Solutions', 'contact@globalsolutions.com', '$2a$10$D8bH/pYdKx1Rj3ZgH2wJ3Oq3I5xYj8G7aZ1wD8bH/pYdKx1Rj3Zg', 'EMPLOYER', 'Global Solutions Ltd.'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'contact@globalsolutions.com');

INSERT INTO jobs (title, description, skills, salary, category, location, experience, employer_id, active)
SELECT 'Frontend Developer', 'Looking for an experienced React developer.', 'React, JavaScript, CSS', '$80,000 - $120,000', 'Engineering', 'Remote', '2-4 years', 
  (SELECT id FROM users WHERE email = 'admin@techcorp.com' LIMIT 1), 1
WHERE NOT EXISTS (SELECT 1 FROM jobs WHERE title = 'Frontend Developer' AND location = 'Remote');

INSERT INTO jobs (title, description, skills, salary, category, location, experience, employer_id, active)
SELECT 'Backend Engineer', 'Spring Boot expert needed for scalable backend.', 'Java, Spring Boot, MySQL', '$90,000 - $130,000', 'Engineering', 'New York, NY', '3-5 years', 
  (SELECT id FROM users WHERE email = 'admin@techcorp.com' LIMIT 1), 1
WHERE NOT EXISTS (SELECT 1 FROM jobs WHERE title = 'Backend Engineer' AND location = 'New York, NY');

INSERT INTO jobs (title, description, skills, salary, category, location, experience, employer_id, active)
SELECT 'UI/UX Designer', 'Creative designer with strong portfolio.', 'Figma, Adobe XD, UI/UX', '$70,000 - $100,000', 'Design', 'San Francisco, CA', '1-3 years', 
  (SELECT id FROM users WHERE email = 'contact@globalsolutions.com' LIMIT 1), 1
WHERE NOT EXISTS (SELECT 1 FROM jobs WHERE title = 'UI/UX Designer');

INSERT INTO jobs (title, description, skills, salary, category, location, experience, employer_id, active)
SELECT 'DevOps Engineer', 'Maintain and scale our cloud infrastructure.', 'AWS, Docker, Kubernetes', '$100,000 - $150,000', 'Engineering', 'Remote', '3-5 years', 
  (SELECT id FROM users WHERE email = 'contact@globalsolutions.com' LIMIT 1), 1
WHERE NOT EXISTS (SELECT 1 FROM jobs WHERE title = 'DevOps Engineer');


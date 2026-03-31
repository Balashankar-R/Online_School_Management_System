CREATE DATABASE IF NOT EXISTS school_sis;
USE school_sis;

-- Core users and roles
CREATE TABLE IF NOT EXISTS Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('Admin','Teacher','Student','Parent','Financial Officer','IT Administrator', 'Staff') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  date_of_birth DATE,
  enrollment_date DATE,
  status ENUM('Active','Inactive','Graduated','Transferred') DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id)
);

CREATE TABLE IF NOT EXISTS Teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  hire_date DATE,
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id)
);

CREATE TABLE IF NOT EXISTS Parents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id)
);

CREATE TABLE IF NOT EXISTS ParentStudent (
  parent_id INT NOT NULL,
  student_id INT NOT NULL,
  relationship VARCHAR(50),
  PRIMARY KEY (parent_id, student_id),
  FOREIGN KEY (parent_id) REFERENCES Parents(id),
  FOREIGN KEY (student_id) REFERENCES Students(id)
);

CREATE TABLE IF NOT EXISTS Classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  grade_level VARCHAR(50),
  homeroom_teacher_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (homeroom_teacher_id) REFERENCES Teachers(id)
);

CREATE TABLE IF NOT EXISTS Subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(50) UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ClassSubjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_id INT NOT NULL,
  subject_id INT NOT NULL,
  teacher_id INT NOT NULL,
  FOREIGN KEY (class_id) REFERENCES Classes(id),
  FOREIGN KEY (subject_id) REFERENCES Subjects(id),
  FOREIGN KEY (teacher_id) REFERENCES Teachers(id)
);

CREATE TABLE IF NOT EXISTS Enrollments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  class_id INT NOT NULL,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES Students(id),
  FOREIGN KEY (class_id) REFERENCES Classes(id)
);

CREATE TABLE IF NOT EXISTS Attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  class_id INT NOT NULL,
  date DATE NOT NULL,
  status ENUM('Present','Absent','Late','Excused') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES Students(id),
  FOREIGN KEY (class_id) REFERENCES Classes(id)
);

CREATE TABLE IF NOT EXISTS Assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_id INT NOT NULL,
  subject_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  due_date DATE,
  max_marks INT NOT NULL DEFAULT 100,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES Classes(id),
  FOREIGN KEY (subject_id) REFERENCES Subjects(id)
);

CREATE TABLE IF NOT EXISTS Grades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  assignment_id INT NOT NULL,
  marks_obtained DECIMAL(5,2) NOT NULL,
  graded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES Students(id),
  FOREIGN KEY (assignment_id) REFERENCES Assignments(id)
);

CREATE TABLE IF NOT EXISTS FinancialRecords (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NULL,
  amount DECIMAL(10,2) NOT NULL,
  type ENUM('Tuition','Fee','Payment','Refund') NOT NULL,
  status ENUM('Pending','Completed','Failed') NOT NULL DEFAULT 'Pending',
  description TEXT,
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES Students(id)
);

-- Analytics tables
CREATE TABLE IF NOT EXISTS TrajectoryMetrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  momentum DECIMAL(6,3),
  stability DECIMAL(6,3),
  recovery_score DECIMAL(6,3),
  ceiling_behavior DECIMAL(6,3),
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES Students(id)
);

CREATE TABLE IF NOT EXISTS PredictabilityIndex (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  pci_score DECIMAL(6,3),
  volatility_class ENUM('Stable','Moderately Volatile','Highly Volatile'),
  analysis_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES Students(id)
);

CREATE TABLE IF NOT EXISTS SubjectInfluenceGraph (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subject_a INT NOT NULL,
  subject_b INT NOT NULL,
  correlation_strength DECIMAL(6,3),
  dependency_weight DECIMAL(6,3),
  FOREIGN KEY (subject_a) REFERENCES Subjects(id),
  FOREIGN KEY (subject_b) REFERENCES Subjects(id)
);

-- Ledger tables
CREATE TABLE IF NOT EXISTS AcademicLedger (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_type ENUM('Grade','AttendanceSummary','Certification','Promotion','Transfer', 'StudentProfileUpdate') NOT NULL,
  student_id INT NULL,
  event_data JSON NOT NULL,
  previous_hash CHAR(64),
  current_hash CHAR(64) NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES Students(id)
);

CREATE TABLE IF NOT EXISTS LedgerVerification (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ledger_id INT NOT NULL,
  verification_token CHAR(64) NOT NULL,
  verified_by VARCHAR(255),
  verified_at TIMESTAMP NULL,
  FOREIGN KEY (ledger_id) REFERENCES AcademicLedger(id)
);

-- Audit logs
CREATE TABLE IF NOT EXISTS AuditLogs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  domain VARCHAR(50) NOT NULL,
  http_method VARCHAR(10) NOT NULL,
  url VARCHAR(255) NOT NULL,
  user_id INT NULL,
  role VARCHAR(50) NULL,
  payload JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


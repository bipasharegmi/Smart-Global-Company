CREATE DATABASE IF NOT EXISTS global_smart_company
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE global_smart_company;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'board_member', 'shareholder', 'member') NOT NULL DEFAULT 'member',
  is_board_member BOOLEAN NOT NULL DEFAULT FALSE,
  is_shareholder BOOLEAN NOT NULL DEFAULT FALSE,
  status ENUM('active', 'inactive', 'pending') NOT NULL DEFAULT 'active',
  phone VARCHAR(30),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS company_info (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name_en VARCHAR(200) NOT NULL,
  name_jp VARCHAR(200),
  capital_amount BIGINT NOT NULL DEFAULT 10000000,
  currency VARCHAR(10) NOT NULL DEFAULT 'JPY',
  description TEXT,
  mission TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS monthly_contributions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  month_year VARCHAR(7) NOT NULL,
  payment_date DATE,
  status ENUM('pending', 'paid', 'overdue') NOT NULL DEFAULT 'pending',
  notes TEXT,
  recorded_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE KEY unique_user_month (user_id, month_year)
);

CREATE TABLE IF NOT EXISTS investments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  total_amount DECIMAL(15, 2) NOT NULL,
  invested_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
  status ENUM('planned', 'active', 'completed', 'cancelled') NOT NULL DEFAULT 'planned',
  target_market VARCHAR(100),
  start_date DATE,
  end_date DATE,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS investment_participants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  investment_id INT NOT NULL,
  user_id INT NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (investment_id) REFERENCES investments(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

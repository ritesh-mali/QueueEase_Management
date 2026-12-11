-- QueueEase - Smart Appointment & Queue Management System
-- Normalized MySQL 8.x Database Schema

CREATE DATABASE IF NOT EXISTS queueease
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE queueease;

CREATE TABLE IF NOT EXISTS service_centres (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    category ENUM('HOSPITAL', 'SALON', 'BANK', 'GOVERNMENT', 'OTHER') NOT NULL,
    description VARCHAR(1000) NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    opening_time TIME NOT NULL,
    closing_time TIME NOT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_centres_category (category),
    INDEX idx_centres_city (city),
    INDEX idx_centres_active (active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('CUSTOMER', 'ADMIN', 'STAFF') NOT NULL,
    assigned_centre_id BIGINT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email),
    INDEX idx_users_role (role),
    INDEX idx_users_assigned_centre (assigned_centre_id),
    CONSTRAINT fk_users_assigned_centre
        FOREIGN KEY (assigned_centre_id) REFERENCES service_centres (id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS services (
    id BIGINT NOT NULL AUTO_INCREMENT,
    service_centre_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(500) NULL,
    estimated_duration_minutes INT NOT NULL DEFAULT 15,
    max_daily_tokens INT NOT NULL DEFAULT 100,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_services_centre_name (service_centre_id, name),
    INDEX idx_services_centre (service_centre_id),
    INDEX idx_services_active (active),
    CONSTRAINT fk_services_centre
        FOREIGN KEY (service_centre_id) REFERENCES service_centres (id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS queues (
    id BIGINT NOT NULL AUTO_INCREMENT,
    service_id BIGINT NOT NULL,
    queue_date DATE NOT NULL,
    status ENUM('OPEN', 'CLOSED') NOT NULL DEFAULT 'OPEN',
    last_token_number INT NOT NULL DEFAULT 0,
    assigned_staff_id BIGINT NULL,
    opened_at DATETIME NULL,
    closed_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_queues_service_date (service_id, queue_date),
    INDEX idx_queues_date_status (queue_date, status),
    INDEX idx_queues_staff (assigned_staff_id),
    CONSTRAINT fk_queues_service
        FOREIGN KEY (service_id) REFERENCES services (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_queues_staff
        FOREIGN KEY (assigned_staff_id) REFERENCES users (id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS appointments (
    id BIGINT NOT NULL AUTO_INCREMENT,
    customer_id BIGINT NOT NULL,
    service_centre_id BIGINT NOT NULL,
    service_id BIGINT NOT NULL,
    queue_id BIGINT NOT NULL,
    appointment_date DATE NOT NULL,
    token_sequence INT NOT NULL,
    token_number VARCHAR(20) NOT NULL,
    status ENUM('WAITING', 'SERVING', 'COMPLETED', 'SKIPPED', 'CANCELLED') NOT NULL DEFAULT 'WAITING',
    active_serving_marker INT NULL,
    notes VARCHAR(500) NULL,
    booked_at DATETIME NOT NULL,
    called_at DATETIME NULL,
    completed_at DATETIME NULL,
    cancelled_at DATETIME NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_appt_queue_token_seq (queue_id, token_sequence),
    UNIQUE KEY uk_appt_queue_token_num (queue_id, token_number),
    UNIQUE KEY uk_appt_one_serving (queue_id, active_serving_marker),
    INDEX idx_appt_customer_date (customer_id, appointment_date),
    INDEX idx_appt_queue_status_seq (queue_id, status, token_sequence),
    INDEX idx_appt_centre_date (service_centre_id, appointment_date),
    CONSTRAINT fk_appt_customer
        FOREIGN KEY (customer_id) REFERENCES users (id),
    CONSTRAINT fk_appt_centre
        FOREIGN KEY (service_centre_id) REFERENCES service_centres (id),
    CONSTRAINT fk_appt_service
        FOREIGN KEY (service_id) REFERENCES services (id),
    CONSTRAINT fk_appt_queue
        FOREIGN KEY (queue_id) REFERENCES queues (id)
) ENGINE=InnoDB;

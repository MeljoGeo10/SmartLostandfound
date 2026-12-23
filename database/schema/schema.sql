-- =============================================================================
-- Smart Lost & Found - AI-Powered Item Recovery System
-- Database Schema (PostgreSQL Compatible)
-- =============================================================================

-- Drop tables if exists (in reverse dependency order)
DROP TABLE IF EXISTS recovery_records CASCADE;
DROP TABLE IF EXISTS verification_questions CASCADE;
DROP TABLE IF EXISTS claims CASCADE;
DROP TABLE IF EXISTS matches CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS items CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. USERS TABLE
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    student_staff_id VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('USER', 'STAFF', 'ADMIN')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'BANNED')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- 2. CATEGORIES TABLE
CREATE TABLE categories (
    category_id SERIAL PRIMARY KEY,
    category_name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. ITEMS TABLE
CREATE TABLE items (
    item_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    item_type VARCHAR(10) NOT NULL CHECK (item_type IN ('LOST', 'FOUND')),
    item_name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    brand VARCHAR(100),
    color VARCHAR(50) NOT NULL,
    model VARCHAR(100),
    serial_number VARCHAR(100),
    date DATE NOT NULL,
    time VARCHAR(20),
    location VARCHAR(150) NOT NULL,
    image_url TEXT,
    contact_preference VARCHAR(50) DEFAULT 'EMAIL',
    is_urgent BOOLEAN DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'REPORTED',
    -- Status lifecycle: REPORTED, UNDER_REVIEW, POSSIBLE_MATCH, MATCH_CONFIRMED, CLAIM_SUBMITTED, OWNER_IDENTIFIED, VERIFIED, CLAIMED, RETURNED, RECOVERED, CLOSED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_items_type ON items(item_type);
CREATE INDEX idx_items_category ON items(category);
CREATE INDEX idx_items_status ON items(status);
CREATE INDEX idx_items_urgent ON items(is_urgent);
CREATE INDEX idx_items_user ON items(user_id);

-- 4. VERIFICATION QUESTIONS TABLE (Hidden ownership details)
CREATE TABLE verification_questions (
    question_id SERIAL PRIMARY KEY,
    item_id INT NOT NULL REFERENCES items(item_id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_vq_item ON verification_questions(item_id);

-- 5. MATCHES TABLE
CREATE TABLE matches (
    match_id SERIAL PRIMARY KEY,
    lost_item_id INT NOT NULL REFERENCES items(item_id) ON DELETE CASCADE,
    found_item_id INT NOT NULL REFERENCES items(item_id) ON DELETE CASCADE,
    category_score NUMERIC(5,2) DEFAULT 0.00,
    text_score NUMERIC(5,2) DEFAULT 0.00,
    color_score NUMERIC(5,2) DEFAULT 0.00,
    brand_score NUMERIC(5,2) DEFAULT 0.00,
    location_score NUMERIC(5,2) DEFAULT 0.00,
    date_score NUMERIC(5,2) DEFAULT 0.00,
    image_score NUMERIC(5,2) DEFAULT 0.00,
    total_score NUMERIC(5,2) NOT NULL,
    match_level VARCHAR(20) NOT NULL CHECK (match_level IN ('Strong Match', 'Possible Match', 'Weak Match')),
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CONFIRMED', 'DISMISSED', 'CLAIMED')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_match_pair UNIQUE (lost_item_id, found_item_id)
);

CREATE INDEX idx_matches_lost ON matches(lost_item_id);
CREATE INDEX idx_matches_found ON matches(found_item_id);
CREATE INDEX idx_matches_level ON matches(match_level);

-- 6. CLAIMS TABLE
CREATE TABLE claims (
    claim_id SERIAL PRIMARY KEY,
    item_id INT NOT NULL REFERENCES items(item_id) ON DELETE CASCADE,
    claimant_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    answers_json JSONB, -- Stores claimant answers to verification questions
    verification_score NUMERIC(5,2) DEFAULT 0.00,
    verification_status VARCHAR(30) DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'PASSED', 'FAILED', 'MANUAL_REVIEW')),
    proof_image TEXT,
    comments TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'UNDER REVIEW', 'APPROVED', 'REJECTED', 'COMPLETED')),
    reviewed_by INT REFERENCES users(user_id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP,
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_claims_item ON claims(item_id);
CREATE INDEX idx_claims_claimant ON claims(claimant_id);
CREATE INDEX idx_claims_status ON claims(status);

-- 7. NOTIFICATIONS TABLE
CREATE TABLE notifications (
    notification_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'INFO',
    link_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- 8. RECOVERY RECORDS TABLE
CREATE TABLE recovery_records (
    recovery_id SERIAL PRIMARY KEY,
    item_id INT NOT NULL REFERENCES items(item_id) ON DELETE CASCADE,
    owner_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    recovered_by INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    recovery_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    handover_notes TEXT,
    location_handed_over VARCHAR(150),
    status VARCHAR(20) DEFAULT 'COMPLETED' CHECK (status IN ('COMPLETED', 'VERIFIED', 'ARCHIVED'))
);

CREATE INDEX idx_recovery_item ON recovery_records(item_id);
CREATE INDEX idx_recovery_owner ON recovery_records(owner_id);

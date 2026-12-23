const path = require('path');
const fs = require('fs');
require('dotenv').config();

let dbMode = 'sqlite';
let sqliteDb = null;
let pgPool = null;

const databaseUrl = process.env.DATABASE_URL;

if (databaseUrl && databaseUrl.startsWith('postgres')) {
  dbMode = 'postgres';
  const { Pool } = require('pg');
  pgPool = new Pool({
    connectionString: databaseUrl,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });
  console.log('🐘 Database connected via PostgreSQL Pool');
} else {
  dbMode = 'sqlite';
  const sqlite3 = require('sqlite3').verbose();
  const dataDir = path.join(__dirname, '..', '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, 'lost_and_found.db');
  sqliteDb = new sqlite3.Database(dbPath);
  console.log(`📁 Database connected via SQLite (${dbPath})`);
}

/**
 * Universal async query execution for PostgreSQL and SQLite
 */
function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    if (dbMode === 'postgres') {
      // Replace ? placeholders with $1, $2 for Postgres if present
      let pgSql = sql;
      let paramCount = 1;
      while (pgSql.includes('?')) {
        pgSql = pgSql.replace('?', `$${paramCount++}`);
      }
      pgPool.query(pgSql, params, (err, res) => {
        if (err) return reject(err);
        resolve({ rows: res.rows, rowCount: res.rowCount, insertId: res.rows[0]?.user_id || res.rows[0]?.item_id || res.rows[0]?.claim_id });
      });
    } else {
      // SQLite execution
      const trimmedSql = sql.trim().toUpperCase();
      if (trimmedSql.startsWith('SELECT') || trimmedSql.startsWith('PRAGMA') || trimmedSql.startsWith('EXPLAIN')) {
        sqliteDb.all(sql, params, (err, rows) => {
          if (err) return reject(err);
          resolve({ rows: rows || [], rowCount: rows ? rows.length : 0 });
        });
      } else {
        sqliteDb.run(sql, params, function (err) {
          if (err) return reject(err);
          resolve({ rows: [], rowCount: this.changes, insertId: this.lastID });
        });
      }
    }
  });
}

/**
 * Initialize Database tables and Seed Data if empty
 */
async function initDatabase() {
  try {
    if (dbMode === 'sqlite') {
      // Enable Foreign Keys in SQLite
      await query('PRAGMA foreign_keys = ON;');
      
      // Create Users table
      await query(`
        CREATE TABLE IF NOT EXISTS users (
          user_id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          phone TEXT NOT NULL,
          student_staff_id TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('USER', 'STAFF', 'ADMIN')),
          status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'BANNED')),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create Categories table
      await query(`
        CREATE TABLE IF NOT EXISTS categories (
          category_id INTEGER PRIMARY KEY AUTOINCREMENT,
          category_name TEXT UNIQUE NOT NULL,
          description TEXT,
          status TEXT DEFAULT 'ACTIVE',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create Items table
      await query(`
        CREATE TABLE IF NOT EXISTS items (
          item_id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          item_type TEXT NOT NULL CHECK (item_type IN ('LOST', 'FOUND')),
          item_name TEXT NOT NULL,
          category TEXT NOT NULL,
          description TEXT NOT NULL,
          brand TEXT,
          color TEXT NOT NULL,
          model TEXT,
          serial_number TEXT,
          date TEXT NOT NULL,
          time TEXT,
          location TEXT NOT NULL,
          image_url TEXT,
          contact_preference TEXT DEFAULT 'EMAIL',
          is_urgent INTEGER DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'REPORTED',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
        );
      `);

      // Create Verification Questions table
      await query(`
        CREATE TABLE IF NOT EXISTS verification_questions (
          question_id INTEGER PRIMARY KEY AUTOINCREMENT,
          item_id INTEGER NOT NULL,
          question TEXT NOT NULL,
          correct_answer TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (item_id) REFERENCES items(item_id) ON DELETE CASCADE
        );
      `);

      // Create Matches table
      await query(`
        CREATE TABLE IF NOT EXISTS matches (
          match_id INTEGER PRIMARY KEY AUTOINCREMENT,
          lost_item_id INTEGER NOT NULL,
          found_item_id INTEGER NOT NULL,
          category_score REAL DEFAULT 0.0,
          text_score REAL DEFAULT 0.0,
          color_score REAL DEFAULT 0.0,
          brand_score REAL DEFAULT 0.0,
          location_score REAL DEFAULT 0.0,
          date_score REAL DEFAULT 0.0,
          image_score REAL DEFAULT 0.0,
          total_score REAL NOT NULL,
          match_level TEXT NOT NULL,
          status TEXT DEFAULT 'ACTIVE',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(lost_item_id, found_item_id),
          FOREIGN KEY (lost_item_id) REFERENCES items(item_id) ON DELETE CASCADE,
          FOREIGN KEY (found_item_id) REFERENCES items(item_id) ON DELETE CASCADE
        );
      `);

      // Create Claims table
      await query(`
        CREATE TABLE IF NOT EXISTS claims (
          claim_id INTEGER PRIMARY KEY AUTOINCREMENT,
          item_id INTEGER NOT NULL,
          claimant_id INTEGER NOT NULL,
          answers_json TEXT,
          verification_score REAL DEFAULT 0.0,
          verification_status TEXT DEFAULT 'PENDING',
          proof_image TEXT,
          comments TEXT,
          status TEXT NOT NULL DEFAULT 'PENDING',
          reviewed_by INTEGER,
          reviewed_at DATETIME,
          admin_notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (item_id) REFERENCES items(item_id) ON DELETE CASCADE,
          FOREIGN KEY (claimant_id) REFERENCES users(user_id) ON DELETE CASCADE
        );
      `);

      // Create Notifications table
      await query(`
        CREATE TABLE IF NOT EXISTS notifications (
          notification_id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          type TEXT DEFAULT 'INFO',
          link_url TEXT,
          is_read INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
        );
      `);

      // Create Recovery Records table
      await query(`
        CREATE TABLE IF NOT EXISTS recovery_records (
          recovery_id INTEGER PRIMARY KEY AUTOINCREMENT,
          item_id INTEGER NOT NULL,
          owner_id INTEGER NOT NULL,
          recovered_by INTEGER NOT NULL,
          recovery_date DATETIME DEFAULT CURRENT_TIMESTAMP,
          handover_notes TEXT,
          location_handed_over TEXT,
          status TEXT DEFAULT 'COMPLETED',
          FOREIGN KEY (item_id) REFERENCES items(item_id) ON DELETE CASCADE,
          FOREIGN KEY (owner_id) REFERENCES users(user_id) ON DELETE CASCADE
        );
      `);

      // Seed default data if empty
      const userCount = await query('SELECT COUNT(*) as count FROM users');
      if (userCount.rows[0].count === 0) {
        console.log('🌱 Seeding default campus dataset into database...');
        await seedDatabase();
      }
    }
  } catch (err) {
    console.error('❌ Database Initialization Error:', err);
  }
}

async function seedDatabase() {
  const bcrypt = require('bcryptjs');
  const defaultPass = await bcrypt.hash('password123', 10);

  // Categories
  const categories = [
    ['Mobile Phone', 'Smartphones, iPhones, feature phones'],
    ['Laptop', 'Laptops, MacBooks, Chromebooks, notebooks'],
    ['Bag', 'Backpacks, shoulder bags, lab coats, purses'],
    ['Wallet', 'Wallets, cardholders, money clips'],
    ['ID Card', 'Student ID cards, Staff ID cards, Library passes'],
    ['Documents', 'Certificates, passports, notebooks, assignment files'],
    ['Keys', 'Room keys, vehicle keys, locker keys, keychains'],
    ['Watch', 'Smartwatches, analog watches, digital bands'],
    ['Electronics', 'Headphones, chargers, power banks, USB drives, tablets'],
    ['Books', 'Textbooks, lab manuals, novels'],
    ['Accessories', 'Glasses, umbrellas, water bottles, caps'],
    ['Other', 'Miscellaneous personal belongings']
  ];
  for (const [cName, cDesc] of categories) {
    await query('INSERT INTO categories (category_name, description, status) VALUES (?, ?, ?)', [cName, cDesc, 'ACTIVE']);
  }

  // Users (1 Admin, 2 Staff, 7 Students)
  const users = [
    ['Dr. Rajesh Sharma', 'admin@campus.edu', '+91 9876543210', 'ADM-2024-01', defaultPass, 'ADMIN'],
    ['Priya Verma', 'staff1@campus.edu', '+91 9876543211', 'STF-2023-05', defaultPass, 'STAFF'],
    ['Amit Patel', 'staff2@campus.edu', '+91 9876543212', 'STF-2023-12', defaultPass, 'STAFF'],
    ['Rohan Das', 'rohan.bca23@campus.edu', '+91 9811122233', 'BCA-2023-042', defaultPass, 'USER'],
    ['Sneha Reddy', 'sneha.bca23@campus.edu', '+91 9822233344', 'BCA-2023-089', defaultPass, 'USER'],
    ['Vikram Singh', 'vikram.mca24@campus.edu', '+91 9833344455', 'MCA-2024-015', defaultPass, 'USER'],
    ['Ananya Sen', 'ananya.bsc22@campus.edu', '+91 9844455566', 'BSC-2022-104', defaultPass, 'USER'],
    ['Karan Malhotra', 'karan.btech23@campus.edu', '+91 9855566677', 'BT-2023-210', defaultPass, 'USER'],
    ['Neha Gupta', 'neha.bcom24@campus.edu', '+91 9866677788', 'BC-2024-055', defaultPass, 'USER'],
    ['Rahul Kumar', 'rahul.bca23@campus.edu', '+91 9877788899', 'BCA-2023-112', defaultPass, 'USER']
  ];
  for (const [uName, uEmail, uPhone, uId, uHash, uRole] of users) {
    await query('INSERT INTO users (name, email, phone, student_staff_id, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [uName, uEmail, uPhone, uId, uHash, uRole, 'ACTIVE']);
  }

  // Lost items (10 items shown as samples)
  const lostItems = [
    [4, 'LOST', 'Black Apple iPhone 14 Pro', 'Mobile Phone', 'Space Black iPhone 14 Pro with a clear magsafe case. Screen lock wallpaper has a mountain photo.', 'Apple', 'Black', 'iPhone 14 Pro', 'FK10923847', '2026-09-20', '14:30', 'Central Library Reading Room 2nd Floor', '/uploads/demo_iphone14.jpg', 'PHONE', 1, 'POSSIBLE_MATCH'],
    [5, 'LOST', 'Dell XPS 13 Laptop', 'Laptop', 'Silver Dell XPS 13 laptop with stickers of GitHub and React on top lid. Kept in a grey sleeve.', 'Dell', 'Silver', 'XPS 13 9310', 'DL-992381-X', '2026-09-21', '11:15', 'Computer Lab B3', '/uploads/demo_dell_xps.jpg', 'EMAIL', 1, 'POSSIBLE_MATCH'],
    [6, 'LOST', 'Blue Nike Canvas Backpack', 'Bag', 'Navy blue Nike backpack containing BCA semester 5 lab journals, Parker pen, and blue water bottle.', 'Nike', 'Blue', 'Classic 25L', '', '2026-09-22', '16:00', 'Student Cafeteria Block A', '/uploads/demo_nike_bag.jpg', 'PHONE', 1, 'CLAIM_SUBMITTED'],
    [7, 'LOST', 'Brown Leather Wildhorn Wallet', 'Wallet', 'Dark brown leather wallet with college ID card of Ananya Sen, driver license, and emergency cash.', 'Wildhorn', 'Brown', 'Trifold Leather', '', '2026-09-18', '13:00', 'Main Auditorium Block B', '/uploads/demo_brown_wallet.jpg', 'PHONE', 1, 'RECOVERED'],
    [8, 'LOST', 'Student ID Card - Karan Malhotra', 'ID Card', 'Campus student card with roll number BT-2023-210 in a blue lanyard.', 'Campus Authority', 'Blue', '2023-2027', 'BT-2023-210', '2026-09-23', '09:45', 'Science Block Ground Floor Corridor', '/uploads/demo_id_card.jpg', 'EMAIL', 1, 'POSSIBLE_MATCH'],
    [9, 'LOST', 'Sony WH-1000XM4 Headphones', 'Electronics', 'Black over-ear noise cancelling headphones inside a hard zipper case.', 'Sony', 'Black', 'WH-1000XM4', 'SN-3392019', '2026-09-24', '15:20', 'Sports Complex Gymnasium', '/uploads/demo_sony_headphones.jpg', 'PHONE', 0, 'POSSIBLE_MATCH'],
    [10, 'LOST', 'Apple Watch Series 8', 'Watch', 'Midnight black Apple Watch Series 8 with sport band. Small scratch on right corner.', 'Apple', 'Black', 'Series 8 45mm', 'A2771-8891', '2026-09-25', '17:10', 'Basketball Court', '/uploads/demo_apple_watch.jpg', 'EMAIL', 1, 'POSSIBLE_MATCH'],
    [4, 'LOST', 'Key Ring with Hyundai Car Key', 'Keys', 'Metallic key ring with a Hyundai smart key fob and a red Marvel Deadpool keychain.', 'Hyundai', 'Silver/Red', 'Smart Fob', '', '2026-09-25', '18:30', 'Parking Lot 2 Near Gate 3', '/uploads/demo_car_keys.jpg', 'PHONE', 1, 'REPORTED'],
    [5, 'LOST', 'Data Structures and Algorithms Textbook', 'Books', 'Core Java and Data Structures book by Pearson with yellow highlighter marks on Chapter 4.', 'Pearson', 'Blue/White', '5th Edition', 'ISBN-9780134685991', '2026-09-19', '12:00', 'Library Reference Section', '/uploads/demo_dsa_book.jpg', 'EMAIL', 0, 'REPORTED'],
    [6, 'LOST', 'Ray-Ban Aviator Sunglasses', 'Accessories', 'Gold frame aviator sunglasses in a brown leather case with Ray-Ban logo.', 'Ray-Ban', 'Gold/Brown', 'RB3025', '', '2026-09-20', '10:30', 'Open Air Theatre Bench', '/uploads/demo_sunglasses.jpg', 'PHONE', 0, 'RECOVERED']
  ];

  for (const item of lostItems) {
    await query(`
      INSERT INTO items (user_id, item_type, item_name, category, description, brand, color, model, serial_number, date, time, location, image_url, contact_preference, is_urgent, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, item);
  }

  // Found items
  const foundItems = [
    [2, 'FOUND', 'Black iPhone 14 Pro Mobile', 'Mobile Phone', 'Found a black iPhone 14 Pro in a clear protective case on a desk in Central Library. Turned in to librarian desk.', 'Apple', 'Black', 'iPhone 14 Pro', '', '2026-09-20', '15:00', 'Central Library 2nd Floor', '/uploads/demo_found_iphone.jpg', 'EMAIL', 1, 'POSSIBLE_MATCH'],
    [3, 'FOUND', 'Silver Dell XPS Laptop', 'Laptop', 'Silver Dell laptop found on bench in Computer Lab B3 with GitHub and developer stickers.', 'Dell', 'Silver', 'XPS Series', '', '2026-09-21', '12:00', 'Computer Lab B3', '/uploads/demo_found_dell.jpg', 'EMAIL', 1, 'POSSIBLE_MATCH'],
    [2, 'FOUND', 'Blue Backpack with Notebooks', 'Bag', 'Navy blue Nike backpack handed in by cafeteria staff. Contains BCA textbooks and water bottle.', 'Nike', 'Blue', 'Backpack', '', '2026-09-22', '16:30', 'Student Cafeteria Block A', '/uploads/demo_found_nike_bag.jpg', 'PHONE', 1, 'CLAIM_SUBMITTED'],
    [3, 'FOUND', 'Brown Gents Wallet', 'Wallet', 'Brown leather wallet found under seats in Auditorium. Contains ID card of Ananya Sen.', 'Wildhorn', 'Brown', 'Leather Wallet', '', '2026-09-18', '14:00', 'Main Auditorium Block B', '/uploads/demo_found_brown_wallet.jpg', 'PHONE', 1, 'RETURNED'],
    [2, 'FOUND', 'Student ID Card (BT-2023-210)', 'ID Card', 'College identity card found near Science Block stairs. Name reads Karan Malhotra.', 'Campus Authority', 'Blue', 'Student ID', 'BT-2023-210', '2026-09-23', '10:15', 'Science Block Ground Floor', '/uploads/demo_found_id_card.jpg', 'EMAIL', 1, 'POSSIBLE_MATCH'],
    [3, 'FOUND', 'Black Sony Noise Cancelling Headphones', 'Electronics', 'Black Sony over-ear headphones case found in gym locker room bench.', 'Sony', 'Black', 'Over-Ear Case', '', '2026-09-24', '16:00', 'Sports Complex Gymnasium', '/uploads/demo_found_sony.jpg', 'EMAIL', 0, 'POSSIBLE_MATCH'],
    [2, 'FOUND', 'Black Smartwatch Series 8', 'Watch', 'Found a black Apple smartwatch near basketball court bleach stand.', 'Apple', 'Black', 'Smartwatch 45mm', '', '2026-09-25', '17:45', 'Basketball Court', '/uploads/demo_found_apple_watch.jpg', 'EMAIL', 1, 'POSSIBLE_MATCH'],
    [3, 'FOUND', 'Silver Fastrack Watch', 'Watch', 'Silver mesh dial watch found in Mechanical department workshop table.', 'Fastrack', 'Silver', 'Mesh Analog', '', '2026-09-21', '17:00', 'Mechanical Workshop', '/uploads/demo_found_fastrack.jpg', 'EMAIL', 0, 'FOUND'],
    [2, 'FOUND', 'Ray-Ban Sunglasses in Leather Case', 'Accessories', 'Gold aviator glasses found at open air theatre after cultural event.', 'Ray-Ban', 'Gold/Brown', 'Aviator', '', '2026-09-20', '12:00', 'Open Air Theatre Bench', '/uploads/demo_found_sunglasses.jpg', 'PHONE', 0, 'RETURNED'],
    [3, 'FOUND', 'Practical Assignment plastic file', 'Documents', 'Transparent A4 file containing BCA project paperwork marked Neha Gupta.', 'Campus Press', 'Transparent', 'Assignment File', '', '2026-09-23', '12:15', 'Lab 4 Second Floor', '/uploads/demo_found_documents.jpg', 'EMAIL', 1, 'RETURNED']
  ];

  for (const item of foundItems) {
    await query(`
      INSERT INTO items (user_id, item_type, item_name, category, description, brand, color, model, serial_number, date, time, location, image_url, contact_preference, is_urgent, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, item);
  }

  // Verification Questions
  const vqs = [
    [1, 'What is the lockscreen wallpaper photo on the phone?', 'Mountain photo / landscape'],
    [1, 'What accessory is attached to the phone?', 'Clear Magsafe case'],
    [2, 'What specific stickers are present on the laptop top lid?', 'GitHub and React stickers'],
    [3, 'What items were inside the main compartment of the bag?', 'BCA semester 5 lab journals, Parker pen, blue water bottle'],
    [4, 'What name is printed on the college ID card inside the wallet?', 'Ananya Sen'],
    [5, 'What is the roll number on the ID card?', 'BT-2023-210']
  ];
  for (const [itemId, q, a] of vqs) {
    await query('INSERT INTO verification_questions (item_id, question, correct_answer) VALUES (?, ?, ?)', [itemId, q, a]);
  }

  // Matches
  const matches = [
    [1, 11, 20.0, 32.5, 10.0, 10.0, 9.5, 4.8, 9.2, 96.0, 'Strong Match', 'ACTIVE'],
    [2, 12, 20.0, 31.0, 10.0, 10.0, 10.0, 5.0, 8.5, 94.5, 'Strong Match', 'ACTIVE'],
    [3, 13, 20.0, 29.0, 10.0, 10.0, 10.0, 5.0, 8.0, 92.0, 'Strong Match', 'ACTIVE'],
    [4, 14, 20.0, 34.0, 10.0, 10.0, 10.0, 5.0, 9.0, 98.0, 'Strong Match', 'CONFIRMED'],
    [5, 15, 20.0, 35.0, 10.0, 10.0, 9.0, 5.0, 8.8, 97.8, 'Strong Match', 'ACTIVE'],
    [6, 16, 20.0, 28.0, 10.0, 10.0, 9.0, 5.0, 7.5, 89.5, 'Possible Match', 'ACTIVE'],
    [7, 17, 20.0, 27.5, 10.0, 10.0, 10.0, 5.0, 8.0, 90.5, 'Strong Match', 'ACTIVE']
  ];

  for (const [lostId, foundId, cS, tS, colS, bS, lS, dS, iS, totS, lvl, st] of matches) {
    await query(`
      INSERT INTO matches (lost_item_id, found_item_id, category_score, text_score, color_score, brand_score, location_score, date_score, image_score, total_score, match_level, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [lostId, foundId, cS, tS, colS, bS, lS, dS, iS, totS, lvl, st]);
  }

  // Claims
  const claims = [
    [3, 6, JSON.stringify({ "1": "BCA semester 5 lab journals, Parker pen, blue water bottle" }), 95.0, 'PASSED', '/uploads/claim_proof_nike.jpg', 'My blue Nike bag left during lunch break at cafeteria.', 'UNDER REVIEW', 2, '2026-09-23 10:00:00', 'Claimant verified with student ID.'],
    [4, 7, JSON.stringify({ "1": "Ananya Sen" }), 100.0, 'PASSED', '/uploads/claim_proof_wallet.jpg', 'This is my wallet containing my student ID card.', 'APPROVED', 1, '2026-09-19 11:30:00', 'Identity confirmed by student ID match.'],
    [1, 4, JSON.stringify({ "1": "Mountain photo" }), 90.0, 'PASSED', '/uploads/claim_proof_iphone.jpg', 'Left my iPhone on the library table while studying.', 'PENDING', null, null, null]
  ];

  for (const [itemId, claimantId, ans, vScore, vStatus, proof, comm, st, revBy, revAt, notes] of claims) {
    await query(`
      INSERT INTO claims (item_id, claimant_id, answers_json, verification_score, verification_status, proof_image, comments, status, reviewed_by, reviewed_at, admin_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [itemId, claimantId, ans, vScore, vStatus, proof, comm, st, revBy, revAt, notes]);
  }

  // Notifications
  const notifications = [
    [4, 'Strong Match Detected!', 'Your lost iPhone 14 Pro matches a found item at Central Library (Match Score: 96%).', 'MATCH_ALERT', '/matches', 0],
    [5, 'Possible Match Found', 'Your lost Dell XPS 13 laptop has a potential match found in Computer Lab B3 (Match Score: 94.5%).', 'MATCH_ALERT', '/matches', 0],
    [6, 'Claim Under Review', 'Your claim for Blue Nike Canvas Backpack (Item #3) is currently under review by staff.', 'CLAIM_UPDATE', '/claims', 0],
    [7, 'Claim Approved!', 'Your claim for Brown Leather Wallet (Item #4) was approved. Collect from Security Office.', 'SUCCESS', '/claims', 1],
    [8, 'Urgent Item Match', 'Priority match found for your student ID card (Item #5) at Science Block.', 'URGENT_ALERT', '/matches', 0]
  ];

  for (const [uId, title, msg, type, link, isRead] of notifications) {
    await query(`
      INSERT INTO notifications (user_id, title, message, type, link_url, is_read)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [uId, title, msg, type, link, isRead]);
  }

  // Recovery Records
  const recoveries = [
    [4, 7, 2, 'Handed over wallet to Ananya Sen after verifying college ID card.', 'Main Gate Security Office', 'COMPLETED'],
    [10, 7, 3, 'Ray-Ban sunglasses handed over to student Ananya Sen.', 'Student Affairs Desk', 'COMPLETED']
  ];

  for (const [itemId, ownerId, recBy, notes, loc, st] of recoveries) {
    await query(`
      INSERT INTO recovery_records (item_id, owner_id, recovered_by, handover_notes, location_handed_over, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [itemId, ownerId, recBy, notes, loc, st]);
  }

  console.log('✅ Seed dataset successfully loaded into database.');
}

module.exports = {
  query,
  initDatabase,
  dbMode
};

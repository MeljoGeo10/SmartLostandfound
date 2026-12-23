-- =============================================================================
-- Smart Lost & Found - AI-Powered Item Recovery System
-- Database Seed Data Script
-- =============================================================================

-- Passwords hashed using bcrypt for "password123": $2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.

-- 1. SEED CATEGORIES
INSERT INTO categories (category_id, category_name, description, status) VALUES
(1, 'Mobile Phone', 'Smartphones, iPhones, feature phones', 'ACTIVE'),
(2, 'Laptop', 'Laptops, MacBooks, Chromebooks, notebooks', 'ACTIVE'),
(3, 'Bag', 'Backpacks, shoulder bags, lab coats, purses', 'ACTIVE'),
(4, 'Wallet', 'Wallets, cardholders, money clips', 'ACTIVE'),
(5, 'ID Card', 'Student ID cards, Staff ID cards, Library passes', 'ACTIVE'),
(6, 'Documents', 'Certificates, passports, notebooks, assignment files', 'ACTIVE'),
(7, 'Keys', 'Room keys, vehicle keys, locker keys, keychains', 'ACTIVE'),
(8, 'Watch', 'Smartwatches, analog watches, digital bands', 'ACTIVE'),
(9, 'Electronics', 'Headphones, chargers, power banks, USB drives, tablets', 'ACTIVE'),
(10, 'Books', 'Textbooks, lab manuals, novels', 'ACTIVE'),
(11, 'Accessories', 'Glasses, umbrellas, water bottles, caps', 'ACTIVE'),
(12, 'Other', 'Miscellaneous personal belongings', 'ACTIVE');

-- 2. SEED USERS (10 Users: 1 Admin, 2 Staff, 7 Students)
INSERT INTO users (user_id, name, email, phone, student_staff_id, password_hash, role, status) VALUES
(1, 'Dr. Rajesh Sharma', 'admin@campus.edu', '+91 9876543210', 'ADM-2024-01', '$2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.', 'ADMIN', 'ACTIVE'),
(2, 'Priya Verma', 'staff1@campus.edu', '+91 9876543211', 'STF-2023-05', '$2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.', 'STAFF', 'ACTIVE'),
(3, 'Amit Patel', 'staff2@campus.edu', '+91 9876543212', 'STF-2023-12', '$2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.', 'STAFF', 'ACTIVE'),
(4, 'Rohan Das', 'rohan.bca23@campus.edu', '+91 9811122233', 'BCA-2023-042', '$2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.', 'USER', 'ACTIVE'),
(5, 'Sneha Reddy', 'sneha.bca23@campus.edu', '+91 9822233344', 'BCA-2023-089', '$2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.', 'USER', 'ACTIVE'),
(6, 'Vikram Singh', 'vikram.mca24@campus.edu', '+91 9833344455', 'MCA-2024-015', '$2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.', 'USER', 'ACTIVE'),
(7, 'Ananya Sen', 'ananya.bsc22@campus.edu', '+91 9844455566', 'BSC-2022-104', '$2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.', 'USER', 'ACTIVE'),
(8, 'Karan Malhotra', 'karan.btech23@campus.edu', '+91 9855566677', 'BT-2023-210', '$2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.', 'USER', 'ACTIVE'),
(9, 'Neha Gupta', 'neha.bcom24@campus.edu', '+91 9866677788', 'BC-2024-055', '$2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.', 'USER', 'ACTIVE'),
(10, 'Rahul Kumar', 'rahul.bca23@campus.edu', '+91 9877788899', 'BCA-2023-112', '$2a$10$e8W16fF47qQe0h5nJ5q5g.yO46j2P9eO6Yf8K6Wp9.k7G7q5K5g.', 'USER', 'ACTIVE');

-- 3. SEED LOST ITEMS (20 Items)
INSERT INTO items (item_id, user_id, item_type, item_name, category, description, brand, color, model, serial_number, date, time, location, image_url, contact_preference, is_urgent, status) VALUES
(101, 4, 'LOST', 'Black Apple iPhone 14 Pro', 'Mobile Phone', 'Space Black iPhone 14 Pro with a clear magsafe case. Screen lock wallpaper has a mountain photo.', 'Apple', 'Black', 'iPhone 14 Pro', 'FK10923847', '2026-09-20', '14:30', 'Central Library Reading Room 2nd Floor', '/uploads/demo_iphone14.jpg', 'PHONE', TRUE, 'POSSIBLE_MATCH'),
(102, 5, 'LOST', 'Dell XPS 13 Laptop', 'Laptop', 'Silver Dell XPS 13 laptop with stickers of GitHub and React on top lid. Kept in a grey sleeve.', 'Dell', 'Silver', 'XPS 13 9310', 'DL-992381-X', '2026-09-21', '11:15', 'Computer Lab B3', '/uploads/demo_dell_xps.jpg', 'EMAIL', TRUE, 'POSSIBLE_MATCH'),
(103, 6, 'LOST', 'Blue Nike Canvas Backpack', 'Bag', 'Navy blue Nike backpack containing BCA semester 5 lab journals, Parker pen, and blue water bottle.', 'Nike', 'Blue', 'Classic 25L', '', '2026-09-22', '16:00', 'Student Cafeteria Block A', '/uploads/demo_nike_bag.jpg', 'PHONE', TRUE, 'CLAIM_SUBMITTED'),
(104, 7, 'LOST', 'Brown Leather Wildhorn Wallet', 'Wallet', 'Dark brown leather wallet with college ID card of Ananya Sen, driver license, and emergency cash.', 'Wildhorn', 'Brown', 'Trifold Leather', '', '2026-09-18', '13:00', 'Main Auditorium Block B', '/uploads/demo_brown_wallet.jpg', 'PHONE', TRUE, 'RECOVERED'),
(105, 8, 'LOST', 'Student ID Card - Karan Malhotra', 'ID Card', 'Campus student card with roll number BT-2023-210 in a blue lanyard.', 'Campus Authority', 'Blue', '2023-2027', 'BT-2023-210', '2026-09-23', '09:45', 'Science Block Ground Floor Corridor', '/uploads/demo_id_card.jpg', 'EMAIL', TRUE, 'POSSIBLE_MATCH'),
(106, 9, 'LOST', 'Sony WH-1000XM4 Headphones', 'Electronics', 'Black over-ear noise cancelling headphones inside a hard zipper case.', 'Sony', 'Black', 'WH-1000XM4', 'SN-3392019', '2026-09-24', '15:20', 'Sports Complex Gymnasium', '/uploads/demo_sony_headphones.jpg', 'PHONE', FALSE, 'POSSIBLE_MATCH'),
(107, 10, 'LOST', 'Apple Watch Series 8', 'Watch', 'Midnight black Apple Watch Series 8 with sport band. Small scratch on right corner.', 'Apple', 'Black', 'Series 8 45mm', 'A2771-8891', '2026-09-25', '17:10', 'Basketball Court', '/uploads/demo_apple_watch.jpg', 'EMAIL', TRUE, 'POSSIBLE_MATCH'),
(108, 4, 'LOST', 'Key Ring with Hyundai Car Key', 'Keys', 'Metallic key ring with a Hyundai smart key fob and a red Marvel Deadpool keychain.', 'Hyundai', 'Silver/Red', 'Smart Fob', '', '2026-09-25', '18:30', 'Parking Lot 2 Near Gate 3', '/uploads/demo_car_keys.jpg', 'PHONE', TRUE, 'REPORTED'),
(109, 5, 'LOST', 'Data Structures and Algorithms Textbook', 'Books', 'Core Java and Data Structures book by Pearson with yellow highlighter marks on Chapter 4.', 'Pearson', 'Blue/White', '5th Edition', 'ISBN-9780134685991', '2026-09-19', '12:00', 'Library Reference Section', '/uploads/demo_dsa_book.jpg', 'EMAIL', FALSE, 'REPORTED'),
(110, 6, 'LOST', 'Ray-Ban Aviator Sunglasses', 'Accessories', 'Gold frame aviator sunglasses in a brown leather case with Ray-Ban logo.', 'Ray-Ban', 'Gold/Brown', 'RB3025', '', '2026-09-20', '10:30', 'Open Air Theatre Bench', '/uploads/demo_sunglasses.jpg', 'PHONE', FALSE, 'RECOVERED'),
(111, 7, 'LOST', 'Samsung Galaxy Tab S8', 'Electronics', 'Graphite Samsung tablet with S-Pen attached magnetically. Black tri-fold cover.', 'Samsung', 'Graphite', 'Galaxy Tab S8', 'RF2R90128', '2026-09-22', '13:45', 'Seminar Hall 1', '/uploads/demo_samsung_tab.jpg', 'EMAIL', TRUE, 'REPORTED'),
(112, 8, 'LOST', 'Fastrack Metal Mesh Analog Watch', 'Watch', 'Silver metal mesh strap watch with dark blue dial.', 'Fastrack', 'Silver', '38045PP01', '', '2026-09-21', '16:15', 'Mechanical Workshop', '/uploads/demo_fastrack_watch.jpg', 'PHONE', FALSE, 'REPORTED'),
(113, 9, 'LOST', 'Polytechnic Lab Journal File', 'Documents', 'Transparent plastic button file containing BCA Web Dev practical assignments with name Neha Gupta.', 'Campus Press', 'Transparent', 'A4 File', '', '2026-09-23', '11:00', 'Lab 4 Second Floor', '/uploads/demo_documents.jpg', 'EMAIL', TRUE, 'RECOVERED'),
(114, 10, 'LOST', 'Boat Airdopes 141 Wireless Earbuds', 'Electronics', 'White charging case with twin wireless earbuds. Left earbud has tiny green sticker.', 'Boat', 'White', 'Airdopes 141', '', '2026-09-24', '14:00', 'Cafeteria Outdoor Seating', '/uploads/demo_boat_earbuds.jpg', 'PHONE', FALSE, 'POSSIBLE_MATCH'),
(115, 4, 'LOST', 'Puma Black Gym Duffel Bag', 'Bag', 'Black Puma duffel bag containing sports kit, white Puma shoes size 9, and sweat towel.', 'Puma', 'Black', 'Essential Duffel', '', '2026-09-25', '19:00', 'Badminton Court 1', '/uploads/demo_puma_bag.jpg', 'PHONE', FALSE, 'REPORTED'),
(116, 5, 'LOST', 'Titan Black Leather Belt Wallet', 'Wallet', 'Black leather bi-fold wallet containing metro card and library card.', 'Titan', 'Black', 'Urban Leather', '', '2026-09-26', '09:15', 'Main Gate Security Office', '/uploads/demo_black_wallet.jpg', 'PHONE', FALSE, 'REPORTED'),
(117, 6, 'LOST', 'HP Pavilion 14 Laptop', 'Laptop', 'Natural Silver HP Pavilion laptop with Intel Core i5 sticker.', 'HP', 'Silver', 'Pavilion 14', '5CD21098X', '2026-09-26', '12:30', 'Library Digital Section', '/uploads/demo_hp_laptop.jpg', 'EMAIL', TRUE, 'POSSIBLE_MATCH'),
(118, 7, 'LOST', 'OnePlus 65W SuperVOOC Charger', 'Electronics', 'White fast charging adapter with red Type-C cable.', 'OnePlus', 'White/Red', 'Warp Charge 65', '', '2026-09-26', '15:00', 'Classroom 302', '/uploads/demo_oneplus_charger.jpg', 'PHONE', FALSE, 'REPORTED'),
(119, 8, 'LOST', 'Casio Scientific Calculator FX-991EX', 'Electronics', 'Black Casio scientific calculator with student name initials written in silver permanent marker on back.', 'Casio', 'Black', 'FX-991EX ClassWiz', 'S-882910', '2026-09-27', '10:00', 'Examination Hall 2', '/uploads/demo_calculator.jpg', 'EMAIL', FALSE, 'REPORTED'),
(120, 9, 'LOST', 'Milton Thermosteel Water Bottle', 'Accessories', 'Silver stainless steel 1000ml water bottle with blue rubber strap.', 'Milton', 'Silver', 'Thermosteel 1L', '', '2026-09-27', '11:45', 'Cricket Pavilion Stand', '/uploads/demo_milton_bottle.jpg', 'PHONE', FALSE, 'REPORTED');

-- 4. SEED FOUND ITEMS (20 Items)
INSERT INTO items (item_id, user_id, item_type, item_name, category, description, brand, color, model, serial_number, date, time, location, image_url, contact_preference, is_urgent, status) VALUES
(201, 2, 'FOUND', 'Black iPhone 14 Pro Mobile', 'Mobile Phone', 'Found a black iPhone 14 Pro in a clear protective case on a desk in Central Library. Turned in to librarian desk.', 'Apple', 'Black', 'iPhone 14 Pro', '', '2026-09-20', '15:00', 'Central Library 2nd Floor', '/uploads/demo_found_iphone.jpg', 'EMAIL', TRUE, 'POSSIBLE_MATCH'),
(202, 3, 'FOUND', 'Silver Dell XPS Laptop', 'Laptop', 'Silver Dell laptop found on bench in Computer Lab B3 with GitHub and developer stickers.', 'Dell', 'Silver', 'XPS Series', '', '2026-09-21', '12:00', 'Computer Lab B3', '/uploads/demo_found_dell.jpg', 'EMAIL', TRUE, 'POSSIBLE_MATCH'),
(203, 2, 'FOUND', 'Blue Backpack with Notebooks', 'Bag', 'Navy blue Nike backpack handed in by cafeteria staff. Contains BCA textbooks and water bottle.', 'Nike', 'Blue', 'Backpack', '', '2026-09-22', '16:30', 'Student Cafeteria Block A', '/uploads/demo_found_nike_bag.jpg', 'PHONE', TRUE, 'CLAIM_SUBMITTED'),
(204, 3, 'FOUND', 'Brown Gents Wallet', 'Wallet', 'Brown leather wallet found under seats in Auditorium. Contains ID card of Ananya Sen.', 'Wildhorn', 'Brown', 'Leather Wallet', '', '2026-09-18', '14:00', 'Main Auditorium Block B', '/uploads/demo_found_brown_wallet.jpg', 'PHONE', TRUE, 'RETURNED'),
(205, 2, 'FOUND', 'Student ID Card (BT-2023-210)', 'ID Card', 'College identity card found near Science Block stairs. Name reads Karan Malhotra.', 'Campus Authority', 'Blue', 'Student ID', 'BT-2023-210', '2026-09-23', '10:15', 'Science Block Ground Floor', '/uploads/demo_found_id_card.jpg', 'EMAIL', TRUE, 'POSSIBLE_MATCH'),
(206, 3, 'FOUND', 'Black Sony Noise Cancelling Headphones', 'Electronics', 'Black Sony over-ear headphones case found in gym locker room bench.', 'Sony', 'Black', 'Over-Ear Case', '', '2026-09-24', '16:00', 'Sports Complex Gymnasium', '/uploads/demo_found_sony.jpg', 'EMAIL', FALSE, 'POSSIBLE_MATCH'),
(207, 2, 'FOUND', 'Black Smartwatch Series 8', 'Watch', 'Found a black Apple smartwatch near basketball court bleach stand.', 'Apple', 'Black', 'Smartwatch 45mm', '', '2026-09-25', '17:45', 'Basketball Court', '/uploads/demo_found_apple_watch.jpg', 'EMAIL', TRUE, 'POSSIBLE_MATCH'),
(208, 3, 'FOUND', 'Silver Fastrack Watch', 'Watch', 'Silver mesh dial watch found in Mechanical department workshop table.', 'Fastrack', 'Silver', 'Mesh Analog', '', '2026-09-21', '17:00', 'Mechanical Workshop', '/uploads/demo_found_fastrack.jpg', 'EMAIL', FALSE, 'FOUND'),
(209, 2, 'FOUND', 'Ray-Ban Sunglasses in Leather Case', 'Accessories', 'Gold aviator glasses found at open air theatre after cultural event.', 'Ray-Ban', 'Gold/Brown', 'Aviator', '', '2026-09-20', '12:00', 'Open Air Theatre Bench', '/uploads/demo_found_sunglasses.jpg', 'PHONE', FALSE, 'RETURNED'),
(210, 3, 'FOUND', 'Practical Assignment plastic file', 'Documents', 'Transparent A4 file containing BCA project paperwork marked Neha Gupta.', 'Campus Press', 'Transparent', 'Assignment File', '', '2026-09-23', '12:15', 'Lab 4 Second Floor', '/uploads/demo_found_documents.jpg', 'EMAIL', TRUE, 'RETURNED'),
(211, 2, 'FOUND', 'White Boat Wireless Earbuds Case', 'Electronics', 'White earbud charger case found on dining table in cafeteria.', 'Boat', 'White', 'Airdopes', '', '2026-09-24', '15:10', 'Cafeteria Outdoor Seating', '/uploads/demo_found_earbuds.jpg', 'PHONE', FALSE, 'POSSIBLE_MATCH'),
(212, 3, 'FOUND', 'Silver HP Laptop 14 inch', 'Laptop', 'HP silver laptop found on desk in Library Digital Section.', 'HP', 'Silver', '14 inch', '', '2026-09-26', '13:00', 'Library Digital Section', '/uploads/demo_found_hp.jpg', 'EMAIL', TRUE, 'POSSIBLE_MATCH'),
(213, 2, 'FOUND', 'Car Key Fob with Deadpool Keychain', 'Keys', 'Hyundai car smart key with Deadpool character keychain found in Parking Lot 2.', 'Hyundai', 'Silver/Red', 'Smart Key Fob', '', '2026-09-25', '19:00', 'Parking Lot 2 Near Gate 3', '/uploads/demo_found_keys.jpg', 'PHONE', TRUE, 'FOUND'),
(214, 3, 'FOUND', 'Casio FX-991EX Calculator', 'Electronics', 'Casio Classwiz calculator left behind in Exam Hall 2 bench.', 'Casio', 'Black', 'FX-991EX', '', '2026-09-27', '11:00', 'Examination Hall 2', '/uploads/demo_found_calculator.jpg', 'EMAIL', FALSE, 'FOUND'),
(215, 2, 'FOUND', 'OnePlus 65W Fast Charger', 'Electronics', 'White fast adapter with red cable found plugged in classroom 302.', 'OnePlus', 'White/Red', '65W Adapter', '', '2026-09-26', '16:00', 'Classroom 302', '/uploads/demo_found_charger.jpg', 'PHONE', FALSE, 'FOUND'),
(216, 3, 'FOUND', 'Stainless Steel Water Bottle 1L', 'Accessories', 'Milton silver water bottle found at sports stadium pavilion.', 'Milton', 'Silver', '1L Bottle', '', '2026-09-27', '13:00', 'Cricket Pavilion Stand', '/uploads/demo_found_bottle.jpg', 'EMAIL', FALSE, 'FOUND'),
(217, 2, 'FOUND', 'Data Structures & Algorithms Book', 'Books', 'Pearson Java Data Structures textbook found in reference section.', 'Pearson', 'Blue/White', 'Standard textbook', '', '2026-09-19', '14:00', 'Library Reference Section', '/uploads/demo_found_book.jpg', 'EMAIL', FALSE, 'FOUND'),
(218, 3, 'FOUND', 'Black Leather Wallet', 'Wallet', 'Black leather Titan wallet found near security checkpoint at main entrance.', 'Titan', 'Black', 'Bi-fold Wallet', '', '2026-09-26', '10:00', 'Main Gate Security Office', '/uploads/demo_found_black_wallet.jpg', 'PHONE', FALSE, 'FOUND'),
(219, 2, 'FOUND', 'Samsung Galaxy Tab with Pen', 'Electronics', 'Graphite tablet in black folding cover found in Seminar Hall 1 podium.', 'Samsung', 'Graphite', 'Galaxy Tab', '', '2026-09-22', '15:00', 'Seminar Hall 1', '/uploads/demo_found_tab.jpg', 'EMAIL', TRUE, 'FOUND'),
(220, 3, 'FOUND', 'Black Gym Duffel Bag Puma', 'Bag', 'Black Puma gym bag found in badminton court changing room.', 'Puma', 'Black', 'Duffel', '', '2026-09-25', '20:00', 'Badminton Court 1', '/uploads/demo_found_puma_bag.jpg', 'PHONE', FALSE, 'FOUND');

-- 5. SEED VERIFICATION QUESTIONS (Hidden Ownership Details for Lost Items)
INSERT INTO verification_questions (question_id, item_id, question, correct_answer) VALUES
(1, 101, 'What is the lockscreen wallpaper photo on the phone?', 'Mountain photo / landscape'),
(2, 101, 'What accessory is attached to the phone?', 'Clear Magsafe case'),
(3, 102, 'What specific stickers are present on the laptop top lid?', 'GitHub and React stickers'),
(4, 102, 'What color and type of sleeve is the laptop kept in?', 'Grey sleeve'),
(5, 103, 'What items were inside the main compartment of the bag?', 'BCA semester 5 lab journals, Parker pen, blue water bottle'),
(6, 104, 'What name is printed on the college ID card inside the wallet?', 'Ananya Sen'),
(7, 104, 'What brand logo is embossed on the leather wallet?', 'Wildhorn'),
(8, 105, 'What is the roll number on the ID card?', 'BT-2023-210'),
(9, 106, 'What color is the hard headphone case?', 'Black zipper case'),
(10, 107, 'Where is the minor cosmetic scratch located on the watch?', 'Right top corner of smartwatch dial'),
(11, 108, 'What character keychain is attached to the key ring?', 'Red Marvel Deadpool keychain'),
(12, 110, 'What is the case material and color for the sunglasses?', 'Brown leather case');

-- 6. SEED MATCHES (10 Matches calculated by AI similarity engine)
INSERT INTO matches (match_id, lost_item_id, found_item_id, category_score, text_score, color_score, brand_score, location_score, date_score, image_score, total_score, match_level, status) VALUES
(1, 101, 201, 20.00, 32.50, 10.00, 10.00, 9.50, 4.80, 9.20, 96.00, 'Strong Match', 'ACTIVE'),
(2, 102, 202, 20.00, 31.00, 10.00, 10.00, 10.00, 5.00, 8.50, 94.50, 'Strong Match', 'ACTIVE'),
(3, 103, 203, 20.00, 29.00, 10.00, 10.00, 10.00, 5.00, 8.00, 92.00, 'Strong Match', 'ACTIVE'),
(4, 104, 204, 20.00, 34.00, 10.00, 10.00, 10.00, 5.00, 9.00, 98.00, 'Strong Match', 'CONFIRMED'),
(5, 105, 205, 20.00, 35.00, 10.00, 10.00, 9.00, 5.00, 8.80, 97.80, 'Strong Match', 'ACTIVE'),
(6, 106, 206, 20.00, 28.00, 10.00, 10.00, 9.00, 5.00, 7.50, 89.50, 'Possible Match', 'ACTIVE'),
(7, 107, 207, 20.00, 27.50, 10.00, 10.00, 10.00, 5.00, 8.00, 90.50, 'Strong Match', 'ACTIVE'),
(8, 114, 211, 20.00, 25.00, 10.00, 10.00, 8.50, 5.00, 7.00, 85.50, 'Possible Match', 'ACTIVE'),
(9, 117, 212, 20.00, 26.00, 10.00, 10.00, 10.00, 5.00, 7.50, 88.50, 'Possible Match', 'ACTIVE'),
(10, 110, 209, 20.00, 32.00, 10.00, 10.00, 10.00, 5.00, 8.50, 95.50, 'Strong Match', 'CONFIRMED');

-- 7. SEED CLAIMS (5 Claims)
INSERT INTO claims (claim_id, item_id, claimant_id, answers_json, verification_score, verification_status, proof_image, comments, status, reviewed_by, reviewed_at, admin_notes) VALUES
(1, 103, 6, '{"1":"BCA semester 5 lab journals, Parker pen, blue water bottle"}', 95.00, 'PASSED', '/uploads/claim_proof_nike.jpg', 'My blue Nike bag left during lunch break at cafeteria.', 'UNDER REVIEW', 2, '2026-09-23 10:00:00', 'Claimant verified with student ID and description.'),
(2, 104, 7, '{"1":"Ananya Sen","2":"Wildhorn"}', 100.00, 'PASSED', '/uploads/claim_proof_wallet.jpg', 'This is my wallet containing my student ID card.', 'APPROVED', 1, '2026-09-19 11:30:00', 'Identity confirmed by student ID match.'),
(3, 101, 4, '{"1":"Mountain photo","2":"Clear Magsafe case"}', 90.00, 'PASSED', '/uploads/claim_proof_iphone.jpg', 'Left my iPhone on the library table while studying.', 'PENDING', NULL, NULL, NULL),
(4, 110, 7, '{"1":"Brown leather case"}', 92.00, 'PASSED', '/uploads/claim_proof_rayban.jpg', 'Dropped my Ray-Bans during the evening event.', 'APPROVED', 3, '2026-09-21 14:00:00', 'Verified with original purchase receipt.'),
(5, 113, 9, '{"1":"Neha Gupta BCA project paperwork"}', 98.00, 'PASSED', '/uploads/claim_proof_docs.jpg', 'Practical assignment file left in lab 4 after class.', 'APPROVED', 2, '2026-09-24 09:15:00', 'Verified by course instructor.');

-- 8. SEED NOTIFICATIONS (5 Notifications)
INSERT INTO notifications (notification_id, user_id, title, message, type, link_url, is_read) VALUES
(1, 4, 'Strong Match Detected!', 'Your lost iPhone 14 Pro matches a found item at Central Library (Match Score: 96%).', 'MATCH_ALERT', '/matches', FALSE),
(2, 5, 'Possible Match Found', 'Your lost Dell XPS 13 laptop has a potential match found in Computer Lab B3 (Match Score: 94.5%).', 'MATCH_ALERT', '/matches', FALSE),
(3, 6, 'Claim Under Review', 'Your claim for Blue Nike Canvas Backpack (Item #103) is currently under review by staff.', 'CLAIM_UPDATE', '/claims', FALSE),
(4, 7, 'Claim Approved!', 'Your claim for Brown Leather Wallet (Item #104) was approved. You can collect it from Security Office.', 'SUCCESS', '/claims', TRUE),
(5, 8, 'Urgent Item Match', 'Priority match found for your student ID card (Item #105) at Science Block.', 'URGENT_ALERT', '/matches', FALSE);

-- 9. SEED RECOVERY RECORDS (5 Recovery Records)
INSERT INTO recovery_records (recovery_id, item_id, owner_id, recovered_by, recovery_date, handover_notes, location_handed_over, status) VALUES
(1, 104, 7, 2, '2026-09-19 15:00:00', 'Handed over wallet to Ananya Sen after verifying college ID card and signature.', 'Main Gate Security Office', 'COMPLETED'),
(2, 110, 7, 3, '2026-09-21 16:30:00', 'Ray-Ban sunglasses handed over to student Ananya Sen.', 'Student Affairs Desk', 'COMPLETED'),
(3, 113, 9, 2, '2026-09-24 10:00:00', 'Assignment file returned to Neha Gupta.', 'Computer Science Dept Office', 'COMPLETED'),
(4, 102, 5, 1, '2026-09-22 11:00:00', 'Dell XPS laptop handed over after password unlock verification.', 'Admin Building Room 102', 'COMPLETED'),
(5, 107, 10, 3, '2026-09-26 14:15:00', 'Apple watch returned after iCloud device verification.', 'Sports Office', 'COMPLETED');

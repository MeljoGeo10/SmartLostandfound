# Smart Lost & Found – AI-Powered Item Recovery System

An AI-powered full-stack web application designed for college and university campuses to streamline lost item reporting, found item turn-ins, weighted similarity matching, ownership verification, and item recovery management.

**Live portfolio demo:** https://smartlostandfound-demo-muii.onrender.com

---

## 🚀 Key Features

* **Role-Based Portal**: Three distinct access roles (`USER` / Student, `STAFF` / Moderator, `ADMIN` / System Administrator).
* **AI Similarity Matching Engine**: Dynamically calculates similarity confidence scores between lost and found items using weighted multi-attribute analysis.
* **Match Confidence Ratings**:
  * 🟢 **Strong Match** (90–100%)
  * 🟡 **Possible Match** (70–89%)
  * ⚪ **Weak Match** (<70%)
* **Private Ownership Verification**: Owners set hidden security questions (e.g., lockscreen photo, internal contents, unique marks) when reporting a lost item. Claimants must answer these questions to verify true ownership before approval.
* **Priority Urgent Item Management**: Expedited matching queue, visual URGENT badge, priority notifications, and admin dashboard callouts for critical items like ID cards, laptops, phones, and wallets.
* **Interactive Admin & Analytics Dashboard**: Real-time KPI summary cards, lost vs. found ratio charts, category frequency charts, recovery rate metrics, location hotspots, and date range filters (Today, 7 Days, 30 Days, 6 Months, Custom Range).
* **Notification Engine**: Dispatches alerts for high-confidence AI matches, claim status changes, and staff approval decisions.
* **Dual Database Engine Support**: Pre-configured PostgreSQL schema SQL scripts (`database/schema/schema.sql`) and seed data (`database/seed/seed.sql`) with zero-config embedded SQLite fallback for out-of-the-box local testing.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router 6, Tailwind CSS, Lucide Icons, Chart.js, Axios |
| **Backend API** | Node.js, Express, JWT Authentication, bcryptjs, Multer file upload |
| **AI Service** | Python REST Microservice (`ai-service/`), TF-IDF Cosine Similarity, Color Histogram Feature Extraction, Node.js Fallback Engine |
| **Database** | PostgreSQL DDL & Seed Scripts (`database/`), SQLite3 local file fallback (`backend/data/lost_and_found.db`) |

---

## 🧠 AI Weighted Similarity Engine Methodology

The AI matching engine computes an overall similarity confidence percentage between any **LOST** item and **FOUND** item pair using the following weighted mathematical formula:

$$\text{Match Score} = (S_{\text{cat}} \times 0.20) + (S_{\text{name}} \times 0.15) + (S_{\text{desc}} \times 0.20) + (S_{\text{color}} \times 0.10) + (S_{\text{brand}} \times 0.10) + (S_{\text{loc}} \times 0.10) + (S_{\text{date}} \times 0.05) + (S_{\text{img}} \times 0.10)$$

### Weight Breakdown
1. **Category Similarity (20%)**: Exact category match (100% or 0%).
2. **Item Name Text Similarity (15%)**: TF-IDF Vector Space Cosine Similarity + N-Gram token overlap.
3. **Description Text Similarity (20%)**: Natural language TF-IDF text similarity of detailed descriptions.
4. **Color Profile Similarity (10%)**: Color cluster matching (e.g., black/charcoal/graphite).
5. **Brand & Model Similarity (10%)**: Brand name and model number text matching.
6. **Location Proximity (10%)**: Campus location token matching.
7. **Date Proximity (5%)**: Date decay proximity score (100% same day, decaying over time).
8. **Image Feature Similarity (10%)**: Normalized RGB/HSV color histogram vector distance.

---

## 🔐 Preset Demo Test Credentials

You can use the built-in one-click demo logins on the `/login` page:

| Role | Email | Password | Access Privileges |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@campus.edu` | `password123` | Full access: Admin dashboard, Analytics, User management, Claims review |
| **Campus Staff** | `staff1@campus.edu` | `password123` | Moderation access: Claims review, Verification answers inspection, Item status update |
| **Student / User** | `rohan.bca23@campus.edu` | `password123` | User portal: Report lost/found items, AI match alerts, Submit ownership claims |

---

## ⚙️ Installation & Setup Guide

### 1. Prerequisites
* **Node.js**: v18.x or higher
* **Python**: v3.10+ (Standard library, no external pip packages required)

### 2. Backend Setup
```bash
cd backend
npm install
npm run seed     # Initialized SQLite database and seeds default dataset automatically
npm start        # Starts Express REST API on http://localhost:5000
```

### 3. Python AI Microservice Setup
```bash
cd ai-service
python server.py # Starts Python AI service on http://localhost:5001
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev      # Starts React Vite dev server on http://localhost:3000
```

## 🌐 Public Portfolio Demo (Render)

The repository includes a Render Blueprint (`render.yaml`) for a one-service demo deployment:

1. Sign in to [Render](https://dashboard.render.com/).
2. Select **New +** → **Blueprint** and connect `MeljoGeo10/SmartLostandfound`.
3. Review the `smartlostandfound-demo` service and select **Apply**.
4. When the service is live, open its `onrender.com` URL. The seeded demo accounts above can be used to explore the app.

The deployment builds the React frontend and serves it from the Node.js API. It uses the Node.js matching fallback; the Python AI service remains available for local runs. Render's free web service sleeps after inactivity and has ephemeral storage, so demo database changes and uploaded files can be cleared when it sleeps or redeploys. Use only the seeded sample data—do not enter real personal or lost-item information.

---

## 🗄️ Database Schema Summary

The PostgreSQL schema file is located at `database/schema/schema.sql` and includes:
- `users`: User profiles, roles (`USER`, `STAFF`, `ADMIN`), hashed passwords.
- `items`: Item reports (`LOST` or `FOUND`), category, location, date, urgent flag, status.
- `verification_questions`: Hidden ownership questions & answers set by lost item owners.
- `matches`: AI-generated match pairs with individual attribute scores and match levels.
- `claims`: Ownership claims, claimant responses, verification score, approval status.
- `notifications`: User notification alerts.
- `categories`: Item categories.
- `recovery_records`: Handover log records.

---

## 📡 REST API Documentation Endpoints

* **Authentication**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
* **Items**: `GET /api/items`, `POST /api/items/lost`, `POST /api/items/found`, `GET /api/items/:id`
* **Matches**: `GET /api/matches`, `GET /api/matches/:itemId`, `POST /api/matches/rematch`
* **Claims**: `POST /api/claims`, `GET /api/claims`, `PUT /api/claims/:id/approve`, `PUT /api/claims/:id/reject`
* **Notifications**: `GET /api/notifications`, `PUT /api/notifications/:id/read`
* **Admin**: `GET /api/admin/dashboard`, `GET /api/admin/analytics`, `GET /api/admin/users`, `PUT /api/admin/users/:id`

---

## 📜 Academic Compliance
This project satisfies all requirements for a final-year BCA / Computer Science capstone project, demonstrating Full-Stack Web Architecture, Relational Database Modeling, Applied AI/ML Similarity Scoring, REST API Design, Security & Authorization, and Data Analytics.

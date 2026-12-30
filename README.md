<div align="center">

# Smart Attendance Portal

**A full-stack, role-based academic attendance management system with automated late-cascade rules, condonation fee analytics, and per-period audit tracking.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-000000?logo=vercel&logoColor=white)

</div>

---

## Overview

> **Smart Attendance Portal** streamlines classroom attendance and student eligibility tracking across three role-guarded dashboards (**Admin**, **Teacher**, and **Student**). Built for zero-cost serverless deployment on **Vercel** and **MongoDB Atlas**, it automates half-day and full-day late penalties, tracks subject and faculty attribution per period, and calculates real-time condonation fee brackets.

---

## Architecture

- **Front-End** — React 18 + Vite + Tailwind CSS v4 + `lucide-react` dark-glassmorphic SPA
- **Back-End** — Node.js + Express REST API with JWT authentication (`jsonwebtoken`, `bcryptjs`) and Vercel Serverless Function config (`vercel.json`)
- **DataBase** — MongoDB Atlas + Mongoose models (`Teacher`, `Student`, `Attendance`), serverless connection caching (`db.js`), and idempotent database seeder (`seed.js`)

```text
Attendance_Portal/
├── Front-End/
│   ├── src/
│   │   ├── components/       # Login, Admin, Teacher, and Student dashboards
│   │   ├── context/          # Shared auth, API client, and portal state
│   │   ├── App.jsx           # Role-based view router
│   │   └── main.jsx          # Application entry point
│   ├── .env.example
│   └── package.json
├── Back-End/
│   ├── middleware/auth.js    # JWT verification and role guards
│   ├── routes/               # Auth, admin, teacher, and student endpoints
│   ├── models/               # Isolated Mongoose schemas for serverless runtime
│   ├── db.js                 # Cached MongoDB connection
│   ├── index.js              # Express app entry point
│   ├── vercel.json           # Vercel serverless routing config
│   └── package.json
├── DataBase/
│   ├── models/               # Shared Mongoose model definitions
│   ├── db.js                 # Cached MongoDB connection
│   ├── seed.js               # Faculty, subject, and student roster seeder
│   └── package.json
│
└──.gitignore
└── LICENSE.md                # MIT LICENSE
└── README.md
```

---

## Key Features

### Admin Dashboard
- **Faculty & Student Management:** Create and delete teacher and student accounts with instant database sync.
- **Role & Subject Assignment:** Configure faculty roles, default semesters (`ODD` / `EVEN`), and default subjects.
- **Cascading Cleanup:** Removing a student cleanly purges their entries across existing attendance records.

### Teacher Dashboard
- **Auto-Selected Subject & Semester:** Automatically loads the logged-in teacher's assigned semester and subject, with a quick-switch dropdown to mark attendance for any subject across Semester 1 or Semester 2.
- **3-State Period Marking:** Record **Present**, **Late**, or **Absent** across Periods `1`–`5` with bulk-action shortcuts and live summary counts.
- **Automated Late Cascade:**
  - Marking **Late** in **Period 1** automatically marks **Periods 2 & 3 as Absent** (morning half-day absent).
  - Marking **Late** in **Period 4** automatically marks **Period 5 as Absent** (afternoon half-day absent).
- **Edit & Audit:** Reload previously saved date/period records anytime to inspect or update entries.

### Student Dashboard
- **Effective Attendance Gauge:** Real-time circular and linear progress indicators reflecting working days, half-day credits, and cumulative late penalties.
- **Dedicated Late Attendance Card:** Tracks total late marks, same-day double lates, separate-day lates, and live progress toward the `3 separate lates = 1 full day absent` penalty.
- **Condonation Fee Alert Banner:** Automatically evaluates examination eligibility and displays the exact condonation fee bracket.
- **Daily Period Audit Drawer:** Expand any date row (`P1`–`P5`) to inspect period status, **subject name**, **marking teacher**, and auto-cascade indicators.
- **Semester-Wise View:** Compare attendance performance and condonation standing across `ODD 2026-2027` (Sem 1) and `EVEN 2026-2027` (Sem 2).

---

## Attendance & Condonation Rules

### Late-to-Absent Calculation Engine
| Condition | Attendance Impact |
| --- | --- |
| **Period 1 Late** | Cascades **Periods 2 & 3 → Absent** (`0.5` day present / `0.5` day absent) |
| **Period 4 Late** | Cascades **Period 5 → Absent** (`0.5` day present / `0.5` day absent) |
| **2+ Lates on the Same Day** | Counts as **1.0 Full Day Absent** (`0.0` present credit) |
| **3 Lates Across 3 Separate Days** | Deducts **1.0 Extra Full Day Absent** from effective present days |

### Condonation Fee Tiers
| Effective Attendance | Standing | Condonation Fee |
| --- | --- | --- |
| **75.0% and above** | Safe / Eligible for Exams | **₹0** |
| **70.0% – 74.9%** | Danger Zone — Tier 1 | **₹1,000** |
| **65.0% – 69.9%** | Critical Zone — Tier 2 | **₹1,500** |
| **60.0% – 64.9%** | Severe Zone — Tier 3 | **₹2,000** |
| **Below 60.0%** | Detention Risk | **Not Eligible (Contact HOD)** |

---

## API Reference

Protected routes require the header `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Verify API & database health |
| `POST` | `/api/auth/login` | Public | Authenticate as Admin, Teacher, or Student |
| `GET` | `/api/auth/teachers` | Public | Fetch ordered faculty list for login selector |
| `GET` | `/api/admin/users` | Admin | Retrieve all registered teachers and students |
| `POST` | `/api/admin/teachers` | Admin | Create a teacher with role, subject, and semester |
| `DELETE` | `/api/admin/teachers/:id` | Admin | Delete a teacher account |
| `POST` | `/api/admin/students` | Admin | Create a student account |
| `DELETE` | `/api/admin/students/:id` | Admin | Delete a student and clean attendance entries |
| `GET` | `/api/teacher/students` | Teacher | Load student roster |
| `GET` | `/api/teacher/attendance` | Teacher | Load saved attendance by `date` and `period` |
| `POST` | `/api/teacher/attendance` | Teacher | Submit attendance with subject attribution & late cascade |
| `GET` | `/api/student/summary` | Student | Get attendance analytics, daily period audit, and semester breakdown |

---

## Environment Variables

### `Back-End/.env`
Copy `Back-End/.env.example` to `Back-End/.env` and configure:
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Long random secret key for signing JWTs
- `ADMIN_PASSWORD` — Admin portal login password
- `PORT` — Local API server port (default `5000`)

### `Front-End/.env`
Copy `Front-End/.env.example` to `Front-End/.env` and configure:
- `VITE_API_URL` — Back-End API base URL (e.g., `http://localhost:5000` or your deployed Vercel API URL)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm --prefix DataBase install
   npm --prefix Back-End install
   npm --prefix Front-End install
   ```

2. **Seed MongoDB Atlas** (after configuring `Back-End/.env`):
   ```bash
   node DataBase/seed.js
   ```

3. **Start the Back-End API:**
   ```bash
   npm --prefix Back-End run dev
   ```

4. **Start the Front-End dev server:**
   ```bash
   npm --prefix Front-End run dev
   ```

## Production Build & Deployment

> Build the production frontend bundle:
```bash
npm --prefix Front-End run build
```

- **Source Code:** Push clean source files to GitHub after verifying `.gitignore` excludes `node_modules/`, build artifacts, `.env` files, and `private keys` like `API Keys`. 
- **DataBase:** Host on a **MongoDB Atlas M0** cluster, allow network access (`0.0.0.0/0` for Vercel serverless functions), and initialize collections using `node DataBase/seed.js`. 
- **Back-End:** Deploy `Back-End/` to **Vercel** using `Back-End/vercel.json` and configure `MONGODB_URI`, `JWT_SECRET`, and `ADMIN_PASSWORD` in Vercel Environment Variables. 
- **Front-End:** Deploy `Front-End/` to **Vercel** with `VITE_API_URL` pointing to your live Back-End deployment URL. 
- **Live Portal:** Production build is live and ready to explore — [Launch Live App ↗](https://bhc-ams.vercel.app/)

---

## 📄 License

This project is released under the **Apache License 2.0**,

- ✔ You can use it
- ✔ You can modify it
- ✔ You can share it
- ✔ You can contribute
- ✔ Patent use is protected
- ℹ State any changes you make

---

## 👨‍💻 Author

**Vinaal R**

<p align="left">
  <a href="https://vinaalr.netlify.app/">
    <img src="https://img.shields.io/badge/View_Portfolio-111827?style=for-the-badge&logo=netlify&logoColor=00C7B7" alt="View Portfolio"/>
  </a>
  <a href="https://darkxzz.netlify.app/">
    <img src="https://img.shields.io/badge/Explore_Linktree-111827?style=for-the-badge&logo=linktree&logoColor=43E55E" alt="Explore Linktree"/>
  </a>
  <a href="https://www.linkedin.com/in/vinaal/">
    <img src="https://img.shields.io/badge/Connect_on_LinkedIn-111827?style=for-the-badge&logo=linkedin&logoColor=0A66C2" alt="Connect on LinkedIn"/>
  </a>
  <a href="https://github.com/Dark-Vinaal">
    <img src="https://img.shields.io/badge/Open_GitHub_Profile-111827?style=for-the-badge&logo=github&logoColor=A855F7" alt="Follow Me On GitHub Profile"/>
  </a>
</p>

---

> ⭐ *If you found this project useful, consider giving it a star and sharing it with fellow developers!*

---

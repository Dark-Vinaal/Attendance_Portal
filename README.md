# Smart Attendance Portal

A full-stack, role-based **Smart Attendance Portal** with dedicated dashboards for **Admin**, **Teachers**, and **Students**.

## Architecture

- `Front-End/` — React 18 + Vite + Tailwind CSS v4 + `lucide-react` SPA
- `Back-End/` — Node.js + Express REST API with JWT authentication (`jsonwebtoken`, `bcryptjs`) and Vercel Serverless Function config (`vercel.json`)
- `DataBase/` — MongoDB Atlas + Mongoose models (`Teacher`, `Student`, `Attendance`), serverless connection caching (`db.js`), and seed script (`seed.js`)

## Environment Variables

### `Back-End/.env`
Copy `Back-End/.env.example` to `Back-End/.env` and configure:
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Secret key for signing JWTs
- `ADMIN_PASSWORD` — Admin login password (default: `adminbhc`)
- `PORT` — Local API port (default: `5000`)

### `Front-End/.env`
Copy `Front-End/.env.example` to `Front-End/.env` and configure:
- `VITE_API_URL` — Back-End API base URL (default: `http://localhost:5000`)

## Local Setup

1. Install dependencies:
   ```bash
   npm --prefix DataBase install
   npm --prefix Back-End install
   npm --prefix Front-End install
   ```
2. Seed MongoDB Atlas (after setting `MONGODB_URI` in `Back-End/.env`):
   ```bash
   node DataBase/seed.js
   ```
3. Start the Back-End API:
   ```bash
   npm --prefix Back-End run dev
   ```
4. Start the Front-End dev server:
   ```bash
   npm --prefix Front-End run dev
   ```

# Church Management System (Rubavu)

A React + Tailwind CSS web application for managing church members, donations, events, and reports.

## Features Implemented

- Authentication (demo login with username/password)
- Members CRUD
- Donations CRUD and total tracking
- Events CRUD
- Reports:
  - Member donation summary
  - Event schedule status (upcoming/completed)
- MySQL database integration through `server.js` (Express API)

## Database Schema (`church_db`)

The SQL script is provided in `database/church_db.sql` with these tables:

- `users`
- `members`
- `donations` (FK to `members`)
- `events`

## Backend Setup

1. Create `.env` from `.env.example`
2. Set your MySQL credentials in `.env`
3. Run SQL script in `database/church_db.sql`

```bash
mysql -u root -p < database/church_db.sql
```

## Demo Credentials

- Username: `admin`
- Password: `admin123`

## Run Project

```bash
npm install
npm run server
npm run dev
```

Open:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

# EMS Backend

Simple Express + TypeScript backend scaffold for the EMS app.

Quick start:

1. cd backend
2. npm install
3. copy `.env.example` to `.env` and set `DATABASE_URL` and `JWT_SECRET`
4. npm run dev

Notes:

- Uses `pg` to connect to PostgreSQL. Create the required tables (`users`, `attendance`, `leaves`) before running.
- Production build: `npm run build` then `npm start`.

# Employee Attendance & Leave Management System

A full-stack solution for tracking workforce presence and managing leave requests.

🚀 Tech Stack

Frontend: React, TypeScript, Tailwind CSS, Recharts

Backend: Node.js, TypeScript, Express

Database: PostgreSQL

Auth: JWT (JSON Web Tokens)

🛠️ Installation & Setup

Backend Setup

1. Clone the backend repo.
2. Run `npm install`.
3. Configure your `.env` file with `DATABASE_URL` and `JWT_SECRET`.
4. Import `schema.sql` into your PostgreSQL instance.
5. Start the server: `npm run dev`.

Frontend Setup

1. Clone the frontend repo.
2. Run `npm install`.
3. Start the app: `npm run dev`.

🔑 Demo Credentials

Admin: admin@company.com / password

Employee: john@company.com / password

📝 API Endpoints

POST /api/auth/login - User authentication

POST /api/attendance/punch - Toggle Punch-In/Out

POST /api/leaves - Submit leave request

GET /api/admin/stats - Dashboard analytics (Admin Only)

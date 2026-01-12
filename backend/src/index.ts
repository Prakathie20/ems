import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// --- DATABASE CONFIG ---
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// --- MIDDLEWARE ---
interface AuthRequest extends Request {
  user?: any;
}

const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access Denied' });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET as string);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'ADMIN') return res.status(403).json({ message: 'Admin access required' });
  next();
};

// --- ROUTES ---

// 1. Auth
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'User not found' });
    
    const user = result.rows[0];
    const validPass = await bcrypt.compare(password, user.password_hash);
    if (!validPass) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, role: user.role, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// 2. Attendance (Employee)
app.post('/api/attendance/punch', authenticate, async (req: AuthRequest, res) => {
  const userId = req.user.id;
  const today = new Date().toISOString().split('T')[0];
  
  try {
    // Check for existing punch today
    const existing = await pool.query('SELECT * FROM attendance WHERE employee_id = $1 AND date = $2', [userId, today]);
    
    if (existing.rows.length === 0) {
      // Punch In
      const result = await pool.query(
        "INSERT INTO attendance (employee_id, date, punch_in_time, status) VALUES ($1, $2, NOW(), 'Present') RETURNING *",
        [userId, today]
      );
      return res.json({ message: 'Punched In', data: result.rows[0] });
    } else {
      const record = existing.rows[0];
      if (record.punch_out_time) return res.status(400).json({ message: 'Already completed day' });
      
      // Punch Out
      const result = await pool.query(
        `UPDATE attendance 
         SET punch_out_time = NOW(), 
             total_hours = EXTRACT(EPOCH FROM (NOW() - punch_in_time))/3600 
         WHERE id = $1 RETURNING *`,
        [record.id]
      );
      return res.json({ message: 'Punched Out', data: result.rows[0] });
    }
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// 3. Leaves (Apply & Approve)
app.post('/api/leaves', authenticate, async (req: AuthRequest, res) => {
  const { type, reason, startDate, endDate } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO leaves (employee_id, leave_type, reason, start_date, end_date) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [req.user.id, type, reason, startDate, endDate]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.put('/api/leaves/:id', authenticate, requireAdmin, async (req: AuthRequest, res) => {
  const { status, remarks } = req.body; // status: 'Approved' | 'Rejected'
  try {
    const result = await pool.query(
      "UPDATE leaves SET status = $1, admin_remarks = $2 WHERE id = $3 RETURNING *",
      [status, remarks, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// 4. Admin Dashboard Stats
app.get('/api/admin/stats', authenticate, requireAdmin, async (req, res) => {
  try {
    const totalEmp = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'EMPLOYEE'");
    const presentToday = await pool.query("SELECT COUNT(*) FROM attendance WHERE date = CURRENT_DATE AND punch_in_time IS NOT NULL");
    const pendingLeaves = await pool.query("SELECT COUNT(*) FROM leaves WHERE status = 'PENDING'");
    
    res.json({
      totalEmployees: totalEmp.rows[0].count,
      presentToday: presentToday.rows[0].count,
      pendingLeaves: pendingLeaves.rows[0].count
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

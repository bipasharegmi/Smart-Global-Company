import { Router } from 'express';
import pool from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const isPrivileged = ['admin', 'board_member'].includes(req.user.role);
    let query = `
      SELECT mc.*, u.name as member_name
      FROM monthly_contributions mc
      JOIN users u ON u.id = mc.user_id
    `;
    const params = [];

    if (!isPrivileged) {
      query += ' WHERE mc.user_id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY mc.month_year DESC, u.name ASC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('Contributions list error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticate, requireRole('admin', 'board_member'), async (req, res) => {
  try {
    const { user_id, amount, month_year, payment_date, status, notes } = req.body;
    if (!user_id || !amount || !month_year) {
      return res.status(400).json({ error: 'user_id, amount, and month_year are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO monthly_contributions (user_id, amount, month_year, payment_date, status, notes, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         amount = VALUES(amount),
         payment_date = VALUES(payment_date),
         status = VALUES(status),
         notes = VALUES(notes),
         recorded_by = VALUES(recorded_by)`,
      [user_id, amount, month_year, payment_date || null, status || 'pending', notes || null, req.user.id]
    );

    res.status(201).json({ id: result.insertId, message: 'Contribution recorded' });
  } catch (err) {
    console.error('Contribution create error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/summary', authenticate, async (req, res) => {
  try {
    const [totals] = await pool.query(`
      SELECT
        COUNT(*) as total_records,
        SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) as total_paid,
        SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) as total_pending,
        SUM(CASE WHEN status = 'overdue' THEN amount ELSE 0 END) as total_overdue
      FROM monthly_contributions
    `);

    const [byMonth] = await pool.query(`
      SELECT month_year, SUM(amount) as total, COUNT(*) as count
      FROM monthly_contributions
      WHERE status = 'paid'
      GROUP BY month_year
      ORDER BY month_year DESC
      LIMIT 12
    `);

    res.json({ totals: totals[0], byMonth });
  } catch (err) {
    console.error('Summary error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;

import { Router } from 'express';
import pool from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, role, is_board_member, is_shareholder, status, phone, created_at
       FROM users
       WHERE role != 'admin'
       ORDER BY is_board_member DESC, name ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Members list error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, role, is_board_member, is_shareholder, status, phone, address, created_at
       FROM users WHERE id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Member not found' });

    const [contributions] = await pool.query(
      `SELECT * FROM monthly_contributions WHERE user_id = ? ORDER BY month_year DESC`,
      [req.params.id]
    );

    const [investments] = await pool.query(
      `SELECT ip.*, i.title, i.status as investment_status
       FROM investment_participants ip
       JOIN investments i ON i.id = ip.investment_id
       WHERE ip.user_id = ?`,
      [req.params.id]
    );

    res.json({ ...rows[0], contributions, investments });
  } catch (err) {
    console.error('Member detail error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/:id/status', authenticate, requireRole('admin', 'board_member'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'inactive', 'pending'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Status updated' });
  } catch (err) {
    console.error('Status update error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;

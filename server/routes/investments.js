import { Router } from 'express';
import pool from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT i.*, u.name as created_by_name
      FROM investments i
      LEFT JOIN users u ON u.id = i.created_by
      ORDER BY i.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Investments list error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticate, requireRole('admin', 'board_member'), async (req, res) => {
  try {
    const { title, description, total_amount, target_market, start_date, status } = req.body;
    if (!title || !total_amount) {
      return res.status(400).json({ error: 'title and total_amount are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO investments (title, description, total_amount, target_market, start_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, description || null, total_amount, target_market || 'Japan', start_date || null, status || 'planned', req.user.id]
    );

    res.status(201).json({ id: result.insertId, message: 'Investment created' });
  } catch (err) {
    console.error('Investment create error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:id/participate', authenticate, requireRole('admin', 'board_member'), async (req, res) => {
  try {
    const { user_id, amount } = req.body;
    if (!user_id || !amount) {
      return res.status(400).json({ error: 'user_id and amount are required' });
    }

    await pool.query(
      'INSERT INTO investment_participants (investment_id, user_id, amount) VALUES (?, ?, ?)',
      [req.params.id, user_id, amount]
    );

    await pool.query(
      'UPDATE investments SET invested_amount = invested_amount + ? WHERE id = ?',
      [amount, req.params.id]
    );

    res.status(201).json({ message: 'Participation recorded' });
  } catch (err) {
    console.error('Participate error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;

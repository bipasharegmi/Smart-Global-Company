import { Router } from 'express';
import pool from '../db.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM company_info LIMIT 1');
    res.json(rows[0] || {
      name_en: 'Global Smart Company Limited',
      name_jp: 'グローバルスマート株式会社',
      capital_amount: 10000000,
      currency: 'JPY',
      description: 'A finance company based in Japan, investing in staff and Japanese customers, with future expansion to Nepal and globally.',
      mission: 'Building smart financial solutions for Japan and the world.',
    });
  } catch (err) {
    console.error('Company info error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;

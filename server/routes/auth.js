import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, password_hash, role, is_board_member, is_shareholder, status FROM users WHERE email = ?',
      [email]
    );

    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (user.status === 'pending') {
      return res.status(403).json({ error: 'Your account is pending admin approval. Please wait until approved.' });
    }
    if (user.status !== 'active') {
      return res.status(401).json({ error: 'Your account is inactive. Contact the administrator.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials or inactive account' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_board_member: user.is_board_member,
        is_shareholder: user.is_shareholder,
        status: user.status,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/signup/member', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, is_board_member, is_shareholder, status, phone)
       VALUES (?, ?, ?, 'member', FALSE, FALSE, 'pending', ?)`,
      [name.trim(), email.trim().toLowerCase(), password_hash, phone || null]
    );

    res.status(201).json({
      message: 'Registration successful. Your account is pending admin approval.',
      userId: result.insertId,
    });
  } catch (err) {
    console.error('Member signup error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/signup/admin', async (req, res) => {
  try {
    const { name, email, password, phone, admin_code } = req.body;
    if (!name || !email || !password || !admin_code) {
      return res.status(400).json({ error: 'Name, email, password, and admin code are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const setupCode = process.env.ADMIN_SETUP_CODE || 'GSC-Admin-2024';
    if (admin_code !== setupCode) {
      return res.status(403).json({ error: 'Invalid admin registration code' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, is_board_member, is_shareholder, status, phone)
       VALUES (?, ?, ?, 'admin', FALSE, FALSE, 'active', ?)`,
      [name.trim(), email.trim().toLowerCase(), password_hash, phone || null]
    );

    res.status(201).json({
      message: 'Admin account created successfully. You can now sign in.',
      userId: result.insertId,
    });
  } catch (err) {
    console.error('Admin signup error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/me', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, is_board_member, is_shareholder, status, phone, address, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;

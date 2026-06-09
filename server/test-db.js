import pool from './db.js';

const testConnection = async () => {
  try {
    const [rows] = await pool.query('SELECT 1 AS test');
    console.log('DB Connected Successfully:', rows);
  } catch (error) {
    console.error('DB Connection Failed:', error);
  }
};

testConnection();
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import membersRoutes from './routes/members.js';
import contributionsRoutes from './routes/contributions.js';
import investmentsRoutes from './routes/investments.js';
import companyRoutes from './routes/company.js';

import pool from './db.js';


dotenv.config();


const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Global Smart Company API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/members', membersRoutes);
app.use('/api/contributions', contributionsRoutes);
app.use('/api/investments', investmentsRoutes);
app.use('/api/company', companyRoutes);

const clientDist = path.join(__dirname, '../client/dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.sendFile(path.join(clientDist, 'index.html'), (err) => {
    if (err) res.status(404).json({ error: 'Frontend not built yet. Run: cd client && npm run build' });
  });
});

const server = app.listen(PORT, () => {
  console.log(`Global Smart Company server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the process using that port or set a different PORT in your .env file.`);
    process.exit(1);
  }
  console.error('Server error:', err);
  process.exit(1);
});


try {
  const conn = await pool.getConnection();
  console.log('Database connected');
  conn.release();
} catch (err) {
  console.error('Database error:', err);
}

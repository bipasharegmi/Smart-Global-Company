import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import pool from './db.js';

dotenv.config();

const SHAREHOLDERS = [
  { name: 'SHIVA NEUPANE', email: 'shiva.neupane@globalsmart.co.jp', is_board: true },
  { name: 'RAMCHANDRA KAFLE', email: 'ramchandra.kafle@globalsmart.co.jp', is_board: true },
  { name: 'BHARAT ADHAKARI', email: 'bharat.adhakari@globalsmart.co.jp', is_board: false },
  { name: 'DEVRAJ AMGAI', email: 'devraj.amgai@globalsmart.co.jp', is_board: false },
  { name: 'TOYNATH DHITAL', email: 'toynath.dhital@globalsmart.co.jp', is_board: true },
  { name: 'TIMALSINA MUKUNDA', email: 'timalsina.mukunda@globalsmart.co.jp', is_board: false },
  { name: 'RAJAN NEUPANE', email: 'rajan.neupane@globalsmart.co.jp', is_board: false },
  { name: 'KESHAV AMGAI', email: 'keshav.amgai@globalsmart.co.jp', is_board: false },
  { name: 'PRAYASH KHAND', email: 'prayash.khand@globalsmart.co.jp', is_board: true },
];

const DEFAULT_PASSWORD = 'Member@2024';

async function seed() {
  console.log('Seeding database...');

  await pool.query(`
    INSERT INTO company_info (name_en, name_jp, capital_amount, currency, description, mission)
    VALUES (?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE name_en = VALUES(name_en)
  `, [
    'Global Smart Company Limited',
    'グローバルスマート株式会社',
    10000000,
    'JPY',
    'A finance company in Japan investing in staff and Japanese customers. Future expansion planned to Nepal and globally.',
    'Smart finance for Japan today, global growth tomorrow.',
  ]);

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@globalsmart.co.jp';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@2024';
  const adminHash = await bcrypt.hash(adminPassword, 10);

  await pool.query(
    `INSERT INTO users (name, email, password_hash, role, is_board_member, is_shareholder, status)
     VALUES (?, ?, ?, 'admin', FALSE, FALSE, 'active')
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ['System Administrator', adminEmail, adminHash]
  );

  const memberHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  for (const member of SHAREHOLDERS) {
    const role = member.is_board ? 'board_member' : 'shareholder';
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, is_board_member, is_shareholder, status)
       VALUES (?, ?, ?, ?, ?, TRUE, 'active')
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         role = VALUES(role),
         is_board_member = VALUES(is_board_member),
         is_shareholder = TRUE`,
      [member.name, member.email, memberHash, role, member.is_board]
    );
  }

  const [users] = await pool.query("SELECT id, name FROM users WHERE role != 'admin'");
  const now = new Date();
  for (let i = 0; i < 3; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthYear = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    for (const user of users) {
      const amount = 50000 + Math.floor(Math.random() * 50000);
      const status = i === 0 ? 'pending' : 'paid';
      await pool.query(
        `INSERT INTO monthly_contributions (user_id, amount, month_year, status, payment_date)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE amount = VALUES(amount)`,
        [user.id, amount, monthYear, status, status === 'paid' ? `${monthYear}-15` : null]
      );
    }
  }

  const [adminRow] = await pool.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  const adminId = adminRow[0]?.id;

  await pool.query(
    `INSERT INTO investments (title, description, total_amount, invested_amount, status, target_market, start_date, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE title = VALUES(title)`,
    [
      'Japan Staff Investment Fund',
      'Monthly pooled contributions invested in staff development and local Japanese market opportunities.',
      5000000,
      1500000,
      'active',
      'Japan',
      '2024-01-01',
      adminId,
    ]
  );

  console.log('Seed complete!');
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
  console.log(`Member login (all shareholders): email from list / ${DEFAULT_PASSWORD}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  console.error('\nMake sure MySQL is running and you have run database/schema.sql first.');
  process.exit(1);
});

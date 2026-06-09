# Global Smart Company Limited

Finance management system for **Global Smart Company Limited** (グローバルスマート株式会社).

- **Stack:** React + Express + Node.js + MySQL
- **Capital:** 1,000万円 (10 million yen)
- **Shareholders:** 9 members | **Board:** 4 members
- **Theme:** Light blue modern UI
- **Edition:** Free Trial (upgradeable later)

## Features

- Public company website with logo and company info
- Login system (Admin + 9 shareholders)
- Member status dashboard (active / pending / inactive)
- Monthly contribution tracking
- Investment fund management
- Board member admin controls

## Quick Start (Local Free Trial)

### Requirements

- [Node.js](https://nodejs.org/) 18+
- [MySQL](https://dev.mysql.com/downloads/) 8+

### Step 1: Install dependencies

```bash
cd "Smart Global Company"
npm run install:all
```

### Step 2: Set up MySQL database

1. Start MySQL
2. Run the schema:

```bash
mysql -u root -p < database/schema.sql
```

### Step 3: Configure environment

```bash
cp server/.env.example server/.env
```

Edit `server/.env` with your MySQL password:

```
DB_PASSWORD=your_mysql_password
```

### Step 4: Seed demo data

```bash
cd server
npm run seed
```

### Step 5: Run the app

```bash
cd ..
npm run dev
```

- **Website:** http://localhost:3000
- **API:** http://localhost:5000

## Demo Login Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@globalsmart.co.jp | Admin@2024 |
| Board Member | shiva.neupane@globalsmart.co.jp | Member@2024 |
| Shareholder | bharat.adhakari@globalsmart.co.jp | Member@2024 |

All 9 shareholders use password: `Member@2024`

## Shareholders & Board

**Board Members (4):**
- Shiva Neupane
- Ramchandra Kafle
- Toynath Dhital
- Prayash Khand

**All Shareholders (9):**
- Shiva Neupane, Ramchandra Kafle, Bharat Adhakari, Devraj Amgai
- Toynath Dhital, Timalsina Mukunda, Rajan Neupane, Keshav Amgai, Prayash Khand

## Free Online Deployment (Later)

When ready to go online for free:

| Service | Free Tier | Use For |
|---------|-----------|---------|
| [Render](https://render.com) | Free web service | Express API |
| [PlanetScale](https://planetscale.com) or [Railway](https://railway.app) | Free MySQL | Database |
| [Vercel](https://vercel.com) or [Netlify](https://netlify.com) | Free static | React frontend |

Build for production:

```bash
cd client && npm run build
cd ../server && npm start
```

## Future Upgrades

- Custom company logo image upload
- Nepal branch module
- Payment gateway integration
- Advanced reports and charts
- Email notifications for monthly dues
- Multi-language (Japanese / Nepali / English)

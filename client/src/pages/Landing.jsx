import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Logo from '../components/Logo';
import { api } from '../api';
import './Landing.css';
import '../components/ui.css';

export default function Landing() {
  const [company, setCompany] = useState(null);

  useEffect(() => {
    api.getCompany().then(setCompany).catch(() => {});
  }, []);

  const formatCapital = (amount) => {
    if (!amount) return '1,000万円';
    const man = Math.floor(amount / 10000);
    return `${man.toLocaleString()}万円`;
  };

  return (
    <div className="landing">
      <section className="hero">
        <Logo size="large" />
        <h1 className="hero-title">Global Smart Company Limited</h1>
        <p className="hero-subtitle">グローバルスマート株式会社 — Smart Finance for Japan & the World</p>

        <div className="hero-stats">
          <div className="hero-stat">
            <span className="hero-stat-value">{formatCapital(company?.capital_amount)}</span>
            <span className="hero-stat-label">Company Capital</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">9</span>
            <span className="hero-stat-label">Shareholders</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">4</span>
            <span className="hero-stat-label">Board Members</span>
          </div>
        </div>

        <div className="hero-actions">
          <Link to="/login" className="btn btn-primary">Sign In</Link>
          <Link to="/signup" className="btn btn-outline">Sign Up</Link>
          <a href="#about" className="btn btn-outline">Learn More</a>
        </div>
      </section>

      <section id="about" className="about-section">
        <div className="card">
          <h2>About Our Company</h2>
          <p>
            Global Smart Company Limited is a finance company based in Japan with a capital of{' '}
            <strong>1,000万円 (10 million yen)</strong>. We invest in our staff and Japanese customers,
            building a strong foundation for future global expansion — including a planned branch in Nepal.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">💰</div>
            <h3>Monthly Contributions</h3>
            <p>Members contribute monthly amounts that are pooled and tracked transparently in our system.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Smart Investments</h3>
            <p>Pooled funds are invested in staff development and Japanese market opportunities.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌏</div>
            <h3>Global Vision</h3>
            <p>Starting in Japan, expanding to Nepal and worldwide — building smart finance globally.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Member Portal</h3>
            <p>Each shareholder and board member can view their status, contributions, and investments.</p>
          </div>
        </div>
      </section>

      <section className="board-section">
        <h2>Our Leadership</h2>
        <div className="board-grid">
          <div className="board-group">
            <h3>Board Members (4)</h3>
            <ul>
              <li>Shiva Neupane</li>
              <li>Ramchandra Kafle</li>
              <li>Toynath Dhital</li>
              <li>Prayash Khand</li>
            </ul>
          </div>
          <div className="board-group">
            <h3>All Shareholders (9)</h3>
            <ul>
              <li>Shiva Neupane</li>
              <li>Ramchandra Kafle</li>
              <li>Bharat Adhakari</li>
              <li>Devraj Amgai</li>
              <li>Toynath Dhital</li>
              <li>Timalsina Mukunda</li>
              <li>Rajan Neupane</li>
              <li>Keshav Amgai</li>
              <li>Prayash Khand</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

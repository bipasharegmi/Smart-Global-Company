import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import '../components/ui.css';

export default function Investments() {
  const { isBoard } = useAuth();
  const [investments, setInvestments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', total_amount: '', target_market: 'Japan', status: 'planned' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    api.getInvestments().then(setInvestments).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const formatYen = (n) => `¥${Number(n || 0).toLocaleString()}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.addInvestment({ ...form, total_amount: Number(form.total_amount) });
      setShowForm(false);
      setForm({ title: '', description: '', total_amount: '', target_market: 'Japan', status: 'planned' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading investments...</p>;

  return (
    <div>
      <h1 className="page-title">Investments</h1>
      <p className="page-subtitle">Pooled contributions invested in Japan — Nepal expansion planned</p>

      {isBoard && (
        <div style={{ marginBottom: 20 }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ New Investment'}
          </button>
        </div>
      )}

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 className="card-title">Create Investment</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Total Amount (¥)</label>
              <input type="number" value={form.total_amount} onChange={(e) => setForm({ ...form, total_amount: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Target Market</label>
              <select value={form.target_market} onChange={(e) => setForm({ ...form, target_market: e.target.value })}>
                <option value="Japan">Japan</option>
                <option value="Nepal">Nepal (Planned)</option>
                <option value="Global">Global</option>
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="planned">Planned</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button type="submit" className="btn btn-primary">Create</button>
          </form>
        </div>
      )}

      <div className="investments-grid">
        {investments.map((inv) => {
          const progress = inv.total_amount > 0 ? (inv.invested_amount / inv.total_amount) * 100 : 0;
          return (
            <div key={inv.id} className="card investment-card">
              <div className="inv-header">
                <h3>{inv.title}</h3>
                <span className={`status-pill status-${inv.status}`}>{inv.status}</span>
              </div>
              <p className="inv-desc">{inv.description || 'No description'}</p>
              <p><strong>Market:</strong> {inv.target_market}</p>
              <p><strong>Invested:</strong> {formatYen(inv.invested_amount)} / {formatYen(inv.total_amount)}</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
              </div>
              <span className="progress-text">{progress.toFixed(0)}% funded</span>
            </div>
          );
        })}
      </div>

      {investments.length === 0 && (
        <div className="card">
          <p style={{ color: 'var(--text-secondary)' }}>No investments created yet.</p>
        </div>
      )}

      <style>{`
        .investments-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
        }
        .inv-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .inv-header h3 { color: var(--accent-dark); font-size: 1rem; }
        .inv-desc { color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 12px; }
        .progress-bar {
          height: 8px;
          background: var(--bg-secondary);
          border-radius: 4px;
          margin-top: 12px;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: var(--accent);
          border-radius: 4px;
          transition: width 0.3s;
        }
        .progress-text {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 4px;
          display: block;
        }
      `}</style>
    </div>
  );
}

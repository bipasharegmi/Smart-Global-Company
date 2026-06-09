import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import '../components/ui.css';

export default function Contributions() {
  const { isBoard } = useAuth();
  const [contributions, setContributions] = useState([]);
  const [members, setMembers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ user_id: '', amount: '', month_year: '', status: 'paid' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    Promise.all([
      api.getContributions(),
      api.getContributionSummary(),
      isBoard ? api.getMembers() : Promise.resolve([]),
    ]).then(([contribs, sum, mem]) => {
      setContributions(contribs);
      setSummary(sum);
      setMembers(mem);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, [isBoard]);

  const formatYen = (n) => `¥${Number(n || 0).toLocaleString()}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.addContribution({
        ...form,
        user_id: Number(form.user_id),
        amount: Number(form.amount),
      });
      setShowForm(false);
      setForm({ user_id: '', amount: '', month_year: '', status: 'paid' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading contributions...</p>;

  return (
    <div>
      <h1 className="page-title">Monthly Contributions</h1>
      <p className="page-subtitle">Track monthly member contributions and pooled funds</p>

      {summary && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-label">Total Paid</div>
            <div className="stat-value">{formatYen(summary.totals?.total_paid)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending</div>
            <div className="stat-value">{formatYen(summary.totals?.total_pending)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Overdue</div>
            <div className="stat-value">{formatYen(summary.totals?.total_overdue)}</div>
          </div>
        </div>
      )}

      {isBoard && (
        <div style={{ marginBottom: 20 }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Record Contribution'}
          </button>
        </div>
      )}

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 className="card-title">Record New Contribution</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Member</label>
              <select value={form.user_id} onChange={(e) => setForm({ ...form, user_id: e.target.value })} required>
                <option value="">Select member</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Amount (¥)</label>
              <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Month (YYYY-MM)</label>
              <input type="month" value={form.month_year} onChange={(e) => setForm({ ...form, month_year: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button type="submit" className="btn btn-primary">Save</button>
          </form>
        </div>
      )}

      <div className="card">
        <h2 className="card-title">Contribution Records</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {isBoard && <th>Member</th>}
                <th>Month</th>
                <th>Amount</th>
                <th>Payment Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {contributions.map((c) => (
                <tr key={c.id}>
                  {isBoard && <td>{c.member_name}</td>}
                  <td>{c.month_year}</td>
                  <td>{formatYen(c.amount)}</td>
                  <td>{c.payment_date || '—'}</td>
                  <td><span className={`status-pill status-${c.status}`}>{c.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

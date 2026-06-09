import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import '../components/ui.css';

export default function Dashboard() {
  const { user, isBoard } = useAuth();
  const [summary, setSummary] = useState(null);
  const [members, setMembers] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getContributionSummary().catch(() => null),
      isBoard ? api.getMembers().catch(() => []) : Promise.resolve([]),
      api.getInvestments().catch(() => []),
    ]).then(([sum, mem, inv]) => {
      setSummary(sum);
      setMembers(mem);
      setInvestments(inv);
      setLoading(false);
    });
  }, [isBoard]);

  const formatYen = (n) => `¥${Number(n || 0).toLocaleString()}`;

  if (loading) return <p>Loading dashboard...</p>;

  return (
    <div>
      <h1 className="page-title">Welcome, {user.name}</h1>
      <p className="page-subtitle">
        {user.is_board_member ? 'Board Member Dashboard' : 'Shareholder Dashboard'} — Global Smart Company Limited
      </p>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Company Capital</div>
          <div className="stat-value">1,000万円</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Paid Contributions</div>
          <div className="stat-value">{formatYen(summary?.totals?.total_paid)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Contributions</div>
          <div className="stat-value">{formatYen(summary?.totals?.total_pending)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Investments</div>
          <div className="stat-value">{investments.filter((i) => i.status === 'active').length}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h2 className="card-title">Your Status</h2>
        <div className="table-wrap">
          <table>
            <tbody>
              <tr><td><strong>Role</strong></td><td>{user.role.replace('_', ' ')}</td></tr>
              <tr><td><strong>Board Member</strong></td><td>{user.is_board_member ? 'Yes' : 'No'}</td></tr>
              <tr><td><strong>Shareholder</strong></td><td>{user.is_shareholder ? 'Yes' : 'No'}</td></tr>
              <tr>
                <td><strong>Account Status</strong></td>
                <td><span className={`status-pill status-${user.status}`}>{user.status}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {isBoard && members.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 className="card-title">Member Overview</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Board</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {members.slice(0, 5).map((m) => (
                  <tr key={m.id}>
                    <td><Link to={`/members?id=${m.id}`}>{m.name}</Link></td>
                    <td>{m.role.replace('_', ' ')}</td>
                    <td>{m.is_board_member ? '✓' : '—'}</td>
                    <td><span className={`status-pill status-${m.status}`}>{m.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Link to="/members" className="btn btn-outline btn-sm" style={{ marginTop: 12 }}>View All Members</Link>
        </div>
      )}

      <div className="card">
        <h2 className="card-title">Recent Investments</h2>
        {investments.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No investments yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Target</th>
                  <th>Invested</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {investments.slice(0, 3).map((inv) => (
                  <tr key={inv.id}>
                    <td>{inv.title}</td>
                    <td>{inv.target_market}</td>
                    <td>{formatYen(inv.invested_amount)} / {formatYen(inv.total_amount)}</td>
                    <td><span className={`status-pill status-${inv.status}`}>{inv.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Link to="/investments" className="btn btn-outline btn-sm" style={{ marginTop: 12 }}>View Investments</Link>
      </div>
    </div>
  );
}

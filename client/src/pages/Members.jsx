import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import '../components/ui.css';

export default function Members() {
  const { isBoard } = useAuth();
  const [searchParams] = useSearchParams();
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isBoard) {
      setLoading(false);
      return;
    }
    api.getMembers()
      .then((data) => {
        setMembers(data);
        const id = searchParams.get('id');
        if (id) {
          return api.getMember(id).then(setSelected);
        }
      })
      .finally(() => setLoading(false));
  }, [isBoard, searchParams]);

  const handleSelect = async (id) => {
    const detail = await api.getMember(id);
    setSelected(detail);
  };

  const handleStatusChange = async (id, status) => {
    await api.updateMemberStatus(id, status);
    const updated = await api.getMembers();
    setMembers(updated);
    if (selected?.id === id) {
      setSelected(await api.getMember(id));
    }
  };

  const formatYen = (n) => `¥${Number(n || 0).toLocaleString()}`;

  if (!isBoard) {
    return (
      <div>
        <h1 className="page-title">Members</h1>
        <p className="page-subtitle">Board member access required to view all members.</p>
      </div>
    );
  }

  if (loading) return <p>Loading members...</p>;

  return (
    <div>
      <h1 className="page-title">Members & Shareholders</h1>
      <p className="page-subtitle">9 shareholders — 4 board members</p>

      <div className="members-layout">
        <div className="card members-list">
          <h2 className="card-title">All Members</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Board</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id} className={selected?.id === m.id ? 'selected-row' : ''}>
                    <td>{m.name}</td>
                    <td>{m.role.replace('_', ' ')}</td>
                    <td>{m.is_board_member ? '✓ Board' : '—'}</td>
                    <td><span className={`status-pill status-${m.status}`}>{m.status}</span></td>
                    <td>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleSelect(m.id)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selected && (
          <div className="card member-detail">
            <h2 className="card-title">{selected.name}</h2>
            <p><strong>Email:</strong> {selected.email}</p>
            <p><strong>Role:</strong> {selected.role.replace('_', ' ')}</p>
            <p><strong>Board Member:</strong> {selected.is_board_member ? 'Yes' : 'No'}</p>
            <p>
              <strong>Status:</strong>{' '}
              <select
                value={selected.status}
                onChange={(e) => handleStatusChange(selected.id, e.target.value)}
              >
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="inactive">Inactive</option>
              </select>
            </p>

            <h3 style={{ marginTop: 20, marginBottom: 8, color: 'var(--accent)' }}>Contributions</h3>
            {selected.contributions?.length > 0 ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Month</th><th>Amount</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {selected.contributions.map((c) => (
                      <tr key={c.id}>
                        <td>{c.month_year}</td>
                        <td>{formatYen(c.amount)}</td>
                        <td><span className={`status-pill status-${c.status}`}>{c.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)' }}>No contributions recorded.</p>
            )}
          </div>
        )}
      </div>

      <style>{`
        .members-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        .selected-row td { background: var(--bg-secondary) !important; }
        @media (max-width: 900px) {
          .members-layout { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}

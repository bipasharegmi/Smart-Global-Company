import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import './Layout.css';

export default function Layout({ children }) {
  const { user, logout, isBoard } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', auth: true },
    { path: '/members', label: 'Members', auth: true },
    { path: '/contributions', label: 'Contributions', auth: true },
    { path: '/investments', label: 'Investments', auth: true },
  ];

  return (
    <div className="layout">
      <header className="header">
        <Link to={user ? '/dashboard' : '/'} className="header-logo">
          <Logo size="small" showName={false} />
          <span className="header-title">GSC</span>
        </Link>

        <nav className="nav">
          {user ? (
            <>
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
                >
                  {item.label}
                </Link>
              ))}
              <div className="user-menu">
                <span className="user-badge">
                  {user.name}
                  {user.is_board_member && <span className="badge board">Board</span>}
                  {user.role === 'admin' && <span className="badge admin">Admin</span>}
                </span>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
              <Link to="/signup" className="nav-link">Sign Up</Link>
              <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
            </>
          )}
        </nav>
      </header>

      <main className="main-content">{children}</main>

      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} Global Smart Company Limited. Japan &middot; Nepal Expansion Planned.</p>
      </footer>
    </div>
  );
}

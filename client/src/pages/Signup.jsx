import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import { api } from '../api';
import './Login.css';
import './Signup.css';
import '../components/ui.css';

export default function Signup() {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState('member');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    admin_code: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      if (accountType === 'member') {
        const data = await api.signupMember({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
        });
        setSuccess(data.message);
        setTimeout(() => navigate('/login'), 3000);
      } else {
        const data = await api.signupAdmin({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          admin_code: form.admin_code,
        });
        setSuccess(data.message);
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card card signup-card">
        <Logo size="medium" />
        <h1 className="login-title">Create Account</h1>
        <p className="login-subtitle">Global Smart Company Limited</p>

        <div className="signup-tabs">
          <button
            type="button"
            className={`signup-tab ${accountType === 'member' ? 'active' : ''}`}
            onClick={() => { setAccountType('member'); setError(''); setSuccess(''); }}
          >
            Member
          </button>
          <button
            type="button"
            className={`signup-tab ${accountType === 'admin' ? 'active' : ''}`}
            onClick={() => { setAccountType('admin'); setError(''); setSuccess(''); }}
          >
            Admin
          </button>
        </div>

        <p className="signup-type-note">
          {accountType === 'member'
            ? 'Register as a member. Admin will approve your account before you can sign in.'
            : 'Register as administrator. Admin registration code is required.'}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input id="name" value={form.name} onChange={update('name')} placeholder="Your full name" required />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={form.email} onChange={update('email')} placeholder="your.email@globalsmart.co.jp" required />
          </div>
          <div className="form-group">
            <label htmlFor="phone">Phone (optional)</label>
            <input id="phone" value={form.phone} onChange={update('phone')} placeholder="+81 ..." />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={form.password} onChange={update('password')} placeholder="Min. 6 characters" required />
          </div>
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input id="confirmPassword" type="password" value={form.confirmPassword} onChange={update('confirmPassword')} required />
          </div>

          {accountType === 'admin' && (
            <div className="form-group">
              <label htmlFor="admin_code">Admin Registration Code</label>
              <input
                id="admin_code"
                value={form.admin_code}
                onChange={update('admin_code')}
                placeholder="Enter admin code"
                required
              />
            </div>
          )}

          {error && <p className="error-msg">{error}</p>}
          {success && <p className="success-msg">{success}</p>}

          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? 'Creating account...' : accountType === 'member' ? 'Register as Member' : 'Register as Admin'}
          </button>
        </form>

        <p className="signup-footer-link">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}

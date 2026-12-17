import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Shield, Store, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLogin = async (credEmail, credPass) => {
    setLoading(true);
    setError('');
    try {
      const data = await login({ email: credEmail, password: credPass });
      if (data.user.role === 'admin') navigate('/admin');
      else if (data.user.role === 'agency') navigate('/agency-dashboard');
      else navigate('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="container section-block" style={{ maxWidth: '520px' }}>
      <div className="surface-card" style={{ padding: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', color: 'var(--brand-navy)', marginBottom: '0.35rem' }}>
          Welcome Back to TripNext
        </h1>
        <p style={{ marginTop: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Sign in to access saved itineraries, budget alerts, agency listings, or admin analytics.
        </p>

        {error && <div className="alert-banner danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: '3rem' }}
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: '0.6rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 0,
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                }}
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-pill btn-primary" disabled={loading} style={{ width: '100%', padding: '0.75rem' }}>
            <LogIn size={16} aria-hidden="true" />
            <span>{loading ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
            Instant Demo Accounts (1-Click Login):
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <button
              type="button"
              className="btn-pill btn-outline"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => performLogin('alex@tripnext.com', 'TripNext@123')}
            >
              <User size={15} aria-hidden="true" />
              <span>Traveller Demo (alex@tripnext.com)</span>
            </button>
            <button
              type="button"
              className="btn-pill btn-outline"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => performLogin('agency@tripnext.com', 'TripNext@123')}
            >
              <Store size={15} aria-hidden="true" />
              <span>Agency Partner Demo (agency@tripnext.com)</span>
            </button>
            <button
              type="button"
              className="btn-pill btn-outline"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => performLogin('admin@tripnext.com', 'TripNext@123')}
            >
              <Shield size={15} aria-hidden="true" />
              <span>Platform Admin Demo (admin@tripnext.com)</span>
            </button>
          </div>
        </div>

        <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.88rem' }}>
          New to TripNext? <Link to="/register" style={{ color: 'var(--brand-ocean)', fontWeight: 700 }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}

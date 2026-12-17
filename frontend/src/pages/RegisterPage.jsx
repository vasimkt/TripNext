import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    city: '',
    phone: '',
    role: 'user',
    agencyName: '',
    agencyHeadquarters: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        city: form.city,
        phone: form.phone,
        role: form.role,
        ...(form.role === 'agency' && {
          agencyDetails: {
            name: form.agencyName || `${form.name} Travels`,
            headquarters: form.agencyHeadquarters || form.city || 'Global',
          },
        }),
      };
      const data = await register(payload);
      navigate(data.user.role === 'agency' ? '/agency-dashboard' : '/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section-block" style={{ maxWidth: '560px' }}>
      <div className="surface-card" style={{ padding: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', color: 'var(--brand-navy)', marginBottom: '0.35rem' }}>
          Create Your TripNext Account
        </h1>
        <p style={{ marginTop: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Join as a Traveller to plan AI itineraries & budgets, or as a Partner Travel Agency to list packages.
        </p>

        {error && <div className="alert-banner danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="reg-role">Account Type</label>
            <select
              id="reg-role"
              className="form-select"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="user">Traveller / Explorer</option>
              <option value="agency">Travel Agency Partner</option>
            </select>
          </div>

          <div className="grid-2">
            <div className="form-field">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                className="form-input"
                required
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="reg-city">City</label>
              <input
                id="reg-city"
                className="form-input"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              type="email"
              className="form-input"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="reg-password">Password (min 6 characters)</label>
            <input
              id="reg-password"
              type="password"
              minLength={6}
              className="form-input"
              required
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          {form.role === 'agency' && (
            <div className="grid-2">
              <div className="form-field">
                <label htmlFor="reg-ag-name">Agency Business Name</label>
                <input
                  id="reg-ag-name"
                  className="form-input"
                  required
                  value={form.agencyName}
                  onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="reg-ag-hq">Agency Headquarters</label>
                <input
                  id="reg-ag-hq"
                  className="form-input"
                  required
                  value={form.agencyHeadquarters}
                  onChange={(e) => setForm({ ...form, agencyHeadquarters: e.target.value })}
                />
              </div>
            </div>
          )}

          <button type="submit" className="btn-pill btn-dark" disabled={loading} style={{ width: '100%', padding: '0.75rem' }}>
            <UserPlus size={16} aria-hidden="true" />
            <span>{loading ? 'Creating Account...' : 'Register Now'}</span>
          </button>
        </form>

        <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.88rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--brand-ocean)', fontWeight: 700 }}>Sign in here</Link>
        </p>
      </div>
    </div>
  );
}

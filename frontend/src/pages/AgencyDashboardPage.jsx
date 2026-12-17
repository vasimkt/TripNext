import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Plus, Store, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function AgencyDashboardPage() {
  const { user, agency, refreshProfile } = useAuth();
  const [packages, setPackages] = useState([]);
  const [msg, setMsg] = useState('');
  const [pkgForm, setPkgForm] = useState({
    title: '',
    destinationName: 'Paris',
    country: 'France',
    category: 'Cities',
    pricePerPerson: 1250,
    durationDays: 5,
    durationNights: 4,
    travelTypes: 'family-friendly,senior-friendly',
    accessibilityFeatures: 'step-free-hotels,wheelchair-accessible',
    suitableSeasons: 'Spring,Autumn',
    inclusions: '4-Star Hotel, Daily Breakfast, Guided City Tour, Airport Transfer',
    summary: '',
  });

  const loadAgencyData = async () => {
    if (!user) return;
    try {
      const res = await api.getMyAgency();
      setPackages(res.data.packages || []);
    } catch (_err) {
      // handled
    }
  };

  useEffect(() => {
    loadAgencyData();
  }, [user]);

  const handleCreatePackage = async (e) => {
    e.preventDefault();
    await api.createPackage({
      title: pkgForm.title,
      destinationName: pkgForm.destinationName,
      country: pkgForm.country,
      category: pkgForm.category,
      pricePerPerson: Number(pkgForm.pricePerPerson),
      durationDays: Number(pkgForm.durationDays),
      durationNights: Number(pkgForm.durationNights),
      travelTypes: pkgForm.travelTypes.split(',').map((s) => s.trim()).filter(Boolean),
      accessibilityFeatures: pkgForm.accessibilityFeatures.split(',').map((s) => s.trim()).filter(Boolean),
      suitableSeasons: pkgForm.suitableSeasons.split(',').map((s) => s.trim()).filter(Boolean),
      inclusions: pkgForm.inclusions.split(',').map((s) => s.trim()).filter(Boolean),
      summary: pkgForm.summary || `Curated ${pkgForm.durationDays}-day tour in ${pkgForm.destinationName}.`,
    });
    setMsg('New tour package published to the Unified Agency Package Hub!');
    setPkgForm({ ...pkgForm, title: '', summary: '' });
    await loadAgencyData();
  };

  const handleDelete = async (id) => {
    await api.deletePackage(id);
    setMsg('Package deleted.');
    await loadAgencyData();
  };

  if (!user || (user.role !== 'agency' && user.role !== 'admin')) {
    return (
      <div className="container section-block">
        <div className="surface-card" style={{ maxWidth: '620px', marginInline: 'auto', textAlign: 'center', padding: '2rem' }}>
          <Store size={38} color="var(--brand-ocean)" style={{ marginInline: 'auto' }} aria-hidden="true" />
          <h1 style={{ marginTop: '0.75rem' }}>Travel Agency Partner Portal</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Sign in with a Travel Agency Partner account (or click the 1-click Demo Agency button on the Login page) to list and manage your tour packages in TripNext.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
            <Link to="/login" className="btn-pill btn-primary">Sign In as Agency</Link>
            <Link to="/register" className="btn-pill btn-outline">Register Agency</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-block">
      <div style={{ marginBottom: '1.5rem' }}>
        <span className="tag-pill green" style={{ marginBottom: '0.4rem' }}>
          <Building2 size={13} aria-hidden="true" /> Verified Agency Console
        </span>
        <h1 style={{ fontSize: '2rem', color: 'var(--brand-navy)' }}>
          {agency?.name || 'Agency Package Management'}
        </h1>
        <p className="section-sub">{agency?.tagline || 'Publish and manage tour packages inside the TripNext Unified Hub.'}</p>
      </div>

      {msg && <div className="alert-banner success">{msg}</div>}

      <div className="grid-2">
        <form className="surface-card" onSubmit={handleCreatePackage}>
          <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>Publish New Tour Package</h2>
          <div className="form-field">
            <label htmlFor="ap-title">Package Title</label>
            <input
              id="ap-title"
              className="form-input"
              required
              placeholder="e.g., Santorini Accessible Sunset Retreat"
              value={pkgForm.title}
              onChange={(e) => setPkgForm({ ...pkgForm, title: e.target.value })}
            />
          </div>

          <div className="grid-3">
            <div className="form-field">
              <label htmlFor="ap-dest">Destination City</label>
              <input
                id="ap-dest"
                className="form-input"
                required
                value={pkgForm.destinationName}
                onChange={(e) => setPkgForm({ ...pkgForm, destinationName: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="ap-country">Country</label>
              <input
                id="ap-country"
                className="form-input"
                required
                value={pkgForm.country}
                onChange={(e) => setPkgForm({ ...pkgForm, country: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="ap-cat">Category</label>
              <select
                id="ap-cat"
                className="form-select"
                value={pkgForm.category}
                onChange={(e) => setPkgForm({ ...pkgForm, category: e.target.value })}
              >
                {['Beaches', 'Mountains', 'Cities', 'Adventure', 'Heritage', 'Nature', 'Events'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-3">
            <div className="form-field">
              <label htmlFor="ap-price">Price / Person ($)</label>
              <input
                id="ap-price"
                type="number"
                className="form-input"
                required
                value={pkgForm.pricePerPerson}
                onChange={(e) => setPkgForm({ ...pkgForm, pricePerPerson: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="ap-days">Days</label>
              <input
                id="ap-days"
                type="number"
                className="form-input"
                required
                value={pkgForm.durationDays}
                onChange={(e) => setPkgForm({ ...pkgForm, durationDays: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="ap-nights">Nights</label>
              <input
                id="ap-nights"
                type="number"
                className="form-input"
                required
                value={pkgForm.durationNights}
                onChange={(e) => setPkgForm({ ...pkgForm, durationNights: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="ap-types">Travel Situations (comma-separated)</label>
            <input
              id="ap-types"
              className="form-input"
              value={pkgForm.travelTypes}
              onChange={(e) => setPkgForm({ ...pkgForm, travelTypes: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ap-access">Accessibility Features (comma-separated)</label>
            <input
              id="ap-access"
              className="form-input"
              value={pkgForm.accessibilityFeatures}
              onChange={(e) => setPkgForm({ ...pkgForm, accessibilityFeatures: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ap-inc">Inclusions (comma-separated)</label>
            <input
              id="ap-inc"
              className="form-input"
              value={pkgForm.inclusions}
              onChange={(e) => setPkgForm({ ...pkgForm, inclusions: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ap-sum">Short Summary</label>
            <textarea
              id="ap-sum"
              rows={2}
              className="form-textarea"
              value={pkgForm.summary}
              onChange={(e) => setPkgForm({ ...pkgForm, summary: e.target.value })}
            />
          </div>

          <button type="submit" className="btn-pill btn-primary">
            <Plus size={15} aria-hidden="true" />
            <span>Publish Tour Package</span>
          </button>
        </form>

        <div className="surface-card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>Your Listed Packages ({packages.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {packages.map((p) => (
              <div
                key={p._id}
                style={{
                  padding: '0.8rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <strong>{p.title}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {p.destinationName}, {p.country} · ${p.pricePerPerson} · {p.durationDays}D/{p.durationNights}N
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-pill btn-exit"
                  style={{ padding: '0.35rem 0.65rem' }}
                  aria-label={`Delete ${p.title}`}
                  onClick={() => handleDelete(p._id)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

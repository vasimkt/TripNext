import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Printer, Trash2, User } from 'lucide-react';
import PrintableItinerary from '../components/PrintableItinerary';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    city: '',
    bio: '',
    defaultTravelType: 'family-friendly',
    budgetTier: 'moderate',
  });
  const [trips, setTrips] = useState([]);
  const [activeTrip, setActiveTrip] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || '',
        bio: user.bio || '',
        defaultTravelType: user.preferences?.defaultTravelType || 'family-friendly',
        budgetTier: user.preferences?.budgetTier || 'moderate',
      });
      api
        .getMyTrips()
        .then((res) => {
          const list = res.data.tripPlans || [];
          setTrips(list);
          if (list.length > 0 && !activeTrip) setActiveTrip(list[0]);
        })
        .catch(() => {});
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await api.updateProfile({
      name: profileForm.name,
      phone: profileForm.phone,
      city: profileForm.city,
      bio: profileForm.bio,
      preferences: {
        defaultTravelType: profileForm.defaultTravelType,
        budgetTier: profileForm.budgetTier,
      },
    });
    await refreshProfile();
    setStatusMsg('Personal details and travel preferences updated!');
  };

  const handleToggleComplete = async (trip) => {
    const nextStatus = trip.status === 'completed' ? 'planned' : 'completed';
    const res = await api.updateTrip(trip._id, { status: nextStatus });
    setTrips((prev) => prev.map((t) => (t._id === trip._id ? res.data.tripPlan : t)));
    if (activeTrip?._id === trip._id) setActiveTrip(res.data.tripPlan);
  };

  const handleDeleteTrip = async (id) => {
    await api.deleteTrip(id);
    const remaining = trips.filter((t) => t._id !== id);
    setTrips(remaining);
    if (activeTrip?._id === id) setActiveTrip(remaining[0] || null);
  };

  if (!user) {
    return (
      <div className="container section-block">
        <div className="surface-card" style={{ textAlign: 'center', padding: '2rem' }}>
          <h1>Please Sign In</h1>
          <p>Sign in to manage your personal profile, previous trips, and downloadable PDF itineraries.</p>
          <Link to="/login" className="btn-pill btn-primary">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-block">
      <div className="no-print" style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--brand-navy)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={26} color="var(--brand-ocean)" aria-hidden="true" />
          My Traveller Profile & Trips
        </h1>
        <p className="section-sub">Manage personal details, review saved & previous trips, and download printable itineraries.</p>
      </div>

      {statusMsg && (
        <div className="alert-banner success no-print">
          <CheckCircle2 size={17} aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="grid-2 no-print" style={{ marginBottom: '2rem' }}>
        <form className="surface-card" onSubmit={handleSaveProfile}>
          <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Edit Personal Details</h2>
          <div className="grid-2">
            <div className="form-field">
              <label htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                className="form-input"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="prof-city">Home City</label>
              <input
                id="prof-city"
                className="form-input"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="prof-phone">Phone Number</label>
              <input
                id="prof-phone"
                className="form-input"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="prof-style">Preferred Travel Style</label>
              <select
                id="prof-style"
                className="form-select"
                value={profileForm.defaultTravelType}
                onChange={(e) => setProfileForm({ ...profileForm, defaultTravelType: e.target.value })}
              >
                {['family-friendly', 'solo', 'senior-friendly', 'honeymoon', 'adventure', 'budget', 'luxury'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="prof-bio">Travel Bio</label>
            <textarea
              id="prof-bio"
              rows={2}
              className="form-textarea"
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
            />
          </div>

          <button type="submit" className="btn-pill btn-primary">Save Personal Details</button>
        </form>

        <div className="surface-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h2 style={{ fontSize: '1.15rem' }}>Saved & Previous Trip Plans ({trips.length})</h2>
            <Link to="/ai-planner" className="btn-pill btn-outline">+ New AI Plan</Link>
          </div>
          {trips.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No saved trips yet. Generate one in the AI Trip Planner!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {trips.map((trip) => (
                <div
                  key={trip._id}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '12px',
                    border: activeTrip?._id === trip._id ? '2px solid var(--brand-ocean)' : '1px solid var(--border-subtle)',
                    background: '#fafcfe',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ minWidth: 0, flex: '1 1 220px' }}>
                    <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.2rem' }}>
                      <span className={`tag-pill ${trip.status === 'completed' ? 'green' : 'amber'}`}>
                        {trip.status}
                      </span>
                      <span className="tag-pill">${Number(trip.totalBudget).toLocaleString()}</span>
                    </div>
                    <strong>{trip.title}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Calendar size={12} aria-hidden="true" />
                      {new Date(trip.travelDate).toLocaleDateString()} · {trip.days} Days
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', flexShrink: 0 }}>
                    <button type="button" className="btn-pill btn-outline" onClick={() => setActiveTrip(trip)}>
                      <Printer size={14} aria-hidden="true" /> View / PDF
                    </button>
                    <button type="button" className="btn-pill btn-outline" onClick={() => handleToggleComplete(trip)}>
                      {trip.status === 'completed' ? 'Reopen' : 'Mark Past'}
                    </button>
                    <button
                      type="button"
                      className="btn-pill btn-exit"
                      style={{ padding: '0.35rem 0.6rem' }}
                      aria-label={`Delete ${trip.title}`}
                      onClick={() => handleDeleteTrip(trip._id)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {activeTrip && <PrintableItinerary tripPlan={activeTrip} />}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Plus, Printer, Shield, Star, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('reports');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [msg, setMsg] = useState('');

  const [newDest, setNewDest] = useState({
    name: '',
    country: '',
    category: 'Cities',
    rating: 4.7,
    averageDailyBudget: 160,
    imageUrl: '/images/dest-paris.jpg',
    summary: '',
    bestTimeToVisit: 'April to October',
  });
  const [newCat, setNewCat] = useState('');

  const loadAll = async () => {
    if (!user || user.role !== 'admin') return;
    try {
      const [anRes, uRes, aRes, dRes, tRes, eRes] = await Promise.all([
        api.getAdminAnalytics(),
        api.getAdminUsers(),
        api.getAdminAgencies(),
        api.getDestinations(),
        api.getAdminTrips(),
        api.getAdminExpenses(),
      ]);
      setAnalytics(anRes.data);
      setUsers(uRes.data.users || []);
      setAgencies(aRes.data.agencies || []);
      setDestinations(dRes.data.destinations || []);
      setCategories(dRes.data.categories || []);
      setTrips(tRes.data.tripPlans || []);
      setExpenses(eRes.data.expenses || []);
    } catch (_err) {
      // handled
    }
  };

  useEffect(() => {
    loadAll();
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="container section-block">
        <div className="surface-card" style={{ maxWidth: '580px', marginInline: 'auto', textAlign: 'center', padding: '2rem' }}>
          <Shield size={38} color="var(--brand-navy)" style={{ marginInline: 'auto' }} aria-hidden="true" />
          <h1 style={{ marginTop: '0.75rem' }}>Admin Access Required</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Sign in with the Administrator account on the Login page to access platform analytics, destination/category management, and user expense reports.
          </p>
          <Link to="/login" className="btn-pill btn-primary">Go to Admin Sign In</Link>
        </div>
      </div>
    );
  }

  const ov = analytics?.overview || {};

  const handleToggleUserActive = async (u) => {
    await api.updateAdminUser(u._id, { isActive: !u.isActive });
    setMsg(`Updated user ${u.name}`);
    await loadAll();
  };

  const handleAgencyAction = async (ag, status) => {
    await api.updateAdminAgency(ag._id, { status, isVerified: status === 'approved' });
    setMsg(`Agency ${ag.name} marked as ${status}`);
    await loadAll();
  };

  const handleToggleRecommend = async (dest) => {
    await api.updateAdminDestination(dest._id, { isRecommended: !dest.isRecommended });
    setMsg(`Updated recommendation flag for ${dest.name}`);
    await loadAll();
  };

  const handleAddDestination = async (e) => {
    e.preventDefault();
    await api.createAdminDestination(newDest);
    setMsg(`Added destination ${newDest.name}`);
    setNewDest({ ...newDest, name: '', country: '', summary: '' });
    await loadAll();
  };

  const handleDeleteDestination = async (id) => {
    await api.deleteAdminDestination(id);
    setMsg('Destination deleted.');
    await loadAll();
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    await api.createAdminCategory({ name: newCat.trim() });
    setMsg(`Added category "${newCat.trim()}"`);
    setNewCat('');
    await loadAll();
  };

  const handleDeleteCategory = async (id) => {
    await api.deleteAdminCategory(id);
    setMsg('Category removed.');
    await loadAll();
  };

  return (
    <div className="container section-block">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="tag-pill coral" style={{ marginBottom: '0.35rem' }}>
            <Shield size={13} aria-hidden="true" /> TripNext Admin Control Center
          </span>
          <h1 style={{ fontSize: '2rem', color: 'var(--brand-navy)' }}>Platform Analytics & Management</h1>
        </div>
        <button type="button" className="btn-pill btn-dark no-print" onClick={() => window.print()}>
          <Printer size={15} aria-hidden="true" /> Print Website Report
        </button>
      </div>

      {msg && <div className="alert-banner success no-print">{msg}</div>}

      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="surface-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Registered Users</div>
          <strong style={{ fontSize: '1.65rem' }}>{ov.totalUsers ?? 0}</strong>
        </div>
        <div className="surface-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Agencies & Packages</div>
          <strong style={{ fontSize: '1.65rem' }}>
            {ov.totalAgencies ?? 0} / {ov.totalPackages ?? 0}
          </strong>
        </div>
        <div className="surface-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI Trip Plans</div>
          <strong style={{ fontSize: '1.65rem' }}>{ov.totalTripPlans ?? 0}</strong>
        </div>
        <div className="surface-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Expenses Tracked</div>
          <strong style={{ fontSize: '1.65rem', color: 'var(--brand-ocean)' }}>
            ${Number(ov.totalExpensesTracked || 0).toLocaleString()}
          </strong>
        </div>
      </div>

      <div className="tablist no-print" role="tablist" aria-label="Admin Management Sections">
        {[
          { id: 'reports', label: 'Website Reports' },
          { id: 'destinations', label: 'Destinations & Categories' },
          { id: 'agencies', label: 'Agencies' },
          { id: 'users', label: 'Users' },
          { id: 'trips', label: 'User Trip Plans' },
          { id: 'expenses', label: 'User Expenses' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className="tab-btn"
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'reports' && (
        <div className="grid-2">
          <div className="surface-card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <BarChart3 size={18} color="var(--brand-ocean)" aria-hidden="true" />
              Expense Volume by Category
            </h2>
            {(analytics?.reports?.expenseByCategory || []).map((row) => (
              <div key={row._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.55rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span><strong>{row._id}</strong> ({row.count} entries)</span>
                <strong>${Math.round(row.total).toLocaleString()}</strong>
              </div>
            ))}
          </div>

          <div className="surface-card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Package Supply by Category</h2>
            {(analytics?.reports?.packagesByCategory || []).map((row) => (
              <div key={row._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.55rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span><strong>{row._id}</strong> ({row.count} packages)</span>
                <span>Avg ${Math.round(row.avgPrice)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'destinations' && (
        <div className="grid-2">
          <div className="surface-card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Add New Destination</h2>
            <form onSubmit={handleAddDestination}>
              <div className="grid-2">
                <div className="form-field">
                  <label htmlFor="ad-name">City Name</label>
                  <input id="ad-name" className="form-input" required value={newDest.name} onChange={(e) => setNewDest({ ...newDest, name: e.target.value })} />
                </div>
                <div className="form-field">
                  <label htmlFor="ad-country">Country</label>
                  <input id="ad-country" className="form-input" required value={newDest.country} onChange={(e) => setNewDest({ ...newDest, country: e.target.value })} />
                </div>
                <div className="form-field">
                  <label htmlFor="ad-cat">Category</label>
                  <select id="ad-cat" className="form-select" value={newDest.category} onChange={(e) => setNewDest({ ...newDest, category: e.target.value })}>
                    {(categories.length ? categories.map((c) => c.name) : ['Beaches', 'Mountains', 'Cities', 'Adventure', 'Heritage', 'Nature', 'Events']).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="ad-budget">Daily Avg Budget ($)</label>
                  <input id="ad-budget" type="number" className="form-input" value={newDest.averageDailyBudget} onChange={(e) => setNewDest({ ...newDest, averageDailyBudget: Number(e.target.value) })} />
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="ad-sum">Summary</label>
                <textarea id="ad-sum" rows={2} className="form-textarea" required value={newDest.summary} onChange={(e) => setNewDest({ ...newDest, summary: e.target.value })} />
              </div>
              <button type="submit" className="btn-pill btn-primary">
                <Plus size={14} aria-hidden="true" /> Add Destination
              </button>
            </form>

            <hr style={{ marginBlock: '1.25rem', border: 0, borderTop: '1px solid var(--border-subtle)' }} />
            <h3 style={{ fontSize: '1rem', marginBottom: '0.6rem' }}>Manage Categories</h3>
            <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <input className="form-input" placeholder="New category name" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
              <button type="submit" className="btn-pill btn-outline">Add</button>
            </form>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {categories.map((c) => (
                <span key={c._id} className="tag-pill">
                  {c.name}
                  <button
                    type="button"
                    style={{ border: 0, background: 'transparent', cursor: 'pointer', padding: 0 }}
                    aria-label={`Delete category ${c.name}`}
                    onClick={() => handleDeleteCategory(c._id)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="surface-card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Existing Destinations & Recommendations</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxHeight: '500px', overflowY: 'auto' }}>
              {destinations.map((d) => (
                <div key={d._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                  <div>
                    <strong>{d.name}, {d.country}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {d.category} · ★ {d.rating} · ~${d.averageDailyBudget}/day
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className={`btn-pill ${d.isRecommended ? 'btn-coral' : 'btn-outline'}`}
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.76rem' }}
                      onClick={() => handleToggleRecommend(d)}
                    >
                      <Star size={12} aria-hidden="true" /> {d.isRecommended ? 'Recommended' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      className="btn-pill btn-exit"
                      style={{ padding: '0.3rem 0.6rem' }}
                      aria-label={`Delete ${d.name}`}
                      onClick={() => handleDeleteDestination(d._id)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'agencies' && (
        <div className="surface-card">
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Agencies table">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Agency</th>
                  <th scope="col">HQ</th>
                  <th scope="col">Rating</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {agencies.map((ag) => (
                  <tr key={ag._id}>
                    <td><strong>{ag.name}</strong><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{ag.contactEmail}</div></td>
                    <td>{ag.headquarters}</td>
                    <td>{ag.rating} ★</td>
                    <td><span className={`tag-pill ${ag.status === 'approved' ? 'green' : 'red'}`}>{ag.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button type="button" className="btn-pill btn-outline" onClick={() => handleAgencyAction(ag, 'approved')}>Approve</button>
                        <button type="button" className="btn-pill btn-exit" onClick={() => handleAgencyAction(ag, 'suspended')}>Suspend</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="surface-card">
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Users table">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td><span className="tag-pill">{u.role}</span></td>
                    <td><span className={`tag-pill ${u.isActive ? 'green' : 'red'}`}>{u.isActive ? 'Active' : 'Suspended'}</span></td>
                    <td>
                      <button type="button" className="btn-pill btn-outline" onClick={() => handleToggleUserActive(u)}>
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'trips' && (
        <div className="surface-card">
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="All user trip plans">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Trip Title</th>
                  <th scope="col">Traveller</th>
                  <th scope="col">Route</th>
                  <th scope="col">Days</th>
                  <th scope="col">Budget</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {trips.map((t) => (
                  <tr key={t._id}>
                    <td><strong>{t.title}</strong></td>
                    <td>{t.user?.name || 'Traveller'} ({t.user?.email})</td>
                    <td>{t.startingLocation} → {t.destination}</td>
                    <td>{t.days}</td>
                    <td>${Number(t.totalBudget).toLocaleString()}</td>
                    <td><span className="tag-pill">{t.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'expenses' && (
        <div className="surface-card">
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="User expenses audit">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">User</th>
                  <th scope="col">Expense</th>
                  <th scope="col">Category</th>
                  <th scope="col">Amount</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((ex) => (
                  <tr key={ex._id}>
                    <td>{new Date(ex.date).toISOString().split('T')[0]}</td>
                    <td>{ex.user?.name || 'User'}</td>
                    <td>{ex.title}</td>
                    <td><span className="tag-pill">{ex.category}</span></td>
                    <td><strong>${Number(ex.amount).toLocaleString()}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

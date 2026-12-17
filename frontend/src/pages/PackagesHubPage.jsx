import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building2, CheckCircle2, Filter, ShieldCheck, Sparkles, Star, X } from 'lucide-react';
import PackageCard from '../components/PackageCard';
import { api } from '../services/api';

const TRAVEL_TYPES = [
  { value: '', label: 'Any Travel Type' },
  { value: 'family-friendly', label: 'Family-Friendly' },
  { value: 'solo', label: 'Solo Traveller' },
  { value: 'senior-friendly', label: 'Senior-Friendly' },
  { value: 'honeymoon', label: 'Honeymoon / Couple' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'budget', label: 'Budget-Savvy' },
  { value: 'luxury', label: 'Luxury' },
];

const SEASONS = ['', 'Spring', 'Summer', 'Autumn', 'Winter', 'All-Year'];
const ACCESSIBILITY_OPTIONS = [
  { id: 'wheelchair-accessible', label: 'Wheelchair Accessible' },
  { id: 'step-free-hotels', label: 'Step-Free Hotels' },
  { id: 'slow-pace', label: 'Slow / Relaxed Pace' },
  { id: 'kid-friendly', label: 'Kid-Friendly' },
  { id: 'medical-escort-on-call', label: 'Medical Support On-Call' },
];
const INTEREST_OPTIONS = ['Culture', 'Food', 'Beaches', 'Mountains', 'Heritage', 'Nature', 'Photography', 'Events', 'Wellness'];

export default function PackagesHubPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'agencies' ? 'agencies' : 'packages';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [packages, setPackages] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inspectedPkg, setInspectedPkg] = useState(null);
  const detailDialogRef = useRef(null);

  const [situation, setSituation] = useState({
    destination: searchParams.get('destination') || '',
    category: searchParams.get('category') || 'All',
    budgetMax: 2500,
    travelType: '',
    durationDays: '',
    startingLocation: '',
    travellers: Number(searchParams.get('travellers')) || 2,
    season: '',
    interests: [],
    accessibilityNeeds: [],
  });

  const runSmartMatch = async (criteria = situation) => {
    setLoading(true);
    try {
      const res = await api.matchPackages(criteria);
      setPackages(res.data.packages || []);
    } catch (_err) {
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSmartMatch();
    api
      .getAgencies()
      .then((res) => setAgencies(res.data.agencies || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const highlightId = searchParams.get('highlight');
    if (highlightId && packages.length > 0) {
      const found = packages.find((p) => p._id === highlightId);
      if (found) setInspectedPkg(found);
    }
  }, [searchParams, packages]);

  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (!dialog) return;
    if (inspectedPkg && !dialog.open) dialog.showModal();
    if (!inspectedPkg && dialog.open) dialog.close();
  }, [inspectedPkg]);

  const toggleArrayField = (field, val) => {
    setSituation((prev) => {
      const current = prev[field];
      const next = current.includes(val) ? current.filter((x) => x !== val) : [...current, val];
      return { ...prev, [field]: next };
    });
  };

  const handleMatchSubmit = (e) => {
    e.preventDefault();
    runSmartMatch(situation);
  };

  return (
    <div className="container section-block">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <span className="tag-pill coral" style={{ marginBottom: '0.4rem' }}>
            <Sparkles size={13} aria-hidden="true" />
            Unified Agency Package Hub
          </span>
          <h1 style={{ fontSize: '2rem', color: 'var(--brand-navy)' }}>
            Smart Situation-Based Package Matcher
          </h1>
          <p className="section-sub">
            Aggregating verified tour packages across multiple agencies—matched to your exact budget, group needs, season, and accessibility conditions.
          </p>
        </div>

        <Link to="/agency-dashboard" className="btn-pill btn-outline">
          <Building2 size={16} aria-hidden="true" />
          <span>Travel Agency Partner Login / List Package</span>
        </Link>
      </div>

      <div className="tablist" role="tablist" aria-label="Package Hub Views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'packages'}
          className="tab-btn"
          onClick={() => setActiveTab('packages')}
        >
          Matched Tour Packages ({packages.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'agencies'}
          className="tab-btn"
          onClick={() => setActiveTab('agencies')}
        >
          Verified Partner Agencies ({agencies.length})
        </button>
      </div>

      {activeTab === 'packages' ? (
        <>
          <form className="surface-card" onSubmit={handleMatchSubmit} style={{ marginBottom: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Filter size={18} color="var(--brand-ocean)" aria-hidden="true" />
                Describe Your Exact Travel Situation
              </h2>
              <button
                type="button"
                className="btn-pill btn-outline"
                onClick={() => {
                  const reset = {
                    destination: '',
                    category: 'All',
                    budgetMax: 3000,
                    travelType: '',
                    durationDays: '',
                    startingLocation: '',
                    travellers: 2,
                    season: '',
                    interests: [],
                    accessibilityNeeds: [],
                  };
                  setSituation(reset);
                  runSmartMatch(reset);
                }}
              >
                Reset Filters
              </button>
            </div>

            <div className="grid-4">
              <div className="form-field">
                <label htmlFor="match-dest">Destination</label>
                <input
                  id="match-dest"
                  className="form-input"
                  placeholder="e.g., Paris, Tokyo, Bali"
                  value={situation.destination}
                  onChange={(e) => setSituation({ ...situation, destination: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="match-start">Starting Location</label>
                <input
                  id="match-start"
                  className="form-input"
                  placeholder="e.g., New York, London, Mumbai"
                  value={situation.startingLocation}
                  onChange={(e) => setSituation({ ...situation, startingLocation: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="match-budget">Max Budget / Person (${situation.budgetMax})</label>
                <input
                  id="match-budget"
                  type="range"
                  min="600"
                  max="4000"
                  step="100"
                  value={situation.budgetMax}
                  onChange={(e) => setSituation({ ...situation, budgetMax: Number(e.target.value) })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="match-type">Travel Situation / Type</label>
                <select
                  id="match-type"
                  className="form-select"
                  value={situation.travelType}
                  onChange={(e) => setSituation({ ...situation, travelType: e.target.value })}
                >
                  {TRAVEL_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="match-days">Target Duration (Days)</label>
                <input
                  id="match-days"
                  type="number"
                  min="1"
                  max="21"
                  className="form-input"
                  placeholder="Any (e.g. 5)"
                  value={situation.durationDays}
                  onChange={(e) => setSituation({ ...situation, durationDays: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="match-travellers">Group Size (Travellers)</label>
                <input
                  id="match-travellers"
                  type="number"
                  min="1"
                  max="20"
                  className="form-input"
                  value={situation.travellers}
                  onChange={(e) => setSituation({ ...situation, travellers: Number(e.target.value) || 1 })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="match-season">Weather / Season Suitability</label>
                <select
                  id="match-season"
                  className="form-select"
                  value={situation.season}
                  onChange={(e) => setSituation({ ...situation, season: e.target.value })}
                >
                  {SEASONS.map((s) => (
                    <option key={s || 'any'} value={s}>{s || 'Any Season'}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="match-cat">Category</label>
                <select
                  id="match-cat"
                  className="form-select"
                  value={situation.category}
                  onChange={(e) => setSituation({ ...situation, category: e.target.value })}
                >
                  {['All', 'Beaches', 'Mountains', 'Cities', 'Adventure', 'Heritage', 'Nature', 'Events'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ marginTop: '0.5rem' }}>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                Special Conditions & Accessibility Needs:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.9rem' }}>
                {ACCESSIBILITY_OPTIONS.map((opt) => {
                  const selected = situation.accessibilityNeeds.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`category-chip ${selected ? 'is-active' : ''}`}
                      onClick={() => toggleArrayField('accessibilityNeeds', opt.id)}
                    >
                      <ShieldCheck size={13} aria-hidden="true" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                Interests:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {INTEREST_OPTIONS.map((interest) => {
                    const selected = situation.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        className={`category-chip ${selected ? 'is-active' : ''}`}
                        onClick={() => toggleArrayField('interests', interest)}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>

                <button type="submit" className="btn-pill btn-primary" style={{ padding: '0.68rem 1.4rem' }}>
                  Find Best Matching Packages
                </button>
              </div>
            </div>
          </form>

          {loading ? (
            <p>Matching packages across partner agencies...</p>
          ) : packages.length === 0 ? (
            <div className="surface-card">
              <p style={{ margin: 0 }}>No packages matched your search filters. Try broadening your destination or budget.</p>
            </div>
          ) : (
            <div className="grid-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} onInspect={setInspectedPkg} />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="grid-2">
          {agencies.map((ag) => (
            <article key={ag._id} className="surface-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div>
                  <span className="tag-pill green" style={{ marginBottom: '0.4rem' }}>
                    <CheckCircle2 size={12} aria-hidden="true" /> Verified Agency
                  </span>
                  <h2 style={{ fontSize: '1.25rem', color: 'var(--brand-navy)' }}>{ag.name}</h2>
                  <p style={{ margin: '0.25rem 0', fontSize: '0.88rem', color: 'var(--brand-ocean)', fontWeight: 600 }}>
                    {ag.tagline}
                  </p>
                </div>
                <span className="tag-pill amber">
                  <Star size={12} fill="currentColor" aria-hidden="true" /> {ag.rating} ({ag.reviewsCount})
                </span>
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{ag.description}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.85rem' }}>
                {(ag.specialties || []).map((s) => (
                  <span key={s} className="tag-pill">{s}</span>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                <span>HQ: {ag.headquarters} · {ag.packageCount} active packages</span>
                <button
                  type="button"
                  className="btn-pill btn-outline"
                  onClick={() => {
                    setActiveTab('packages');
                  }}
                >
                  Browse Packages
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <dialog
        ref={detailDialogRef}
        className="tripnext-dialog"
        aria-labelledby="pkg-detail-title"
        onClose={() => setInspectedPkg(null)}
      >
        {inspectedPkg && (
          <>
            <div className="dialog-header">
              <div>
                <span className="tag-pill">{inspectedPkg.agency?.name}</span>
                <h1 id="pkg-detail-title" style={{ fontSize: '1.25rem', marginTop: '0.3rem' }}>
                  {inspectedPkg.title}
                </h1>
              </div>
              <button
                type="button"
                className="btn-pill btn-outline"
                onClick={() => setInspectedPkg(null)}
                aria-label="Close package details"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="dialog-content">
              <div className="grid-2" style={{ marginBottom: '1rem' }}>
                <img
                  src={inspectedPkg.imageUrl}
                  alt={inspectedPkg.title}
                  style={{ borderRadius: '12px', aspectRatio: '16 / 10', objectFit: 'cover', width: '100%' }}
                />
                <div>
                  <p style={{ marginTop: 0, color: 'var(--text-secondary)' }}>{inspectedPkg.summary}</p>
                  <p>
                    <strong>Price:</strong> ${inspectedPkg.pricePerPerson.toLocaleString()} / person ·{' '}
                    <strong>Duration:</strong> {inspectedPkg.durationDays} Days / {inspectedPkg.durationNights} Nights
                  </p>
                  <p>
                    <strong>Weather Suitability:</strong> {inspectedPkg.weatherSuitability}
                  </p>
                  <p>
                    <strong>Starting From:</strong> {(inspectedPkg.startingLocations || []).join(', ')}
                  </p>
                  {inspectedPkg.matchReasons?.length > 0 && (
                    <div className="alert-banner success">
                      <Sparkles size={17} aria-hidden="true" />
                      <div>
                        <strong>Why it matches your situation:</strong>
                        <ul style={{ margin: '0.3rem 0 0', paddingLeft: '1rem' }}>
                          {inspectedPkg.matchReasons.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid-2">
                <div>
                  <h2 style={{ fontSize: '1rem', marginBottom: '0.45rem' }}>Included in Package</h2>
                  <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.9rem' }}>
                    {(inspectedPkg.inclusions || []).map((inc) => (
                      <li key={inc}>{inc}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 style={{ fontSize: '1rem', marginBottom: '0.45rem' }}>Itinerary Highlights</h2>
                  {(inspectedPkg.itineraryHighlights || []).map((h) => (
                    <div key={h.day} style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                      <strong>Day {h.day} — {h.title}:</strong> {h.summary}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}

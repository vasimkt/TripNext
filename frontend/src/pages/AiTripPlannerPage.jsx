import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bot, CheckCircle2, MapPin, Navigation, Save, Sparkles, Wallet } from 'lucide-react';
import PrintableItinerary from '../components/PrintableItinerary';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const TRAVEL_STYLES = [
  'family-friendly',
  'solo',
  'senior-friendly',
  'honeymoon',
  'adventure',
  'budget',
  'luxury',
];

const SPECIAL_CONDITIONS = [
  'wheelchair-accessible',
  'step-free-hotels',
  'kid-friendly',
  'slow-pace',
  'vegetarian-dining',
];

export default function AiTripPlannerPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    startingLocation: 'New York',
    destination: searchParams.get('destination') || 'Santorini',
    travelDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    days: 4,
    travellers: 2,
    totalBudget: 2200,
    interestType: 'Beaches & Culture',
    travelType: user?.preferences?.defaultTravelType || 'family-friendly',
    specialConditions: [],
    save: Boolean(user),
  });

  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const toggleCondition = (cond) => {
    setForm((prev) => ({
      ...prev,
      specialConditions: prev.specialConditions.includes(cond)
        ? prev.specialConditions.filter((c) => c !== cond)
        : [...prev.specialConditions, cond],
    }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setStatusMsg('');

    try {
      const res = await api.generateTrip({
        ...form,
        save: Boolean(user && form.save),
      });
      setGeneratedPlan(res.data.tripPlan);
      setStatusMsg(
        res.data.saved
          ? 'Itinerary generated and saved to your TripNext Profile!'
          : 'Itinerary generated! Sign in anytime to save plans and download trips.'
      );
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveManual = async () => {
    if (!generatedPlan || !user) return;
    try {
      const res = await api.saveTrip(generatedPlan);
      setGeneratedPlan(res.data.tripPlan);
      setStatusMsg('Trip plan saved to your profile and linked with Budget Planner!');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="container section-block">
      <div className="no-print" style={{ marginBottom: '1.5rem' }}>
        <span className="tag-pill" style={{ marginBottom: '0.4rem' }}>
          <Bot size={13} aria-hidden="true" />
          Gemini AI + Google Maps Integration
        </span>
        <h1 style={{ fontSize: '2rem', color: 'var(--brand-navy)' }}>AI Trip Planner</h1>
        <p className="section-sub">
          Enter your origin, destination, dates, budget, and group profile to generate a complete day-wise itinerary with Google Maps route timings.
        </p>
      </div>

      <form className="surface-card no-print" onSubmit={handleGenerate} style={{ marginBottom: '1.75rem' }}>
        <div className="grid-4">
          <div className="form-field">
            <label htmlFor="ai-origin">Starting Location</label>
            <input
              id="ai-origin"
              className="form-input"
              required
              value={form.startingLocation}
              onChange={(e) => setForm({ ...form, startingLocation: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ai-destination">Destination</label>
            <input
              id="ai-destination"
              className="form-input"
              required
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ai-date">Travel Date</label>
            <input
              id="ai-date"
              type="date"
              className="form-input"
              required
              value={form.travelDate}
              onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ai-days">Number of Days</label>
            <input
              id="ai-days"
              type="number"
              min="1"
              max="14"
              className="form-input"
              required
              value={form.days}
              onChange={(e) => setForm({ ...form, days: Number(e.target.value) })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ai-travellers">Number of Travellers</label>
            <input
              id="ai-travellers"
              type="number"
              min="1"
              max="20"
              className="form-input"
              required
              value={form.travellers}
              onChange={(e) => setForm({ ...form, travellers: Number(e.target.value) })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ai-budget">Total Budget ($ USD)</label>
            <input
              id="ai-budget"
              type="number"
              min="200"
              step="50"
              className="form-input"
              required
              value={form.totalBudget}
              onChange={(e) => setForm({ ...form, totalBudget: Number(e.target.value) })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ai-interest">Interest Type</label>
            <input
              id="ai-interest"
              className="form-input"
              value={form.interestType}
              onChange={(e) => setForm({ ...form, interestType: e.target.value })}
              placeholder="e.g., Beaches, Heritage, Food"
            />
          </div>

          <div className="form-field">
            <label htmlFor="ai-travel-type">Travel Type</label>
            <select
              id="ai-travel-type"
              className="form-select"
              value={form.travelType}
              onChange={(e) => setForm({ ...form, travelType: e.target.value })}
            >
              {TRAVEL_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginTop: '0.35rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.45rem' }}>
            Special Conditions & Preferences:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {SPECIAL_CONDITIONS.map((cond) => {
                const active = form.specialConditions.includes(cond);
                return (
                  <button
                    key={cond}
                    type="button"
                    className={`category-chip ${active ? 'is-active' : ''}`}
                    onClick={() => toggleCondition(cond)}
                  >
                    {cond}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              {user && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.save}
                    onChange={(e) => setForm({ ...form, save: e.target.checked })}
                  />
                  Auto-save to My Trips
                </label>
              )}
              <button type="submit" className="btn-pill btn-primary" disabled={loading} style={{ padding: '0.7rem 1.45rem' }}>
                <Sparkles size={16} aria-hidden="true" />
                <span>{loading ? 'Generating Itinerary...' : 'Generate AI Trip Plan'}</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {errorMsg && <div className="alert-banner danger no-print">{errorMsg}</div>}
      {statusMsg && (
        <div className="alert-banner success no-print" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={17} aria-hidden="true" />
            {statusMsg}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {user && !generatedPlan?._id && (
              <button type="button" className="btn-pill btn-primary" onClick={handleSaveManual}>
                <Save size={14} aria-hidden="true" /> Save Trip Plan
              </button>
            )}
            <Link to="/budget-planner" className="btn-pill btn-outline">
              <Wallet size={14} aria-hidden="true" /> Open in Budget Planner
            </Link>
          </div>
        </div>
      )}

      {generatedPlan && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <PrintableItinerary tripPlan={generatedPlan} />

          {/* Google Maps Route Visualizer Panel */}
          <div className="surface-card no-print">
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Navigation size={18} color="var(--brand-ocean)" aria-hidden="true" />
              Google Maps Route Explorer
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
              <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                Route from <strong>{generatedPlan.startingLocation}</strong> to <strong>{generatedPlan.destination}</strong> ·{' '}
                {generatedPlan.routeSuggestions?.distanceText} ({generatedPlan.routeSuggestions?.estimatedTravelTime})
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
                  generatedPlan.startingLocation
                )}&destination=${encodeURIComponent(generatedPlan.destination)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-pill btn-outline"
              >
                <MapPin size={15} aria-hidden="true" />
                Open Live Directions in Google Maps
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, CloudSun, Compass, Sparkles, Star } from 'lucide-react';
import { api } from '../services/api';

export default function TravelGuidesPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'ai';

  const [tab, setTab] = useState(initialTab);
  const [budget, setBudget] = useState(1800);
  const [days, setDays] = useState(5);
  const [interest, setInterest] = useState('Beaches');
  const [travelType, setTravelType] = useState('family-friendly');
  const [aiResult, setAiResult] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRecommendations = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await api.getAiRecommendations({ budget, days, interest, travelType });
      setAiResult(res.data);
    } catch (_err) {
      // handled
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
    api
      .getDestinations()
      .then((res) => setDestinations(res.data.destinations || []))
      .catch(() => {});
  }, []);

  return (
    <div className="container section-block">
      <div style={{ marginBottom: '1.35rem' }}>
        <span className="tag-pill coral" style={{ marginBottom: '0.4rem' }}>
          <Sparkles size={13} aria-hidden="true" />
          AI Destination Suggestions & Curated Guides
        </span>
        <h1 style={{ fontSize: '2rem', color: 'var(--brand-navy)' }}>Travel Guides & Hidden Gems</h1>
        <p className="section-sub">
          Discover budget-matched destination suggestions, hidden local tourist spots, seasonal weather guides, and best months to visit.
        </p>
      </div>

      <div className="tablist" role="tablist" aria-label="Travel Guide Tabs">
        <button type="button" role="tab" aria-selected={tab === 'ai'} className="tab-btn" onClick={() => setTab('ai')}>
          AI Destination Suggestions
        </button>
        <button type="button" role="tab" aria-selected={tab === 'hidden'} className="tab-btn" onClick={() => setTab('hidden')}>
          Hidden Tourist Spots ({destinations.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'weather'} className="tab-btn" onClick={() => setTab('weather')}>
          Best Time & Weather Guides
        </button>
      </div>

      {tab === 'ai' && (
        <div>
          <form className="surface-card" onSubmit={fetchRecommendations} style={{ marginBottom: '1.5rem' }}>
            <div className="grid-4">
              <div className="form-field">
                <label htmlFor="guide-budget">Trip Budget ($ USD)</label>
                <input
                  id="guide-budget"
                  type="number"
                  min="300"
                  step="100"
                  className="form-input"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="guide-days">Trip Days</label>
                <input
                  id="guide-days"
                  type="number"
                  min="1"
                  max="20"
                  className="form-input"
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="guide-interest">Primary Interest</label>
                <select
                  id="guide-interest"
                  className="form-select"
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                >
                  {['Beaches', 'Mountains', 'Cities', 'Adventure', 'Heritage', 'Nature', 'Events', 'Food'].map((i) => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="guide-style">Travel Style</label>
                <select
                  id="guide-style"
                  className="form-select"
                  value={travelType}
                  onChange={(e) => setTravelType(e.target.value)}
                >
                  {['family-friendly', 'solo', 'senior-friendly', 'honeymoon', 'adventure', 'budget', 'luxury'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="btn-pill btn-primary" disabled={loading}>
              <Sparkles size={15} aria-hidden="true" />
              <span>{loading ? 'Analyzing Destinations...' : 'Get AI Destination Recommendations'}</span>
            </button>
          </form>

          {aiResult && (
            <>
              <div className="alert-banner success" style={{ marginBottom: '1.25rem' }}>
                <Compass size={18} aria-hidden="true" />
                <span>{aiResult.reasoning}</span>
              </div>

              <div className="grid-2">
                {(aiResult.recommendations || []).map((rec, i) => (
                  <article key={`${rec.name}-${i}`} className="surface-card">
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.75rem' }}>
                      {rec.imageUrl && (
                        <img
                          src={rec.imageUrl}
                          alt={rec.name}
                          style={{ width: '96px', height: '76px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                        />
                      )}
                      <div>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                          {rec.category && <span className="tag-pill">{rec.category}</span>}
                          {rec.rating && (
                            <span className="tag-pill amber">
                              <Star size={11} fill="currentColor" aria-hidden="true" /> {rec.rating}
                            </span>
                          )}
                          <span className="tag-pill green">~${rec.estimatedTripCost?.toLocaleString()} est.</span>
                        </div>
                        <h2 style={{ fontSize: '1.2rem' }}>{rec.name}, {rec.country}</h2>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{rec.whyItFits}</p>
                    <p style={{ fontSize: '0.86rem', background: '#fff7f2', padding: '0.6rem 0.75rem', borderRadius: '8px' }}>
                      <strong>Hidden Gem Tip:</strong> {rec.hiddenGemTip}
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                      {rec.destinationId && (
                        <Link to={`/destinations/${rec.destinationId}`} className="btn-pill btn-outline">
                          Full Guide
                        </Link>
                      )}
                      <Link to={`/ai-planner?destination=${encodeURIComponent(rec.name)}`} className="btn-pill btn-primary">
                        Plan Trip Here
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'hidden' && (
        <div className="grid-2">
          {destinations.map((dest) => (
            <article key={dest._id} className="surface-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.2rem' }}>{dest.name}, {dest.country}</h2>
                <Link to={`/destinations/${dest._id}`} className="btn-pill btn-outline">Explore</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {(dest.hiddenSpots || []).map((spot) => (
                  <div key={spot.name} style={{ padding: '0.7rem', borderRadius: '10px', background: '#fff7f2' }}>
                    <strong>{spot.name}</strong>
                    <p style={{ margin: '0.25rem 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{spot.description}</p>
                    <small style={{ color: '#b5440c', fontWeight: 600 }}>Insider Reason: {spot.whyGo}</small>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'weather' && (
        <div className="grid-3">
          {destinations.map((dest) => (
            <article key={dest._id} className="surface-card">
              <h2 style={{ fontSize: '1.18rem', marginBottom: '0.5rem' }}>{dest.name}, {dest.country}</h2>
              <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--brand-ocean)' }}>
                <Calendar size={16} aria-hidden="true" />
                Best Time: {dest.bestTimeToVisit}
              </p>
              <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <CloudSun size={16} aria-hidden="true" />
                {dest.weatherInfo?.climate} · Summer: {dest.weatherInfo?.avgTempSummer} · Winter: {dest.weatherInfo?.avgTempWinter}
              </p>
              <p style={{ fontSize: '0.84rem', background: 'var(--bg-muted)', padding: '0.6rem', borderRadius: '8px', margin: 0 }}>
                <strong>Packing Tip:</strong> {dest.weatherInfo?.packingTip}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

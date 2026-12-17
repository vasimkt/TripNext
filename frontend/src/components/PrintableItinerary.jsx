import { Calendar, Clock, MapPin, Navigation, Printer, Users, Wallet } from 'lucide-react';

export default function PrintableItinerary({ tripPlan }) {
  if (!tripPlan) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="surface-card" id="printable-itinerary-sheet">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '1rem',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <span className="tag-pill" style={{ marginBottom: '0.45rem' }}>
            {tripPlan.aiSource === 'gemini-api' ? 'Powered by Google Gemini AI' : 'TripNext Smart Itinerary'}
          </span>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--brand-navy)' }}>{tripPlan.title}</h2>
          <p style={{ margin: '0.4rem 0 0', color: 'var(--text-secondary)', maxWidth: '680px' }}>
            {tripPlan.overview}
          </p>
        </div>
        <button type="button" className="btn-pill btn-dark no-print" onClick={handlePrint}>
          <Printer size={16} aria-hidden="true" />
          <span>Download / Print PDF Itinerary</span>
        </button>
      </div>

      <div className="grid-4" style={{ marginBottom: '1.35rem' }}>
        <div className="surface-card" style={{ padding: '0.85rem', background: '#f8fbfe' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Route</div>
          <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
            <Navigation size={15} aria-hidden="true" />
            {tripPlan.startingLocation} → {tripPlan.destination}
          </strong>
        </div>
        <div className="surface-card" style={{ padding: '0.85rem', background: '#f8fbfe' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Dates & Duration</div>
          <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
            <Calendar size={15} aria-hidden="true" />
            {tripPlan.days} Days ({new Date(tripPlan.travelDate).toLocaleDateString()})
          </strong>
        </div>
        <div className="surface-card" style={{ padding: '0.85rem', background: '#f8fbfe' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Group & Style</div>
          <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
            <Users size={15} aria-hidden="true" />
            {tripPlan.travellers} Traveller(s) · {tripPlan.travelType}
          </strong>
        </div>
        <div className="surface-card" style={{ padding: '0.85rem', background: '#f8fbfe' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Estimated Total Cost</div>
          <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem', color: 'var(--brand-ocean)' }}>
            <Wallet size={15} aria-hidden="true" />
            ${Number(tripPlan.estimatedTotalCost || tripPlan.totalBudget).toLocaleString()}
          </strong>
        </div>
      </div>

      {tripPlan.routeSuggestions && (
        <div
          className="surface-card"
          style={{ background: '#f3f8fc', marginBottom: '1.35rem', padding: '1rem' }}
        >
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MapPin size={17} color="var(--brand-ocean)" aria-hidden="true" />
            Google Maps Route & Travel Time Suggestions
          </h3>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <strong>Distance:</strong> {tripPlan.routeSuggestions.distanceText} ·{' '}
            <strong>Estimated Transit Time:</strong> {tripPlan.routeSuggestions.estimatedTravelTime} ·{' '}
            <strong>Recommended Mode:</strong> {tripPlan.routeSuggestions.recommendedMode}
          </p>
          {tripPlan.routeSuggestions.waypoints?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.65rem' }}>
              {tripPlan.routeSuggestions.waypoints.map((wp, i) => (
                <span key={`${wp.name}-${i}`} className="tag-pill">
                  {i + 1}. {wp.name} ({wp.travelMinutesFromPrev}m)
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {tripPlan.budgetBreakdown && (
        <div style={{ marginBottom: '1.35rem' }}>
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.65rem' }}>Estimated Budget Breakdown</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            {Object.entries(tripPlan.budgetBreakdown).map(([k, v]) => (
              <div
                key={k}
                style={{
                  flex: '1 1 130px',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  background: '#ffffff',
                }}
              >
                <div style={{ fontSize: '0.78rem', textTransform: 'capitalize', color: 'var(--text-muted)' }}>
                  {k}
                </div>
                <strong style={{ fontSize: '1.05rem', color: 'var(--brand-navy)' }}>
                  ${Number(v).toLocaleString()}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.85rem' }}>Day-by-Day Travel Schedule</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {(tripPlan.dayWisePlan || []).map((day) => (
          <div
            key={day.day}
            style={{
              border: '1px solid var(--border-subtle)',
              borderRadius: '14px',
              padding: '1rem 1.15rem',
              background: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <h4 style={{ fontSize: '1.02rem', color: 'var(--brand-ocean)' }}>
                Day {day.day}: {day.theme}
              </h4>
              {day.placesToVisit?.length > 0 && (
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Highlights: {day.placesToVisit.join(' · ')}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {(day.schedule || []).map((item, idx) => (
                <div
                  key={`${day.day}-${idx}`}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '100px 1fr auto',
                    gap: '0.75rem',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '10px',
                    background: '#f8fafc',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--brand-navy)' }}>
                    <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} aria-hidden="true" />
                    {item.time}
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.activity}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {item.place} · {item.travelTime}
                    </div>
                    {item.notes && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                        Tip: {item.notes}
                      </div>
                    )}
                  </div>
                  <span className="tag-pill">${item.estimatedCost ?? 0}</span>
                </div>
              ))}
            </div>

            {day.mealsSuggestion && (
              <p style={{ margin: '0.7rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                <strong>Dining Suggestion:</strong> {day.mealsSuggestion}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

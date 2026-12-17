import { Link } from 'react-router-dom';
import { Bot, Compass, ShieldCheck, Sparkles, Wallet } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="container section-block">
      <div className="surface-card" style={{ padding: '2.25rem', marginBottom: '2rem' }}>
        <span className="tag-pill coral" style={{ marginBottom: '0.5rem' }}>About TripNext</span>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--brand-navy)' }}>
          One Unified Portal for Smarter, Situation-Matched Travel
        </h1>
        <p style={{ fontSize: '1.02rem', color: 'var(--text-secondary)', maxWidth: '780px' }}>
          TripNext was created to eliminate fragmented trip planning. Instead of jumping between dozens of travel agency websites, spreadsheets, and itinerary notes, TripNext aggregates verified agency tour packages into one transparent hub—matched to your exact situation, accessibility needs, travel dates, and budget.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <Link to="/packages" className="btn-pill btn-primary">Explore Unified Package Hub</Link>
          <Link to="/ai-planner" className="btn-pill btn-outline">Try Gemini AI Trip Planner</Link>
        </div>
      </div>

      <div className="grid-4">
        <div className="surface-card">
          <Sparkles size={26} color="var(--brand-coral)" aria-hidden="true" />
          <h2 style={{ fontSize: '1.1rem', marginTop: '0.65rem' }}>Situation-First Matching</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Filter packages for family-friendly, solo, senior-friendly, honeymoon, adventure, or wheelchair-accessible travel.
          </p>
        </div>
        <div className="surface-card">
          <Bot size={26} color="var(--brand-ocean)" aria-hidden="true" />
          <h2 style={{ fontSize: '1.1rem', marginTop: '0.65rem' }}>Gemini AI + Maps</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Instant day-by-day itineraries paired with distance estimates, transit modes, and printable PDF downloads.
          </p>
        </div>
        <div className="surface-card">
          <Wallet size={26} color="#166534" aria-hidden="true" />
          <h2 style={{ fontSize: '1.1rem', marginTop: '0.65rem' }}>Expense Discipline</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Split trip costs by category and get live alerts whenever your daily spending nears or exceeds planned limits.
          </p>
        </div>
        <div className="surface-card">
          <ShieldCheck size={26} color="var(--brand-navy)" aria-hidden="true" />
          <h2 style={{ fontSize: '1.1rem', marginTop: '0.65rem' }}>Verified Agencies</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Side-by-side transparent comparison of inclusions, availability, ratings, and agency credentials.
          </p>
        </div>
      </div>
    </div>
  );
}

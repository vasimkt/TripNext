import { Building2, Calendar, CheckSquare, Clock, ShieldCheck, Square, Star, Sun } from 'lucide-react';
import { useCompare } from '../context/CompareContext';

export default function PackageCard({ pkg, onInspect }) {
  const { selectedIds, toggleCompare } = useCompare();
  const isCompared = selectedIds.includes(pkg._id);

  return (
    <article className="package-card">
      <div className="package-media">
        <img src={pkg.imageUrl} alt={`${pkg.title} in ${pkg.destinationName}`} loading="lazy" />
        <div
          style={{
            position: 'absolute',
            inset: '0.75rem 0.75rem auto 0.75rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.4rem',
          }}
        >
          {pkg.matchScore ? (
            <span
              className="tag-pill green"
              style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.2)', background: '#127a46', color: '#fff' }}
            >
              {pkg.matchScore}% Situation Match
            </span>
          ) : (
            <span className="tag-pill" style={{ background: 'rgba(255,255,255,0.92)' }}>
              {pkg.category}
            </span>
          )}
          <span className="dest-rating-badge">
            <Star size={12} fill="#f5b318" color="#f5b318" aria-hidden="true" />
            {Number(pkg.rating).toFixed(1)}
          </span>
        </div>
      </div>

      <div className="package-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: 'var(--brand-ocean)',
            }}
          >
            <Building2 size={14} aria-hidden="true" />
            {pkg.agency?.name || 'Verified Partner Agency'}
          </span>
          <span
            className={`tag-pill ${
              pkg.availability?.status === 'Available'
                ? 'green'
                : pkg.availability?.status === 'Limited Slots'
                  ? 'amber'
                  : 'red'
            }`}
          >
            {pkg.availability?.status || 'Available'}
          </span>
        </div>

        <h3 style={{ fontSize: '1.08rem', color: 'var(--brand-navy)' }}>{pkg.title}</h3>

        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          {pkg.summary}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <span className="tag-pill">
            <Clock size={12} aria-hidden="true" />
            {pkg.durationDays}D / {pkg.durationNights}N
          </span>
          <span className="tag-pill coral">
            <Sun size={12} aria-hidden="true" />
            {pkg.suitableSeasons?.join(', ')}
          </span>
          {(pkg.travelTypes || []).slice(0, 2).map((t) => (
            <span key={t} className="tag-pill">
              {t}
            </span>
          ))}
        </div>

        {pkg.accessibilityFeatures?.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', color: '#145b33' }}>
            <ShieldCheck size={14} aria-hidden="true" />
            <span>{pkg.accessibilityFeatures.slice(0, 2).join(' · ')}</span>
          </div>
        )}

        {pkg.matchReasons?.length > 0 && (
          <ul
            style={{
              margin: '0.2rem 0 0',
              paddingLeft: '1.1rem',
              fontSize: '0.8rem',
              color: '#1b5e3b',
            }}
          >
            {pkg.matchReasons.slice(0, 2).map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="package-footer">
        <div>
          <strong style={{ fontSize: '1.22rem', color: 'var(--brand-navy)' }}>
            ${Number(pkg.pricePerPerson).toLocaleString()}
          </strong>
          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            per traveller
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <button
            type="button"
            className={`btn-pill ${isCompared ? 'btn-coral' : 'btn-outline'}`}
            onClick={() => toggleCompare(pkg._id)}
            aria-pressed={isCompared}
          >
            {isCompared ? <CheckSquare size={14} aria-hidden="true" /> : <Square size={14} aria-hidden="true" />}
            <span>{isCompared ? 'Compared' : 'Compare'}</span>
          </button>

          <button
            type="button"
            className="btn-pill btn-primary"
            onClick={() => onInspect(pkg)}
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}

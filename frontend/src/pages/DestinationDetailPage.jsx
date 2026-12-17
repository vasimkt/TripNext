import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Bot, Calendar, CloudSun, Compass, MapPin, Sparkles, Star } from 'lucide-react';
import PackageCard from '../components/PackageCard';
import { api } from '../services/api';

export default function DestinationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [destination, setDestination] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getDestination(id)
      .then((res) => {
        setDestination(res.data.destination);
        setPackages(res.data.packages || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container section-block"><p>Loading destination guide...</p></div>;
  if (!destination) return <div className="container section-block"><p>Destination not found.</p></div>;

  return (
    <div className="container section-block">
      <div className="surface-card" style={{ padding: 0, overflow: 'hidden', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative', minHeight: 'clamp(250px, 34vw, 390px)', display: 'flex', alignItems: 'flex-end' }}>
          <img
            src={destination.imageUrl}
            alt={`${destination.name}, ${destination.country}`}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              width: '100%',
              background: 'linear-gradient(180deg, rgba(10,20,35,0.2) 0%, rgba(10,20,35,0.85) 100%)',
              padding: 'clamp(1.15rem, 3vw, 2.25rem)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              color: '#fff',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span className="tag-pill" style={{ background: 'rgba(255,255,255,0.9)' }}>{destination.category}</span>
              <span className="tag-pill coral">
                <Star size={12} fill="currentColor" aria-hidden="true" /> {destination.rating}
              </span>
              <span className="tag-pill green">~${destination.averageDailyBudget}/day avg</span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.75rem)', color: '#fff' }}>
              {destination.name}, {destination.country}
            </h1>
            <p style={{ maxWidth: '720px', color: 'rgba(255,255,255,0.9)', margin: '0.4rem 0 0' }}>
              {destination.description || destination.summary}
            </p>
          </div>
        </div>

        <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.92rem' }}>
            <div>
              <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--brand-ocean)' }}>
                <Calendar size={16} aria-hidden="true" /> Best Time to Visit
              </strong>
              <span>{destination.bestTimeToVisit}</span>
            </div>
            <div>
              <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--brand-ocean)' }}>
                <CloudSun size={16} aria-hidden="true" /> Climate & Weather
              </strong>
              <span>
                {destination.weatherInfo?.climate} · Summer {destination.weatherInfo?.avgTempSummer} / Winter {destination.weatherInfo?.avgTempWinter}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <Link
              to={`/ai-planner?destination=${encodeURIComponent(destination.name)}`}
              className="btn-pill btn-primary"
            >
              <Bot size={16} aria-hidden="true" />
              <span>Plan AI Trip Here</span>
            </Link>
            <Link
              to={`/packages?destination=${encodeURIComponent(destination.name)}`}
              className="btn-pill btn-coral"
            >
              <span>Match Agency Packages</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        <div className="surface-card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <MapPin size={20} color="var(--brand-ocean)" aria-hidden="true" />
            Popular Tourist Places
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(destination.popularPlaces || []).map((place) => (
              <div key={place.name} style={{ padding: '0.75rem', borderRadius: '10px', background: 'var(--bg-muted)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{place.name}</strong>
                  <span className="tag-pill">{place.category}</span>
                </div>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {place.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Sparkles size={20} color="var(--brand-coral)" aria-hidden="true" />
            Hidden Tourist Spots & Local Tips
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(destination.hiddenSpots || []).map((spot) => (
              <div key={spot.name} style={{ padding: '0.75rem', borderRadius: '10px', background: '#fff7f2', border: '1px solid #f9dec9' }}>
                <strong>{spot.name}</strong>
                <p style={{ margin: '0.25rem 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {spot.description}
                </p>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#b5440c' }}>
                  Why go: {spot.whyGo}
                </span>
              </div>
            ))}
            {destination.weatherInfo?.packingTip && (
              <div className="alert-banner success" style={{ marginTop: '0.3rem' }}>
                <Compass size={18} aria-hidden="true" />
                <span><strong>Packing Advice:</strong> {destination.weatherInfo.packingTip}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <section aria-labelledby="dest-packages-heading">
        <h2 id="dest-packages-heading" style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>
          Agency Tour Packages for {destination.name} ({packages.length})
        </h2>
        {packages.length === 0 ? (
          <div className="surface-card"><p style={{ margin: 0 }}>No agency packages listed yet for this destination.</p></div>
        ) : (
          <div className="grid-3">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg._id}
                pkg={pkg}
                onInspect={() => navigate(`/packages?highlight=${pkg._id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

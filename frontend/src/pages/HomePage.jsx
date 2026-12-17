import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, Compass, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import HeroSection from '../components/HeroSection';
import DestinationCard from '../components/DestinationCard';
import PackageCard from '../components/PackageCard';
import { api } from '../services/api';

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [destinations, setDestinations] = useState([]);
  const [featuredPackages, setFeaturedPackages] = useState([]);
  const [apiNotice, setApiNotice] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setApiNotice('');
    Promise.all([
      api.getDestinations({
        category: selectedCategory,
        sort: sortBy,
        limit: 5,
      }),
      api.getPackages({ sort: 'popular' }),
    ])
      .then(([destRes, pkgRes]) => {
        setDestinations(destRes.data.destinations || []);
        setFeaturedPackages((pkgRes.data.packages || []).slice(0, 3));
      })
      .catch((err) => {
        setApiNotice(err.message || 'Unable to connect to TripNext API.');
      })
      .finally(() => setLoading(false));
  }, [selectedCategory, sortBy]);

  const handleHeroSearch = ({ destination, travelDate, travellers }) => {
    const params = new URLSearchParams();
    if (destination) params.set('destination', destination);
    if (travelDate) params.set('date', travelDate);
    if (travellers) params.set('travellers', String(travellers));
    if (selectedCategory !== 'All') params.set('category', selectedCategory);
    navigate(`/packages?${params.toString()}`);
  };

  return (
    <div>
      <HeroSection
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onSearchSubmit={handleHeroSearch}
      />

      {/* Popular Destinations Section matching TripNext layout */}
      <section className="section-block container" aria-labelledby="popular-destinations-heading">
        <div className="section-header-centered">
          <div className="section-spacer-left" aria-hidden="true" />
          <div className="section-title-lines">
            <div className="section-heading-row">
              <h2 id="popular-destinations-heading">
                <Compass size={22} color="var(--brand-ocean)" aria-hidden="true" />
                <span>Popular Destinations</span>
              </h2>
            </div>
            <p className="section-sub">Explore the most loved places around the world</p>
          </div>
          <Link to="/destinations" className="btn-pill btn-outline">
            <span>View All</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="destinations-5grid">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="dest-card"
                style={{ borderRadius: '18px', background: '#e3ecf4' }}
              />
            ))}
          </div>
        ) : apiNotice ? (
          <div className="alert-banner warning" role="status">
            <span>{apiNotice}</span>
          </div>
        ) : destinations.length === 0 ? (
          <div className="surface-card" style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              No destinations matched the <strong>{selectedCategory}</strong> filter yet.
            </p>
            <button
              type="button"
              className="btn-pill btn-primary"
              style={{ marginTop: '0.85rem' }}
              onClick={() => setSelectedCategory('All')}
            >
              Show All Destinations
            </button>
          </div>
        ) : (
          <div className="destinations-5grid">
            {destinations.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        )}
      </section>

      {/* Unified Agency Package Hub & Situation Matching Spotlight */}
      <section className="section-block" style={{ background: '#ffffff', borderBlock: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '1rem',
              marginBottom: '1.5rem',
            }}
          >
            <div>
              <span className="tag-pill coral" style={{ marginBottom: '0.45rem' }}>
                <Sparkles size={13} aria-hidden="true" />
                Unified Agency Package Hub
              </span>
              <h2 style={{ fontSize: 'clamp(1.35rem, 2.2vw, 1.8rem)', color: 'var(--brand-navy)' }}>
                Packages Matched to Your Exact Situation
              </h2>
              <p className="section-sub">
                Compare curated tour packages from verified agencies side-by-side—filtered by budget, family/senior/solo needs, accessibility, and weather.
              </p>
            </div>
            <Link to="/packages" className="btn-pill btn-primary">
              <span>Launch Smart Package Matcher</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid-3">
            {featuredPackages.map((pkg) => (
              <PackageCard
                key={pkg._id}
                pkg={pkg}
                onInspect={() => navigate(`/packages?highlight=${pkg._id}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Core Platform Capabilities Grid */}
      <section className="section-block container">
        <div className="grid-3">
          <div className="surface-card">
            <Bot size={28} color="var(--brand-ocean)" aria-hidden="true" />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.15rem' }}>Gemini AI Trip Planner</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Generate day-by-day travel schedules, Google Maps route times, attraction stops, and budget estimates tailored to your dates and group.
            </p>
            <Link to="/ai-planner" className="btn-pill btn-outline">
              Plan with AI <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="surface-card">
            <Wallet size={28} color="var(--brand-coral)" aria-hidden="true" />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.15rem' }}>Smart Budget & Expense Tracker</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Split total budget across Transport, Hotel, Food, and Activities. Track daily expenses with automated over-limit warning alerts.
            </p>
            <Link to="/budget-planner" className="btn-pill btn-outline">
              Open Budget Planner <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="surface-card">
            <ShieldCheck size={28} color="#166534" aria-hidden="true" />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.15rem' }}>Hidden Gems & Weather Guides</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Unlock AI destination recommendations by budget and interest, uncover local hidden spots, and plan around peak seasonal weather.
            </p>
            <Link to="/guides" className="btn-pill btn-outline">
              Explore Travel Guides <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

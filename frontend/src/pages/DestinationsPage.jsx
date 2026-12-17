import { useEffect, useState } from 'react';
import { Compass, Search } from 'lucide-react';
import DestinationCard from '../components/DestinationCard';
import { api } from '../services/api';

const CATEGORIES = ['All', 'Beaches', 'Mountains', 'Cities', 'Adventure', 'Heritage', 'Nature', 'Events'];

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('popular');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getDestinations({ category, search, sort })
      .then((res) => setDestinations(res.data.destinations || []))
      .catch(() => setDestinations([]))
      .finally(() => setLoading(false));
  }, [category, search, sort]);

  return (
    <div className="container section-block">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--brand-navy)', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <Compass size={28} color="var(--brand-ocean)" aria-hidden="true" />
          Explore Destinations
        </h1>
        <p className="section-sub">
          Discover top cities, coastal retreats, heritage wonders, and seasonal adventures.
        </p>
      </div>

      <div className="surface-card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1 1 260px' }}>
            <Search size={18} color="var(--text-muted)" aria-hidden="true" />
            <label htmlFor="dest-search-box" className="visually-hidden">Search destinations</label>
            <input
              id="dest-search-box"
              type="search"
              className="form-input"
              placeholder="Search city, country, or experience..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="sort-select-wrap">
            <label htmlFor="dest-sort-select">Sort by:</label>
            <select
              id="dest-sort-select"
              className="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="popular">Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="budget_asc">Lowest Daily Budget</option>
              <option value="budget_desc">Luxury Budget</option>
              <option value="name">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        <div className="category-chips-group" style={{ marginTop: '0.9rem' }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`category-chip ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p>Loading destinations...</p>
      ) : destinations.length === 0 ? (
        <div className="surface-card">
          <p style={{ margin: 0 }}>No destinations found matching your filters.</p>
        </div>
      ) : (
        <div className="grid-3">
          {destinations.map((dest) => (
            <div key={dest._id} className="surface-card" style={{ padding: '0.85rem' }}>
              <DestinationCard destination={dest} />
              <div style={{ marginTop: '0.8rem', paddingInline: '0.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <span className="tag-pill">{dest.category}</span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--brand-ocean)' }}>
                    ~${dest.averageDailyBudget}/day
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {dest.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

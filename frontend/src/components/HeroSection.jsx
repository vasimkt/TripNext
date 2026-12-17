import { useState } from 'react';
import {
  Bot,
  Building2,
  Calendar,
  Compass,
  Filter,
  Globe,
  Landmark,
  LayoutGrid,
  Leaf,
  MapPin,
  Mountain,
  Palmtree,
  Search,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';

const CATEGORY_CHIPS = [
  { id: 'All', label: 'All', icon: LayoutGrid },
  { id: 'Beaches', label: 'Beaches', icon: Palmtree },
  { id: 'Mountains', label: 'Mountains', icon: Mountain },
  { id: 'Cities', label: 'Cities', icon: Building2 },
  { id: 'Adventure', label: 'Adventure', icon: Compass },
  { id: 'Heritage', label: 'Heritage', icon: Landmark },
  { id: 'Nature', label: 'Nature', icon: Leaf },
  { id: 'Events', label: 'Events', icon: Calendar },
];

export default function HeroSection({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  onSearchSubmit,
}) {
  const [travelDate, setTravelDate] = useState('');
  const [travellers, setTravellers] = useState('1');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchSubmit({
      destination: searchQuery,
      travelDate,
      travellers: Number(travellers) || 1,
    });
  };

  return (
    <section className="hero-wrapper" aria-label="Plan Your Adventure">
      <div className="hero-inner">
        <h1 className="hero-headline">
          Plan Your Next Adventure
          <br />
          with <span className="brand-trip">Trip</span>
          <span className="brand-next">Next</span>
        </h1>
        <p className="hero-subtext">
          Discover. Plan. Travel. Explore the world smarter!
        </p>

        <search>
          <form className="hero-search-card" onSubmit={handleSubmit}>
            <div className="hero-field">
              <MapPin size={19} className="hero-field-icon" aria-hidden="true" />
              <label htmlFor="hero-destination-input" className="visually-hidden">
                Where do you want to go?
              </label>
              <input
                id="hero-destination-input"
                type="text"
                list="tripnext-dest-suggestions"
                placeholder="Where do you want to go?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <datalist id="tripnext-dest-suggestions">
                <option value="Paris" />
                <option value="Santorini" />
                <option value="Tokyo" />
                <option value="New York" />
                <option value="Bali" />
                <option value="Interlaken" />
                <option value="Kyoto" />
              </datalist>
            </div>

            <div className="hero-field">
              <Calendar size={19} className="hero-field-icon" aria-hidden="true" />
              <label htmlFor="hero-date-input" className="visually-hidden">
                Select Date
              </label>
              <input
                id="hero-date-input"
                type="date"
                aria-label="Select Date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
              />
            </div>

            <div className="hero-field">
              <Users size={19} className="hero-field-icon" aria-hidden="true" />
              <label htmlFor="hero-travellers-select" className="visually-hidden">
                Travellers
              </label>
              <select
                id="hero-travellers-select"
                value={travellers}
                onChange={(e) => setTravellers(e.target.value)}
              >
                <option value="1">1 Traveller</option>
                <option value="2">2 Travellers</option>
                <option value="3">3 Travellers</option>
                <option value="4">4 Travellers</option>
                <option value="6">5+ Group / Family</option>
              </select>
            </div>

            <button type="submit" className="hero-search-btn">
              <Search size={18} aria-hidden="true" />
              <span>Search</span>
            </button>
          </form>
        </search>

        <div className="category-bar">
          <div className="category-chips-group" role="group" aria-label="Filter by Category">
            <span className="filter-label">
              <Filter size={15} aria-hidden="true" />
              Filter by Category:
            </span>
            {CATEGORY_CHIPS.map((chip) => {
              const Icon = chip.icon;
              const isActive = selectedCategory === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  className={`category-chip ${isActive ? 'is-active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => onCategoryChange(chip.id)}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          <div className="sort-select-wrap">
            <label htmlFor="hero-sort-select">Sort by:</label>
            <select
              id="hero-sort-select"
              className="sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
            >
              <option value="popular">Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="budget_asc">Budget Friendly</option>
              <option value="budget_desc">Luxury</option>
            </select>
          </div>
        </div>
      </div>

      <div className="value-prop-strip">
        <div className="value-prop-grid">
          <div className="value-prop-item">
            <Globe size={24} aria-hidden="true" />
            <span>Explore Top Destinations</span>
          </div>
          <div className="value-prop-item">
            <Bot size={24} aria-hidden="true" />
            <span>AI-Powered Trip Planning</span>
          </div>
          <div className="value-prop-item">
            <Wallet size={24} aria-hidden="true" />
            <span>Smart Budget Planner</span>
          </div>
          <div className="value-prop-item">
            <ShieldCheck size={24} aria-hidden="true" />
            <span>Travel with Confidence</span>
          </div>
        </div>
      </div>
    </section>
  );
}

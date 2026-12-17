import { Link } from 'react-router-dom';
import { Plane } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer no-print">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ color: '#fff' }}>
              <Plane size={24} color="#f26522" aria-hidden="true" />
              <span>
                <span style={{ color: '#ffffff' }}>Trip</span>
                <span className="brand-next">Next</span>
              </span>
            </Link>
            <p style={{ marginTop: '0.75rem', fontSize: '0.9rem', color: '#9bb0c4' }}>
              Unified Tourist Hub & Travel Agency Package Aggregator Portal. Matching travellers with tailored agency packages, Gemini AI trip itineraries, and real-time budget control.
            </p>
          </div>

          <div>
            <h3 style={{ color: '#ffffff', fontSize: '1rem' }}>Explore</h3>
            <ul className="footer-links">
              <li><Link to="/destinations">Popular Destinations</Link></li>
              <li><Link to="/packages">Unified Package Hub</Link></li>
              <li><Link to="/guides">AI Destination Guides</Link></li>
              <li><Link to="/ai-planner">AI Trip Planner</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ color: '#ffffff', fontSize: '1rem' }}>Planning Tools</h3>
            <ul className="footer-links">
              <li><Link to="/budget-planner">Smart Budget Planner</Link></li>
              <li><Link to="/budget-planner?tab=expenses">Daily Expense Tracker</Link></li>
              <li><Link to="/profile">My Saved Trips & PDF</Link></li>
              <li><Link to="/agency-dashboard">Agency Partner Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ color: '#ffffff', fontSize: '1rem' }}>Company & Support</h3>
            <ul className="footer-links">
              <li><Link to="/about">About TripNext</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Register Account</Link></li>
            </ul>
          </div>
        </div>

        <div
          style={{
            marginTop: '2.2rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid rgba(255,255,255,0.12)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontSize: '0.84rem',
            color: '#8ca2b7',
          }}
        >
          <span>© {new Date().getFullYear()} TripNext — Unified Tourist Hub & Agency Portal</span>
          <span>Built with MERN Stack · Gemini AI · Google Maps Integration</span>
        </div>
      </div>
    </footer>
  );
}

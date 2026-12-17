import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LogOut,
  Menu,
  Plane,
  Shield,
  Store,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const exitDialogRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('.nav-dropdown-wrap')) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleConfirmExit = async () => {
    await logout();
    localStorage.removeItem('tripnext_guest_preferences');
    exitDialogRef.current?.close();
    navigate('/');
  };

  const isExploreActive =
    location.pathname.startsWith('/destinations') || location.pathname.startsWith('/packages');
  const isGuidesActive = location.pathname.startsWith('/guides');

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand-logo" aria-label="TripNext Home">
            <Plane className="brand-logo-icon" size={26} strokeWidth={2.3} aria-hidden="true" />
            <span>
              <span className="brand-trip">Trip</span>
              <span className="brand-next">Next</span>
            </span>
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-expanded={mobileOpen}
            aria-controls="primary-navigation"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            <span>Menu</span>
          </button>

          <nav
            id="primary-navigation"
            aria-label="Primary"
            className={`primary-nav ${mobileOpen ? 'is-open' : ''}`}
          >
            <ul className="nav-list">
              <li>
                <NavLink
                  to="/"
                  end
                  className="nav-link"
                  aria-current={location.pathname === '/' ? 'page' : undefined}
                >
                  Home
                </NavLink>
              </li>

              <li className="nav-dropdown-wrap">
                <button
                  type="button"
                  className={`nav-dropdown-btn ${isExploreActive ? 'is-active' : ''}`}
                  aria-expanded={openDropdown === 'explore'}
                  aria-controls="explore-dropdown"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === 'explore' ? null : 'explore'))
                  }
                >
                  <span>Explore Destinations</span>
                  <ChevronDown size={15} aria-hidden="true" />
                </button>
                {openDropdown === 'explore' && (
                  <ul id="explore-dropdown" className="nav-dropdown-menu">
                    <li>
                      <Link to="/destinations">
                        Popular Destinations
                        <small>Browse top global cities, beaches & mountains</small>
                      </Link>
                    </li>
                    <li>
                      <Link to="/packages">
                        Unified Agency Package Hub
                        <small>Smart situation matching & side-by-side compare</small>
                      </Link>
                    </li>
                    <li>
                      <Link to="/packages?tab=agencies">
                        Partner Travel Agencies
                        <small>Verified agencies & specialized tour operators</small>
                      </Link>
                    </li>
                  </ul>
                )}
              </li>

              <li>
                <NavLink
                  to="/ai-planner"
                  className="nav-link"
                  aria-current={location.pathname === '/ai-planner' ? 'page' : undefined}
                >
                  AI Trip Planner
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/budget-planner"
                  className="nav-link"
                  aria-current={location.pathname === '/budget-planner' ? 'page' : undefined}
                >
                  Budget Planner
                </NavLink>
              </li>

              <li className="nav-dropdown-wrap">
                <button
                  type="button"
                  className={`nav-dropdown-btn ${isGuidesActive ? 'is-active' : ''}`}
                  aria-expanded={openDropdown === 'guides'}
                  aria-controls="guides-dropdown"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === 'guides' ? null : 'guides'))
                  }
                >
                  <span>Travel Guides</span>
                  <ChevronDown size={15} aria-hidden="true" />
                </button>
                {openDropdown === 'guides' && (
                  <ul id="guides-dropdown" className="nav-dropdown-menu">
                    <li>
                      <Link to="/guides">
                        AI Destination Suggestions
                        <small>Budget & interest-based smart recommendations</small>
                      </Link>
                    </li>
                    <li>
                      <Link to="/guides?tab=hidden">
                        Hidden Tourist Spots
                        <small>Off-the-beaten-path gems curated for explorers</small>
                      </Link>
                    </li>
                    <li>
                      <Link to="/guides?tab=weather">
                        Best Time & Weather Guides
                        <small>Seasonal peaks, temperatures & packing tips</small>
                      </Link>
                    </li>
                  </ul>
                )}
              </li>

              <li>
                <NavLink
                  to="/about"
                  className="nav-link"
                  aria-current={location.pathname === '/about' ? 'page' : undefined}
                >
                  About Us
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/contact"
                  className="nav-link"
                  aria-current={location.pathname === '/contact' ? 'page' : undefined}
                >
                  Contact Us
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className="header-actions">
            {!user ? (
              <>
                <Link to="/login" className="btn-pill btn-outline">
                  <User size={15} aria-hidden="true" />
                  <span>Login</span>
                </Link>
                <Link to="/register" className="btn-pill btn-dark">
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link to="/profile" className="btn-pill btn-outline">
                  <User size={15} aria-hidden="true" />
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
                {user.role === 'agency' && (
                  <Link to="/agency-dashboard" className="btn-pill btn-primary">
                    <Store size={15} aria-hidden="true" />
                    <span>Agency Hub</span>
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin" className="btn-pill btn-dark">
                    <Shield size={15} aria-hidden="true" />
                    <span>Admin</span>
                  </Link>
                )}
                <button type="button" className="btn-pill btn-outline" onClick={handleLogout}>
                  <LogOut size={15} aria-hidden="true" />
                  <span className="hide-on-xs">Logout</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="btn-pill btn-exit"
              onClick={() => exitDialogRef.current?.showModal()}
              aria-label="Exit TripNext Session"
            >
              <span className="hide-on-xs">Exit</span>
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={exitDialogRef}
        className="tripnext-dialog"
        aria-labelledby="exit-dialog-title"
        style={{ maxWidth: '440px' }}
      >
        <div className="dialog-header">
          <h1 id="exit-dialog-title" style={{ fontSize: '1.15rem' }}>
            Exit Session?
          </h1>
          <button
            type="button"
            className="btn-pill btn-outline"
            onClick={() => exitDialogRef.current?.close()}
            aria-label="Close dialog"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="dialog-content">
          <p style={{ marginTop: 0, color: 'var(--text-secondary)' }}>
            Exiting will sign you out (if logged in), clear active guest filters, and return cleanly to the TripNext home page.
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem' }}>
            <button
              type="button"
              autoFocus
              className="btn-pill btn-outline"
              onClick={() => exitDialogRef.current?.close()}
            >
              Stay on TripNext
            </button>
            <button type="button" className="btn-pill btn-exit" onClick={handleConfirmExit}>
              Confirm Exit
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

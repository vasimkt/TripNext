import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CompareProvider } from './context/CompareContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CompareDrawer from './components/CompareDrawer';
import ScrollToTopButton from './components/ScrollToTopButton';

import HomePage from './pages/HomePage';
import DestinationsPage from './pages/DestinationsPage';
import DestinationDetailPage from './pages/DestinationDetailPage';
import PackagesHubPage from './pages/PackagesHubPage';
import AiTripPlannerPage from './pages/AiTripPlannerPage';
import BudgetPlannerPage from './pages/BudgetPlannerPage';
import TravelGuidesPage from './pages/TravelGuidesPage';
import ProfilePage from './pages/ProfilePage';
import AgencyDashboardPage from './pages/AgencyDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

export default function App() {
  return (
    <AuthProvider>
      <CompareProvider>
        <BrowserRouter>
          <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main id="main-content" tabIndex={-1} style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/destinations" element={<DestinationsPage />} />
                <Route path="/destinations/:id" element={<DestinationDetailPage />} />
                <Route path="/packages" element={<PackagesHubPage />} />
                <Route path="/ai-planner" element={<AiTripPlannerPage />} />
                <Route path="/budget-planner" element={<BudgetPlannerPage />} />
                <Route path="/guides" element={<TravelGuidesPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/agency-dashboard" element={<AgencyDashboardPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Routes>
            </main>
            <CompareDrawer />
            <ScrollToTopButton />
            <Footer />
          </div>
        </BrowserRouter>
      </CompareProvider>
    </AuthProvider>
  );
}

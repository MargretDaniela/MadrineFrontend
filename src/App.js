import React, { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import LandingPage from './ClientPages/landing_page';
import Booking from './ClientPages/booking';
import ApartmentUnits from './ClientPages/ApartmentUnits';
import ContactPage from './ClientPages/ContactPage';
import NavbarLayout from './components/NavbarLayout';
import Footer from './components/footer';
import InfoPage from './ClientPages/info';
import PersonalBookings from './ClientPages/Personalbookings';
import AmenitiesPage from './ClientPages/amenities';
// import UnitVisibility from './ClientPages/UnitVisibility';

// Admin Pages
import AdminLogin from './DashboardPages/AdminLogin';
import AdminDashboard from './DashboardPages/AdminDashboard';
import AdminLayout from './components/AdminLayout';
import CreateNewAdmin from './DashboardPages/createBabyAdmin';
import ViewAllAdmins from './DashboardPages/ViewAllAdmins';
import AuditTrailPage from './DashboardPages/AuditTrailPage';
import ViewAllBookings from './DashboardPages/ViewAllBookings';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import ManageUnitTypes from './DashboardPages/ManageUnitTypes';
import ManageGuestInfo from './DashboardPages/ManageGuestInfo';
import ManageAmenities from './DashboardPages/ManageAmenities';
import AdminViewFeedback from './DashboardPages/AdminViewFeedback';
// import BookingStats from './DashboardPages/BookinStats';
import AdminManageLandingPage from './DashboardPages/AminManageLandingSlides';
import DashboardOverview from './DashboardPages/DashboardOverview';

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// ✅ Page wrapper for animations
const PageWrapper = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}   // start faded & slightly below
      animate={{ opacity: 1, y: 0 }}    // animate in
      exit={{ opacity: 0, y: -20 }}     // exit up & fade
      transition={{ duration: 0.5 }}    // smooth speed
    >
      {children}
    </motion.div>
  );
};

function AppWrapper() {
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('adminToken'));
  const location = useLocation();
  const navigate = useNavigate();

  const isAdminPage =
    location.pathname.startsWith('/propvista') || location.pathname === '/propvista/login';

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminRefreshToken');
    setAdminToken(null);
    navigate('/propvista/login');
  };

  return (
    <>
      {!isAdminPage && <NavbarLayout />}

      {/* ✅ AnimatePresence for route transitions */}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public Client Routes */}
          <Route path="/" element={<PageWrapper><LandingPage /></PageWrapper>} />
          <Route path="/booking" element={<PageWrapper><Booking /></PageWrapper>} />
          <Route path="/contact" element={<PageWrapper><ContactPage /></PageWrapper>} />
          <Route path="/apartment-units" element={<PageWrapper><ApartmentUnits /></PageWrapper>} />
          <Route path="/info" element={<PageWrapper><InfoPage /></PageWrapper>} />
          {/* <Route path="/unit-visibility" element={<UnitVisibility />} /> */}
          <Route path="/amenities" element={<PageWrapper><AmenitiesPage /></PageWrapper>} />
          <Route path="/personal-bookings" element={<PageWrapper><PersonalBookings /></PageWrapper>} />

          {/* Admin Auth Route */}
          <Route
            path="/propvista/login"
            element={<AdminLogin onLoginSuccess={setAdminToken} />}
          />

          {/* Protected Admin Routes (no animation needed here) */}
          <Route
            path="/propvista"
            element={
              <ProtectedAdminRoute>
                <AdminLayout onLogout={handleLogout} />
              </ProtectedAdminRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="bookings" element={<ViewAllBookings />} />
            <Route path="create-admin" element={<CreateNewAdmin token={adminToken} />} />
            <Route path="admins" element={<ViewAllAdmins token={adminToken} />} />
            <Route path="unit-types" element={<ManageUnitTypes token={adminToken} />} />
            <Route path="guest-info" element={<ManageGuestInfo />} />
            <Route path="amenities" element={<ManageAmenities />} />
            <Route path="view-feedback" element={<AdminViewFeedback />} />
            {/* <Route path="booking-stats" element={<BookingStats />} /> */}
            <Route path="dashboard-overview" element={<DashboardOverview />} />
            <Route path="landing-slides" element={<AdminManageLandingPage />} />
            <Route path="audit-trail" element={<AuditTrailPage />} />
          </Route>
        </Routes>
      </AnimatePresence>

      {!isAdminPage && <Footer />}
    </>
  );
}

function App() {
  return (
    <Router>
      <AppWrapper />
    </Router>
  );
}

export default App;

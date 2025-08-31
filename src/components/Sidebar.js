import React, { useEffect, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import '../styles/sidebar.css';
import DinaApartmentsLogo from '../images/DinaApartmentsLogo.jpg';
import axiosWithAuth from '../components/UseRefreshTokens';
import {
  FaTachometerAlt,
  FaUserShield,
  FaUsersCog,
  FaBookOpen,
  FaSignOutAlt,
  FaBuilding,
  FaUser,
  FaChartBar,
  FaComments,
  FaPaintBrush,
  FaConciergeBell,
  FaClipboardList
} from 'react-icons/fa';

const Sidebar = React.memo(() => {
  const navigate = useNavigate();
  const adminRole = localStorage.getItem('adminRole');
  const canViewBookings = localStorage.getItem('canViewBookings') === 'true';

  const fetchCounts = useCallback(async () => {
    try {
      const authAxios = axiosWithAuth();
      await authAxios.get('/bookings/unread/count');
      await authAxios.get('/feedback/unread/count');
      // Counts are fetched but not stored since not displayed
    } catch (err) {
      console.error('❌ Failed to fetch counts:', err);
    }
  }, []);

  useEffect(() => {
    fetchCounts();
    const interval = setInterval(fetchCounts, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, [fetchCounts]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/propvista/login');
  };

  return (
    <div className="admin-sidebar open">
      <div className="sidebar-header">
        <img src={DinaApartmentsLogo} alt="Dina Apartments Logo" className="sidebar-logo" />
        <h4 style={{ textAlign: 'center' }}>Dina Apartments Admin Dashboard</h4>
      </div>

      <ul className="list-unstyled">
        <li>
          <NavLink to="/propvista/dashboard" className="sidebar-link">
            <FaTachometerAlt className="me-2" />
            Dashboard
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/propvista/dashboard-overview"
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
          >
            <FaChartBar className="me-2" />
            Dashboard Overview
          </NavLink>
        </li>

        {adminRole === 'super_admin' && (
          <>
            <li>
              <NavLink to="/propvista/create-admin" className="sidebar-link">
                <FaUserShield className="me-2" />
                Create Admin
              </NavLink>
            </li>
            <li>
              <NavLink to="/propvista/admins" className="sidebar-link">
                <FaUsersCog className="me-2" />
                Manage Admins
              </NavLink>
            </li>
          </>
        )}

        {canViewBookings && (
          <li>
            <NavLink to="/propvista/bookings" className="sidebar-link">
              <FaBookOpen className="me-2" />
              Bookings
            </NavLink>
          </li>
        )}

        <li>
          <NavLink to="/propvista/landing-slides" className="sidebar-link">
            <FaPaintBrush className="me-2" />
            Manage Landing Page
          </NavLink>
        </li>

        <li>
          <NavLink to="/propvista/unit-types" className="sidebar-link">
            <FaBuilding className="me-2" />
            Manage Unit Types
          </NavLink>
        </li>
        <li>
          <NavLink to="/propvista/guest-info" className="sidebar-link">
            <FaUser className="me-2" />
            Manage Guest Info
          </NavLink>
        </li>
        <li>
          <NavLink to="/propvista/amenities" className="sidebar-link">
            <FaConciergeBell className="me-2" />
            Manage Amenities
          </NavLink>
        </li>
        <li>
          <NavLink to="/propvista/view-feedback" className="sidebar-link">
            <FaComments className="me-2" />
            Clients' Feedback
          </NavLink>
        </li>

        {adminRole === 'super_admin' && (
          <li>
            <NavLink to="/propvista/audit-trail" className="sidebar-link">
              <FaClipboardList className="me-2" />
              Audit Trail
            </NavLink>
          </li>
        )}

        <li>
          <button onClick={handleLogout} className="btn logout-btn">
            <FaSignOutAlt className="me-2" />
            Logout
          </button>
        </li>
      </ul>
    </div>
  );
});

export default Sidebar;

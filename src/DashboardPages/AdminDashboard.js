import React, { useEffect, useState, useRef } from 'react';
import axiosWithAuth from '../components/UseRefreshTokens';
import '../styles/adminDashboard.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [adminInfo, setAdminInfo] = useState(null);
  const [error, setError] = useState(null);
  const sidebarRef = useRef();
  const navigate = useNavigate();
  const axiosAuth = axiosWithAuth();

  // Fetch admin info
  useEffect(() => {
    const fetchAdminInfo = async () => {
      try {
        const res = await axiosAuth.get('/admin/me');
        setAdminInfo(res.data);
      } catch (err) {
        console.error('Failed to fetch admin info:', err);
        if (err.response?.status === 401) {
          navigate('/propvista/login');
        } else {
          setError('⚠️ Failed to load admin info. Please try again.');
        }
      }
    };

    fetchAdminInfo();

    if (sidebarRef.current?.refreshUnreadCounts) {
      sidebarRef.current.refreshUnreadCounts();
    }
  }, [axiosAuth, navigate]);

  if (error) return <div className="text-danger text-center mt-5">{error}</div>;
  if (!adminInfo) return <div className="text-center mt-5">Loading...</div>;

  const { username, role } = adminInfo;

  return (
    <div className="container admin-dashboard mt-5">
      <div className="text-center py-5 px-4 shadow rounded bg-light welcome-card">
        <h1 className="display-4 text-primary mb-3" style={{fontWeight: '100px'}}>Welcome, {username}!</h1>
        <h4 className="text-muted mb-4">
          Role: <span className="badge bg-danger">
            {role === 'super_admin' ? 'Super Admin' : 'Admin'}
          </span>
        </h4>
        {/* Creative touch: Animated wave / icon / quote */}
        <div className="mt-4">
          <p className="lead text-secondary">
            🚀 Ready to manage Dina Apartments efficiently!
          </p>
          {/* <div className="dashboard-illustration mt-3">
            <img 
              src="/assets/dashboard-illustration.svg" 
              alt="Dashboard Illustration" 
              style={{ maxWidth: '250px' }} 
            />
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

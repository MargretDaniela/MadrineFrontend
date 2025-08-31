import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
const API_BASE_URL = process.env.REACT_APP_API_URL;
const AdminLogin = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isValidEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
    return regex.test(email);
  };

  // Basic input sanitizer: trim and escape potentially dangerous characters
  const sanitizeInput = (value) => {
    return value.trim()
      .replace(/[<>/]/g, '')  // remove < > / \ ' "
      .replace(/\s+/g, ' ');       // replace multiple spaces with single space
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const sanitizedValue = sanitizeInput(value);
    setFormData((prev) => ({ ...prev, [name]: sanitizedValue }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.email || !formData.password) {
      setError('Email and password are required');
      setLoading(false);
      return;
    }

    if (!isValidEmail(formData.email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/v1/admin-auth/login`,
        formData
        // No withCredentials or CSRF headers
      );

      const { access_token, refresh_token, admin } = res.data;

      if (access_token && refresh_token && admin) {
        // Store access token in sessionStorage
        localStorage.setItem('adminToken', access_token);

        // Store refresh token in localStorage
        localStorage.setItem('refreshToken', refresh_token);

        // Store admin details in localStorage (or sessionStorage, your choice)
        localStorage.setItem('adminUsername', admin.username);
        localStorage.setItem('adminRole', admin.role);
        localStorage.setItem('canViewBookings', admin.can_view_bookings);
        localStorage.setItem('canDeleteBookings', admin.can_delete_bookings);

        if (onLoginSuccess) onLoginSuccess(access_token);
        navigate('/propvista/dashboard');
      } else {
        setError('Login failed. Tokens or admin info missing.');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('refreshToken');
      }
    } catch (err) {
      console.error('❌ Login Error:', err);
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Server error or invalid credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="card shadow p-4" style={{ width: '100%', maxWidth: '400px' }}>
        <h3 className="text-center mb-4">Admin Login</h3>
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group mb-3">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter email"
              style={{ border: '1px solid #ccc' }}
              autoComplete="username"
            />
          </div>

          <div className="form-group mb-3">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter password"
              style={{ border: '1px solid #ccc' }}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn w-100 text-white"
            disabled={loading}
            style={{ backgroundColor: '#800000' }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;

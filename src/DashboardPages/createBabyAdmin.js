import React, { useState } from 'react';
import axiosWithAuth from '../components/UseRefreshTokens'; // ✅ secure instance

const CreateNewAdmin = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    can_view_bookings: true,
    can_delete_bookings: false,
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const isValidEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
    return regex.test(email);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!isValidEmail(formData.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      const axiosAuth = axiosWithAuth(); // ✅ secure instance

      const res = await axiosAuth.post('/admin/add', formData);

      setMessage(res.data.message || 'New admin created successfully!');
      setFormData({
        username: '',
        email: '',
        password: '',
        can_view_bookings: true,
        can_delete_bookings: false,
      });
    } catch (err) {
      console.error(err);
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('Failed to create admin. Please check permissions.');
      }
    }
  };

  return (
    <div
      className="container mt-5"
      style={{
        maxWidth: '700px',
        paddingTop: '20px',
        borderRadius: '10px',
        boxShadow: '0 0 12px rgba(0, 0, 0, 0.05)',
      }}
    >
      <h3 style={{ textAlign: 'center' }}>Create New Admin</h3>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group mb-3">
          <label>Username</label>
          <input
            type="text"
            name="username"
            className="form-control"
            style={{ border: '1px solid #ccc' }}
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group mb-3">
          <label>Email</label>
          <input
            type="email"
            name="email"
            className="form-control"
            style={{ border: '1px solid #ccc' }}
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group mb-3">
          <label>Password</label>
          <input
            type="password"
            name="password"
            className="form-control"
            style={{ border: '1px solid #ccc' }}
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-check mb-2">
          <input
            className="form-check-input"
            type="checkbox"
            name="can_view_bookings"
            checked={formData.can_view_bookings}
            onChange={handleChange}
          />
          <label className="form-check-label">Can View Bookings</label>
        </div>

        <div className="form-check mb-3">
          <input
            className="form-check-input"
            type="checkbox"
            name="can_delete_bookings"
            checked={formData.can_delete_bookings}
            onChange={handleChange}
          />
          <label className="form-check-label">Can Delete Bookings</label>
        </div>

        <button
          type="submit"
          className="btn w-100 text-white"
          style={{ backgroundColor: '#800000' }}
        >
          Create Admin
        </button>
      </form>
      <br />
    </div>
  );
};

export default CreateNewAdmin;

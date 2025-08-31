import React, { useEffect, useState, useCallback } from 'react';
import axiosWithAuth from '../components/UseRefreshTokens';
import '../styles/viewAllAdmins.css';

const ViewAllAdmins = () => {
  const [admins, setAdmins] = useState([]);
  const [error, setError] = useState('');
  const [hasPermission, setHasPermission] = useState(true);
  const [loading, setLoading] = useState(false);

  const fetchAdmins = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const axiosAuth = axiosWithAuth(); // Create inside the function to avoid constant redefinition
      const res = await axiosAuth.get('/admin/');
      setAdmins(res.data.admins);
      setHasPermission(true);
    } catch (err) {
      console.error('Failed to fetch admins:', err);
      if (err.response?.status === 403) {
        setHasPermission(false);
        setError('Access denied. Only super admins can view the list of admins.');
      } else {
        setError('Only super admins can view the list of admins.');
      }
    } finally {
      setLoading(false);
    }
  }, []); // empty dependency — fetch once

  useEffect(() => {
    fetchAdmins(); // run once on mount
  }, [fetchAdmins]);

  const handlePermissionToggle = async (adminId, field, currentValue) => {
    try {
      setLoading(true);
      setError('');
      const axiosAuth = axiosWithAuth();
      await axiosAuth.patch(`/admin/update-permissions/${adminId}`, {
        [field]: !currentValue,
      });
      fetchAdmins();
    } catch (err) {
      console.error('Permission update failed:', err);
      setError('Failed to update permission.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (username) => {
    if (!window.confirm(`Are you sure you want to delete admin "${username}"?`)) return;

    try {
      setLoading(true);
      setError('');
      const axiosAuth = axiosWithAuth();
      await axiosAuth.delete(`/admin/delete-by-username/${username}`);
      fetchAdmins();
    } catch (err) {
      console.error('Delete failed:', err);
      setError('Could not delete admin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2>All Admins</h2>

      {error && (
        <div className="alert alert-warning text-center">
          {error}
        </div>
      )}

      {hasPermission && !error && (
        <table className="table table-bordered mt-3">
          <thead className="table-light">
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Can View Bookings</th>
              <th>Can Delete Bookings</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {admins.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center">No admins found.</td>
              </tr>
            )}
            {admins.map((admin) => (
              <tr key={admin.id}>
                <td>{admin.username}</td>
                <td>{admin.email}</td>
                <td>{admin.role}</td>
                <td>
                  <input
                    type="checkbox"
                    checked={admin.can_view_bookings}
                    onChange={() =>
                      handlePermissionToggle(admin.id, 'can_view_bookings', admin.can_view_bookings)
                    }
                    disabled={admin.role === 'super_admin' || loading}
                  />
                </td>
                <td>
                  <input
                    type="checkbox"
                    checked={admin.can_delete_bookings}
                    onChange={() =>
                      handlePermissionToggle(admin.id, 'can_delete_bookings', admin.can_delete_bookings)
                    }
                    disabled={admin.role === 'super_admin' || loading}
                  />
                </td>
                <td>
                  {admin.role !== 'super_admin' ? (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(admin.username)}
                      disabled={loading}
                    >
                      Delete
                    </button>
                  ) : (
                    <span className="text-muted">Super Admin</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ViewAllAdmins;

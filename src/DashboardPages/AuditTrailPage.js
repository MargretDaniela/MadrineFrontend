import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/AuditTrailPage.css';
const API_BASE_URL = process.env.REACT_APP_API_URL;
const AuditTrailPage = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch audit trail logs from backend
  useEffect(() => {
    const fetchAuditLogs = async () => {
      try {
        const token = localStorage.getItem('adminToken'); // JWT for super admin
        const response = await axios.get(`${API_BASE_URL}/api/v1/audit`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setAuditLogs(response.data || []);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch audit logs');
      } finally {
        setLoading(false);
      }
    };

    fetchAuditLogs();
  }, []);

  if (loading) return <p>Loading audit trail...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div className="audit-trail-page">
      <h2>Audit Trail Logs</h2>
      <table className="audit-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Admin Email</th>
            {/* <th>Admin Username</th> */}
            <th>Action</th>
            <th>Details</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {auditLogs.length === 0 ? (
            <tr>
              <td colSpan="5">No logs found.</td>
            </tr>
          ) : (
            auditLogs.map((log, index) => (
              <tr key={log.id}>
                <td>{index + 1}</td>
                <td>{log.admin_email}</td>
                <td>{log.action}</td>
                <td>{log.details}</td>
                <td>{new Date(log.timestamp).toLocaleString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AuditTrailPage;

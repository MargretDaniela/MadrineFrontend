import React, { useEffect, useState } from 'react';
import axiosWithAuth from '../components/UseRefreshTokens'; // ✅ secure axios
import '../styles/adminfeedback.css';

const AdminViewFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [responseInputs, setResponseInputs] = useState({});
  const [error, setError] = useState('');

  const fetchFeedbacks = async () => {
    try {
      const axiosAuth = axiosWithAuth(); // ✅ secure instance
      const res = await axiosAuth.get('/feedback/');
      setFeedbacks(res.data.feedback);
    } catch (err) {
      setError('Unable to fetch feedback');
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleResponseChange = (id, value) => {
    setResponseInputs((prev) => ({
      ...prev,
      [id]: value
    }));
  };

  const handleSendResponse = async (id) => {
    try {
      const axiosAuth = axiosWithAuth(); // ✅ secure instance
      const responseMessage = responseInputs[id];

      if (!responseMessage) {
        alert("Response cannot be empty.");
        return;
      }

      await axiosAuth.patch(`/feedback/respond/${id}`, {
        response_message: responseMessage
      });

      alert('Response sent successfully.');
      setResponseInputs((prev) => {
        const copy = { ...prev };
        delete copy[id]; // clear input after send
        return copy;
      });

      fetchFeedbacks(); // Refresh updated responses
    } catch (err) {
      alert('Failed to send response.');
    }
  };

  return (
    <div className="admin-feedback-page">
      <h2>Client Feedback & Messages</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <table className="feedback-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Subject</th>
            <th>Message</th>
            <th>Response</th>
            <th>Respond</th>
            <th>Created At</th>
          </tr>
        </thead>
        <tbody>
          {feedbacks.map((fb) => (
            <tr key={fb.id}>
              <td>{fb.id}</td>
              <td>{fb.subject}</td>
              <td>{fb.message}</td>
              <td>{fb.response_message || 'Not responded'}</td>
              <td>
                {fb.response_message ? (
                  <span style={{ color: 'green' }}>Responded</span>
                ) : (
                  <>
                    <textarea
                      rows="2"
                      placeholder="Write response..."
                      value={responseInputs[fb.id] || ''}
                      onChange={(e) => handleResponseChange(fb.id, e.target.value)}
                    />
                    <button onClick={() => handleSendResponse(fb.id)}>Send</button>
                  </>
                )}
              </td>
              <td>{new Date(fb.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminViewFeedback;

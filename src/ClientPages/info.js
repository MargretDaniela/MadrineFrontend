// src/pages/info.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/info.css';

const API_BASE_URL = process.env.REACT_APP_API_URL;
function InfoPage() {
  const [infoItems, setInfoItems] = useState([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [error, setError] = useState('');

  const toggle = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  useEffect(() => {
    const fetchGuestInfo = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/v1/guest-info/`);
        setInfoItems(response.data.guest_info);
      } catch (err) {
        setError('Could not load guest information. Please try again later.');
      }
    };

    fetchGuestInfo();
  }, []);

  return (
    <div className="info-container">
      <h2 className="info-title">Frequently Asked Questions</h2>
      {error && <p className="error-msg">{error}</p>}
      <div className="info-grid">
        {infoItems.map((item, index) => (
          <div key={item.id} className="info-item">
            <div
              className="info-header"
              onClick={() => toggle(index)}
            >
              {item.title}
            </div>
            {activeIndex === index && (
              <div className="info-content">{item.content}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default InfoPage;

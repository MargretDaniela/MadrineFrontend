import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/amenities.css';
import { FaWifi, FaCar, FaBolt, FaShieldAlt, FaBroom, FaFileInvoice, FaStar } from 'react-icons/fa';

const API_BASE_URL = process.env.REACT_APP_API_URL;
const iconMap = {
  wifi: <FaWifi className="icon" />,
  car: <FaCar className="icon" />,
  generator: <FaBolt className="icon" />,
  security: <FaShieldAlt className="icon" />,
  cleaning: <FaBroom className="icon" />,
  bills: <FaFileInvoice className="icon" />,
  default: <FaStar className="icon" />
};

const AmenitiesPage = () => {
  const [amenities, setAmenities] = useState([]);

  useEffect(() => {
    const fetchAmenities = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/v1/amenities/`);
        setAmenities(response.data.amenities);
      } catch (error) {
        console.error('Failed to fetch amenities:', error);
      }
    };

    fetchAmenities();
  }, []);

  return (
    <div className="amenities-page">
      <section className="amenities-section">
        <h1>Luxury as a Standard</h1>
        <h2>
          Enjoy the comfort, care and convenience you deserve, all thoughtfully provided.
        </h2>

        <div className="amenities-grid">
          {amenities.map((item) => (
            <div key={item.id} className="amenity-card">
              {/* Icon logic: uses icon_url or defaults */}
              {iconMap[item.icon_url] || iconMap.default}
              <div className="amenity-text">
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AmenitiesPage;

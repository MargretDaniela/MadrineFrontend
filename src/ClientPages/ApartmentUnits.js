import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/apartmentunits.css';
import { FaBed, FaBath, FaUserFriends } from 'react-icons/fa';
import { useInView } from 'react-intersection-observer';
import { motion } from 'framer-motion';

// Gallery images
// import b2Cute from '../images/b2Cute.jpeg';
// import dinin from '../images/dinin.jpg';
// import bedroom from '../images/bedroom.jpg';
// import batroon from '../images/batroon.jpg';
import a10 from '../images/a10.jfif';
// import A9 from '../images/A9.jpeg';

// const API_BASE = 'http://127.0.0.1:5000';
const API_BASE_URL = process.env.REACT_APP_API_URL;
// Helper to get full image URL or fallback
const getImageURL = (imagePath) => {
  if (!imagePath) return a10;
  const cleaned = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  return `${API_BASE_URL}/${cleaned}`;
};

// ✅ Unit Card with animation
const UnitCard = ({ unit, index }) => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.2 });

  return (
    <motion.div
      className="unit-wrapper"
      ref={ref}
      initial={{ opacity: 0, y: 60 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.2 }}
      style={{ marginTop: index > 0 ? '200px' : '0', marginBottom: '250px' }}
    >
      <motion.img
        src={getImageURL(unit.image)}
        alt={unit.name}
        className="unit-img"
        onError={(e) => { e.target.src = a10; }}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={inView ? { scale: 1, opacity: 1 } : {}}
        transition={{ duration: 0.6 }}
      />

      <motion.div
        className="floating-card"
        initial={{ opacity: 0, x: -50 }}
        animate={inView ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <div className="card-left">
          <h3>{unit.name}</h3>
          <p><FaUserFriends /> {unit.guests} guests</p>
          <p><FaBath /> {unit.bathrooms} bathroom{unit.bathrooms > 1 ? 's' : ''}</p>
          <p><FaBed /> {unit.beds} bed{unit.beds > 1 ? 's' : ''}</p>
        </div>

        <div className="card-right">
          <p>{unit.description}</p>
          <p><strong>Price Range:</strong><br />
            ${unit.min_price_per_night?.toLocaleString()} - ${unit.max_price_per_night?.toLocaleString()} per night
          </p>
          <p>${unit.min_price_per_month?.toLocaleString()} - ${unit.max_price_per_month?.toLocaleString()} per month</p>
          <a href="/booking" className="book-btn">Book Now</a>
        </div>
      </motion.div>
    </motion.div>
  );
};

const ApartmentUnits = () => {
  const [units, setUnits] = useState([]);
  const [error, setError] = useState('');
  const [galleryImages, setGalleryImages] = useState([]);

  useEffect(() => {
    const fetchUnits = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/v1/unit-types/`);
        setUnits(res.data);
      } catch (err) {
        console.error('Error fetching units:', err);
        setError('Failed to load apartment units.');
      }
    };
    fetchUnits();
  }, []);

  useEffect(() => {
    const fetchGalleryImages = async () => {
      try {
        const axiosAuth = (await import('../components/UseRefreshTokens')).default();
        const res = await axiosAuth.get(`${API_BASE_URL}/api/v1/unit-types/gallery/`);
        console.log('Fetched gallery images:', res.data);

        // Use gallery_images array returned by backend
        const images = (res.data.gallery_images || []).map((img) =>
          `${API_BASE_URL}/${img.startsWith('/') ? img.slice(1) : img}`
        );
        setGalleryImages(images);
      } catch (err) {
        console.error('Failed to fetch gallery images:', err);
      }
    };
    fetchGalleryImages();
  }, []);

  return (
    <div className="units-container">
      <h2 className="units-title">Apartment Unit Types</h2>

      {error && <div className="alert alert-danger text-center">{error}</div>}

      {units.map((unit, index) => (
        <UnitCard key={unit.id} unit={unit} index={index} />
      ))}

      {/* GALLERY */}
      <h2 className="gallery-title">IMAGE GALLERY</h2>
      <div className="image-gallery">
        {galleryImages.length > 0 ? (
          galleryImages.map((img, i) => (
            <motion.img
              key={i}
              src={img}
              alt={`Gallery ${i}`}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              viewport={{ once: true, amount: 0.2 }}
            />
          ))
        ) : (
          <p>No images in the gallery yet.</p>
        )}
      </div>
    </div>
  );
};

export default ApartmentUnits;

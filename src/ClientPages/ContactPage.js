import React, { useState } from 'react';
import '../styles/contactpage.css';
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
import axios from 'axios';
import { useLocation } from 'react-router-dom';

const API_BASE_URL = process.env.REACT_APP_API_URL;
function ContactPage() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const promptFeedback = queryParams.get('prompt_feedback') === 'true';
  const bookingId = queryParams.get('booking_id');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    location: '',
    subject: '',
    message: '',
    rating: 0,
    comfort: 0,
    cleanliness: 0,
    staff_friendliness: 0,
    value_for_money: 0,
    facilities: 0
  });

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRating = (value) => {
    setFormData({ ...formData, rating: value });
  };

  // 🔹 NEW: calculate overall stars based on sliders
  const calculateOverallRating = () => {
    const aspects = ['comfort', 'cleanliness', 'staff_friendliness', 'value_for_money', 'facilities'];
    const total = aspects.reduce((sum, aspect) => sum + formData[aspect], 0);
    const averagePercent = total / aspects.length; // average percentage
    const starRating = (averagePercent / 100) * 5; // scale to 0–5 stars
    return starRating;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const payload = {
        email: formData.email,
        first_name: formData.firstName,
        last_name: formData.lastName,
        location: formData.location,
        subject: promptFeedback ? 'Feedback' : formData.subject,
        message: formData.message,
        // 🔹 use auto-calculated stars instead of manual rating
        rating: Math.round(calculateOverallRating()), 
        comfort: formData.comfort,
        cleanliness: formData.cleanliness,
        staff_friendliness: formData.staff_friendliness,
        value_for_money: formData.value_for_money,
        facilities: formData.facilities
      };

      if (promptFeedback && bookingId) {
        payload.booking_id = bookingId;
        await axios.post(`${API_BASE_URL}/api/v1/booking-feedback/`, payload);
      } else {
        await axios.post(`${API_BASE_URL}/api/v1/feedback/`, payload);
      }

      setSuccessMsg('Thank you! Your feedback has been submitted.');
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        location: '',
        subject: promptFeedback ? 'Feedback' : '',
        message: '',
        rating: 0,
        comfort: 0,
        cleanliness: 0,
        staff_friendliness: 0,
        value_for_money: 0,
        facilities: 0
      });

    } catch (error) {
      setErrorMsg(error.response?.data?.error || 'Failed to submit. Try again.');
    }
  };

  return (
    <div className="contact-container">
      <div className="contact-header">
        <h2>Get in touch with us</h2>
        <div className="contact-details">
          <div><FaEnvelope /> <a href="mailto:dina.apts2@gmail.com">dina.apts2@gmail.com</a></div>
          <div><FaPhoneAlt /> +256 200 905291</div>
          <div><FaMapMarkerAlt /> Ntinda, Kampala, Uganda</div>
        </div>
      </div>

      <div className="contact-form-wrapper">
        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <input
              type="text"
              name="firstName"
              placeholder="First name"
              required
              value={formData.firstName}
              onChange={handleChange}
            />
            <input
              type="text"
              name="lastName"
              placeholder="Last name"
              required
              value={formData.lastName}
              onChange={handleChange}
            />
          </div>

          <input
            type="email"
            name="email"
            placeholder="Your Email"
            required
            value={formData.email}
            onChange={handleChange}
          />
          <input
            type="text"
            name="location"
            placeholder="Your location"
            required
            value={formData.location}
            onChange={handleChange}
          />

          {!promptFeedback && (
            <select
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              required
            >
              <option value="" disabled>Select subject</option>
              <option value="General Inquiry">General Inquiry</option>
              <option value="Feedback">Feedback</option>
              <option value="Booking Inquiry">Booking Inquiry</option>
              <option value="Complaint">Complaint</option>
            </select>
          )}

          {(promptFeedback || formData.subject === 'Feedback') && (
            <div className="rating-section">
              <label>Rate your stay:</label>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    style={{
                      cursor: 'pointer',
                      color: star <= Math.round(calculateOverallRating()) ? '#ffc107' : '#ccc',
                      fontSize: '50px'
                    }}
                    onClick={() => handleRating(star)} // optional: still clickable
                  >
                    ★
                  </span>
                ))}
              </div>

              <div className="percentage-ratings">
                {[
                  { name: 'comfort', label: 'Comfort' },
                  { name: 'cleanliness', label: 'Cleanliness' },
                  { name: 'staff_friendliness', label: 'Staff Friendliness' },
                  { name: 'value_for_money', label: 'Value for Money' },
                  { name: 'facilities', label: 'Facilities' }
                ].map((item) => (
                  <div key={item.name} className="slider-wrapper">
                    <label>{item.label}: {formData[item.name]}%</label>
                    <input
                      type="range"
                      name={item.name}
                      min="0"
                      max="100"
                      value={formData[item.name]}
                      onChange={(e) =>
                        setFormData({ ...formData, [item.name]: parseInt(e.target.value) })
                      }
                    />
                    <div className="slider-bar">
                      <div
                        className="slider-fill"
                        style={{ width: `${formData[item.name]}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              <textarea
                name="message"
                placeholder="Additional feedback (optional)"
                rows="4"
                value={formData.message}
                onChange={handleChange}
              ></textarea>
            </div>
          )}

          {!promptFeedback && formData.subject && formData.subject !== 'Feedback' && (
            <textarea
              name="message"
              placeholder="Type your message here"
              rows="4"
              value={formData.message}
              onChange={handleChange}
              required
            />
          )}

          <button type="submit">{promptFeedback ? 'Submit Feedback' : 'Submit'}</button>

          {successMsg && <p style={{ color: 'green', marginTop: '10px' }}>{successMsg}</p>}
          {errorMsg && <p style={{ color: 'red', marginTop: '10px' }}>{errorMsg}</p>}
        </form>

        <div
          style={{
            marginTop: '2rem',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 0 10px rgba(0,0,0,0.1)'
          }}
        >
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3989.8658698287034!2d32.61559171526012!3d0.3556393994284315!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x177dbd6f45375f39%3A0x74551d7e8a77925a!2sNtinda%2C%20Kampala!5e0!3m2!1sen!2sug!4v1689447948496!5m2!1sen!2sug"
            width="100%"
            height="300"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Dina Apartments Location"
          />
        </div>
      </div>
    </div>
  );
}

export default ContactPage;

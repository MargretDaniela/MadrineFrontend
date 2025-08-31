import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/booking.css';
import bookingBackground from '../images/b2.jpeg';

const Booking = () => {
  const API_BASE_URL = process.env.REACT_APP_API_URL;
  const navigate = useNavigate();
  const location = useLocation();
  

  const [formData, setFormData] = useState({
    bookingId: '',
    name: '',
    email: '',
    contact: '',
    roomType: '',
    unitTypeId: '',
    numUnits: '',
    checkIn: '',
    checkOut: '',
  });

  const [unitTypes, setUnitTypes] = useState([]);
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  // const [loading, setLoading] = useState(false);

  const formatDate = (value) => {
    if (!value || value === '0000-00-00' || value === 'Invalid Date') return '';
    const dateObj = new Date(value);
    return isNaN(dateObj.getTime()) ? '' : dateObj.toISOString().split('T')[0];
  };

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/v1/bookings/unit-types`)
      .then((res) => res.json())
      .then((data) => setUnitTypes(data.unit_types || []))
      .catch((err) => console.error('Failed to fetch unit types:', err));
  }, []);

  useEffect(() => {
    if (location.state?.booking) {
      const b = location.state.booking;
      const bookingData = {
        bookingId: b.booking_id,
        name: b.name || '',
        email: b.email || '',
        contact: b.contact || '',
        roomType: b.room_type,
        unitTypeId: b.unit_type_id,
        numUnits: b.num_units || '',
        checkIn: formatDate(b.check_in),
        checkOut: formatDate(b.check_out),
      };
      setFormData(bookingData);
      setIsUpdateMode(true);
    }
  }, [location]);

  // New: Fetch availability when room type is selected
  const fetchAvailability = async (unitTypeId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/bookings/availability/${unitTypeId}`);
      const data = await res.json();

      if (res.ok && typeof data.available === 'number') {
        if (data.available === 0) {
          setAvailabilityMessage('All booked out');
        } else if (data.available === 1) {
          setAvailabilityMessage('1 unit left');
        } else {
          setAvailabilityMessage(`${data.available} units available`);
        }
      } else {
        setAvailabilityMessage('');
      }
    } catch (err) {
      console.error(err);
      setAvailabilityMessage('');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoomTypeChange = (e) => {
    const selectedId = e.target.value;
    const selectedType = unitTypes.find((u) => u.id.toString() === selectedId);

    setFormData((prev) => ({
      ...prev,
      roomType: selectedType?.name || '',
      unitTypeId: selectedId,
      numUnits: '',
    }));

    if (selectedId) {
      fetchAvailability(selectedId);
    } else {
      setAvailabilityMessage('');
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  const [firstName, ...rest] = formData.name.trim().split(' ');
  const lastName = rest.join(' ') || '-';

  if (!formData.unitTypeId) {
    alert('Please select a room type.');
    return;
  }
  // 🔒 Prevent booking more than 2 units
  if (parseInt(formData.numberOfUnits) > 2) {
    alert('You cannot book more than 2 units. Please contact admin for further assistance, thank you.');
    return;
  }

  const payload = {
    first_name: firstName,
    last_name: lastName,
    email: formData.email,
    contact: formData.contact,
    unit_type_id: parseInt(formData.unitTypeId),
    num_units: parseInt(formData.numberOfUnits), // defaulted since unit dropdown is gone
    check_in: formData.checkIn,
    check_out: formData.checkOut,
  };

  try {
    const res = await fetch(
      isUpdateMode
        ? `${API_BASE_URL}/api/v1/bookings/update`
        : `${API_BASE_URL}/api/v1/bookings/`,
      {
        method: isUpdateMode ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isUpdateMode
            ? { booking_id: formData.Id, email: formData.email, ...payload }
            : payload
        ),
      }
    );

    const data = await res.json();

    if (res.ok) {
      alert(
        isUpdateMode
          ? 'Booking updated successfully!'
          : `Booking successful!\nBooking ID: ${data.booking.id}\nStatus: ${data.availability_status}`
      );
      navigate('/my-booking');
      sessionStorage.removeItem('bookingFormData');
      setFormData({
        bookingId: '',
        name: '',
        email: '',
        contact: '',
        roomType: '',
        unitTypeId: '',
        checkIn: '',
        checkOut: '',
      });
      setIsUpdateMode(false);
      setAvailabilityMessage('');
    } else {
      // Handle backend validation errors like overbooking
      alert(`Error: ${data.error || data.message || 'Unknown issue'}`);
    }
  } catch (err) {
    alert('Network error. Please try again.');
    console.error(err);
  }
};

  const today = new Date().toISOString().split('T')[0];

  const isFormValid =
    formData.name && formData.email && formData.contact &&
    formData.unitTypeId && formData.checkIn && formData.checkOut &&
    (!isUpdateMode || formData.Id);

  return (
  <div className="booking-section" style={{ backgroundImage: `url(${bookingBackground})` }}>
    <div className="booking-form-container">
      <h2 className="form-title">{isUpdateMode ? 'Update Booking' : 'Book Your Stay'}</h2>
      <form onSubmit={handleSubmit}>
        {isUpdateMode && (
          <div className="form-group">
            <label>Booking ID</label>
            <input type="text" name="bookingId" value={formData.Id} onChange={handleChange} required />
          </div>
        )}

        <div className="form-group">
          <label>Full Name</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Contact Number</label>
          <input type="tel" name="contact" value={formData.contact} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Room Type</label>
          <select name="unitTypeId" value={formData.unitTypeId} onChange={handleRoomTypeChange} required>
            <option value="">-- Select Room Type --</option>
            {unitTypes.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>

        {/* Show number of units input only when a room type is selected */}
        {formData.unitTypeId && (
          <div className="form-group">
            <label htmlFor="numberOfUnits">Number of Units</label>
            <input
              type="number"
              id="numberOfUnits"
              name="numberOfUnits"
              className="form-control"
              value={formData.numberOfUnits}
              min="1"
              onChange={handleChange}
              required
            />
          </div>
        )}

        {/* Show availability message with color */}
        {availabilityMessage && (
          <div
            className={`availability-box ${
              availabilityMessage.includes('units') && parseInt(availabilityMessage) >= 5
                ? 'green'
                : availabilityMessage.includes('units') && parseInt(availabilityMessage) >= 3
                ? 'orange'
                : 'red'
            }`}
          >
            {availabilityMessage}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label>Check-in Date</label>
            <input
              type="date"
              name="checkIn"
              value={formatDate(formData.checkIn)}
              onChange={handleChange}
              required
              min={today}
            />
          </div>

          <div className="form-group">
            <label>Check-out Date</label>
            <input
              type="date"
              name="checkOut"
              value={formatDate(formData.checkOut)}
              onChange={handleChange}
              required
              min={formData.checkIn || today}
            />
          </div>
        </div>

        <div className="form-submit">
          <button type="submit" disabled={!isFormValid}>
            {isUpdateMode ? 'Update Booking' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </div>
  </div>
);
}

export default Booking;

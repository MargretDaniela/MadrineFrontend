import React, { useState } from 'react';
import '../styles/personalbooking.css';

const API_BASE_URL = process.env.REACT_APP_API_URL;
const PersonalBookings = () => {
  const [bookingId, setBookingId] = useState('');
  const [email, setEmail] = useState('');
  const [bookingData, setBookingData] = useState(null);
  const [error, setError] = useState('');
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [unitAvailability, setUnitAvailability] = useState(0);
  const [unitTypes, setUnitTypes] = useState([]);
  const [updateForm, setUpdateForm] = useState({
    num_units: '',
    check_in: '',
    check_out: '',
    unit_type_id: '',
  });

  const formatDate = (value) => {
    if (!value || value === '0000-00-00' || value === 'Invalid Date') return '';
    const dateObj = new Date(value);
    return isNaN(dateObj.getTime()) ? '' : dateObj.toISOString().split('T')[0];
  };

  const getDateDiff = (start, end) => {
    const diffTime = new Date(end) - new Date(start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // days
  };

  const calculateTotalPrice = (unit_type, check_in, check_out, num_units) => {
    const days = getDateDiff(check_in, check_out);
    if (!unit_type || !days || days <= 0 || !num_units) return null;

    const { rate_per_night, rate_per_month, lowest_rate } = unit_type;
    let total = 0;

    if (days >= 30) {
      const months = Math.floor(days / 30);
      const extra_days = days % 30;
      total =
        (months * rate_per_month + extra_days * lowest_rate) * num_units;
    } else {
      total = days * rate_per_night * num_units;
    }

    return total;
  };

  const handleCheckBooking = async () => {
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/bookings/lookup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id: bookingId.trim(),
          email: email.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to fetch booking.');
        return;
      }

      await fetchUnitTypes(); // ensure unit type rates are available
      const unit_type = data.unit_type_id
        ? unitTypes.find((u) => u.id === data.unit_type_id)
        : null;

      const total_price = data.total_price !== undefined
        ? data.total_price
        : unit_type
        ? calculateTotalPrice(
            unit_type,
            data.check_in,
            data.check_out,
            data.num_units
          )
        : null;

      setBookingData({ ...data, total_price });
      setUpdateForm({
        num_units: data.num_units,
        check_in: formatDate(data.check_in),
        check_out: formatDate(data.check_out),
        unit_type_id: data.unit_type_id || '',
      });

      fetchAvailableUnits(data.unit_type_id);
    } catch (err) {
      console.error(err);
      setError('Error fetching booking data.');
    }
  };

  const fetchUnitTypes = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/bookings/unit-types`);
      const data = await res.json();
      if (res.ok) setUnitTypes(data.unit_types || []);
    } catch (err) {
      console.error('Failed to fetch unit types');
    }
  };

  const fetchAvailableUnits = async (unitTypeId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/bookings/availability/${unitTypeId}`);
      const data = await res.json();

      if (res.ok) {
        setUnitAvailability(data.available || 0);
      } else {
        console.error(data.error || 'Failed to get availability');
        setUnitAvailability(0);
      }
    } catch (err) {
      console.error(err);
      setUnitAvailability(0);
    }
  };

  const handleUnitTypeChange = (e) => {
    const selectedId = e.target.value;
    setUpdateForm((prev) => ({ ...prev, unit_type_id: selectedId, num_units: '' }));
    if (selectedId) {
      fetchAvailableUnits(selectedId);
    }
  };

  const handleCancelBooking = async () => {
    if (!window.confirm('Are you sure you want to cancel your booking?')) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id: bookingId,
          email: email,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        alert('Booking cancelled successfully.');
        setBookingData(null);
        setBookingId('');
        setEmail('');
        setShowUpdateForm(false);
      } else {
        alert(data.error || 'Failed to cancel booking.');
      }
    } catch (err) {
      console.error(err);
      alert('Error cancelling booking.');
    }
  };

  // PUT version – full update
  // New unified update function
  const handleUpdateBooking = async () => {
    try {
      const payload = {
    booking_id: bookingId.trim(),                // remove any spaces/tabs
    email: email.trim(),                         // always trim emails
    unit_type_id: parseInt(updateForm.unit_type_id), // ensure it's a number
    num_units: parseInt(updateForm.num_units),       // already done
    check_in: updateForm.check_in,
    check_out: updateForm.check_out,
  };

    const res = await fetch(`${API_BASE_URL}/api/v1/bookings/update`, {
      method: 'PUT', // backend accepts both PUT and PATCH, so using PUT is fine
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || 'Failed to update booking.');
      console.error("Update failed:", data);
      return;
    }

    const updated_unit = unitTypes.find((u) => u.id === updateForm.unit_type_id);
    const new_total = calculateTotalPrice(
      updated_unit,
      updateForm.check_in,
      updateForm.check_out,
      updateForm.num_units
    );

    alert('Booking updated successfully!');
    setBookingData({
      ...bookingData,
      ...updateForm,
      total_price: new_total,
    });
    setShowUpdateForm(false);
  } catch (err) {
    console.error("Update error:", err);
    alert('Error updating booking.');
  }
};

    


  return (
    <div className="personal-bookings">
      {!bookingData && (
        <div className="lookup-form">
          <input
            type="text"
            placeholder="Enter Booking ID"
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
          />
          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button onClick={handleCheckBooking}>Check Booking</button>
          {error && <p className="error">{error}</p>}
        </div>
      )}

      {bookingData && (
        <div className="booking-details">
          <h3>Your Booking Details</h3>
          <p><strong>Room Type:</strong> {bookingData.room_type || 'N/A'}</p>
          <p><strong>Check-in:</strong> {formatDate(bookingData.check_in)}</p>
          <p><strong>Check-out:</strong> {formatDate(bookingData.check_out)}</p>
          <p><strong>Units:</strong> {bookingData.num_units}</p>
          <p><strong>Status:</strong> {bookingData.status}</p>
          {bookingData.total_price && (
            <p><strong>Total Amount:</strong> ${bookingData.total_price?.toLocaleString()}</p>
          )}

          <div className="actions">
            <button className="btn-danger" onClick={handleCancelBooking}>Cancel Booking</button>
            <button className="btn-primary" onClick={() => setShowUpdateForm(!showUpdateForm)}>
              {showUpdateForm ? 'Close Update Form' : 'Update Booking'}
            </button>
          </div>

          {showUpdateForm && (
            <div className="update-form">
              <h4>Update Your Booking</h4>

              <label>Room Type</label>
              <select
                value={updateForm.unit_type_id}
                onChange={handleUnitTypeChange}
                style={{ marginBottom: '10px', marginTop: '5px', width: '100%', height: '45px', borderRadius: '5px', border: '1px solid #ccc' }}
              >
                <option value="">-- Select Room Type --</option>
                {unitTypes.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>

              <label>Number of Units</label>
              <input
                type="number"
                min="1"
                max={unitAvailability}
                value={updateForm.num_units}
                onChange={(e) => setUpdateForm((prev) => ({ ...prev, num_units: e.target.value }))}
              />
              <p className="availability-info">Available units: {unitAvailability}</p>

              <label>Check-in Date</label>
              <input
                type="date"
                value={updateForm.check_in}
                onChange={(e) => setUpdateForm((prev) => ({ ...prev, check_in: e.target.value }))}
              />

              <label>Check-out Date</label>
              <input
                type="date"
                value={updateForm.check_out}
                onChange={(e) => setUpdateForm((prev) => ({ ...prev, check_out: e.target.value }))}
              />

              <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                <button
  onClick={handleUpdateBooking}
  style={{
    backgroundColor: '#007BFF',
    color: '#fff',
    padding: '10px',
    borderRadius: '5px',
    border: 'none',
    cursor: 'pointer',
  }}
>
  Update Booking
</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PersonalBookings;

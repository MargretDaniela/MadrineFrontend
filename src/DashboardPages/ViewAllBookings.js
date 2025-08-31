import React, { useEffect, useState, useCallback } from 'react';
import axiosWithAuth from '../components/UseRefreshTokens';
import '../styles/viewAllBookings.css';
import * as XLSX from 'xlsx';

const axiosAuth = axiosWithAuth();

const sanitizeInput = (value) => {
  return value.trim().replace(/[<>/]/g, '').replace(/\s+/g, ' ');
};

const ViewAllBookings = ({ sidebarRef }) => {
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [deleteData, setDeleteData] = useState({ bookingId: '', email: '' });
  const [deleteMsg, setDeleteMsg] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [loading, setLoading] = useState(false);
  const [newBookingsCount, setNewBookingsCount] = useState(0);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosAuth.get('/bookings/all');
      const allBookings = res.data.bookings || [];

      const countNew = allBookings.filter(b => b.status === 'Pending').length;
      setNewBookingsCount(countNew);

      if (sidebarRef?.current?.updateBookingsBadge) {
        sidebarRef.current.updateBookingsBadge(countNew); // update sidebar badge
      }

      if (filterStatus === 'All') {
        setFilteredBookings(allBookings);
      } else {
        setFilteredBookings(allBookings.filter((b) => b.status === filterStatus));
      }
    } catch (err) {
      console.error('❌ Failed to fetch bookings:', err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, sidebarRef]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusChange = (e) => {
    setFilterStatus(e.target.value);
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    setDeleteMsg('');
    setDeleteError('');

    const bookingId = sanitizeInput(deleteData.bookingId);
    const email = sanitizeInput(deleteData.email);

    if (!bookingId || !email) {
      setDeleteError('Both Booking ID and Email are required.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this booking?')) return;

    setLoading(true);
    try {
      const res = await axiosAuth.delete(`/bookings/${bookingId}`, {
        data: { email },
      });

      setDeleteMsg(res.data.message || 'Booking deleted successfully.');
      setDeleteData({ bookingId: '', email: '' });

      await fetchBookings();
    } catch (err) {
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Something went wrong while deleting the booking.';
      setDeleteError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (bookingId, newStatus) => {
    setLoading(true);
    try {
      const res = await axiosAuth.patch(`/bookings/${bookingId}/status`, { status: newStatus });
      alert(res.data.message || 'Status updated!');
      await fetchBookings();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Failed to update status.');
    } finally {
      setLoading(false);
    }
  };
  

const handleDownload = () => {
  if (!filteredBookings || filteredBookings.length === 0) {
    alert("No bookings available to download.");
    return;
  }

  const data = filteredBookings.map((b) => ({
    ID: b.id,
    Client: b.client.full_name,
    Email: b.client.email,
    Contact: b.client.contact,
    "Room Type": b.unit_type.name,
    Units: b.num_units,
    "Check-in": b.check_in,
    "Check-out": b.check_out,
    Status: b.status,
    "Total Price": `$${b.total_price?.toLocaleString()}`,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Bookings");

  XLSX.writeFile(workbook, "bookings.xlsx");
};


  return (
  <div className="view-bookings-container" style={{ borderRadius: '10px' }}>
    <h2>
      All Bookings{' '}
      {newBookingsCount > 0 && (
        <span
          style={{
            backgroundColor: 'red',
            color: 'white',
            borderRadius: '50%',
            padding: '4px 10px',
            fontSize: '14px',
            marginLeft: '10px',
          }}
          title={`${newBookingsCount} new pending bookings`}
          aria-label="New bookings count"
        >
          {newBookingsCount}
        </span>
      )}
    </h2>

    <div className="filter-container" style={{ marginBottom: '20px' }}>
      <label htmlFor="filterStatus"><strong>Filter by Status:</strong></label>
      <select
        id="filterStatus"
        value={filterStatus}
        onChange={handleStatusChange}
        disabled={loading}
        style={{
          marginLeft: '10px',
          padding: '8px',
          borderRadius: '5px',
          border: '1px solid #ccc',
          width: '200px',
        }}
      >
        <option value="All">All</option>
        <option value="Pending">Pending</option>
        <option value="Confirmed">Confirmed</option>
        <option value="Cancelled">Cancelled</option>
        <option value="Expired">Expired</option>
      </select>

      {/* DOWNLOAD BUTTON */}
      <button
        onClick={handleDownload}
        style={{
          float: 'right',
          backgroundColor: '#518152ff',
          color: 'white',
          padding: '6px 12px',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          fontSize: '14px'
        }}
      >
        Download Monthly Bookings
      </button>
    </div>

    <table className="bookings-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Client</th>
          <th>Email</th>
          <th>Contact</th>
          <th>Room Type</th>
          <th>Units</th>
          <th>Check-in</th>
          <th>Check-out</th>
          <th>Status</th>
          <th>Total Price</th>
        </tr>
      </thead>
      <tbody>
        {filteredBookings.length === 0 ? (
          <tr>
            <td colSpan="10" className="text-center">No bookings found.</td>
          </tr>
        ) : (
          filteredBookings.map((b) => (
            <tr key={b.id}>
              <td className="booking-id">{b.id}</td>
              <td>{b.client.full_name}</td>
              <td className="truncate-cell" title={b.client.email}>{b.client.email}</td>
              <td className="truncate-cell" title={b.client.contact}>{b.client.contact}</td>
              <td>{b.unit_type.name}</td>
              <td>{b.num_units}</td>
              <td>{b.check_in}</td>
              <td>{b.check_out}</td>
              <td>
                <select
                  value={b.status}
                  onChange={(e) => handleStatusUpdate(b.id, e.target.value)}
                  disabled={loading}
                  style={{ padding: '5px', borderRadius: '5px', border: '1px solid #ccc' }}
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Expired">Expired</option>
                </select>
              </td>
              <td>$ {b.total_price?.toLocaleString()}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>

    <div className="delete-booking-form" style={{ marginTop: '30px' }}>
      <h3>Delete Booking by ID + Email</h3>
      <form onSubmit={handleDelete}>
        <input
          type="text"
          name="bookingId"
          placeholder="Booking ID"
          value={deleteData.bookingId}
          onChange={(e) =>
            setDeleteData(prev => ({ ...prev, bookingId: sanitizeInput(e.target.value) }))
          }
          disabled={loading}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Client Email"
          value={deleteData.email}
          onChange={(e) =>
            setDeleteData(prev => ({ ...prev, email: sanitizeInput(e.target.value) }))
          }
          disabled={loading}
          required
        />
        <button
          type="submit"
          disabled={loading || !deleteData.bookingId || !deleteData.email}
          style={{ marginLeft: '10px' }}
        >
          Delete Booking
        </button>
      </form>
      {deleteMsg && <p className="success">{deleteMsg}</p>}
      {deleteError && <p className="error">{deleteError}</p>}
    </div>
  </div>
);


};


export default ViewAllBookings;

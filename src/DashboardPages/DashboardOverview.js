// DashboardOverview.js
import React, { useEffect, useState } from 'react';
import axiosWithAuth from '../components/UseRefreshTokens';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts';
import '../styles/dashboardOverview.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#a28cf7'];

const DashboardOverview = () => {
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await axiosWithAuth().get('/dashboard/overview');
        setOverview(res.data);
      } catch (error) {
        console.error('Failed to fetch dashboard overview:', error);
      }
    };
    fetchOverview();
  }, []);

  if (!overview) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard-container">
      <h2>Dashboard Overview</h2>

      <div className="overview-cards">
        <div className="card">
          <h3>Total Bookings</h3>
          <p>{overview.total_bookings}</p>
        </div>
        <div className="card">
          <h3>Bookings This Week</h3>
          <p>{overview.bookings_this_week}</p>
        </div>
        <div className="card">
          <h3>Monthly Revenue</h3>
          <p>${overview.revenue_this_month.toLocaleString()}</p>
        </div>
        <div className="card">
          <h3>Total Clients</h3>
          <p>{overview.total_clients}</p>
        </div>
        <div className="card">
          <h3>New Clients This Week</h3>
          <p>{overview.new_clients_this_week}</p>
        </div>
      </div>

      <div className="charts-section">
        <div className="chart-container">
          <h4>Weekly Booking Trend</h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={overview.booking_trend}>
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#00b894" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h4>Bookings by Unit Type</h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={Object.entries(overview.booking_by_unit_type).map(([name, value]) => ({ name, value }))}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                fill="#8884d8"
                label
              >
                {Object.entries(overview.booking_by_unit_type).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="recent-bookings">
        <h4>Recent Bookings</h4>
        <ul>
          {overview.recent_bookings.map((b, idx) => (
            <li key={idx}>
              <strong>{b.client_name}</strong> — {b.status.toUpperCase()} from {b.check_in} to {b.check_out}
            </li>
          ))}
        </ul>
      </div>

      <div className="available-units">
        <h4>Available Units</h4>
        <ul>
          {Object.entries(overview.available_units).map(([type, stat], idx) => (
            <li key={idx}><strong>{type}</strong>: {stat} available</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default DashboardOverview;

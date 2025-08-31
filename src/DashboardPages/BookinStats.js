// src/DashboardPages/BookingStats.js
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import axiosWithAuth from '../components/UseRefreshTokens';

const BookingStats = () => {
  const [monthlyStats, setMonthlyStats] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axiosWithAuth().get('/bookings/stats/monthly');
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const chartData = res.data.map(item => ({
          month: monthNames[item.month - 1],
          count: item.count
        }));
        setMonthlyStats(chartData);
      } catch (err) {
        console.error('Error fetching booking stats:', err);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="dashboard-charts" style={{ padding: '20px' }}>
      <h3>📊 Bookings Per Month</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={monthlyStats}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#007bff" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BookingStats;

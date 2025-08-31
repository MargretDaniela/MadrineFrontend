import axios from 'axios';
const API_BASE_URL = process.env.REACT_APP_API_URL;
export const loginAdmin = async (email, password) => {
  const response = await axios.post(`/api/v1/admin-auth/login`, {
    email,
    password,
  });
  return response.data;
};

// ✅ Add this new function to fetch all bookings
export const fetchBookings = async (token) => {
  const response = await axios.get(`${API_BASE_URL}/api/v1/bookings`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

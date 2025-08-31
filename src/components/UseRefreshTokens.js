// This file exports a custom axios instance with token handling.
// NO React hooks here!

import axios from 'axios';

// const API_BASE_URL = 'http://localhost:5000/api/v1';
const API_BASE_URL = process.env.REACT_APP_API_URL;
const axiosWithAuth = () => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    }
  });

  // Attach access token from sessionStorage
  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem('adminToken'); // access token in sessionStorage
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  }, (error) => Promise.reject(error));

  // Refresh token logic on 401 response
  instance.interceptors.response.use(
    response => response,
    async (error) => {
      const originalRequest = error.config;

      if (
        error.response &&
        error.response.status === 401 &&
        !originalRequest._retry
      ) {
        originalRequest._retry = true;

        try {
          const refreshToken = localStorage.getItem('refreshToken'); // refresh token in localStorage
          if (!refreshToken) throw new Error('Refresh token missing');

          const refreshResponse = await axios.post(`${API_BASE_URL}/admin/auth/refresh`, {
            refresh_token: refreshToken
          });

          const newAccessToken = refreshResponse.data.access_token;
          localStorage.setItem('adminToken', newAccessToken);

          originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
          return instance(originalRequest);
        } catch (refreshError) {
          console.error('Refresh failed, logging out...', refreshError);
          localStorage.removeItem('adminToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/propvista/login';
          return Promise.reject(refreshError);
        }
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

export default axiosWithAuth;

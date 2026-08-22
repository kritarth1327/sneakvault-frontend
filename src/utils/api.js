import axios from 'axios';

// Configure API endpoint - change this to your backend URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
// Image base URL (without /api suffix)
const IMAGE_BASE_URL = API_BASE_URL.replace('/api', '') || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Handle errors consistently
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.detail || error.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

export { api as default, IMAGE_BASE_URL };

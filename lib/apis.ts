import axios, { AxiosRequestConfig, AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5500/api/v1';

// Create an axios instance with default configurations
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Always send cookies with requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - cookies are sent automatically via withCredentials
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  // Cookies are sent automatically with withCredentials: true
  // No need to manually add tokens - backend sets HTTP-only cookies
  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    // Handle 401 errors - redirect to login if not already there
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        // Redirect to login only if not already on login page
        if (!window.location.pathname.includes('/login')) {
          console.log('⚠️ Unauthorized (401), redirecting to login');
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;

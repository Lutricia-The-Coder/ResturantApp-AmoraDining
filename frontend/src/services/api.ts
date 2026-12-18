
import axios from 'axios';

const API_BASE_URL = 'https://amora-dining-api.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<{ message?: unknown }>(error)) {
      const message = error.response?.data?.message;

      if (typeof message === 'string' && message.trim()) {
        error.message = message;
      }
    }

    return Promise.reject(error);
  }
);

export default api;

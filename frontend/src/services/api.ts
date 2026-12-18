
import axios from 'axios';
import { Platform } from 'react-native';

const API_BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:5000/api'
    : 'http://192.168.10.77:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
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

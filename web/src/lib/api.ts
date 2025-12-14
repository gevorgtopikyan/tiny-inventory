import axios from 'axios';
import log from 'loglevel';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    log.debug(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, config.data);
    return config;
  },
  (error) => {
    log.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    log.debug(`[API Response] ${response.status}`, response.data);
    return response;
  },
  (error) => {
    log.error('[API Response Error]', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default api;

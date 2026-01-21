import axios from 'axios';
import { getToken } from '../storage/token';

const api = axios.create({
  baseURL: 'http://192.168.1.66:3000'
});

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

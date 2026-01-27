import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getToken } from '../storage/token';

const getBaseUrl = () => {
  // 1) Allow override via Expo env variable if defined
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl) return envUrl;

  // 2) Allow override via Expo extra in app.json/app.config.js
  const extraUrl = (Constants.expoConfig as any)?.extra?.apiUrl;
  if (extraUrl) return extraUrl;
  // 3) Try to derive host from Expo dev server host (works on LAN/USB)
  const hostUri = (Constants.expoConfig as any)?.hostUri || (Constants.manifest as any)?.debuggerHost;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    return `http://${host}:3000`;
  }

  // 4) Fallback per platform
  return Platform.select({
    android: 'http://192.168.1.66:3000', // LAN IP for physical device
    ios: 'http://localhost:3000',
    default: 'http://localhost:3000',
  });
};

const api = axios.create({
  baseURL: getBaseUrl(),
});

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

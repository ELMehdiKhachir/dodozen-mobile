import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getToken } from '../storage/token';

const getBaseUrl = () => {
  // Android emulator -> always use host machine via 10.0.2.2
  if (Platform.OS === 'android' && Constants.isDevice === false) {
    return 'http://10.0.2.2:3000';
  }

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
    // Android emulator -> host machine via 10.0.2.2
    android: 'http://10.0.2.2:3000',
    ios: 'http://localhost:3000',
    default: 'http://localhost:3000',
  });
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 15000,
});

console.log('[API] baseURL:', api.defaults.baseURL);

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

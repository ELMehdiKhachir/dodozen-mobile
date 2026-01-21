import api from '../api/client';
import { saveToken } from '../storage/token';

interface LoginResponse {
  access_token: string;
}

export async function login(email: string, password: string): Promise<boolean> {
  try {
    const response = await api.post<LoginResponse>('/auth/login', { email, password });
    const token = response.data.access_token;
    if (token) {
      await saveToken(token);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Login failed:', error);
    return false;
  }
}

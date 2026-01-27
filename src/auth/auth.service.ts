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

interface SignupResult {
  success: boolean;
  message?: string;
}

export async function signup(
  email: string,
  password: string,
  fullName?: string,
): Promise<SignupResult> {
  try {
    await api.post('/auth/signup', { email, password, fullName });
    const loggedIn = await login(email, password);
    if (loggedIn) {
      return { success: true };
    }
    return { success: false, message: 'Connexion après inscription impossible.' };
  } catch (error: any) {
    const apiMessage = error?.response?.data?.message;
    const message = Array.isArray(apiMessage)
      ? apiMessage.join(', ')
      : apiMessage || 'Inscription impossible.';
    return { success: false, message };
  }
}

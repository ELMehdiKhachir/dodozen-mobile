import api from '../api/client';
import { saveToken } from '../storage/token';

interface LoginResponse {
  access_token: string;
}

export async function login(email: string, password: string): Promise<boolean> {
  try {
    console.log('[Login] baseURL:', api.defaults.baseURL);
    console.log('[Login] payload:', { email });
    const response = await api.post<LoginResponse>('/auth/login', { email, password });
    const token = response.data.access_token;
    if (token) {
      await saveToken(token);
      return true;
    }
    return false;
  } catch (error) {
    const err = error as any;
    console.error('Login failed:', {
      message: err?.message,
      code: err?.code,
      baseURL: api.defaults.baseURL,
      responseStatus: err?.response?.status,
      responseData: err?.response?.data,
    });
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

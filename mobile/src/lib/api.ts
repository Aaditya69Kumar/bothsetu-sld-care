import { Platform } from 'react-native';
import appConfig from '../../app.json';
import { getMemoryAuthToken, loadAuthToken } from './secureToken';

// Android emulator uses 10.0.2.2 to reach host localhost; iOS simulator & web use 127.0.0.1
const DEFAULT_HOST =
  Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://127.0.0.1:8000';

const CONFIG_API_URL = (
  (appConfig as { expo?: { extra?: { apiUrl?: string } } })?.expo?.extra
    ?.apiUrl || ''
).trim();

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL ||
  CONFIG_API_URL ||
  DEFAULT_HOST
).replace(/\/+$/, '');

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  status: number;
}

export async function fetchFromApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const token = getMemoryAuthToken() || (await loadAuthToken());
    const authHeaders: Record<string, string> = token
      ? { Authorization: `Bearer ${token}` }
      : {};

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...(options?.headers || {}),
      },
    });

    let data: any = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (!res.ok) {
      const errorMsg = data?.detail || `Request failed with status ${res.status}`;
      return { success: false, error: errorMsg, status: res.status };
    }

    return { success: true, data, status: res.status };
  } catch (err: any) {
    console.warn(`Backend connection notice for ${API_BASE_URL}${endpoint}:`, err);
    return {
      success: false,
      error: err?.message || 'Network connection failed',
      status: 500,
    };
  }
}

export const api = {
  getMe: () => fetchFromApi<any>('/api/auth/me'),
  restoreSession: () =>
    fetchFromApi<{ authenticated: boolean; user: any }>('/api/auth/session'),
  logout: () => fetchFromApi<any>('/api/auth/logout', { method: 'POST' }),
  signIn: (data: {
    email?: string;
    phone?: string;
    identifier?: string;
    password?: string;
  }) =>
    fetchFromApi<any>('/api/auth/signin', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  signUp: (data: {
    name: string;
    email?: string;
    password?: string;
    role: string;
    phone?: string;
    bio?: string;
    avatar_url?: string;
  }) =>
    fetchFromApi<any>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  requestSignUpOtp: (data: {
    name: string;
    contact_type: 'email' | 'phone';
    email?: string;
    phone?: string;
    password: string;
    role: string;
    avatar_url?: string;
  }) =>
    fetchFromApi<any>('/api/auth/signup/request-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  resendSignUpOtp: (data: { verification_id: string }) =>
    fetchFromApi<any>('/api/auth/signup/resend-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  verifySignUpOtp: (data: { verification_id: string; otp: string }) =>
    fetchFromApi<any>('/api/auth/signup/verify-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateProfile: (data: {
    name?: string;
    email?: string;
    role?: string;
    phone?: string;
    bio?: string;
    avatar_url?: string;
  }) =>
    fetchFromApi<any>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  uploadAvatar: (avatarUrl: string) =>
    fetchFromApi<any>('/api/auth/avatar', {
      method: 'POST',
      body: JSON.stringify({ avatar_url: avatarUrl }),
    }),
  getChildren: () => fetchFromApi<any[]>('/api/children'),
  getChild: (id: string) => fetchFromApi<any>(`/api/children/${id}`),
  createChild: (data: any) =>
    fetchFromApi<any>('/api/children', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateChild: (id: string, data: any) =>
    fetchFromApi<any>(`/api/children/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteChild: (id: string) =>
    fetchFromApi<any>(`/api/children/${id}`, { method: 'DELETE' }),
  getScreeningTypes: () => fetchFromApi<any[]>('/api/screenings/types'),
  getScreeningQuestions: () => fetchFromApi<any>('/api/screenings/questions'),
  getScreeningReport: (childId: string) =>
    fetchFromApi<any>(`/api/screenings/report/${childId}`),
  getScreeningHistory: (childId: string) =>
    fetchFromApi<any[]>(`/api/screenings/history/${childId}`),
  submitScreening: (data: any) =>
    fetchFromApi<any>('/api/screenings/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteScreeningAttempt: (attemptId: string) =>
    fetchFromApi<any>(`/api/screenings/attempt/${attemptId}`, {
      method: 'DELETE',
    }),
  deleteChildScreenings: (childId: string) =>
    fetchFromApi<any>(`/api/screenings/child/${childId}`, {
      method: 'DELETE',
    }),
  getServices: () => fetchFromApi<any[]>('/api/services'),
  getExercises: () => fetchFromApi<any[]>('/api/exercises/categories'),
  getExerciseTasks: (cat: string) =>
    fetchFromApi<any[]>(`/api/exercises/${cat}/tasks`),
  getGamesSummary: (userId?: string, childId?: string) => {
    const params = new URLSearchParams();
    if (userId) params.set('user_id', userId);
    if (childId) params.set('child_id', childId);
    const qs = params.toString();
    return fetchFromApi<any>(`/api/games/summary${qs ? `?${qs}` : ''}`);
  },
  getGameProgress: (module: string, userId?: string, childId?: string) => {
    const params = new URLSearchParams();
    if (userId) params.set('user_id', userId);
    if (childId) params.set('child_id', childId);
    const qs = params.toString();
    return fetchFromApi<any>(`/api/games/${module}/progress${qs ? `?${qs}` : ''}`);
  },
  saveGameProgress: (
    module: string,
    data: { user_id?: string; child_id?: string; progress_data: any }
  ) =>
    fetchFromApi<any>(`/api/games/${module}/progress`, {
      method: 'PUT',
      body: JSON.stringify({ ...data, module }),
    }),
  recordGameAttempt: (module: string, data: any) =>
    fetchFromApi<any>(`/api/games/${module}/attempt`, {
      method: 'POST',
      body: JSON.stringify({ ...data, module }),
    }),
  getGameHistory: (module: string, userId?: string, childId?: string) => {
    const params = new URLSearchParams();
    if (userId) params.set('user_id', userId);
    if (childId) params.set('child_id', childId);
    const qs = params.toString();
    return fetchFromApi<any[]>(`/api/games/${module}/history${qs ? `?${qs}` : ''}`);
  },
  resetGameProgress: (module: string, userId?: string, childId?: string) => {
    const params = new URLSearchParams();
    if (userId) params.set('user_id', userId);
    if (childId) params.set('child_id', childId);
    const qs = params.toString();
    return fetchFromApi<any>(`/api/games/${module}/progress${qs ? `?${qs}` : ''}`, {
      method: 'DELETE',
    });
  },
};

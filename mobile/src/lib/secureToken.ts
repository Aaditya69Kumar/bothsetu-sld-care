import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const AUTH_TOKEN_KEY = 'bodh_setu_auth_token';
const AUTH_USER_KEY = 'bodh_setu_auth_user';

let memoryToken: string | null = null;

async function isSecureStoreReady(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

export function getMemoryAuthToken(): string | null {
  return memoryToken;
}

export function setMemoryAuthToken(token: string | null): void {
  memoryToken = token;
}

export async function saveAuthSession(token: string, user?: any): Promise<void> {
  const cleanToken = (token || '').trim();
  if (!cleanToken) return;
  memoryToken = cleanToken;

  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(AUTH_TOKEN_KEY, cleanToken);
      if (user) {
        window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      }
      return;
    } catch {
      // Fallback to AsyncStorage
    }
  }

  if (await isSecureStoreReady()) {
    try {
      await SecureStore.setItemAsync(AUTH_TOKEN_KEY, cleanToken);
      if (user) {
        await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      }
      return;
    } catch {
      // Fallback to AsyncStorage
    }
  }

  await AsyncStorage.setItem(AUTH_TOKEN_KEY, cleanToken);
  if (user) {
    await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  }
}

export async function loadAuthToken(): Promise<string | null> {
  if (memoryToken) return memoryToken;

  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      const val = window.localStorage.getItem(AUTH_TOKEN_KEY);
      if (val) {
        memoryToken = val;
        return val;
      }
    } catch {
      // Fallback to AsyncStorage
    }
  }

  if (await isSecureStoreReady()) {
    try {
      const val = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
      if (val) {
        memoryToken = val;
        return val;
      }
    } catch {
      // Fallback to AsyncStorage
    }
  }

  try {
    const val = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (val) {
      memoryToken = val;
      return val;
    }
  } catch {
    // Ignore storage read failure
  }
  return null;
}

export async function loadCachedAuthUser<T = any>(): Promise<T | null> {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(AUTH_USER_KEY);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      // Fallback to AsyncStorage
    }
  }

  try {
    const raw = await AsyncStorage.getItem(AUTH_USER_KEY);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // Ignore parse failure
  }
  return null;
}

export async function clearAuthSession(): Promise<void> {
  memoryToken = null;

  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
      window.localStorage.removeItem(AUTH_USER_KEY);
    } catch {
      // Ignore
    }
  }

  if (await isSecureStoreReady()) {
    try {
      await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
    } catch {
      // Ignore
    }
  }

  try {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    await AsyncStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // Ignore
  }
}

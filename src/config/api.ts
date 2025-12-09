import axios from 'axios';
import type { AxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules, Platform } from 'react-native';

const TOKEN_STORAGE_KEY = 'token';
const BASE_URL_STORAGE_KEY = 'api_base_url';
const REQUEST_TIMEOUT_MS = 4000;

type Listener = (url: string) => void;

const listeners = new Set<Listener>();

const ensureProtocol = (value: string) => {
  if (!value) {
    return value;
  }
  return /^https?:\/\//i.test(value) ? value : `http://${value}`;
};

const ensureApiPath = (value: string) => {
  if (!value) {
    return value;
  }
  const trimmed = value.replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

const addCandidate = (list: string[], candidate?: string | null) => {
  if (!candidate) {
    return;
  }
  const normalized = ensureApiPath(ensureProtocol(candidate));
  if (!normalized) {
    return;
  }
  if (!list.includes(normalized)) {
    list.push(normalized);
  }
};

const DEFAULT_BASE_URL = ensureApiPath('http://127.0.0.1:5000');
let currentBaseUrl = DEFAULT_BASE_URL;
let reinitializingPromise: Promise<void> | null = null;

const api = axios.create({
  baseURL: currentBaseUrl,
  timeout: 10000,
});

const notifyListeners = (url: string) => {
  listeners.forEach((listener) => {
    try {
      listener(url);
    } catch (error) {
      console.warn('[api] Listener error', error);
    }
  });
};

const setBaseUrl = (value: string) => {
  currentBaseUrl = ensureApiPath(value);
  api.defaults.baseURL = currentBaseUrl;
  notifyListeners(currentBaseUrl);
};

const testBaseUrl = async (candidate: string) => {
  const url = ensureApiPath(candidate);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${url}/health`, { method: 'GET', signal: controller.signal });
    clearTimeout(timeoutId);
    if (!response.ok) {
      return false;
    }
    const text = await response.text();
    return text.trim().toUpperCase().includes('OK');
  } catch (error) {
    clearTimeout(timeoutId);
    return false;
  }
};

const getCandidateBaseUrls = async () => {
  const candidates: string[] = [];

  try {
    const stored = await AsyncStorage.getItem(BASE_URL_STORAGE_KEY);
    addCandidate(candidates, stored);
  } catch (error) {
    console.warn('[api] Failed to read stored base URL', error);
  }

  const scriptURL: string | undefined = NativeModules?.SourceCode?.scriptURL;
  const hostMatch = scriptURL?.match(/\/\/([^/:]+)/);
  if (hostMatch?.[1]) {
    const host = hostMatch[1];
    addCandidate(candidates, `http://${host}:5000`);
  }

  if (Platform.OS === 'android') {
    addCandidate(candidates, 'http://10.0.2.2:5000');
  }

  addCandidate(candidates, 'http://127.0.0.1:5000');

  addCandidate(candidates, 'http://localhost:5000');

  return candidates;
};

const setAuthorizationHeader = (token: string | null) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export const initializeApiClient = async () => {
  const candidates = await getCandidateBaseUrls();

  for (const candidate of candidates) {
    const ok = await testBaseUrl(candidate);
    if (ok) {
      try {
        await AsyncStorage.setItem(BASE_URL_STORAGE_KEY, candidate);
      } catch (error) {
        console.warn('[api] Failed to persist detected base URL', error);
      }
      setBaseUrl(candidate);
      console.log(`[api] Using base URL ${candidate}`);
      break;
    }
  }

  if (currentBaseUrl === DEFAULT_BASE_URL) {
    console.log(`[api] Using default base URL ${DEFAULT_BASE_URL}`);
    setBaseUrl(DEFAULT_BASE_URL);
  }

  try {
    const storedToken = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
    if (storedToken) {
      setAuthorizationHeader(storedToken);
      return { baseUrl: currentBaseUrl, token: storedToken };
    }
  } catch (error) {
    console.warn('[api] Failed to load stored token', error);
  }

  return { baseUrl: currentBaseUrl, token: null };
};

export const persistToken = async (token: string | null) => {
  try {
    if (token) {
      await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    setAuthorizationHeader(token);
  } catch (error) {
    console.warn('[api] Failed to persist token', error);
  }
};

api.interceptors.request.use(
  (config) => {
    console.log(`[api] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => {
    console.error('[api] Request configuration error', error);
    return Promise.reject(error);
  }
);

type RetryableConfig = AxiosRequestConfig & { __retryNetwork?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response) {
      console.error(
        `[api] Response error ${error.response.status} ${error.response.config?.url}`,
        error.response.data
      );
    } else if (error.request) {
      console.error(`[api] Network error – no response received from ${currentBaseUrl}`, error.message);

      const requestConfig = error.config as RetryableConfig;

      if (!requestConfig.__retryNetwork) {
        requestConfig.__retryNetwork = true;
        try {
          if (!reinitializingPromise) {
            reinitializingPromise = initializeApiClient().then(() => undefined).catch(() => undefined);
          }
          await reinitializingPromise;
        } finally {
          reinitializingPromise = null;
        }
        return api.request(requestConfig);
      }
    } else {
      console.error('[api] Unexpected axios error', error.message);
    }
    return Promise.reject(error);
  }
);

export const subscribeToBaseUrl = (listener: Listener) => {
  listeners.add(listener);
  listener(currentBaseUrl);
  return () => listeners.delete(listener);
};

export const getApiBaseUrl = () => currentBaseUrl;
export const getAxiosInstance = () => api;

export default api;


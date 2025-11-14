/**
 * API Client - Handles all HTTP requests to the backend
 * 
 * This module:
 * - Provides typed functions for all API endpoints
 * - Manages JWT token storage and attachment
 * - Handles errors consistently
 * 
 * Token storage: localStorage (simple but works)
 * In production, consider httpOnly cookies for better security
 */

import {
  AuthResponse,
  LoginCredentials,
  SignupCredentials,
  Task,
  CreateTaskPayload,
  UpdateTaskPayload,
} from '../types';

// API base URL from environment variables (or default to localhost)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Storage keys
 */
const TOKEN_KEY = 'accessToken';
const USER_KEY = 'user';

/**
 * Get stored JWT token
 */
export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * Store JWT token
 */
export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

/**
 * Remove JWT token (logout)
 */
export const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

/**
 * Get stored user
 */
export const getUser = (): any | null => {
  const userStr = localStorage.getItem(USER_KEY);
  return userStr ? JSON.parse(userStr) : null;
};

/**
 * Store user
 */
export const setUser = (user: any): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

/**
 * Generic fetch wrapper with authentication
 */
async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Add Authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Merge with any additional headers from options
  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle errors
  if (!response.ok) {
    const error = await response.json().catch(() => ({
      message: 'An error occurred',
    }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  // Handle empty responses (e.g., DELETE)
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  }

  return {} as T;
}

/**
 * Auth API
 */

export const authAPI = {
  /**
   * Sign up a new user
   */
  signup: async (credentials: SignupCredentials): Promise<AuthResponse> => {
    const data = await fetchAPI<AuthResponse>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    // Store token and user
    setToken(data.accessToken);
    setUser(data.user);
    return data;
  },

  /**
   * Login with credentials
   */
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const data = await fetchAPI<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    // Store token and user
    setToken(data.accessToken);
    setUser(data.user);
    return data;
  },

  /**
   * Logout (clear local storage)
   */
  logout: (): void => {
    removeToken();
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    return !!getToken();
  },
};

/**
 * Tasks API
 */

export const tasksAPI = {
  /**
   * Get all tasks for current user
   */
  getAll: async (): Promise<Task[]> => {
    return fetchAPI<Task[]>('/tasks');
  },

  /**
   * Get a specific task by ID
   */
  getOne: async (id: number): Promise<Task> => {
    return fetchAPI<Task>(`/tasks/${id}`);
  },

  /**
   * Create a new task
   */
  create: async (payload: CreateTaskPayload): Promise<Task> => {
    return fetchAPI<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Update a task
   */
  update: async (id: number, payload: UpdateTaskPayload): Promise<Task> => {
    return fetchAPI<Task>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Delete a task
   */
  delete: async (id: number): Promise<void> => {
    return fetchAPI<void>(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },
};


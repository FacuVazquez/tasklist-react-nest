/**
 * TypeScript types for the application
 * 
 * These types should match the backend entities and DTOs
 * Using TypeScript ensures type safety across API calls and components
 */

/**
 * Task status enum - matches backend TaskStatus
 */
export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  DONE = 'done',
}

/**
 * User type - matches backend User entity
 */
export interface User {
  id: number;
  email: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Task type - matches backend Task entity
 */
export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  tags?: string[];
  userId: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Auth response from login/signup
 */
export interface AuthResponse {
  user: User;
  accessToken: string;
}

/**
 * Login credentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Signup credentials
 */
export interface SignupCredentials {
  email: string;
  password: string;
}

/**
 * Create task payload
 */
export interface CreateTaskPayload {
  title: string;
  description?: string;
  status?: TaskStatus;
  tags?: string[];
}

/**
 * Update task payload
 */
export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: TaskStatus;
  tags?: string[];
}


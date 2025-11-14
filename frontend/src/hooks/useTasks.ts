/**
 * useTasks - Custom hook for managing tasks state
 * 
 * This hook encapsulates:
 * - Fetching tasks from the API
 * - Loading and error states
 * - CRUD operations
 * - Automatic refetching after mutations
 * 
 * Example usage:
 * const { tasks, loading, error, fetchTasks, createTask, updateTask, deleteTask } = useTasks();
 */

import { useState, useCallback } from 'react';
import { tasksAPI } from '../api/client';
import { Task, CreateTaskPayload, UpdateTaskPayload } from '../types';

interface UseTasksReturn {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  createTask: (payload: CreateTaskPayload) => Promise<void>;
  updateTask: (id: number, payload: UpdateTaskPayload) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  // Map-based cache for fast lookups
  tasksCache: Map<number, Task>;
  getTaskById: (id: number) => Task | undefined;
}

export const useTasks = (): UseTasksReturn => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // ============================================
  // DATA STRUCTURES DEMO: Map for O(1) lookups
  // ============================================
  /**
   * Map-based cache for fast task lookups by ID
   * Time Complexity: O(1) for get operations vs O(n) with Array.find()
   * 
   * Why Map instead of Object?
   * - Maintains insertion order
   * - Better performance for frequent additions/deletions
   * - Any type can be a key (not just strings)
   * - Has size property
   */
  const [tasksCache, setTasksCache] = useState<Map<number, Task>>(new Map());

  /**
   * Helper: Get task by ID using Map cache
   * Time Complexity: O(1) - constant time lookup
   * Compare with: tasks.find(t => t.id === id) which is O(n)
   */
  const getTaskById = useCallback((id: number): Task | undefined => {
    return tasksCache.get(id);
  }, [tasksCache]);

  /**
   * Helper: Update cache from tasks array
   * Time Complexity: O(n) - builds Map from array once
   */
  const updateCache = useCallback((tasksList: Task[]) => {
    // Build Map from array: [id, task] pairs
    const newCache = new Map(tasksList.map(task => [task.id, task]));
    setTasksCache(newCache);
  }, []);

  /**
   * Fetch all tasks and update cache
   */
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await tasksAPI.getAll();
      setTasks(data);
      // Update Map cache for O(1) lookups
      updateCache(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, [updateCache]);

  /**
   * Create a new task
   */
  const createTask = useCallback(
    async (payload: CreateTaskPayload) => {
      try {
        setError(null);
        await tasksAPI.create(payload);
        // Refetch tasks after creation
        await fetchTasks();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create task');
        throw err;
      }
    },
    [fetchTasks]
  );

  /**
   * Update a task
   */
  const updateTask = useCallback(
    async (id: number, payload: UpdateTaskPayload) => {
      try {
        setError(null);
        await tasksAPI.update(id, payload);
        // Refetch tasks after update
        await fetchTasks();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update task');
        throw err;
      }
    },
    [fetchTasks]
  );

  /**
   * Delete a task
   */
  const deleteTask = useCallback(
    async (id: number) => {
      try {
        setError(null);
        await tasksAPI.delete(id);
        // Refetch tasks after deletion
        await fetchTasks();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete task');
        throw err;
      }
    },
    [fetchTasks]
  );

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    // Map cache for O(1) lookups
    tasksCache,
    getTaskById,
  };
};


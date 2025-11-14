/**
 * TasksPage - Main tasks management page
 * 
 * Features:
 * - Display all tasks for the current user
 * - Create new tasks (modal)
 * - Update task status
 * - Delete tasks
 * - Logout button
 * - Uses useTasks custom hook for state management
 */

import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import { authAPI, getUser } from '../api/client';
import { TaskStatus, CreateTaskPayload, Task } from '../types';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';

// ============================================
// DATA STRUCTURES DEMO: Stack for Undo functionality
// ============================================
/**
 * Stack to track deleted tasks for undo functionality
 * LIFO: Last In, First Out
 * Operations: push() O(1), pop() O(1), peek() O(1)
 */
interface DeletedTaskState {
  task: Task;
  timestamp: Date;
}

function TasksPage() {
  const navigate = useNavigate();
  const { tasks, loading, error, fetchTasks, createTask, updateTask, deleteTask } = useTasks();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const user = getUser();
  
  // Stack implementation using Array
  // Array methods: push() adds to top, pop() removes from top
  const [undoStack, setUndoStack] = useState<DeletedTaskState[]>([]);
  const [showUndoToast, setShowUndoToast] = useState(false);

  // ============================================
  // DATA STRUCTURES DEMO: Array.reduce() + Object grouping
  // ============================================
  
  /**
   * Calculate task statistics using Array.reduce()
   * Time Complexity: O(n) - single pass through tasks array
   */
  const taskStats = useMemo(() => {
    // Using reduce to count tasks by status - creates an Object as hash map
    const countsByStatus = tasks.reduce((acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1;
      return acc;
    }, {} as Record<TaskStatus, number>);

    const total = tasks.length;
    const done = countsByStatus[TaskStatus.DONE] || 0;
    const percentage = total > 0 ? Math.round((done / total) * 100) : 0;

    return {
      total,
      pending: countsByStatus[TaskStatus.PENDING] || 0,
      inProgress: countsByStatus[TaskStatus.IN_PROGRESS] || 0,
      done,
      percentage,
    };
  }, [tasks]);

  /**
   * Group tasks by status using reduce + Object as hash map
   * Time Complexity: O(n) - single pass through tasks array
   * Returns: Object with TaskStatus keys, Task[] values
   */
  const groupedTasks = useMemo(() => {
    return tasks.reduce((groups, task) => {
      const status = task.status;
      if (!groups[status]) {
        groups[status] = [];
      }
      groups[status].push(task);
      return groups;
    }, {} as Record<TaskStatus, Task[]>);
  }, [tasks]);

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleLogout = () => {
    authAPI.logout();
    navigate('/login');
  };

  const handleCreateTask = async (payload: CreateTaskPayload) => {
    await createTask(payload);
    setShowCreateModal(false);
  };

  const handleUpdateStatus = async (taskId: number, newStatus: TaskStatus) => {
    await updateTask(taskId, { status: newStatus });
  };

  /**
   * STACK OPERATION: Push deleted task onto stack
   * Time Complexity: O(1) - array.push()
   */
  const handleDeleteTask = async (taskId: number) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      // Find the task before deleting
      const taskToDelete = tasks.find(t => t.id === taskId);
      
      if (taskToDelete) {
        // PUSH onto stack (add to top) - O(1)
        const deletedState: DeletedTaskState = {
          task: taskToDelete,
          timestamp: new Date(),
        };
        
        setUndoStack(prev => {
          const newStack = [...prev, deletedState]; // Push to top
          // Optional: limit stack size to last 5 deletions
          if (newStack.length > 5) {
            newStack.shift(); // Remove from bottom (oldest)
          }
          return newStack;
        });
        
        // Show undo toast
        setShowUndoToast(true);
        
        // Auto-hide toast after 5 seconds
        setTimeout(() => {
          setShowUndoToast(false);
        }, 5000);
      }
      
      await deleteTask(taskId);
    }
  };

  /**
   * STACK OPERATION: Pop from stack and restore task
   * Time Complexity: O(1) - array.pop()
   */
  const handleUndo = async () => {
    if (undoStack.length === 0) return;
    
    // POP from stack (remove from top) - O(1)
    const lastDeleted = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1)); // Remove last element
    
    // Restore the task
    try {
      await createTask({
        title: lastDeleted.task.title,
        description: lastDeleted.task.description,
        status: lastDeleted.task.status,
      });
      setShowUndoToast(false);
    } catch (err) {
      console.error('Failed to restore task:', err);
    }
  };

  return (
    <>
      {/* Navigation bar */}
      <nav className="navbar">
        <div className="navbar-content">
          <h1>Tasks App</h1>
          <div className="navbar-actions">
            {user && <span className="navbar-user">{user.email}</span>}
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="main-content">
        <div className="tasks-header">
          <h2>My Tasks</h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setViewMode('list')}
              className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            >
              List View
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={`btn ${viewMode === 'board' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Board View
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary"
            >
              + New Task
            </button>
          </div>
        </div>

        {/* ============================================
            DATA STRUCTURES DEMO: Statistics Dashboard
            Using Array.reduce() results from taskStats
            ============================================ */}
        {!loading && tasks.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem',
            padding: '1rem',
            background: '#f8f9fa',
            borderRadius: '8px',
          }}>
            <div style={{ textAlign: 'center', padding: '1rem', background: 'white', borderRadius: '8px' }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#0066cc' }}>{taskStats.total}</div>
              <div style={{ fontSize: '0.875rem', color: '#666' }}>Total Tasks</div>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', background: 'white', borderRadius: '8px' }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffa500' }}>{taskStats.pending}</div>
              <div style={{ fontSize: '0.875rem', color: '#666' }}>Pending</div>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', background: 'white', borderRadius: '8px' }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#0099ff' }}>{taskStats.inProgress}</div>
              <div style={{ fontSize: '0.875rem', color: '#666' }}>In Progress</div>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', background: 'white', borderRadius: '8px' }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>{taskStats.done}</div>
              <div style={{ fontSize: '0.875rem', color: '#666' }}>Done</div>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', background: 'white', borderRadius: '8px' }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#6c757d' }}>{taskStats.percentage}%</div>
              <div style={{ fontSize: '0.875rem', color: '#666' }}>Complete</div>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && <div className="error">{error}</div>}

        {/* Loading state */}
        {loading && <div className="loading">Loading tasks...</div>}

        {/* Empty state */}
        {!loading && tasks.length === 0 && (
          <div className="empty-state">
            <p>No tasks yet. Create your first task to get started!</p>
          </div>
        )}

        {/* ============================================
            LIST VIEW: Traditional flat list
            ============================================ */}
        {!loading && tasks.length > 0 && viewMode === 'list' && (
          <div className="tasks-list">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onUpdateStatus={handleUpdateStatus}
                onDelete={handleDeleteTask}
              />
            ))}
          </div>
        )}

        {/* ============================================
            BOARD VIEW: Kanban-style grouped by status
            DATA STRUCTURES DEMO: Using groupedTasks Object
            Time Complexity: O(1) access per status group
            ============================================ */}
        {!loading && tasks.length > 0 && viewMode === 'board' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1rem',
          }}>
            {/* Pending Column */}
            <div style={{
              background: '#fff3cd',
              borderRadius: '8px',
              padding: '1rem',
              minHeight: '300px',
            }}>
              <h3 style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                <span>📋 Pending</span>
                <span style={{ fontSize: '0.875rem', color: '#666' }}>
                  {groupedTasks[TaskStatus.PENDING]?.length || 0}
                </span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {groupedTasks[TaskStatus.PENDING]?.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onUpdateStatus={handleUpdateStatus}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            </div>

            {/* In Progress Column */}
            <div style={{
              background: '#cce5ff',
              borderRadius: '8px',
              padding: '1rem',
              minHeight: '300px',
            }}>
              <h3 style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                <span>⚡ In Progress</span>
                <span style={{ fontSize: '0.875rem', color: '#666' }}>
                  {groupedTasks[TaskStatus.IN_PROGRESS]?.length || 0}
                </span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {groupedTasks[TaskStatus.IN_PROGRESS]?.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onUpdateStatus={handleUpdateStatus}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            </div>

            {/* Done Column */}
            <div style={{
              background: '#d4edda',
              borderRadius: '8px',
              padding: '1rem',
              minHeight: '300px',
            }}>
              <h3 style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                <span>✅ Done</span>
                <span style={{ fontSize: '0.875rem', color: '#666' }}>
                  {groupedTasks[TaskStatus.DONE]?.length || 0}
                </span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {groupedTasks[TaskStatus.DONE]?.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onUpdateStatus={handleUpdateStatus}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Create task modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Create New Task</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            <TaskForm
              onSubmit={handleCreateTask}
              onCancel={() => setShowCreateModal(false)}
            />
          </div>
        </div>
      )}

      {/* ============================================
          DATA STRUCTURES DEMO: Stack - Undo Toast
          Shows when tasks are deleted, allows undo
          Stack size: {undoStack.length}
          ============================================ */}
      {showUndoToast && undoStack.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          background: '#333',
          color: 'white',
          padding: '1rem 1.5rem',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          zIndex: 1000,
          animation: 'slideIn 0.3s ease-out',
        }}>
          <span>
            Task deleted • Stack size: {undoStack.length}
          </span>
          <button
            onClick={handleUndo}
            style={{
              background: '#4CAF50',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            ↶ UNDO (Pop from Stack)
          </button>
          <button
            onClick={() => setShowUndoToast(false)}
            style={{
              background: 'transparent',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              fontSize: '1.5rem',
              padding: '0 0.5rem',
            }}
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}

export default TasksPage;


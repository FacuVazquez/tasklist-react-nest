/**
 * NotificationQueue - In-memory queue for processing task notifications
 * 
 * DATA STRUCTURES DEMO: Queue (FIFO - First In, First Out)
 * 
 * Key concepts:
 * - Enqueue: Add item to the back of the queue - O(1) with push()
 * - Dequeue: Remove item from the front of the queue - O(n) with shift()
 *   Note: For high-performance queues, use circular buffer or linked list
 * - Peek: View front item without removing - O(1)
 * 
 * Use cases:
 * - Background job processing
 * - Task scheduling
 * - Request rate limiting
 * - Notification batching
 */

export enum NotificationType {
  CREATED = 'created',
  UPDATED = 'updated',
  DELETED = 'deleted',
  STATUS_CHANGED = 'status_changed',
}

export interface TaskNotification {
  id: string; // Unique notification ID
  taskId: number;
  userId: number;
  type: NotificationType;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export class NotificationQueue {
  // ============================================
  // DATA STRUCTURES DEMO: Array as Queue
  // ============================================
  private queue: TaskNotification[] = [];
  private processing = false;
  private readonly MAX_SIZE = 100; // Prevent memory overflow

  /**
   * QUEUE OPERATION: Enqueue (add to back)
   * Time Complexity: O(1) - array.push()
   */
  enqueue(notification: Omit<TaskNotification, 'id'>): void {
    // Check queue size to prevent memory overflow
    if (this.queue.length >= this.MAX_SIZE) {
      console.warn('Notification queue is full, dropping oldest notification');
      this.dequeue(); // Remove oldest
    }

    // Add to back of queue with unique ID
    const notificationWithId: TaskNotification = {
      ...notification,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    this.queue.push(notificationWithId); // ENQUEUE - O(1)

    console.log(`[Queue] Enqueued notification: ${notificationWithId.type} for task ${notificationWithId.taskId}`);
    console.log(`[Queue] Current size: ${this.queue.length}`);

    // Start processing if not already running
    if (!this.processing) {
      this.processQueue();
    }
  }

  /**
   * QUEUE OPERATION: Dequeue (remove from front)
   * Time Complexity: O(n) - array.shift() requires re-indexing
   * 
   * Performance Note:
   * For high-performance applications, use a circular buffer or linked list
   * to achieve O(1) dequeue operations.
   */
  private dequeue(): TaskNotification | undefined {
    return this.queue.shift(); // DEQUEUE - O(n)
  }

  /**
   * QUEUE OPERATION: Peek (view front without removing)
   * Time Complexity: O(1)
   */
  peek(): TaskNotification | undefined {
    return this.queue[0];
  }

  /**
   * Process queue - handles notifications one by one (FIFO order)
   * In a real application, this would:
   * - Send emails
   * - Push notifications to mobile devices
   * - Update WebSocket connections
   * - Log to analytics
   */
  private async processQueue(): Promise<void> {
    this.processing = true;
    console.log('[Queue] Started processing...');

    while (this.queue.length > 0) {
      const notification = this.dequeue(); // Remove from front
      if (!notification) break;

      try {
        // Simulate async operation (email sending, etc.)
        await this.sendNotification(notification);
        console.log(`[Queue] ✓ Processed notification ${notification.id}`);
      } catch (error) {
        console.error(`[Queue] ✗ Failed to process notification ${notification.id}:`, error);
        // In production, you might want to:
        // - Re-queue the notification (with retry limit)
        // - Send to a dead letter queue
        // - Alert monitoring systems
      }
    }

    this.processing = false;
    console.log('[Queue] Finished processing');
  }

  /**
   * Simulate sending a notification
   * In production, this would make actual API calls
   */
  private async sendNotification(notification: TaskNotification): Promise<void> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));

    // Log notification (in production: send email, push notification, etc.)
    console.log(`[Notification] Sending ${notification.type} notification for task ${notification.taskId} to user ${notification.userId}`);
  }

  /**
   * Get current queue size
   */
  size(): number {
    return this.queue.length;
  }

  /**
   * Check if queue is empty
   */
  isEmpty(): boolean {
    return this.queue.length === 0;
  }

  /**
   * Get queue status (for debugging/monitoring)
   */
  getStatus(): {
    size: number;
    processing: boolean;
    nextNotification: TaskNotification | undefined;
  } {
    return {
      size: this.size(),
      processing: this.processing,
      nextNotification: this.peek(),
    };
  }

  /**
   * Clear all pending notifications (useful for testing)
   */
  clear(): void {
    this.queue = [];
    console.log('[Queue] Cleared all notifications');
  }
}


import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { User } from '../users/user.entity';
import { NotificationQueue, NotificationType } from './notification-queue';

/**
 * TasksService - Business logic for task operations
 * 
 * This service handles:
 * - Creating tasks (associated with a user)
 * - Reading tasks (only for the authenticated user)
 * - Updating tasks (only owner can update)
 * - Deleting tasks (only owner can delete)
 * 
 * Security: All operations are scoped to the authenticated user
 */
@Injectable()
export class TasksService {
  // ============================================
  // DATA STRUCTURES DEMO: Queue for async notifications
  // ============================================
  /**
   * In-memory notification queue
   * In production, use Redis Queue, Bull, or similar for:
   * - Persistence across restarts
   * - Distributed processing
   * - Better error handling
   */
  private notificationQueue = new NotificationQueue();

  constructor(
    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,
  ) {}

  /**
   * Create a new task for the authenticated user
   * 
   * DATA STRUCTURES DEMO: Using Set to deduplicate tags
   * Time Complexity: O(n) where n is number of tags
   */
  async create(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
    // ============================================
    // DATA STRUCTURES DEMO: Set for deduplication
    // ============================================
    // If tags are provided, deduplicate them using Set
    // Set automatically removes duplicates - O(n) time
    let uniqueTags: string[] = [];
    if (createTaskDto.tags && createTaskDto.tags.length > 0) {
      // Convert to Set (removes duplicates), then back to Array
      // Also normalize: trim whitespace and convert to lowercase
      const normalizedTags = createTaskDto.tags.map(tag => 
        tag.trim().toLowerCase()
      ).filter(tag => tag.length > 0); // Remove empty strings
      
      uniqueTags = [...new Set(normalizedTags)];
    }

    // Create task entity and associate with the user
    const task = this.tasksRepository.create({
      ...createTaskDto,
      tags: uniqueTags,
      userId: user.id,
    });

    const savedTask = await this.tasksRepository.save(task);

    // ============================================
    // DATA STRUCTURES DEMO: Enqueue notification
    // ============================================
    // Add notification to queue for async processing - O(1)
    this.notificationQueue.enqueue({
      taskId: savedTask.id,
      userId: user.id,
      type: NotificationType.CREATED,
      timestamp: new Date(),
      metadata: { title: savedTask.title },
    });

    return savedTask;
  }

  /**
   * Find all tasks for the authenticated user
   * Security: Only returns tasks owned by the current user
   */
  async findAll(user: User): Promise<Task[]> {
    return this.tasksRepository.find({
      where: { userId: user.id },
      order: { createdAt: 'DESC' }, // Most recent first
    });
  }

  /**
   * Find a specific task by ID
   * Security: Verifies the task belongs to the current user
   */
  async findOne(id: number, user: User): Promise<Task> {
    const task = await this.tasksRepository.findOne({
      where: { id, userId: user.id },
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return task;
  }

  /**
   * Update a task
   * Security: Only the owner can update their own tasks
   */
  async update(
    id: number,
    updateTaskDto: UpdateTaskDto,
    user: User,
  ): Promise<Task> {
    // First, verify the task exists and belongs to the user
    const task = await this.findOne(id, user);

    // Check if status is changing
    const statusChanged = updateTaskDto.status && updateTaskDto.status !== task.status;
    const oldStatus = task.status;

    // Update the task with new values
    Object.assign(task, updateTaskDto);

    // Save and return the updated task
    const updatedTask = await this.tasksRepository.save(task);

    // Enqueue notification
    this.notificationQueue.enqueue({
      taskId: updatedTask.id,
      userId: user.id,
      type: statusChanged ? NotificationType.STATUS_CHANGED : NotificationType.UPDATED,
      timestamp: new Date(),
      metadata: statusChanged ? { oldStatus, newStatus: updatedTask.status } : undefined,
    });

    return updatedTask;
  }

  /**
   * Delete a task
   * Security: Only the owner can delete their own tasks
   */
  async remove(id: number, user: User): Promise<void> {
    // Verify the task exists and belongs to the user
    const task = await this.findOne(id, user);

    // Store task info before deletion
    const taskInfo = { id: task.id, title: task.title };

    // Remove the task
    await this.tasksRepository.remove(task);

    // Enqueue notification
    this.notificationQueue.enqueue({
      taskId: taskInfo.id,
      userId: user.id,
      type: NotificationType.DELETED,
      timestamp: new Date(),
      metadata: { title: taskInfo.title },
    });
  }

  /**
   * Get all unique tags across user's tasks
   * 
   * DATA STRUCTURES DEMO: Using Set for deduplication
   * Time Complexity: O(n*m) where n = number of tasks, m = avg tags per task
   * Returns: Sorted array of unique tags
   */
  async getAllUniqueTags(user: User): Promise<string[]> {
    const tasks = await this.findAll(user);
    
    // ============================================
    // DATA STRUCTURES DEMO: Set for collecting unique values
    // ============================================
    // Extract all tags from all tasks using flatMap - O(n*m)
    // flatMap flattens nested arrays: [[a,b], [c,d]] => [a,b,c,d]
    const allTags = tasks.flatMap(task => task.tags || []);
    
    // Use Set to get unique tags - O(n)
    const uniqueTags = new Set(allTags);
    
    // Convert Set back to Array and sort alphabetically
    return Array.from(uniqueTags).sort();
  }

  /**
   * Get tag statistics (count of tasks per tag)
   * 
   * DATA STRUCTURES DEMO: Using Map to count occurrences
   * Time Complexity: O(n*m) where n = number of tasks, m = avg tags per task
   * Returns: Object with tag counts
   */
  async getTagStatistics(user: User): Promise<Record<string, number>> {
    const tasks = await this.findAll(user);
    
    // ============================================
    // DATA STRUCTURES DEMO: Map for counting
    // ============================================
    // Use Map to count occurrences of each tag - O(1) per lookup/insert
    const tagCounts = new Map<string, number>();
    
    for (const task of tasks) {
      if (task.tags) {
        for (const tag of task.tags) {
          // Get current count (or 0) and increment - O(1)
          tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
        }
      }
    }
    
    // Convert Map to plain Object for JSON response
    const result: Record<string, number> = {};
    tagCounts.forEach((count, tag) => {
      result[tag] = count;
    });
    
    return result;
  }

  /**
   * Get notification queue status
   * DATA STRUCTURES DEMO: Queue monitoring
   */
  getNotificationQueueStatus() {
    return this.notificationQueue.getStatus();
  }
}


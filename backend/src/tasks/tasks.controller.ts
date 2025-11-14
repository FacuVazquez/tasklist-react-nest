import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';
import { Task } from './task.entity';

/**
 * TasksController - Handles HTTP requests for task management
 * 
 * All routes in this controller are protected by JwtAuthGuard.
 * This means:
 * - Requests must include a valid JWT token in the Authorization header
 * - The authenticated user is automatically extracted and available via @CurrentUser()
 * - Invalid/missing tokens result in 401 Unauthorized
 * 
 * Route structure:
 * - GET /tasks - List all tasks for current user
 * - POST /tasks - Create a new task
 * - GET /tasks/:id - Get a specific task
 * - PATCH /tasks/:id - Update a task
 * - DELETE /tasks/:id - Delete a task
 */
@Controller('tasks')
@UseGuards(JwtAuthGuard) // Protect all routes in this controller
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  /**
   * POST /tasks
   * Create a new task for the authenticated user
   */
  @Post()
  create(
    @Body() createTaskDto: CreateTaskDto,
    @CurrentUser() user: User,
  ): Promise<Task> {
    return this.tasksService.create(createTaskDto, user);
  }

  /**
   * GET /tasks
   * Get all tasks for the authenticated user
   */
  @Get()
  findAll(@CurrentUser() user: User): Promise<Task[]> {
    return this.tasksService.findAll(user);
  }

  /**
   * GET /tasks/:id
   * Get a specific task by ID
   * Only returns the task if it belongs to the current user
   */
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<Task> {
    return this.tasksService.findOne(id, user);
  }

  /**
   * PATCH /tasks/:id
   * Update a task
   * Only allows updating if the task belongs to the current user
   */
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUser() user: User,
  ): Promise<Task> {
    return this.tasksService.update(id, updateTaskDto, user);
  }

  /**
   * DELETE /tasks/:id
   * Delete a task
   * Only allows deletion if the task belongs to the current user
   */
  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<{ message: string }> {
    await this.tasksService.remove(id, user);
    return { message: 'Task deleted successfully' };
  }

  /**
   * GET /tasks/tags/unique
   * Get all unique tags across user's tasks
   * DATA STRUCTURES DEMO: Uses Set for deduplication
   */
  @Get('tags/unique')
  getUniqueTags(@CurrentUser() user: User): Promise<string[]> {
    return this.tasksService.getAllUniqueTags(user);
  }

  /**
   * GET /tasks/tags/statistics
   * Get tag usage statistics
   * DATA STRUCTURES DEMO: Uses Map to count tag occurrences
   */
  @Get('tags/statistics')
  getTagStatistics(@CurrentUser() user: User): Promise<Record<string, number>> {
    return this.tasksService.getTagStatistics(user);
  }

  /**
   * GET /tasks/notifications/status
   * Get notification queue status
   * DATA STRUCTURES DEMO: Queue monitoring endpoint
   */
  @Get('notifications/status')
  getNotificationQueueStatus() {
    return this.tasksService.getNotificationQueueStatus();
  }
}


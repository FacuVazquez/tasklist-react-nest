import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { Task } from './task.entity';

/**
 * TasksModule - Encapsulates all task-related functionality
 * 
 * This module provides:
 * - Task CRUD operations
 * - JWT-protected routes
 * - User-scoped task access (users can only see their own tasks)
 */
@Module({
  imports: [
    // Register the Task entity with TypeORM
    TypeOrmModule.forFeature([Task]),
  ],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}


import { IsString, IsOptional, IsEnum, MinLength, IsArray } from 'class-validator';
import { TaskStatus } from '../task.entity';

/**
 * UpdateTaskDto - Validates data for updating a task
 * All fields are optional - you can update just one field at a time
 */
export class UpdateTaskDto {
  @IsString()
  @MinLength(1, { message: 'Title cannot be empty' })
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(TaskStatus, { message: 'Status must be pending, in_progress, or done' })
  @IsOptional()
  status?: TaskStatus;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}


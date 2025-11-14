import { IsString, IsOptional, IsEnum, MinLength, IsArray } from 'class-validator';
import { TaskStatus } from '../task.entity';

/**
 * CreateTaskDto - Validates data for creating a new task
 */
export class CreateTaskDto {
  @IsString()
  @MinLength(1, { message: 'Title cannot be empty' })
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(TaskStatus, { message: 'Status must be pending, in_progress, or done' })
  @IsOptional()
  status?: TaskStatus;

  /**
   * Tags for task categorization
   * Will be deduplicated using Set in the service layer
   */
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}


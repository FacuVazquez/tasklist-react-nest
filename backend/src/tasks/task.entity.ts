import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

/**
 * Enum for task status
 * Using TypeScript enum for type safety
 */
export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  DONE = 'done',
}

/**
 * Task Entity - Represents the 'tasks' table in PostgreSQL
 * 
 * This entity demonstrates:
 * - Basic columns (title, description)
 * - Enum type for status
 * - Many-to-One relationship with User entity
 * - Automatic timestamps
 */
@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Task title - required
   */
  @Column()
  title: string;

  /**
   * Task description - optional (nullable: true)
   * text type allows longer content than varchar
   */
  @Column({ type: 'text', nullable: true })
  description: string;

  /**
   * Task status - uses enum type
   * default: sets the default value when creating a new task
   * type: 'enum' creates a PostgreSQL enum type
   */
  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.PENDING,
  })
  status: TaskStatus;

  /**
   * Task tags - array of strings for categorization
   * DATA STRUCTURES DEMO: Will use Set for deduplication in service layer
   * PostgreSQL supports array columns natively
   */
  @Column({
    type: 'simple-array', // PostgreSQL array type, stored as comma-separated
    nullable: true,
    default: () => 'ARRAY[]::text[]', // Empty array default
  })
  tags: string[];

  /**
   * Many-to-One relationship: Many tasks belong to one user
   * 
   * Parameters:
   * - () => User: The related entity
   * - user => user.tasks: How to access tasks from a user
   * - { eager: false }: Don't automatically load the user when querying tasks
   *   (we can manually load it when needed with relations: ['user'])
   * 
   * @JoinColumn() specifies which column stores the foreign key (userId)
   * TypeORM will automatically create this column
   */
  @ManyToOne(() => User, (user) => user.tasks, { eager: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  /**
   * Foreign key to users table
   * This column stores the ID of the user who owns this task
   */
  @Column()
  userId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}


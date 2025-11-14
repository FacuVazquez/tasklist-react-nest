import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Task } from '../tasks/task.entity';

/**
 * User Entity - Represents the 'users' table in PostgreSQL
 * 
 * TypeORM entities are classes that map to database tables.
 * Decorators define the structure:
 * - @Entity() marks this class as a database entity
 * - @Column() defines table columns
 * - @PrimaryGeneratedColumn() creates an auto-incrementing primary key
 * - @CreateDateColumn() / @UpdateDateColumn() automatically manage timestamps
 * - @OneToMany() / @ManyToOne() define relationships between tables
 * 
 * TypeORM will automatically create the table structure based on this entity.
 */
@Entity('users')
export class User {
  /**
   * Primary key - auto-incrementing integer
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Email - unique identifier for login
   * unique: true creates a UNIQUE constraint in the database
   */
  @Column({ unique: true })
  email: string;

  /**
   * Password hash - NEVER store plain text passwords!
   * We'll use bcrypt to hash passwords before storing
   * select: false means this field won't be included in queries by default
   * (important for security - we don't want to accidentally expose password hashes)
   */
  @Column({ select: false })
  passwordHash: string;

  /**
   * One-to-Many relationship: One user can have many tasks
   * 
   * Parameters:
   * - () => Task: The related entity
   * - task => task.user: How to access the user from a task
   * 
   * This creates a bidirectional relationship.
   * cascade: true means when we save/remove a user, related tasks are also affected
   */
  @OneToMany(() => Task, (task) => task.user, { cascade: true })
  tasks: Task[];

  /**
   * Automatically set when the record is created
   */
  @CreateDateColumn()
  createdAt: Date;

  /**
   * Automatically updated when the record is modified
   */
  @UpdateDateColumn()
  updatedAt: Date;
}


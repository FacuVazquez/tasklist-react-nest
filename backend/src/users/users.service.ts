import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';

/**
 * UsersService - Handles business logic for user operations
 * 
 * Services contain the core business logic of your application.
 * They interact with the database through TypeORM repositories.
 * 
 * Key concepts:
 * - @Injectable() makes this class available for dependency injection
 * - @InjectRepository() injects the TypeORM repository for the User entity
 * - Repository provides methods like find(), findOne(), save(), remove()
 */
@Injectable()
export class UsersService {
  /**
   * Inject the User repository
   * Repository<User> is a TypeORM repository that provides database operations
   */
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  /**
   * Create a new user
   * - Checks if email already exists
   * - Hashes the password with bcrypt
   * - Saves to database
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    // Check if user with this email already exists
    const existingUser = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      // Throw NestJS exception - automatically returns 409 Conflict
      throw new ConflictException('User with this email already exists');
    }

    // Hash the password using bcrypt
    // 10 is the salt rounds (higher = more secure but slower)
    const passwordHash = await bcrypt.hash(createUserDto.password, 10);

    // Create user entity instance
    const user = this.usersRepository.create({
      email: createUserDto.email,
      passwordHash,
    });

    // Save to database and return the saved user
    // TypeORM automatically sets id, createdAt, updatedAt
    return this.usersRepository.save(user);
  }

  /**
   * Find all users
   * Note: In a real app, you'd add pagination here
   */
  async findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  /**
   * Find a user by ID
   * Throws NotFoundException if user doesn't exist
   */
  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    
    return user;
  }

  /**
   * Find a user by email
   * Used by AuthService for login
   * Includes password hash (normally excluded by select: false)
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      // addSelect includes the password field that's normally excluded
      select: ['id', 'email', 'passwordHash', 'createdAt', 'updatedAt'],
    });
  }

  /**
   * Remove a user
   */
  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
  }
  
  async findAfterDate(date: Date): Promise<User[]> {
    return this.usersRepository
    .createQueryBuilder('user')
    .where('user.createdAt > :date', { date })
    .getMany();
  }
}



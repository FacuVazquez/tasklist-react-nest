import { Controller, Get, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './user.entity';

/**
 * UsersController - Handles HTTP requests for user management
 * 
 * Controllers are responsible for:
 * - Receiving HTTP requests
 * - Validating input (via DTOs and pipes)
 * - Delegating business logic to services
 * - Returning HTTP responses
 * 
 * @Controller('users') sets the base route: all routes here start with /users
 * 
 * Note: We don't have a POST /users endpoint here because user creation
 * is handled by AuthController (/auth/signup) which includes login logic
 */
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * GET /users
   * Returns all users
   * In production, add pagination and authentication
   */
  @Get()
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  /**
   * GET /users/:id
   * Returns a specific user by ID
   * 
   * @Param('id', ParseIntPipe) extracts 'id' from URL and converts to number
   * ParseIntPipe automatically validates and transforms the string to an integer
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<User> {
    return this.usersService.findOne(id);
  }

  /**
   * DELETE /users/:id
   * Deletes a user
   * In production, this should be protected and only allow users to delete themselves
   */
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.usersService.remove(id);
  }
}


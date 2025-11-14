import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './user.entity';

/**
 * UsersModule - Encapsulates all user-related functionality
 * 
 * Modules organize your application into cohesive blocks of functionality.
 * Each module can have its own:
 * - Controllers (handle HTTP requests)
 * - Providers/Services (business logic)
 * - Imports (dependencies from other modules)
 * - Exports (make providers available to other modules)
 * 
 * TypeOrmModule.forFeature([User]) registers the User entity
 * and makes the User repository available for injection
 */
@Module({
  imports: [
    // Register the User entity with TypeORM
    // This allows us to inject Repository<User> in the service
    TypeOrmModule.forFeature([User]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  // Export UsersService so other modules (like AuthModule) can use it
  exports: [UsersService],
})
export class UsersModule {}


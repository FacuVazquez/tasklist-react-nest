import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JwtAuthGuard - Protects routes by requiring valid JWT authentication
 * 
 * This guard uses Passport's JWT strategy to validate requests.
 * 
 * Usage:
 * - Apply to controllers: @UseGuards(JwtAuthGuard) at class level
 * - Apply to routes: @UseGuards(JwtAuthGuard) at method level
 * 
 * When applied:
 * 1. Extracts JWT from Authorization header
 * 2. Validates token using JwtStrategy
 * 3. If valid: allows request and attaches user to request.user
 * 4. If invalid: returns 401 Unauthorized
 * 
 * Example:
 * @Controller('tasks')
 * @UseGuards(JwtAuthGuard)  // All routes in this controller require auth
 * export class TasksController { ... }
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  /**
   * Override canActivate to add custom logic if needed
   * Currently just delegates to Passport's AuthGuard
   */
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
}


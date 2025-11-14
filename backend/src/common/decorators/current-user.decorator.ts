import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../../users/user.entity';

/**
 * @CurrentUser() - Custom parameter decorator
 * 
 * This decorator extracts the authenticated user from the request object.
 * The user is attached to request.user by the JwtStrategy after successful authentication.
 * 
 * Usage in controllers:
 * 
 * @Get('profile')
 * @UseGuards(JwtAuthGuard)
 * getProfile(@CurrentUser() user: User) {
 *   return user;
 * }
 * 
 * This makes the code cleaner than using @Req() request and accessing request.user manually.
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): User => {
    // Get the HTTP request object from the execution context
    const request = ctx.switchToHttp().getRequest();
    
    // Return the user object (attached by JwtStrategy)
    return request.user;
  },
);


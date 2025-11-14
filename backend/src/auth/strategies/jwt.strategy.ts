import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

/**
 * JwtStrategy - Passport strategy for validating JWT tokens
 * 
 * This strategy:
 * 1. Extracts the JWT token from the Authorization header
 * 2. Verifies the token signature using JWT_SECRET
 * 3. Decodes the payload (userId, email)
 * 4. Validates that the user still exists
 * 5. Attaches the user object to the request
 * 
 * How it works:
 * - When a route is protected with @UseGuards(JwtAuthGuard)
 * - This strategy automatically runs before the route handler
 * - If validation succeeds, request.user will contain the user object
 * - If validation fails, it throws UnauthorizedException (401)
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    // Configure the JWT strategy
    super({
      // Extract JWT from Authorization header as Bearer token
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      
      // Don't allow expired tokens
      ignoreExpiration: false,
      
      // Secret key used to verify token signature
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  /**
   * Validate method is called after the token is verified
   * 
   * @param payload - Decoded JWT payload { sub: userId, email: string }
   * @returns User object (attached to request as request.user)
   * 
   * If this method throws an exception or returns null/undefined,
   * the request will be rejected with 401 Unauthorized
   */
  async validate(payload: any) {
    // Extract user ID from payload (we stored it as 'sub')
    const userId = payload.sub;

    // Verify that the user still exists in the database
    const user = await this.authService.validateUser(userId);

    if (!user) {
      // User was deleted after the token was issued
      throw new UnauthorizedException('User not found');
    }

    // Return user object - it will be attached to request.user
    // This makes it available in controllers via @CurrentUser() decorator
    return user;
  }
}


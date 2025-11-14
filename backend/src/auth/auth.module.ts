import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { JwtStrategy } from './strategies/jwt.strategy';

/**
 * AuthModule - Handles authentication and authorization
 * 
 * This module:
 * - Provides signup and login endpoints
 * - Issues JWT tokens
 * - Validates JWT tokens for protected routes
 * 
 * Dependencies:
 * - UsersModule: for user CRUD operations
 * - PassportModule: authentication middleware
 * - JwtModule: JWT token creation and validation
 */
@Module({
  imports: [
    // Import UsersModule to access UsersService
    UsersModule,
    
    // PassportModule - provides authentication strategies
    PassportModule.register({ defaultStrategy: 'jwt' }),
    
    // JwtModule - configures JWT token generation and validation
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        // Secret key for signing tokens (from environment variables)
        secret: configService.get<string>('JWT_SECRET'),
        
        // Token expiration time
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '7d',
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy, // Register the JWT strategy
  ],
  // Export AuthService so other modules can use it
  exports: [AuthService],
})
export class AuthModule {}


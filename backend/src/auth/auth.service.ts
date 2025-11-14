import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

/**
 * AuthService - Handles authentication logic
 * 
 * This service manages:
 * - User registration (signup)
 * - User login (credential validation)
 * - JWT token generation
 * 
 * It depends on:
 * - UsersService: for user CRUD operations
 * - JwtService: for creating and verifying JWT tokens
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Register a new user
   * - Creates user via UsersService
   * - Returns user data with JWT token
   */
  async signup(signupDto: SignupDto) {
    // Create the user (UsersService handles password hashing and validation)
    const user = await this.usersService.create(signupDto);

    // Generate JWT token for the new user
    const token = this.generateToken(user.id, user.email);

    // Return user data (without password) and token
    return {
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
      },
      accessToken: token,
    };
  }

  /**
   * Login an existing user
   * - Validates credentials
   * - Returns JWT token if credentials are valid
   */
  async login(loginDto: LoginDto) {
    // Find user by email (includes passwordHash)
    const user = await this.usersService.findByEmail(loginDto.email);

    // Check if user exists
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Compare provided password with stored hash
    // bcrypt.compare handles the hashing and comparison securely
    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT token
    const token = this.generateToken(user.id, user.email);

    // Return user data and token
    return {
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
      },
      accessToken: token,
    };
  }

  /**
   * Generate a JWT token
   * 
   * The payload contains:
   * - sub: subject (user ID) - standard JWT claim
   * - email: user's email
   * 
   * The token is signed with JWT_SECRET from environment variables
   * and expires after JWT_EXPIRES_IN time (e.g., "7d")
   */
  private generateToken(userId: number, email: string): string {
    const payload = {
      sub: userId, // 'sub' is the standard JWT claim for subject (user ID)
      email,
    };

    // JwtService.sign() creates and signs the token
    // Expiration and secret are configured in AuthModule
    return this.jwtService.sign(payload);
  }

  /**
   * Validate a user by ID (used by JWT strategy)
   * This is called when a request includes a valid JWT token
   */
  async validateUser(userId: number) {
    return this.usersService.findOne(userId);
  }
}


import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

/**
 * AuthController - Handles authentication endpoints
 * 
 * Routes:
 * - POST /auth/signup - Register a new user
 * - POST /auth/login - Login with existing credentials
 * 
 * Both endpoints return a JWT token that clients should include
 * in subsequent requests: Authorization: Bearer <token>
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * POST /auth/signup
   * Register a new user
   * 
   * Request body: { email: string, password: string }
   * Response: { user: {...}, accessToken: string }
   */
  @Post('signup')
  async signup(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto);
  }

  /**
   * POST /auth/login
   * Login with credentials
   * 
   * Request body: { email: string, password: string }
   * Response: { user: {...}, accessToken: string }
   */
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}


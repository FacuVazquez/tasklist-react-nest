import { IsEmail, IsString, MinLength } from 'class-validator';

/**
 * SignupDto - Validates signup request data
 * Uses the same validation as CreateUserDto
 */
export class SignupDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;
}


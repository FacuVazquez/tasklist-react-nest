import { IsEmail, IsString } from 'class-validator';

/**
 * LoginDto - Validates login request data
 */
export class LoginDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @IsString()
  password: string;
}


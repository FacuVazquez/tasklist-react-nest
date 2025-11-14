import { IsEmail, IsString, MinLength } from 'class-validator';

/**
 * CreateUserDto - Data Transfer Object for creating a user
 * 
 * DTOs define the shape of data for requests and responses.
 * They use class-validator decorators for automatic validation.
 * 
 * When a request comes in, NestJS (with ValidationPipe) will:
 * 1. Transform the JSON body into an instance of this class
 * 2. Run all validators (decorators)
 * 3. Return 400 Bad Request if validation fails
 * 4. Pass the validated DTO to the controller if validation succeeds
 */
export class CreateUserDto {
  /**
   * @IsEmail() validates that the string is a valid email format
   * Custom error message can be provided
   */
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  /**
   * @IsString() ensures the value is a string
   * @MinLength() ensures minimum length requirement
   */
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;
}


import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

/**
 * AppController - Root controller for general application endpoints
 * 
 * Controllers handle incoming HTTP requests and return responses.
 * They use decorators to define routes:
 * - @Controller('path') defines the base path
 * - @Get(), @Post(), @Patch(), @Delete() define HTTP methods
 * 
 * Controllers should be "thin" - they delegate business logic to services.
 */
@Controller()
export class AppController {
  // Dependency Injection: NestJS automatically provides AppService instance
  constructor(private readonly appService: AppService) {}

  /**
   * Health check endpoint
   * GET / or GET /health
   * Returns a simple response to verify the API is running
   */
  @Get()
  getHealth(): object {
    return this.appService.getHealth();
  }

  @Get('health')
  healthCheck(): object {
    return this.appService.getHealth();
  }
}


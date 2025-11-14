import { Injectable } from '@nestjs/common';

/**
 * AppService - Root service for general application logic
 * 
 * Services contain the business logic of your application.
 * They are marked with @Injectable() decorator, which allows them
 * to be injected into controllers or other services via Dependency Injection.
 * 
 * This keeps controllers thin and makes testing easier (you can mock services).
 */
@Injectable()
export class AppService {
  /**
   * Returns health status of the API
   */
  getHealth(): object {
    return {
      status: 'ok',
      message: 'Tasks & Users API is running',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    };
  }
}


import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

/**
 * Bootstrap function - Entry point of the NestJS application
 * 
 * This is where we:
 * 1. Create the NestJS application instance
 * 2. Configure global pipes (like ValidationPipe for DTO validation)
 * 3. Enable CORS for frontend communication
 * 4. Start the HTTP server
 */
async function bootstrap() {
  // Create NestJS application using AppModule as the root module
  const app = await NestFactory.create(AppModule);

  // Enable CORS to allow requests from the React frontend
  // In production, you should restrict this to specific origins
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });

  // Global ValidationPipe - automatically validates all DTOs
  // This uses class-validator decorators on DTO classes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error if non-whitelisted properties are present
      transform: true, // Automatically transform payloads to DTO instances
    }),
  );

  // Start the server on the specified port
  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  console.log(`🚀 Backend server is running on: http://localhost:${port}`);
  console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
}

// Handle bootstrap errors
bootstrap().catch((err) => {
  console.error('❌ Error starting server:', err);
  process.exit(1);
});


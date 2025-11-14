import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';

/**
 * AppModule - The root module of the application
 * 
 * In NestJS, modules are used to organize the application structure.
 * The root module imports all other feature modules and configures
 * cross-cutting concerns like database connection and configuration.
 * 
 * Key concepts:
 * - imports: Other modules that this module depends on
 * - controllers: HTTP request handlers for this module
 * - providers: Services that can be injected (dependency injection)
 */
@Module({
  imports: [
    // ConfigModule - Loads environment variables from .env file
    // isGlobal: true makes it available everywhere without re-importing
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // TypeOrmModule - Configures the database connection
    // forRootAsync allows us to inject ConfigService to read env vars
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        // IMPORTANT: synchronize should be FALSE in production!
        // It automatically creates/updates tables based on entities
        // In production, use migrations instead
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: configService.get('NODE_ENV') === 'development',
      }),
    }),

    // Feature modules
    UsersModule,
    AuthModule,
    TasksModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}


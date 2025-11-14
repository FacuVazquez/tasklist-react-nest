# Tasks Manager - Full Stack Application

A full-stack task management application built with **NestJS**, **PostgreSQL**, **React**, and **TypeScript**. Features JWT authentication, CRUD operations, and Docker deployment.

## Features

- **Authentication**: User signup/login with JWT tokens
- **Task Management**: Create, read, update, and delete tasks
- **User Scoped**: Users can only access their own tasks
- **Status Tracking**: Tasks can be pending, in progress, or done
- **Modern Stack**: TypeScript throughout for type safety
- **Containerized**: Docker Compose for easy deployment

## Tech Stack

### Backend
- **NestJS** - Progressive Node.js framework
- **TypeORM** - ORM for database operations
- **PostgreSQL** - Relational database
- **JWT** - Authentication with Passport
- **Bcrypt** - Password hashing

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **React Router** - Client-side routing

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 20+ (for local development)

### Run with Docker (Recommended)

```bash
# Clone the repository
git clone <your-repo-url>
cd practice

# Start all services (database, backend, frontend)
docker-compose up --build

# Services will be available at:
# - Frontend: http://localhost
# - Backend API: http://localhost:3000
# - PostgreSQL: localhost:5432
```

To stop:
```bash
docker-compose down
```

## Project Structure

```
/
├── backend/              # NestJS API
│   ├── src/
│   │   ├── auth/        # Authentication (JWT, signup, login)
│   │   ├── users/       # User management
│   │   ├── tasks/       # Task CRUD operations
│   │   ├── common/      # Shared decorators and guards
│   │   └── main.ts      # Application entry point
│   └── Dockerfile
│
├── frontend/            # React application
│   ├── src/
│   │   ├── api/         # API client
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── hooks/       # Custom React hooks
│   │   └── types/       # TypeScript types
│   └── Dockerfile
│
└── docker-compose.yml   # Service orchestration
```

## API Endpoints

### Authentication
```
POST /auth/signup    - Register new user
POST /auth/login     - Login and get JWT token
```

### Tasks (Protected - requires JWT)
```
GET    /tasks        - Get all user's tasks
POST   /tasks        - Create new task
PATCH  /tasks/:id    - Update task
DELETE /tasks/:id    - Delete task
```

## Environment Variables

### Backend (.env)
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=taskuser
DB_PASSWORD=taskpass
DB_DATABASE=taskdb

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# App
PORT=3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000
```

## Testing the API

### Register a new user
```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### Create a task (use token from login)
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"title":"My Task","description":"Task description","status":"pending"}'
```

## Security Features

- Passwords hashed with bcrypt
- JWT token authentication
- Protected routes with guards
- User-scoped data access
- Input validation with class-validator
- CORS configuration

## What I Learned

This project demonstrates:
- NestJS modules, controllers, services, and dependency injection
- TypeORM entities and relations (User ↔ Tasks)
- JWT authentication flow
- React hooks and custom hooks
- API integration with type safety
- Docker containerization and orchestration

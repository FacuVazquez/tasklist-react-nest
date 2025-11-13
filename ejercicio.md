# FullStack NestJS + React + Postgres (Docker) — PRD & Starter

Este documento incluye:

* Un **PRD breve** del objetivo.
* Una **plantilla de proyecto** mínima pero funcional con:

  * Backend NestJS + Prisma + JWT auth + CRUD de `Item`.
  * Postgres en Docker.
  * Frontend React (Vite) que consume el backend.
  * `docker-compose.yml` para levantar todo.

> Nota: Uso **Prisma** para el ORM. Si luego querés TypeORM, al final dejo una guía de sustitución.

---

## 0) Estructura

```
.
├─ docker-compose.yml
├─ .env.example
├─ backend/
│  ├─ Dockerfile
│  ├─ package.json
│  ├─ tsconfig.json
│  ├─ prisma/
│  │  ├─ schema.prisma
│  │  └─ seed.ts
│  └─ src/
│     ├─ main.ts
│     ├─ app.module.ts
│     ├─ config/
│     │  └─ prisma.service.ts
│     ├─ auth/
│     │  ├─ auth.module.ts
│     │  ├─ auth.controller.ts
│     │  ├─ auth.service.ts
│     │  ├─ jwt.strategy.ts
│     │  └─ dto/
│     │     ├─ login.dto.ts
│     │     └─ register.dto.ts
│     ├─ users/
│     │  ├─ users.module.ts
│     │  ├─ users.service.ts
│     │  └─ users.controller.ts
│     └─ items/
│        ├─ items.module.ts
│        ├─ items.service.ts
│        ├─ items.controller.ts
│        └─ dto/
│           ├─ create-item.dto.ts
│           └─ update-item.dto.ts
└─ frontend/
   ├─ Dockerfile
   ├─ index.html
   ├─ package.json
   ├─ tsconfig.json
   └─ src/
      ├─ main.tsx
      ├─ App.tsx
      ├─ api.ts
      ├─ auth.ts
      ├─ pages/
      │  ├─ Login.tsx
      │  └─ Items.tsx
      └─ components/
         └─ ItemForm.tsx
```

---

## 1) PRD breve

**Objetivo**: Demo full‑stack para repasar React (consumo de API), NestJS (auth + CRUD), Postgres (persistencia) y Docker (entornos).

**Funcionalidades**

* **Auth simple**:

  * `POST /auth/register` (email/password) → crea usuario.
  * `POST /auth/login` → JWT.
  * `GET /auth/me` → usuario actual (protegido con JWT).
* **CRUD `Item`** (protegido):

  * `GET /items` (solo items del usuario).
  * `POST /items` (crea item del usuario).
  * `PATCH /items/:id`
  * `DELETE /items/:id`
* **Frontend**

  * Login (guarda token).
  * Listado de items, creación y borrado.

**Criterios**

* Levanta con `docker-compose up` (db + backend + frontend).
* Variables de entorno para configurar.
* Código limpio y mínimo.

---

## 2) Variables de entorno raíz

**.env.example**

```env
# Backend
JWT_SECRET=changeme-supersecret
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@db:5432/devdb?schema=public

# Frontend
VITE_API_URL=http://localhost:3000
```

Copia como `.env` y usalo en `docker-compose`.

---

## 3) Docker Compose

**docker-compose.yml**

```yaml
version: '3.9'
services:
  db:
    image: postgres:16-alpine
    container_name: dev_db
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: devdb
    ports:
      - '5432:5432'
    volumes:
      - db_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    container_name: dev_backend
    env_file: .env
    depends_on:
      - db
    ports:
      - '3000:3000'
    command: sh -c "npx prisma migrate deploy && node dist/main.js"

  frontend:
    build: ./frontend
    container_name: dev_frontend
    env_file: .env
    depends_on:
      - backend
    ports:
      - '5173:5173'

volumes:
  db_data:
```

---

## 4) Backend (NestJS + Prisma)

**backend/package.json**

```json
{
  "name": "backend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "nest start --watch",
    "build": "nest build",
    "start": "node dist/main.js",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev --name init",
    "seed": "ts-node prisma/seed.ts"
  },
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "argon2": "^0.41.1",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "@prisma/client": "^5.20.0"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@nestjs/schematics": "^10.0.0",
    "@nestjs/testing": "^10.0.0",
    "@types/passport-jwt": "^4.0.1",
    "prisma": "^5.20.0",
    "ts-node": "^10.9.1",
    "typescript": "^5.5.0"
  }
}
```

**backend/Dockerfile**

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* yarn.lock* pnpm-lock.yaml* ./
RUN npm ci || npm install

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run prisma:generate && npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
CMD ["node", "dist/main.js"]
```

**backend/tsconfig.json**

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": false,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "es2019",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true
  }
}
```

**backend/prisma/schema.prisma**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           Int      @id @default(autoincrement())
  email        String   @unique
  passwordHash String
  name         String
  items        Item[]
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Item {
  id        Int      @id @default(autoincrement())
  title     String
  owner     User     @relation(fields: [ownerId], references: [id])
  ownerId   Int
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

**backend/prisma/seed.ts** (opcional)

```ts
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await argon2.hash('password');
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: { email: 'demo@example.com', name: 'Demo', passwordHash },
  });
  await prisma.item.create({ data: { title: 'Sample Item', ownerId: user.id } });
}

main().finally(() => prisma.$disconnect());
```

**backend/src/main.ts**

```ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.listen(process.env.PORT || 3000);
}
bootstrap();
```

**backend/src/app.module.ts**

```ts
import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ItemsModule } from './items/items.module';
import { PrismaService } from './config/prisma.service';

@Module({
  imports: [AuthModule, UsersModule, ItemsModule],
  providers: [PrismaService],
})
export class AppModule {}
```

**backend/src/config/prisma.service.ts**

```ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

### Auth

**backend/src/auth/dto/register.dto.ts**

```ts
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail() email: string;
  @IsString() @MinLength(6) password: string;
  @IsString() name: string;
}
```

**backend/src/auth/dto/login.dto.ts**

```ts
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
}
```

**backend/src/auth/auth.module.ts**

```ts
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaService } from '../config/prisma.service';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'devsecret',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, PrismaService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
```

**backend/src/auth/auth.service.ts**

```ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import * as argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new UnauthorizedException('Email already in use');
    const passwordHash = await argon2.hash(dto.password);
    const user = await this.prisma.user.create({
      data: { email: dto.email, name: dto.name, passwordHash },
    });
    return { token: this.sign(user.id), user: { id: user.id, email: user.email, name: user.name } };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await argon2.verify(user.passwordHash, dto.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    return { token: this.sign(user.id), user: { id: user.id, email: user.email, name: user.name } };
  }

  async me(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return { id: user?.id, email: user?.email, name: user?.name };
  }

  private sign(userId: number) {
    return this.jwt.sign({ sub: userId });
  }
}
```

**backend/src/auth/auth.controller.ts**

```ts
import { Controller, Get, Post, Body, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from './jwt.strategy';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @UseGuards(AuthGuard)
  @Get('me')
  me(@Req() req: any) {
    return this.auth.me(req.user.id);
  }
}
```

**backend/src/auth/jwt.strategy.ts**

```ts
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtStrategy {
  constructor(private readonly jwt: JwtService) {}
  verify(token: string) {
    return this.jwt.verify(token, { secret: process.env.JWT_SECRET || 'devsecret' });
  }
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly strategy: JwtStrategy) {}
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const auth = req.headers['authorization'];
    if (!auth?.startsWith('Bearer ')) throw new UnauthorizedException();
    const token = auth.slice(7);
    const payload = this.strategy.verify(token);
    req.user = { id: payload.sub };
    return true;
  }
}
```

### Users (mínimo)

**backend/src/users/users.module.ts**

```ts
import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaService } from '../config/prisma.service';

@Module({
  providers: [UsersService, PrismaService],
  controllers: [UsersController],
  exports: [UsersService]
})
export class UsersModule {}
```

**backend/src/users/users.service.ts**

```ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}
  findById(id: number) {
    return this.prisma.user.findUnique({ where: { id } });
  }
}
```

**backend/src/users/users.controller.ts** (opcional)

```ts
import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/jwt.strategy';

@UseGuards(AuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get(':id')
  getUser(@Param('id') id: string) {
    return this.users.findById(Number(id));
  }
}
```

### Items CRUD

**backend/src/items/dto/create-item.dto.ts**

```ts
import { IsString } from 'class-validator';
export class CreateItemDto { @IsString() title: string }
```

**backend/src/items/dto/update-item.dto.ts**

```ts
import { IsOptional, IsString } from 'class-validator';
export class UpdateItemDto { @IsOptional() @IsString() title?: string }
```

**backend/src/items/items.module.ts**

```ts
import { Module } from '@nestjs/common';
import { ItemsService } from './items.service';
import { ItemsController } from './items.controller';
import { PrismaService } from '../config/prisma.service';

@Module({
  providers: [ItemsService, PrismaService],
  controllers: [ItemsController]
})
export class ItemsModule {}
```

**backend/src/items/items.service.ts**

```ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@Injectable()
export class ItemsService {
  constructor(private prisma: PrismaService) {}

  list(userId: number) {
    return this.prisma.item.findMany({ where: { ownerId: userId }, orderBy: { id: 'desc' } });
  }
  create(userId: number, dto: CreateItemDto) {
    return this.prisma.item.create({ data: { title: dto.title, ownerId: userId } });
  }
  async update(userId: number, id: number, dto: UpdateItemDto) {
    const item = await this.prisma.item.findUnique({ where: { id } });
    if (!item || item.ownerId !== userId) throw new NotFoundException();
    return this.prisma.item.update({ where: { id }, data: dto });
  }
  async remove(userId: number, id: number) {
    const item = await this.prisma.item.findUnique({ where: { id } });
    if (!item || item.ownerId !== userId) throw new NotFoundException();
    await this.prisma.item.delete({ where: { id } });
    return { ok: true };
  }
}
```

**backend/src/items/items.controller.ts**

```ts
import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ItemsService } from './items.service';
import { AuthGuard } from '../auth/jwt.strategy';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@UseGuards(AuthGuard)
@Controller('items')
export class ItemsController {
  constructor(private readonly items: ItemsService) {}

  @Get()
  list(@Req() req: any) {
    return this.items.list(req.user.id);
  }

  @Post()
  create(@Req() req: any, @Body() dto: CreateItemDto) {
    return this.items.create(req.user.id, dto);
  }

  @Patch(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateItemDto) {
    return this.items.update(req.user.id, Number(id), dto);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.items.remove(req.user.id, Number(id));
  }
}
```

---

## 5) Frontend (React + Vite + TS)

**frontend/package.json**

```json
{
  "name": "frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview --host"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "typescript": "^5.5.3",
    "vite": "^5.4.0"
  }
}
```

**frontend/Dockerfile**

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* yarn.lock* pnpm-lock.yaml* ./
RUN npm ci || npm install

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
RUN npm install vite -g
EXPOSE 5173
CMD ["vite", "preview", "--host", "0.0.0.0", "--port", "5173"]
```

**frontend/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "skipLibCheck": true
  }
}
```

**frontend/index.html**

```html
<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>DevPrep Demo</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**frontend/src/api.ts**

```ts
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function authHeaders() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function api(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}), ...authHeaders() },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
```

**frontend/src/auth.ts**

```ts
export function setToken(token: string) { localStorage.setItem('token', token); }
export function clearToken() { localStorage.removeItem('token'); }
export function isAuthed() { return !!localStorage.getItem('token'); }
```

**frontend/src/main.tsx**

```tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(<App />);
```

**frontend/src/App.tsx**

```tsx
import React, { useEffect, useState } from 'react';
import Login from './pages/Login';
import Items from './pages/Items';
import { isAuthed } from './auth';

export default function App() {
  const [authed, setAuthed] = useState(isAuthed());
  useEffect(() => {
    const i = setInterval(() => setAuthed(isAuthed()), 500);
    return () => clearInterval(i);
  }, []);
  return authed ? <Items /> : <Login onLoggedIn={() => setAuthed(true)} />;
}
```

**frontend/src/pages/Login.tsx**

```tsx
import React, { useState } from 'react';
import { api } from '../api';
import { setToken } from '../auth';

type Props = { onLoggedIn: () => void };

export default function Login({ onLoggedIn }: Props) {
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('password');
  const [name, setName] = useState('Demo');
  const [isRegister, setIsRegister] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const path = isRegister ? '/auth/register' : '/auth/login';
      const body: any = { email, password };
      if (isRegister) body.name = name;
      const res = await api(path, { method: 'POST', body: JSON.stringify(body) });
      setToken(res.token);
      onLoggedIn();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h2>{isRegister ? 'Register' : 'Login'}</h2>
      <form onSubmit={submit}>
        {isRegister && (
          <div>
            <label>Name</label>
            <input value={name} onChange={e => setName(e.target.value)} />
          </div>
        )}
        <div>
          <label>Email</label>
          <input value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div>
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button type="submit">{isRegister ? 'Create account' : 'Sign in'}</button>
      </form>
      <button onClick={() => setIsRegister(!isRegister)} style={{ marginTop: 12 }}>
        {isRegister ? 'I have an account' : 'Create an account'}
      </button>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
    </div>
  );
}
```

**frontend/src/pages/Items.tsx**

```tsx
import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { clearToken } from '../auth';
import ItemForm from '../components/ItemForm';

type Item = { id: number; title: string };

export default function Items() {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const data = await api('/items');
      setItems(data);
    } catch (e: any) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function add(title: string) {
    await api('/items', { method: 'POST', body: JSON.stringify({ title }) });
    load();
  }

  async function del(id: number) {
    await api(`/items/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Your Items</h2>
        <button onClick={() => { clearToken(); location.reload(); }}>Logout</button>
      </header>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      <ItemForm onAdd={add} />
      <ul>
        {items.map(it => (
          <li key={it.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span>{it.title}</span>
            <button onClick={() => del(it.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

**frontend/src/components/ItemForm.tsx**

```tsx
import React, { useState } from 'react';

type Props = { onAdd: (title: string) => void };

export default function ItemForm({ onAdd }: Props) {
  const [title, setTitle] = useState('');
  return (
    <form onSubmit={e => { e.preventDefault(); if (title.trim()) { onAdd(title.trim()); setTitle(''); } }}>
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Item title" />
      <button type="submit">Add</button>
    </form>
  );
}
```

---

## 6) Comandos locales (sin Docker)

```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev

# Frontend
cd ../frontend
npm install
npm run dev
```

---

## 7) Levantar todo con Docker

```bash
cp .env.example .env
# Edita .env si querés

docker compose build --no-cache
# Inicializa DB y arranca
docker compose up
```

* Backend: [http://localhost:3000](http://localhost:3000)
* Frontend: [http://localhost:5173](http://localhost:5173)

**Flujo demo**:

1. En el frontend, registrate o logueate (demo: `demo@example.com`/`password` si corriste seed).
2. Crea items, listalos, borrá.

---

## 8) Sustituir Prisma por TypeORM (guía rápida)

1. Quitar `@prisma/client` y `prisma` del backend.
2. Instalar TypeORM + pg: `npm i @nestjs/typeorm typeorm pg reflect-metadata`.
3. Configurar `TypeOrmModule.forRoot({...})` en `AppModule` con `entities: [User, Item]`.
4. Definir entidades `User` y `Item` con decoradores `@Entity`, `@Column`, `@ManyToOne`, etc.
5. Reescribir servicios para usar `@InjectRepository` y repos de TypeORM.
6. Ajustar `DATABASE_URL` a variables individuales (host, port, user, pass, db) o usa `extra` para URL.

---

## 9) Extras sugeridos

* Añadir `Swagger` (Nest) para explorar endpoints.
* Añadir tests e2e mínimos.
* Mejorar el guard con `PassportStrategy(JwtStrategy)` si querés el patrón clásico de Nest.
* Persistencia del token en `localStorage` + refresh tokens (si querés subir el nivel).

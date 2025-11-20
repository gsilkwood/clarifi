# ClariFi Development Setup Guide

## Prerequisites

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **PostgreSQL**: 14+ (local via Docker)
- **Redis**: 7+ (local via Docker)
- **Docker & Docker Compose**: For running database and cache
- **Git**: Version control

## Quick Start (5 minutes)

### 1. Clone and Install Dependencies

```bash
cd clarifi
npm install
```

This installs dependencies for both backend and frontend packages (npm workspaces).

### 2. Start Local Infrastructure

```bash
docker-compose up -d
```

This starts:
- **PostgreSQL** on `localhost:5432`
- **Redis** on `localhost:6379`

Verify both are running:

```bash
docker-compose ps
```

### 3. Create Environment Files

**Backend** (`backend/.env.local`):

```bash
cp backend/.env.example backend/.env.local
```

**Frontend** (`frontend/.env.local`):

```bash
cp frontend/.env.example frontend/.env.local
```

### 4. Initialize Database

```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
cd ..
```

### 5. Start Development Servers

**In one terminal:**

```bash
npm run dev
```

This starts both backend (port 3001) and frontend (port 3000) in parallel.

**Or in separate terminals:**

```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

### 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Health**: http://localhost:3001/api/health

## Demo Login Credentials

```
Email: admin@clarifi.com
Password: admin123
```

## Common Commands

### Development

```bash
# Start both servers
npm run dev

# Backend only
cd backend && npm run dev

# Frontend only
cd frontend && npm run dev
```

### Build

```bash
# Build all packages
npm run build

# Backend build
cd backend && npm run build

# Frontend build
cd frontend && npm run build
```

### Testing

```bash
# Run all tests
npm run test

# Run with coverage
npm run test:coverage

# Run specific package tests
cd backend && npm test
cd frontend && npm test

# Watch mode
npm run test:watch
```

### Code Quality

```bash
# Lint all packages
npm run lint

# Format all code
npm run format

# Backend only
cd backend && npm run lint
cd backend && npm run format

# Frontend only
cd frontend && npm run lint
cd frontend && npm run format
```

### Database

```bash
cd backend

# Run migrations
npx prisma migrate dev

# Reset database (destructive)
npx prisma migrate reset

# Open Prisma Studio (GUI)
npx prisma studio

# Generate Prisma client
npx prisma generate
```

### Docker

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f postgres
docker-compose logs -f redis

# Restart
docker-compose restart
```

## Troubleshooting

### Backend won't start

**Issue**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution**: Make sure PostgreSQL is running:

```bash
docker-compose up -d postgres
docker-compose ps
```

### Database connection error

**Issue**: `password authentication failed for user "clarifi"`

**Solution**: Verify DATABASE_URL in `backend/.env.local`:

```
DATABASE_URL=postgresql://clarifi:clarifi_dev_password@localhost:5432/clarifi
```

### Frontend API errors

**Issue**: `Error: Network Error`

**Solution**: Verify NEXT_PUBLIC_API_URL in `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Port already in use

**Issue**: `Error: listen EADDRINUSE: address already in use :::3001`

**Solution**: Kill process on port:

```bash
# macOS/Linux
lsof -i :3001 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Or change PORT in backend/.env.local
PORT=3002
```

### Tests failing

**Issue**: `Jest: Cannot find module`

**Solution**: Regenerate Prisma client:

```bash
cd backend
npx prisma generate
npm test
```

## Project Structure

```
clarifi/
├── backend/              # Express.js API
│   ├── src/
│   │   ├── controllers/  # Route handlers
│   │   ├── services/     # Business logic
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Express middleware
│   │   ├── types/        # TypeScript types
│   │   └── index.ts      # Server entry point
│   ├── prisma/           # Prisma schema & migrations
│   ├── jest.config.js    # Jest config
│   ├── .eslintrc.json    # ESLint rules
│   └── package.json      # Backend dependencies
│
├── frontend/             # Next.js 14 app
│   ├── app/              # Next.js App Router
│   │   ├── auth/         # Auth pages
│   │   └── dashboard/    # Dashboard pages
│   ├── components/       # React components
│   ├── hooks/            # Custom hooks
│   ├── lib/              # Utilities
│   ├── stores/           # Zustand stores
│   ├── types/            # TypeScript types
│   ├── jest.config.js    # Jest config
│   ├── .eslintrc.json    # ESLint rules
│   └── package.json      # Frontend dependencies
│
├── docs/                 # Documentation
├── .github/workflows/    # GitHub Actions
├── .prettierrc.json      # Prettier config
├── package.json          # Monorepo config
├── docker-compose.yml    # Local infrastructure
└── WARP.md              # AI guidance
```

## API Endpoints (Phase 1)

### Authentication

```bash
# Login
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@clarifi.com",
  "password": "admin123"
}

# Refresh Token
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "..."
}

# Get Profile (requires Bearer token)
GET /api/auth/profile
Authorization: Bearer <accessToken>

# Logout (requires Bearer token)
POST /api/auth/logout
Authorization: Bearer <accessToken>
```

### Health Check

```bash
GET /api/health
```

## IDE Setup

### VS Code Extensions (Recommended)

- **ESLint** - dbaeumer.vscode-eslint
- **Prettier** - esbenp.prettier-vscode
- **Thunder Client** - rangav.vscode-thunder-client (for API testing)
- **TypeScript Vue Plugin** - Vue.volar
- **REST Client** - humao.rest-client

### VS Code Settings (`.vscode/settings.json`)

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "eslint.validate": [
    "typescript",
    "typescriptreact"
  ]
}
```

## Database Schema

The database includes 14 core tables:

1. **users** - User accounts with roles
2. **borrowers** - Borrower information
3. **loans** - Main loan entity
4. **loan_programs** - 32 available programs
5. **loan_statuses** - 11 primary statuses
6. **loan_sub_statuses** - 64 sub-statuses
7. **documents** - File uploads (27 types)
8. **document_types** - Document type reference
9. **tasks** - Work items
10. **workflows** - Automation rules
11. **audit_logs** - Activity tracking
12. **permissions** - RBAC permissions
13. **role_permissions** - Role-permission mapping
14. **system_config** - System configuration

## Next Steps (Phase 2+)

After Phase 1 setup is verified:

1. ✅ Create 5 demo users (all roles)
2. ✅ Add loan CRUD endpoints
3. ✅ Implement document upload
4. ✅ Build role-specific dashboards
5. ✅ Add workflow automation

## Support

- **Issues**: Create GitHub issue
- **Documentation**: See `/docs` directory
- **Questions**: Check WARP.md for AI guidance

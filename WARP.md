# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

**ClariFi** is a comprehensive loan origination system (LOS) and CRM platform. It is a monorepo with separate frontend (Next.js 14) and backend (Express.js + Prisma) packages, currently in Phase 1 (Foundation & Infrastructure Setup).

## Monorepo Architecture

The project uses npm workspaces with the following structure:

```
clarifi/
├── backend/          # Express.js + TypeScript API (port 3001)
├── frontend/         # Next.js 14 + TypeScript app (port 3000)
├── database/         # Prisma schema & migrations
├── infrastructure/   # Terraform, Docker configs
├── docs/            # Architecture, API, guides
├── tests/           # E2E and integration tests
├── package.json     # Monorepo root config
└── docker-compose.yml  # Local PostgreSQL + Redis
```

### Tech Stack
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, Zustand, React Hook Form, Axios
- **Backend**: Express.js, TypeScript, Prisma ORM, PostgreSQL, Redis, JWT auth
- **Infrastructure**: Docker, Terraform, GCP (Cloud Run, Cloud SQL, Memorystore)

## Core Commands

### Development Servers
```bash
# Start both backend and frontend (from root)
npm run dev

# Backend only (port 3001)
cd backend && npm run dev

# Frontend only (port 3000)
cd frontend && npm run dev
```

### Infrastructure
```bash
# Start PostgreSQL (5432) and Redis (6379) containers
docker-compose up -d

# Stop containers
docker-compose down

# View logs
docker-compose logs -f postgres
docker-compose logs -f redis
```

### Database
```bash
cd backend

# Run migrations
npx prisma migrate dev

# Seed demo data
npx prisma db seed

# Open Prisma Studio (visual database browser)
npx prisma studio

# Generate Prisma client (required after schema changes)
npx prisma generate

# Reset database (destructive)
npx prisma migrate reset
```

### Testing & Quality
```bash
# All tests
npm run test

# Tests with coverage
npm run test:coverage

# Lint all packages
npm run lint

# Format all packages
npm run format

# Build all packages
npm run build

# Clean all artifacts
npm run clean
```

### Single Test File
```bash
cd backend  # or frontend
npm test -- <path/to/test.spec.ts>
npm test -- --watch
```

## Backend Structure

Located in `/backend/`:

- `src/index.ts` - Express server entry point
- `src/controllers/` - Route handler logic
- `src/services/` - Business logic layer
- `src/routes/` - API route definitions
- `src/middleware/` - Express middleware (auth, validation, etc.)
- `src/types/` - TypeScript interfaces
- `src/utils/` - Helper functions
- `prisma/schema.prisma` - Database schema (source of truth)

### Key Patterns

**JWT Authentication**:
- Access token expiry: 15 minutes
- Refresh token expiry: 7 days
- Middleware checks `Authorization: Bearer <token>` header
- Environment: `JWT_SECRET` in `.env.local`

**RBAC**: 5 roles—ADMIN, BRANCH_MANAGER, LOAN_OFFICER, BROKER, BORROWER

**Database**: Prisma manages schema, migrations, and type generation

## Frontend Structure

Located in `/frontend/`:

- `app/` - Next.js App Router pages and layouts
- `components/` - React components
- `hooks/` - Custom React hooks
- `lib/` - Utilities and helpers
- `stores/` - Zustand global state
- `types/` - TypeScript types
- `styles/` - Global CSS

### Key Patterns

**API Calls**: Axios configured to hit backend at `NEXT_PUBLIC_API_URL` (http://localhost:3001 locally)

**State Management**: Zustand stores for global state (auth, user, loan filters)

**Forms**: React Hook Form with client-side validation

**UI Components**: shadcn/ui + Tailwind CSS

## Environment Setup

### Backend (.env.local)
```
DATABASE_URL=postgresql://clarifi:clarifi_dev_password@localhost:5432/clarifi
REDIS_URL=redis://:clarifi_redis_pass@localhost:6379
JWT_SECRET=<your-secret-key>
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
NODE_ENV=development
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_NAME=ClariFi
```

## Database Schema (Prisma)

**14 Core Tables**:
- User, Loan, Borrower, Document, Task, Workflow, LoanProgram, LoanStatus, etc.

**Loan Model**:
- 32 loan programs (19 real estate + 13 business)
- 11 primary statuses (LEAD, APP_STARTED, COMPLETED_APP, PRE_APPROVED, PROCESSING, UNDERWRITING, CLEAR_TO_CLOSE, CLOSING, CLOSED, SERVICING, ARCHIVED)
- 64 sub-statuses for granular workflow tracking

**Document Model**:
- 27 document types
- Upload/verification tracking

**Authorization**:
- RBAC permission matrix
- Role-based field restrictions

## API Endpoints Overview

**Authentication**:
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/profile` - Current user

**Loans**:
- `GET /api/loans` - List (pagination, filters)
- `GET /api/loans/:id` - Get details
- `POST /api/loans` - Create
- `PUT /api/loans/:id` - Update
- `GET /api/loans/:id/workflow` - Workflow state
- `POST /api/loans/:id/workflow/transition` - Status transition

**Documents**:
- `GET /api/loans/:id/documents` - List documents
- `POST /api/loans/:id/documents/upload` - Upload
- `GET /api/documents/:id/download` - Download
- `PUT /api/documents/:id` - Update status

**Other**:
- Borrowers, Tasks, Reports (Pipeline, Production, Documents, Analytics)
- Admin endpoints for User and LoanProgram management

## Demo Credentials

```
Admin:          admin / admin123
Branch Manager: branch1 / branch123
Loan Officer:   sarah.johnson / loan123
Broker:         broker1 / broker123
Borrower:       john.smith / borrower123
```

## Development Workflow

### Adding a Feature

1. **Extend database (if needed)**:
   ```bash
   cd backend
   # Edit prisma/schema.prisma
   npx prisma migrate dev --name <migration_name>
   npx prisma generate
   ```

2. **Create backend endpoint**:
   - Add route in `src/routes/`
   - Add controller logic in `src/controllers/`
   - Add business logic in `src/services/`
   - Write tests in `__tests__/`

3. **Create frontend component/page**:
   - Add page in `app/` or component in `components/`
   - Call backend API via Axios
   - Use React Hook Form for inputs
   - Write component tests

4. **Validate and commit**:
   ```bash
   npm run lint
   npm run format
   npm run test
   npm run build
   git add .
   git commit -m "[backend/frontend] Feature description"
   ```

## Code Quality

- **TypeScript**: Strict mode enabled
- **Linting**: ESLint + Prettier (run: `npm run lint`, `npm run format`)
- **Pre-commit**: Husky hooks enforce quality checks
- **Testing**: Jest for both backend and frontend
  - Backend target: >80% coverage
  - Frontend target: >70% component coverage
  - Critical paths: 95% coverage

## Performance Targets

- API response: <500ms (p95)
- Page load: <2s
- Dashboard API: <200ms
- Document upload: <1s (5MB file)
- Report generation: <2s
- Database query: <100ms (p95)
- Frontend bundle: <150KB (gzipped)

## Debugging

### Backend
```bash
cd backend
# Enable debug logging
DEBUG=clarifi:* npm run dev

# Node inspector (Chrome DevTools)
node --inspect-brk -r ts-node/register src/index.ts
# Open chrome://inspect
```

### Frontend
- Use Chrome DevTools / React DevTools extension
- Enable Next.js debug mode: `NEXT_DEBUG=true npm run dev`

### Database
```bash
# Direct PostgreSQL connection
docker exec -it clarifi-postgres psql -U clarifi -d clarifi

# Redis CLI
docker exec -it clarifi-redis redis-cli
```

## Common Issues

### Backend won't start
- Check PostgreSQL running: `docker-compose logs postgres`
- Verify `DATABASE_URL` in `.env.local`
- Run migrations: `npx prisma migrate dev`

### Frontend build fails
- Clear cache: `rm -rf frontend/.next`
- Reinstall: `rm -rf frontend/node_modules && npm install`
- Check `NEXT_PUBLIC_API_URL` in `.env.local`

### Tests failing
- Update snapshots: `npm test -- -u`
- Clear Jest cache: `npm test -- --clearCache`
- Ensure database seeded: `npx prisma db seed`

## Security Highlights

- JWT with 15-min access tokens, 7-day refresh tokens
- bcrypt password hashing (12+ rounds)
- PII encryption at rest (AES-256)
- TLS 1.3 in transit
- Rate limiting: 100 req/min per user
- CSRF protection on state-changing ops
- Audit logging (7-year retention)
- TRID, HMDA, CCPA/GDPR compliance ready

## Useful Resources

- **Prisma Docs**: https://www.prisma.io/docs/
- **Express Docs**: https://expressjs.com/
- **Next.js Docs**: https://nextjs.org/docs
- **TypeScript**: https://www.typescriptlang.org/docs/
- **React Hook Form**: https://react-hook-form.com/

## Development Phases

Currently in **Phase 1** (Foundation & Infrastructure). The 20-phase roadmap:

1. Foundation & Infrastructure (current)
2. Database Schema
3. Authentication & Authorization
4. Core REST API - Loan Management
5. Document Management
6. Workflow Engine & Automation
7. Role-Specific Dashboards
8. Loan Application Form (6-step)
9. User Management & Admin
10. Reporting & Analytics
11. Email & Notifications
12. Third-Party Integrations
13. Performance Optimization
14. Security Hardening
15. Testing & QA
16. Documentation & Onboarding
17. CI/CD Pipeline & DevOps
18. Staging Deployment
19. Production Deployment & Go-Live
20. Post-Launch Support

## Project References

- **Main Documentation**: `/docs` directory
- **README**: Project overview and setup
- **Docker Compose**: Local infrastructure definition
- **Package.json**: Monorepo configuration and scripts

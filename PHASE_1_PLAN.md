# Phase 1: Foundation & Infrastructure Setup

**Duration**: Continuous until complete 
**Current Status**: Starting Phase 1  
**Phase Goal**: Establish project foundation, initialize all packages, set up development infrastructure, and implement core authentication system.

## Phase 1 Completion Criteria

Phase 1 is complete when ALL of the following are verified:

- [ ] Backend package fully initialized (Express.js, TypeScript, all dependencies)
- [ ] Frontend package fully initialized (Next.js 14, TypeScript, all dependencies)
- [ ] Database schema implemented in Prisma (14 core tables)
- [ ] Database migrations generated and testable
- [ ] Local development infrastructure (Docker Compose) working (PostgreSQL + Redis)
- [ ] Authentication system implemented (JWT, login/logout, token refresh)
- [ ] Backend API boilerplate and middleware set up
- [ ] Frontend boilerplate and route structure established
- [ ] Environment configuration system complete (.env.local templates)
- [ ] CI/CD pipeline configured (GitHub Actions)
- [ ] Development setup documented and tested
- [ ] All dependencies resolved and npm workspace working
- [ ] Linting and formatting configured (ESLint, Prettier)
- [ ] Testing framework configured (Jest for both backend/frontend)
- [ ] All tests passing
- [ ] Code coverage reporting configured

## Task Breakdown by Category

### 1. Backend Initialization (Days 1-2)

#### 1.1 Express.js Project Setup
```bash
# Expected output
cd backend
npm init -y
npm install express typescript ts-node @types/express @types/node
npm install --save-dev @types/jest jest ts-jest nodemon
npm install cors dotenv helmet express-async-errors
```

**Deliverables**:
- [ ] `backend/package.json` with all dependencies
- [ ] `backend/tsconfig.json` (strict mode enabled)
- [ ] `backend/src/index.ts` - Express server entry point
- [ ] `backend/.env.example` - Environment template
- [ ] `backend/nodemon.json` - Development server config

**Success Criteria**:
- Server starts without errors
- `npm run dev` command works
- Server listens on port 3001
- TypeScript compiles without errors

#### 1.2 Backend Project Structure
Create the following directories and files:

```
backend/src/
├── index.ts                    # Entry point
├── middleware/
│   ├── auth.ts                # JWT verification middleware
│   ├── errorHandler.ts        # Error handling middleware
│   └── validation.ts          # Request validation middleware
├── routes/
│   ├── auth.ts               # Authentication routes
│   ├── index.ts              # Route aggregation
│   └── health.ts             # Health check endpoint
├── controllers/
│   ├── authController.ts     # Auth logic
│   └── healthController.ts   # Health check logic
├── services/
│   ├── authService.ts        # Auth business logic
│   ├── jwtService.ts         # JWT utilities
│   └── userService.ts        # User operations
├── types/
│   ├── index.ts              # Shared types
│   ├── auth.ts               # Auth-related types
│   └── user.ts               # User-related types
├── utils/
│   ├── logger.ts             # Logging utility
│   ├── errors.ts             # Custom error classes
│   └── validators.ts         # Input validators
└── config/
    └── database.ts           # Database configuration
```

**Deliverables**:
- [ ] All directories created
- [ ] Base files in each directory (even if minimal)
- [ ] `src/index.ts` with Express app initialization
- [ ] Type definitions for key concepts

**Success Criteria**:
- Project structure matches diagram above
- All imports resolve correctly
- No TypeScript compilation errors

### 2. Frontend Initialization (Immediate)

#### 2.1 Next.js 14 Project Setup
```bash
cd frontend
npx create-next-app@14 . --typescript --tailwind --app
# Additional packages
npm install zustand axios react-hook-form zod @hookform/resolvers
npm install --save-dev @testing-library/react @testing-library/jest-dom jest
```

**Deliverables**:
- [ ] `frontend/package.json` with Next.js 14 and dependencies
- [ ] `frontend/tsconfig.json` (strict mode)
- [ ] `frontend/.env.example` - Environment template
- [ ] `frontend/next.config.js` configured
- [ ] `frontend/jest.config.js` configured

**Success Criteria**:
- `npm run dev` starts on port 3000
- Next.js welcome page loads
- TypeScript compiles without errors
- No hydration errors

#### 2.2 Frontend Project Structure
```
frontend/
├── app/
│   ├── layout.tsx                    # Root layout with providers
│   ├── page.tsx                      # Home page
│   ├── auth/
│   │   ├── login/
│   │   │   └── page.tsx             # Login page
│   │   └── layout.tsx               # Auth layout
│   └── dashboard/
│       └── page.tsx                  # Dashboard placeholder
├── components/
│   ├── Layout/
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   └── Auth/
│       ├── LoginForm.tsx
│       └── LogoutButton.tsx
├── hooks/
│   ├── useAuth.ts                   # Auth hook
│   └── useApi.ts                    # API call hook
├── lib/
│   ├── api.ts                       # Axios instance
│   ├── constants.ts                 # App constants
│   └── utils.ts                     # Utilities
├── stores/
│   ├── authStore.ts                 # Auth Zustand store
│   └── appStore.ts                  # App state store
├── types/
│   ├── index.ts
│   ├── auth.ts
│   └── api.ts
└── styles/
    └── globals.css
```

**Deliverables**:
- [ ] All directories created
- [ ] `app/layout.tsx` with providers setup
- [ ] `app/auth/login/page.tsx` login page
- [ ] Core hooks and stores scaffolded

**Success Criteria**:
- Frontend serves on `http://localhost:3000`
- No console errors
- Login page route works at `/auth/login`

### 3. Database Schema (Day 1)

#### 3.1 Prisma Setup
```bash
cd backend
npm install @prisma/client prisma
npx prisma init
```

**Deliverables**:
- [ ] `backend/prisma/schema.prisma` created
- [ ] `.env` configured with DATABASE_URL

#### 3.2 Implement 14 Core Tables

Create Prisma schema with:

1. **User** - Users with roles and credentials
   - Fields: id, email, password, firstName, lastName, role, isActive, createdAt, updatedAt
   
2. **Borrower** - Borrower information
   - Fields: id, userId, companyName, ssn (encrypted), creditScore, status, createdAt, updatedAt

3. **Loan** - Main loan entity
   - Fields: id, borrowerId, loanProgramId, primaryStatus, subStatus, amount, rate, term, createdAt, updatedAt

4. **LoanProgram** - 32 available loan programs
   - Fields: id, name, type (REAL_ESTATE | BUSINESS), description, minAmount, maxAmount

5. **LoanStatus** - Reference table for statuses
   - Fields: id, name (11 primary statuses)

6. **LoanSubStatus** - Reference table for sub-statuses
   - Fields: id, loanStatusId, name (64 total)

7. **Document** - File uploads and tracking
   - Fields: id, loanId, documentType, fileUrl, status, uploadedAt, verifiedAt

8. **DocumentType** - Reference table (27 types)
   - Fields: id, name, description

9. **Task** - Work items
   - Fields: id, loanId, assignedToId, title, description, status, dueDate, createdAt, completedAt

10. **Workflow** - Automation rules
    - Fields: id, name, trigger, action, isActive

11. **AuditLog** - Activity tracking
    - Fields: id, userId, entityType, entityId, action, changes, timestamp

12. **Permission** - RBAC permissions
    - Fields: id, role, resource, action

13. **RolePermission** - Links roles to permissions
    - Fields: id, role, permissionId

14. **SystemConfig** - Configuration storage
    - Fields: id, key, value, updatedAt

**Deliverables**:
- [ ] `prisma/schema.prisma` with all 14 tables
- [ ] All relationships defined (one-to-many, many-to-many)
- [ ] Indexes on frequently queried columns
- [ ] Enum types for statuses, roles, document types

**Success Criteria**:
- Schema validates with `npx prisma validate`
- Relationships are correct
- No TypeScript errors in Prisma types

#### 3.3 Initial Migration
```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

**Deliverables**:
- [ ] Migration file created in `prisma/migrations/`
- [ ] Migration applies successfully
- [ ] Prisma client generated

**Success Criteria**:
- Migration runs without errors
- Database tables created
- Can connect to database

### 4. Authentication System (Day 1)

#### 4.1 Backend Authentication
Implement in `backend/src/services/authService.ts`:

- JWT token generation (15-minute expiry)
- Refresh token logic (7-day expiry)
- Password hashing with bcrypt
- Login endpoint validation
- Token verification middleware

**Dependencies**:
```bash
npm install jsonwebtoken bcrypt @types/jsonwebtoken @types/bcrypt
```

**Deliverables**:
- [ ] `src/services/jwtService.ts` - Token management
- [ ] `src/services/authService.ts` - Login/signup logic
- [ ] `src/middleware/auth.ts` - JWT verification middleware
- [ ] `src/controllers/authController.ts` - Route handlers
- [ ] `src/routes/auth.ts` - Auth endpoints

**Success Criteria**:
- Login creates valid JWT tokens
- Token refresh works
- Middleware rejects invalid tokens
- Password is hashed correctly

#### 4.2 Frontend Authentication
Implement in `frontend/stores/authStore.ts` and `hooks/useAuth.ts`:

- Login function with API call
- Token storage (localStorage with option for secure cookie)
- Logout clearing state and tokens
- Auth state management with Zustand
- Redirect logic for protected routes

**Deliverables**:
- [ ] `stores/authStore.ts` - Zustand auth store
- [ ] `hooks/useAuth.ts` - Auth hook
- [ ] `components/Auth/LoginForm.tsx` - Login form
- [ ] `components/Auth/LogoutButton.tsx` - Logout button
- [ ] Protected route wrapper component

**Success Criteria**:
- Can log in with demo credentials
- Tokens stored and sent with requests
- Logout clears state
- Protected routes redirect to login

### 5. Docker & Local Infrastructure (Day 1)

#### 5.1 Docker Compose Configuration
File: `docker-compose.yml` (already exists, verify it works)

- PostgreSQL 16 container
- Redis 7 container
- Volume persistence
- Health checks
- Network configuration

**Deliverables**:
- [ ] `docker-compose.yml` verified and working
- [ ] Both services start with `docker-compose up -d`
- [ ] Health checks pass

**Success Criteria**:
```bash
docker-compose ps
# Should show both containers running
```

#### 5.2 Database Connection Testing
Create test script: `backend/scripts/testConnection.ts`

- Connect to PostgreSQL via Prisma
- Test query execution
- Verify Redis connection
- Report connection status

**Deliverables**:
- [ ] Connection test script
- [ ] Runs successfully with Docker running

**Success Criteria**:
- Script connects to both PostgreSQL and Redis
- No connection errors
- Can execute basic queries

### 6. Environment Configuration (Day 1)

#### 6.1 Environment Files

**backend/.env.example**:
```
DATABASE_URL=postgresql://clarifi:clarifi_dev_password@localhost:5432/clarifi
REDIS_URL=redis://:clarifi_redis_pass@localhost:6379
JWT_SECRET=dev-secret-key-change-in-production
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
NODE_ENV=development
LOG_LEVEL=debug
```

**frontend/.env.example**:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_NAME=ClariFi
NEXT_PUBLIC_ENV=development
```

**Deliverables**:
- [ ] `backend/.env.example` created
- [ ] `frontend/.env.example` created
- [ ] `.env.local` created from examples (not committed)
- [ ] Documentation on environment setup

**Success Criteria**:
- Applications read environment variables
- No hardcoded secrets in code
- `.env.local` in `.gitignore`

### 7. CI/CD Pipeline Setup (Day 1)

#### 7.1 GitHub Actions Workflow

Create `.github/workflows/ci.yml`:

- Install dependencies
- Run linter (backend + frontend)
- Run type check (TypeScript)
- Run tests (backend + frontend)
- Generate coverage reports
- Build verification

**Deliverables**:
- [ ] `.github/workflows/ci.yml` - Main CI workflow
- [ ] Workflow runs on: push, pull_request
- [ ] All checks passing

**Success Criteria**:
- Workflow runs on every push
- All jobs pass
- Coverage reports generated

#### 7.2 Pre-commit Hooks (Husky)

Already in package.json, configure:

```bash
npm run prepare  # Install husky hooks
```

Create `.husky/pre-commit`:
- Run linter
- Run type check
- Prevent commit if issues

**Deliverables**:
- [ ] Husky installed
- [ ] Pre-commit hooks working
- [ ] Cannot commit with lint errors

**Success Criteria**:
- Husky blocks commits with issues
- Can force with `--no-verify` if needed

### 8. Testing Infrastructure (Days 1-2)

#### 8.1 Backend Testing Setup

Create `backend/jest.config.js`:
- TypeScript support
- Coverage thresholds (>80% target)
- Test file patterns

Create sample test: `backend/src/__tests__/auth.test.ts`:
- Login endpoint test
- Token validation test
- Error handling test

**Deliverables**:
- [ ] Jest configured
- [ ] Sample tests written
- [ ] Coverage reporting configured

**Success Criteria**:
```bash
cd backend && npm test
# Tests pass and coverage reported
```

#### 8.2 Frontend Testing Setup

Create `frontend/jest.config.js`:
- React Testing Library setup
- Next.js support
- Coverage thresholds (>70% target)

Create sample test: `frontend/src/__tests__/LoginForm.test.tsx`

**Deliverables**:
- [ ] Jest + RTL configured
- [ ] Sample component tests
- [ ] Coverage reporting

**Success Criteria**:
```bash
cd frontend && npm test
# Tests pass
```

### 9. Code Quality Configuration (Days 1-2)

#### 9.1 ESLint Configuration

Both backend and frontend need `.eslintrc.json`:
- TypeScript support
- Next.js rules (frontend only)
- No `any` types
- Consistent style

**Deliverables**:
- [ ] `backend/.eslintrc.json`
- [ ] `frontend/.eslintrc.json`
- [ ] No lint errors in existing code

**Success Criteria**:
```bash
npm run lint  # No errors
```

#### 9.2 Prettier Configuration

Root `.prettierrc.json`:
```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "es5",
  "printWidth": 100,
  "tabWidth": 2
}
```

**Deliverables**:
- [ ] `.prettierrc.json` in root
- [ ] All code formatted
- [ ] `npm run format` works

**Success Criteria**:
```bash
npm run format  # Code formatted
npm run lint    # No errors
```

### 10. Documentation (Days 1-2)

#### 10.1 Development Setup Guide

Create `docs/developer/SETUP.md`:
- Prerequisites
- Step-by-step setup instructions
- Docker commands
- Database initialization
- Running development servers
- Common issues

#### 10.2 API Documentation Template

Create `docs/api/API.md`:
- Authentication endpoints
- Error response format
- Rate limiting
- Example requests/responses

#### 10.3 Database Schema Documentation

Create `docs/database/SCHEMA.md`:
- Table descriptions
- Relationships diagram
- Key indexes

**Deliverables**:
- [ ] `docs/developer/SETUP.md`
- [ ] `docs/api/AUTH.md`
- [ ] `docs/database/SCHEMA.md`

**Success Criteria**:
- New developer can follow setup guide
- API endpoints documented
- Schema is clear

## Daily Standup Template

Use this each day during Phase 1:

```
# Day [N] Standup

## Completed Yesterday
- [ ] Task 1
- [ ] Task 2

## Working Today
- [ ] Task 3
- [ ] Task 4

## Blockers
- None / [Description]

## Progress
- [X/Y] tasks complete this phase (Z%)
```

## Risk Mitigation

### High Risk: Database Schema Changes
**Mitigation**: 
- Review schema carefully before first migration
- Test migrations locally
- Keep backup of migration files

### Medium Risk: Authentication Complexity
**Mitigation**:
- Implement JWT first (simpler)
- Test with Postman/curl before frontend integration
- Use well-tested libraries (jsonwebtoken, bcrypt)

### Medium Risk: Environment Configuration
**Mitigation**:
- Use `.env.example` to document all variables
- Validate environment on startup
- Clear error messages for missing vars

## Success Metrics

Phase 1 is successful when:

✅ **Backend**
- Express server starts without errors
- All API endpoints respond
- Database connectivity verified
- JWT authentication works
- Test coverage > 80%

✅ **Frontend**
- Next.js app serves on port 3000
- Login page renders
- Can login with demo credentials
- TypeScript compiles
- Test coverage > 70%

✅ **Infrastructure**
- Docker Compose runs both services
- Database migrations apply
- CI/CD pipeline passes
- Linting and formatting clean
- Pre-commit hooks working

✅ **Documentation**
- Setup guide allows new dev to get running
- API docs exist for auth endpoints
- Schema documented

## Handoff to Phase 2

When Phase 1 complete, Phase 2 will:
- Build loan CRUD endpoints
- Create document upload system
- Implement role-based dashboards
- Add workflow engine basics

Phase 1 must provide:
- ✅ Working Express API
- ✅ Next.js frontend boilerplate
- ✅ Prisma + PostgreSQL integration
- ✅ JWT authentication
- ✅ Development environment with Docker
- ✅ CI/CD pipeline

## Timeline Estimate

| Activity | Days | Notes |
|----------|------|-------|
| Backend init + Express setup | 1 | Includes dependencies and structure |
| Frontend init + Next.js setup | 1 | Parallel with backend |
| Database schema + Prisma | 1 | Start once backend ready |
| Authentication system | 1.5 | Both backend and frontend |
| Docker & infrastructure | 0.5 | Verify existing config |
| Environment & config | 1 | Distributed across phase |
| CI/CD + testing setup | 1 | GitHub Actions + Jest |
| Code quality tools | 0.5 | ESLint + Prettier |
| Documentation | 0.5 | APIs and setup guide |
| **Total** | **~7 days** | 1-2 weeks with testing/debug |

## Phase 1 Delivery Checklist

Before marking Phase 1 complete, verify:

### Backend
- [ ] `npm run dev` starts server on port 3001
- [ ] `npm run build` compiles without errors
- [ ] `npm run lint` passes
- [ ] `npm run format` reformats code
- [ ] `npm test` passes all tests (coverage > 80%)
- [ ] Database connects and queries work
- [ ] JWT tokens generated and validated
- [ ] Login endpoint works with demo credentials

### Frontend
- [ ] `npm run dev` starts on port 3000
- [ ] `npm run build` succeeds
- [ ] `npm run lint` passes
- [ ] `npm run format` reformats code
- [ ] `npm test` passes tests (coverage > 70%)
- [ ] Login page renders
- [ ] Can submit login form
- [ ] Tokens stored after login

### Infrastructure
- [ ] `docker-compose up -d` starts both services
- [ ] PostgreSQL accessible
- [ ] Redis accessible
- [ ] Migrations apply without error
- [ ] `.env.local` files created from examples

### CI/CD
- [ ] GitHub Actions workflow runs
- [ ] All checks pass on main branch
- [ ] Pre-commit hooks prevent bad commits

### Documentation
- [ ] Setup guide tested by another person
- [ ] API documentation started
- [ ] Schema documented

### Team Knowledge
- [ ] All developers can start the full stack
- [ ] Database schema understood by team
- [ ] Authentication flow documented
- [ ] Common commands documented

---

**Phase 1 Status**: ⏳ Starting  
**Target Completion**: 1 day (today) 
**Last Updated**: 2024-11-03

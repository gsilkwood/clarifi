# ClariFi - Loan Origination System & CRM

A comprehensive, production-grade loan origination platform and CRM system designed to streamline the entire lending process from initial lead capture through loan closing and servicing.

## 🎯 Project Overview

ClariFi is an autonomous development project built by AI agents with the following specifications:

### Key Features
- ✅ **Multi-role user management** (5 roles: Admin, Branch Manager, Loan Officer, Broker, Borrower)
- ✅ **32 Loan Programs** (19 real estate + 13 business funding)
- ✅ **Complete Loan Origination Workflow** (11 primary statuses + 64 sub-statuses)
- ✅ **Automated Workflow Engine** (50+ automation triggers)
- ✅ **Document Management** (Upload, verification, tracking for 27 document types)
- ✅ **Real-time Dashboards** (5 role-specific dashboards with KPIs)
- ✅ **Comprehensive Reporting** (10+ standard reports + export)
- ✅ **API-driven Architecture** (RESTful with JWT authentication)
- ✅ **Third-party Integrations** (Credit bureaus, OCR, Email, File storage)
- ✅ **Mobile-responsive Design** (100% responsive across all devices)

## 🏗️ Architecture Overview

### Tech Stack

**Frontend:**
- Next.js 14 with TypeScript
- Tailwind CSS + shadcn/ui components
- Zustand for state management
- React Hook Form for forms
- Axios for HTTP client

**Backend:**
- Node.js with Express.js
- Prisma ORM for database access
- PostgreSQL for transactional data
- Redis for caching and sessions
- JWT for authentication

**Infrastructure:**
- Google Cloud Platform (GCP)
- Cloud Run for serverless backend
- Cloud SQL for PostgreSQL
- Memorystore for Redis
- Cloud Storage for file uploads
- Vercel for frontend deployment

**DevOps:**
- GitHub Actions for CI/CD
- Docker for containerization
- Terraform for infrastructure as code
- Cloud Monitoring for observability

### Directory Structure

```
clarifi/
├── frontend/              # Next.js 14 frontend application
│   ├── app/              # Next.js App Router
│   ├── components/       # React components
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utilities and helpers
│   ├── stores/          # Zustand stores
│   ├── types/           # TypeScript types
│   └── styles/          # Global styles
├── backend/              # Express.js backend API
│   ├── src/
│   │   ├── controllers/ # Route handlers
│   │   ├── services/   # Business logic
│   │   ├── routes/     # API routes
│   │   ├── middleware/ # Express middleware
│   │   ├── types/      # TypeScript types
│   │   ├── utils/      # Utility functions
│   │   └── index.ts    # Entry point
│   └── prisma/         # Database schema
├── infrastructure/       # IaC and deployment configs
│   ├── terraform/       # Terraform configurations
│   ├── docker/          # Docker files
│   └── k8s/            # Kubernetes configs (if needed)
├── database/            # Database migrations and seeds
├── docs/               # Documentation
│   ├── architecture/   # Architecture docs
│   ├── api/           # API documentation
│   ├── user-guides/   # User documentation
│   └── developer/     # Developer guides
├── tests/             # Test files
│   ├── unit/         # Unit tests
│   ├── integration/  # Integration tests
│   └── e2e/         # End-to-end tests
└── .github/          # GitHub Actions workflows

```

## 🚀 Development Phases (20 Phases)

1. **Phase 1:** Project Foundation & Infrastructure Setup
2. **Phase 2:** Database Schema Implementation
3. **Phase 3:** Authentication & Authorization System
4. **Phase 4:** Core REST API - Loan Management
5. **Phase 5:** Document Management System
6. **Phase 6:** Workflow Engine & Automation
7. **Phase 7:** Role-Specific Dashboards (5 user types)
8. **Phase 8:** Loan Application Form (6-step multi-page)
9. **Phase 9:** User Management & Administration
10. **Phase 10:** Reporting & Analytics
11. **Phase 11:** Email & Notification System
12. **Phase 12:** Third-Party Integrations
13. **Phase 13:** Performance Optimization & Caching
14. **Phase 14:** Security Hardening & Compliance
15. **Phase 15:** Testing & Quality Assurance
16. **Phase 16:** Documentation & Developer Onboarding
17. **Phase 17:** CI/CD Pipeline & DevOps Setup
18. **Phase 18:** Staging Deployment & Testing
19. **Phase 19:** Production Deployment & Go-Live
20. **Phase 20:** Post-Launch Support & Iteration

## 📊 System Specifications

### Database Schema
- **14 Core Tables** with 165 total fields
- **32 Loan Programs** (19 real estate + 13 business)
- **11 Primary Statuses** with 64 sub-statuses
- **27 Document Types** for verification
- **5 User Roles** with granular RBAC

### API Endpoints (40+ endpoints planned)
- Authentication: Login, Refresh, Logout, Profile
- Loans: CRUD, Workflow, History
- Documents: Upload, Download, Verify, List
- Borrowers: Create, Read, Update
- Tasks: List, Complete, Assign
- Reports: Pipeline, Production, Documents, Workflow, Analytics
- Admin: Users, Loan Programs, System Config

### Performance Targets
- **API Response Time:** <500ms (p95)
- **Page Load Time:** <2 seconds
- **Concurrent Users:** 500+
- **Active Loans:** 10,000+
- **Uptime SLA:** 99.9%

### Security & Compliance
- **Authentication:** JWT tokens with refresh mechanism
- **Authorization:** Role-based access control (RBAC)
- **Encryption:** AES-256 for PII data at rest, TLS 1.3 in transit
- **Audit Logging:** 7-year retention for compliance
- **Compliance:** TRID, HMDA, CCPA/GDPR ready

## 🛠️ Local Development Setup

### Prerequisites
- Node.js 18+ (with npm or yarn)
- PostgreSQL 14+
- Redis 6+
- Docker & Docker Compose
- Git

### Quick Start

```bash
# 1. Clone the repository
git clone <repo-url>
cd clarifi

# 2. Set up environment variables
cp backend/.env.example backend/.env.local
cp frontend/.env.example frontend/.env.local

# 3. Start dependencies (PostgreSQL, Redis)
docker-compose up -d

# 4. Install dependencies
cd backend && npm install
cd ../frontend && npm install

# 5. Run database migrations
cd ../backend
npx prisma migrate dev

# 6. Seed demo data
npx prisma db seed

# 7. Start development servers
# Terminal 1: Backend
npm run dev

# Terminal 2: Frontend
cd ../frontend
npm run dev

# Backend will be available at http://localhost:3001
# Frontend will be available at http://localhost:3000
```

### Demo Credentials
```
Admin:         admin / admin123
Branch Manager: branch1 / branch123
Loan Officer:  sarah.johnson / loan123
Broker:        broker1 / broker123
Borrower:      john.smith / borrower123
```

## 📚 Documentation

- **[Architecture Guide](./docs/architecture/ARCHITECTURE.md)** - System design and data flow
- **[API Documentation](./docs/api/API.md)** - Complete API reference with examples
- **[Database Schema](./docs/database/SCHEMA.md)** - Entity-relationship diagram and field definitions
- **[User Guides](./docs/user-guides/)** - Role-specific user documentation
- **[Developer Guide](./docs/developer/DEVELOPER.md)** - Development workflow and conventions

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run integration tests
npm run test:integration

# Run e2e tests
npm run test:e2e
```

### Test Coverage Targets
- Backend: >80% code coverage
- Frontend: >70% component coverage
- Critical paths: 95% coverage (authentication, payments, workflows)

## 📈 Performance Benchmarks

- Dashboard API: <200ms
- Loan creation: <500ms
- Document upload: <1s (for 5MB file)
- Report generation: <2s
- Database query: <100ms (p95)
- Frontend bundle: <150KB (gzipped)

## 🔒 Security Features

- ✅ JWT authentication with 15-minute access tokens
- ✅ bcrypt password hashing (12+ rounds)
- ✅ Role-based access control (RBAC) with permission matrix
- ✅ Encryption of PII data (SSN, account numbers) at rest
- ✅ TLS 1.3 for all API communications
- ✅ Rate limiting (100 requests/minute per user)
- ✅ CSRF protection on all state-changing operations
- ✅ Security headers (CSP, X-Frame-Options, X-Content-Type-Options)
- ✅ Audit logging for all data changes
- ✅ GDPR/CCPA compliance mechanisms (data export, deletion)

## 🚢 Deployment

### Staging Environment
```bash
# Deploy to staging (automatic on merge to develop branch)
git checkout develop
git merge feature/my-feature
git push origin develop
# GitHub Actions will automatically deploy to staging
```

### Production Environment
```bash
# Deploy to production (requires manual approval)
git checkout main
git merge develop
git push origin main
# GitHub Actions will prompt for production approval
```

### Environment Variables

See `.env.example` files in `backend/` and `frontend/` directories for all required variables.

```bash
# Key environment variables
DATABASE_URL=postgresql://user:password@localhost:5432/clarifi
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 📞 Support & Contact

- **Technical Support:** Available during development phase
- **Issues & Bugs:** GitHub Issues
- **Documentation:** `/docs` directory
- **Code Reviews:** GitHub Pull Requests

## 📄 License

Proprietary - Clarity Financial Inc.

---

## Development Status

**Current Phase:** Phase 1 - Project Foundation & Infrastructure Setup

- ✅ Git repository initialized
- ✅ Project structure created
- ✅ Development todo list created
- ⏳ Frontend and backend setup in progress

**Next Steps:**
1. Initialize frontend (Next.js 14)
2. Initialize backend (Express.js)
3. Set up database schema (Prisma + PostgreSQL)
4. Implement authentication system

---

**Last Updated:** November 3, 2024
**Version:** 0.1.0-alpha (Development)

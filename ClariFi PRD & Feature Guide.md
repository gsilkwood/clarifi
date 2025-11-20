
The document below is a complete, export-ready revision of the ClariFi PRD, enhanced with agentic AI automation across the loan lifecycle and a fully integrated, AI-powered CRM module. It is structured into System Overview, Technical Architecture, and System Specifications, with all enhancements carried throughout.

# ClariFi MASTER Product Requirements Document (PRD)
## -System Overview
## -Technical Architecture
## -System Specifications

## Table of Contents

### System Overview & Initial Sections
1. [System Overview](#system-overview)
2. [User Roles and Access](#user-roles-and-access)
3. [Getting Started](#getting-started)
4. [Dashboard Overview](#dashboard-overview)
5. [Loan Application Process](#loan-application-process)
6. [Document Management](#document-management)
7. [Workflow Management](#workflow-management)
8. [Reports and Analytics](#reports-and-analytics)
9. [Administration](#administration)
10. [API Integration](#api-integration)
11. [Implementation Guide](#implementation-guide)
12. [Support and Resources](#support-and-resources)

### Technical Architecture Document
13. [System Architecture Overview](#system-architecture-overview)
14. [Technology Stack](#technology-stack)
    - 14.1 [Frontend Layer](#frontend-layer)
    - 14.2 [Backend Layer](#backend-layer)
    - 14.3 [Database Layer](#database-layer)
    - 14.4 [Infrastructure](#infrastructure)
15. [Database Design](#database-design)
    - 15.1 [Schema Overview](#schema-overview)
    - 15.2 [Key Design Principles](#key-design-principles)
    - 15.3 [Critical Tables](#critical-tables)
        - 15.3.1 [Core Business Entities](#core-business-entities)
        - 15.3.2 [Document Management](#document-management-tables)
        - 15.3.3 [AI and CRM](#ai-and-crm-tables)
16. [API Architecture](#api-architecture)
    - 16.1 [RESTful Endpoint Structure](#restful-endpoint-structure)
    - 16.2 [Authentication & Authorization](#authentication-authorization)
        - 16.2.1 [JWT Token Structure](#jwt-token-structure)
        - 16.2.2 [Permission System](#permission-system)
17. [Workflow Engine Architecture](#workflow-engine-architecture)
    - 17.1 [Workflow State Machine](#workflow-state-machine)
    - 17.2 [Decisioning and Guardrails](#decisioning-and-guardrails)
18. [Automation System](#automation-system)
    - 18.1 [Omnichannel Communications](#omnichannel-communications)
    - 18.2 [Task Automation](#task-automation)
    - 18.3 [AI Underwriting Pipeline](#ai-underwriting-pipeline)
19. [Security Implementation](#security-implementation)
    - 19.1 [Data Encryption](#data-encryption)
    - 19.2 [Audit Logging](#audit-logging)
    - 19.3 [AI Governance and Compliance](#ai-governance-and-compliance)
20. [Performance Optimization](#performance-optimization)
    - 20.1 [Caching Strategy](#caching-strategy)
    - 20.2 [Database Optimization](#database-optimization)
    - 20.3 [Model Serving Performance](#model-serving-performance)
21. [Deployment Architecture](#deployment-architecture)
    - 21.1 [Container Configuration](#container-configuration)
    - 21.2 [Kubernetes Deployment](#kubernetes-deployment)
    - 21.3 [GPU and Model Rollouts](#gpu-and-model-rollouts)
22. [Monitoring and Observability](#monitoring-and-observability)
    - 22.1 [Health Check Endpoints](#health-check-endpoints)
    - 22.2 [Metrics Collection](#metrics-collection)
    - 22.3 [Model and LLM Monitoring](#model-and-llm-monitoring)

### System Specifications
23. [System Specifications Overview](#system-specifications-overview)
24. [System Architecture (Specifications)](#system-architecture-specifications)
    - 24.1 [Technology Stack (Specifications)](#technology-stack-specifications)
    - 24.2 [Core Components](#core-components)
        - 24.2.1 [User Management System](#user-management-system)
        - 24.2.2 [Loan Origination Module](#loan-origination-module)
        - 24.2.3 [Workflow Management Engine](#workflow-management-engine-specs)
        - 24.2.4 [Automation System (Specifications)](#automation-system-specs)
        - 24.2.5 [AI-Powered CRM Module](#ai-powered-crm-module)
        - 24.2.6 [AI Decisioning and Underwriting](#ai-decisioning-and-underwriting)
        - 24.2.7 [Omnichannel Communications](#omnichannel-communications-specs)
25. [Database Schema (Specifications)](#database-schema-specifications)
    - 25.1 [Core Tables](#core-tables-specifications)
        - 25.1.1 [Primary Entities](#primary-entities-specs)
        - 25.1.2 [Supporting Entities](#supporting-entities-specs)
        - 25.1.3 [AI and CRM Tables](#ai-and-crm-specs)
26. [Loan Programs](#loan-programs)
    - 26.1 [Commercial/Residential Real Estate Programs](#commercial-residential-programs)
    - 26.2 [Business Funding Programs](#business-funding-programs)
27. [Status Management](#status-management)
    - 27.1 [Primary Loan Statuses](#primary-loan-statuses)
    - 27.2 [Sub-Status Categories](#sub-status-categories)
    - 27.3 [AI Review Sub-Statuses](#ai-review-sub-statuses)
28. [Security and Compliance](#security-and-compliance)
    - 28.1 [Data Protection](#data-protection)
    - 28.2 [Regulatory Compliance](#regulatory-compliance)
    - 28.3 [Model Risk Management](#model-risk-management)
29. [Integration Capabilities](#integration-capabilities)
    - 29.1 [Third-Party Systems](#third-party-systems)
    - 29.2 [API Architecture (Specifications)](#api-architecture-specifications)
30. [Performance Requirements](#performance-requirements)
    - 30.1 [Scalability Targets](#scalability-targets)
    - 30.2 [System Requirements (Specifications)](#system-requirements-specifications)
    - 30.3 [AI SLOs](#ai-slos)
31. [Implementation Roadmap (Specifications)](#implementation-roadmap-specifications)
    - 31.1 [Phase 1: Core System](#phase-1-core-system)
    - 31.2 [Phase 2: Advanced Features](#phase-2-advanced-features)
    - 31.3 [Phase 3: AI CRM and Scale](#phase-3-ai-crm-and-scale)
32. [Support and Maintenance](#support-and-maintenance)
    - 32.1 [Training and Documentation](#training-and-documentation)
    - 32.2 [Ongoing Support](#ongoing-support)
    - 32.3 [Model Lifecycle Support](#model-lifecycle-support)

***

## System Overview

ClariFi by Clarity Financial is an AI-first loan origination and CRM platform that embeds agentic automation across the entire lending lifecycle from lead to servicing, enabling faster decisions, lower costs, and consistent compliance. The system integrates underwriting, credit decisioning, communications, and CRM intelligence through explainable models and human-in-the-loop controls.

### Key Features

- Multi-role user management with granular permissions and policy-based guardrails.
- End-to-end loan origination with agentic AI: prefill, KYC/AML, fraud signals, credit decisioning, underwriting, and closing orchestrations.
- Document intelligence with OCR, classification, entity extraction, redaction, and automated verification.
- Omnichannel communications with agentic assistants for email, SMS, voice, chat, and social messaging.
- Integrated AI-powered CRM: lead generation, qualification, pipeline, marketing automation, social and digital brand management, and content creation.
- Real-time dashboards, analytics, attribution, and explainability for AI decisions.
- API-first architecture with secure integrations to credit bureaus, KYC, valuation, title, payment, and social platforms.
- Mobile-responsive design with offline-safe drafting and background sync.

## User Roles and Access

### Back Office (Full Administrator)

Permissions: Full access with model governance controls, policy management, and global CRM settings.

- Manage loans, CRM entities, users, roles, prompts, and compliance policies.
- Approve AI models, deploy configurations, and review AI decision logs with explanations.
- Configure scoring bands, decision matrices, fraud thresholds, and agentic automation rules.
- Oversee channel connections, marketing domains, and social accounts.

Dashboard Features:

- Executive metrics, loan and CRM pipelines, conversion, and attribution.
- AI performance: decision accuracy, overrides, bias tests, drift, and latency.
- Channel health: deliverability, sender reputation, and social reach.
- System health: queues, model servers, GPU utilization, and error budgets.

### Branch Manager

Permissions: Branch-scoped management with visibility into AI recommendations and overrides.

- Assign loans, manage teams, review AI decisions, and approve exceptions.
- Configure branch-level campaigns, segments, and local brand assets.
- Monitor performance and compliance adherence.

Dashboard Features:

- Branch pipeline, SLA adherence, AI assist utilization, and conversion.
- Team coaching insights, task queues, and exception backlog.
- Local campaigns, lead sources, and cost-per-acquisition.

### Loan Officer

Permissions: Origination, communications, and CRM pipeline management with AI copilot assistance.

- Create applications, manage borrowers, request and verify documents.
- Use agentic assistants to draft proposals, communications, and follow-ups.
- Review AI decision explanations, request overrides, and escalate to underwriters.

Dashboard Features:

- Personal pipeline, tasks, prioritized leads, and AI-suggested next best actions.
- Communication outbox, responses, and sentiment.
- Goals, win rate, and time-in-stage diagnostics.

### Broker

Permissions: External submission, document uploads, status tracking, and secure communications.

- Submit applications, track statuses, and respond to AI-guided document requests.
- Access commission tracking and automated updates.

Dashboard Features:

- Submission tracker, document checklist, and communication center.
- Commission pipeline and performance insights.

### Borrower

Permissions: Self-service portal with guided, AI-assisted experience.

- Start applications, upload documents, e-sign, and track progress.
- Receive clear next steps and omnichannel notifications.
- View AI-powered prequalification and rate scenarios with disclosures.

Dashboard Features:

- Progress tracker, document checklist, and secure messaging.
- Scenario comparisons, education modules, and task reminders.

## Getting Started

### System Access

1. Navigate to the ClariFi application URL.
2. Enter username and password.
3. Redirect to a role-appropriate dashboard with AI onboarding tips.

### Demo Credentials

- Admin: admin / admin123
- Branch Manager: branch1 / branch123
- Loan Officer: sarah.johnson / loan123
- Broker: broker1 / broker123
- Borrower: john.smith / borrower123

### First-Time Setup

1. Admin Setup:
- Configure company, brand, and compliance policies.
- Connect data providers: credit, KYC/AML, valuation, title, bank-linking.
- Connect CRM channels: email domain, SMS, voice, chat, and social accounts.
- Set decision policies, score thresholds, and human review criteria.
- Enable AI model presets, prompt library, and content guardrails.

2. User Onboarding:
- Complete profiles and multifactor authentication.
- Set notification and channel preferences.
- Walkthrough of AI assistants and human-in-the-loop workflows.
- Accept acceptable use and compliance attestations.

## Dashboard Overview

### Executive Dashboard (Back Office)

- Loan and CRM pipeline volumes, conversion by stage, and time-in-stage.
- AI decision quality: approvals, declines, overrides, and reasons.
- Compliance: KYC/AML hits, adverse action counts, and audit log exceptions.
- Marketing and brand: campaign ROI, channel deliverability, and social reach.

### Loan Officer Dashboard

- My pipeline with AI next best action and risk flags.
- Tasks, SLAs, and document status requiring attention.
- Prioritized leads with lead scores, propensity, and suggested touch sequences.
- Communication center with response times and sentiment trends.

### Borrower Portal

- Progress, next steps, and estimated timeline with clear explanations.
- Document checklist with intake guidance and auto-quality checks.
- Secure messaging and notifications with service hours and escalation.

## Loan Application Process

### Multi-Step Application Form

Step 1: Loan Details
- Loan amount, purpose, program, transaction type, property state.
- AI prefill suggestions based on borrower history and public data.
- Real-time eligibility checks and disclosures.

Step 2: Borrower Information
- Personal details, identification, employment, citizenship, background.
- Bank-linking invitation for income and asset verification.
- KYC/AML screening and fraud risk signals with confidence scores.

Step 3: Co-Borrower Information (Optional)
- Co-borrower entry with synced verifications and consent handling.

Step 4: Property Information
- Property details, valuation lookups, and comparable insights.
- AVM pulls and appraisal requirements detection.

Step 5: Business Information (If Applicable)
- Entity details, tax IDs, financials, and bank statements ingestion.
- AI normalization of uploaded P&L and balance sheet data extracts.

Step 6: Review and Submit
- AI-detected inconsistencies and missing items pre-submit.
- eSignature and consent logging with audit trails.
- Submission with events to decision and underwriting queues.

### Form Validation

- Real-time validation with contextual suggestions and tooltips.
- Conditional fields rendered based on program and policy.
- Save and resume with background sync and offline draft protection.
- Guided assist mode for accessibility and language preferences.

## Document Management

### Document Categories

1. Identity Verification
- Government ID, passport, SSN documents.
2. Income Verification
- Pay stubs, W-2s, tax returns, bank statements.
3. Asset Verification
- Statements for investment, retirement, savings, crypto, real estate.
4. Property Documentation
- Contract, appraisal, insurance, title report.
5. Business Documentation
- Good standing, articles, tax returns, P&L, bank statements.
6. Loan Documentation
- Application, term sheet, closing docs, notes.

### Upload Process

1. Select category and type.
2. Upload via drag-drop, mobile capture, or secure link.
3. Track progress with quality checks and extraction status.
4. Automatic verification against third-party data where available.
5. Status updates, notifications, and AI follow-ups if issues detected.

### Document Status Tracking

- Pending, Uploaded, Under Review, Approved, Rejected.
- Additional AI statuses: Auto-Extracted, Needs Clarification, Redacted, Verified Programmatically.

AI Document Intelligence
- OCR, classification, entity extraction, and cross-field reconciliation.
- Quality checks: blurriness, cropping, tampering, and duplicates.
- Redaction for PII and sensitive values based on policies.
- Automated requests for remediation with examples and secure links.

## Workflow Management

### Standard Workflow Stages

1. Lead Management
- Capture, de-duplication, enrichment, and pre-qualification.
- Agentic follow-up sequences and meeting scheduling.

2. Application Processing
- Intake review, document collection, credit ordering, pre-qual.
- AI discrepancy detection and borrower guidance.

3. Processing and Underwriting
- Verification, appraisal, title, and underwriting decisions.
- Conditional approvals with requirements and timelines.

4. Closing Preparation
- Final document collection, scheduling, approvals, and instructions.
- Disclosures and pre-funding checks.

5. Closing and Funding
- Execution, funding disbursement, recording, and post-closing.
- Servicing data handoff with accuracy checks.

6. Post-Closing and Servicing
- Package delivery, servicing setup, payment processing, and support.
- Retention campaigns and customer experience monitoring.

### Workflow Automation

- Status updates, notifications, and task assignments based on rules.
- Agentic orchestration for third-party orders and follow-ups.
- Human-in-the-loop gates for exceptions, high-risk, or policy triggers.
- SLA timers, escalations, and audit logs at every decision point.

## Reports and Analytics

Standard Reports
- Loan Pipeline, Production, Document Status, Workflow Performance.
- AI overlays: decision outcomes, override rates, and reason codes.
- Marketing performance, attribution, and cohort outcomes.

Analytics Dashboard
- KPIs, trend analysis, comparative analysis, and drill-downs.
- Campaign ROI, channel health, and lead source performance.
- Model metrics: AUC, precision/recall, adverse impact, drift signals.

## Administration

User Management
- Create users, assign roles, manage permissions and profiles.
- Enforce least privilege, MFA policies, and SSO.

System Configuration
- Define programs, workflows, documents, automations, and integrations.
- Configure AI decision policies, thresholds, and review criteria.
- Manage CRM channels, domains, social accounts, and content guardrails.

Data Management
- Imports, exports, backup, recovery, and archival.
- PII tokenization and field-level encryption settings.

AI Governance
- Model registry, versioning, approvals, and rollback.
- Prompt library and guardrails with red-teaming results and tests.
- Decision templates and standardized adverse action reason mapping.

## API Integration

Authentication
```
POST /api/v1/auth/login
{
  "username": "string",
  "password": "string"
}
```

Loan Management
```
GET /api/v1/loans
POST /api/v1/loans
GET /api/v1/loans/{id}
PUT /api/v1/loans/{id}
```

Document Management
```
POST /api/v1/documents/upload
GET /api/v1/documents/{id}
DELETE /api/v1/documents/{id}
```

AI Decisioning and Underwriting
```
POST /api/v1/ai/scorecards/{loan_id}/evaluate
GET  /api/v1/ai/scorecards/{loan_id}/explain
POST /api/v1/ai/underwriting/{loan_id}/decision
POST /api/v1/ai/underwriting/{loan_id}/override
POST /api/v1/ai/feedback/{loan_id}
GET  /api/v1/ai/models
POST /api/v1/ai/models/{model_id}/approve
POST /api/v1/ai/models/{model_id}/rollback
```

Omnichannel Communications
```
POST /api/v1/comms/send
POST /api/v1/comms/sequences/{sequence_id}/start
GET  /api/v1/comms/conversations/{id}
POST /api/v1/comms/webhooks/{channel}
```

CRM and Marketing
```
GET  /api/v1/crm/leads
POST /api/v1/crm/leads
GET  /api/v1/crm/contacts
POST /api/v1/crm/segments/{id}/activate
POST /api/v1/crm/campaigns
POST /api/v1/crm/content/generate
GET  /api/v1/crm/social/accounts
POST /api/v1/crm/social/publish
```

## Implementation Guide

Phase 1: Foundation Setup
- Infra, DB, security, SSL, and initial roles.
- Programs, workflows, documents, and core integrations.
- AI foundations: model registry, baseline scorecard, and guardrails.

Phase 2: User Onboarding
- Account provisioning, training, and process integration.
- Channel connections and CRM setup.
- Pilot AI decisioning with human-in-the-loop.

Phase 3: Go-Live and Optimization
- Production cutover, monitoring, support desks, and tuning.
- Expand automations, refine prompts, and iterate on policies.
- Activate marketing automation and social publishing.

Post-Implementation Support
- Ongoing training, feature updates, monitoring, and 24/7 support.
- Model performance reviews, recalibration, and compliance attestations.

## Support and Resources

Technical Support
- Help desk, email, and phone support.
- In-app documentation and runbooks.

Training Resources
- Role-based tutorials, user manuals, webinars, and best practices.

System Requirements
- Modern browsers, broadband internet, and mobile apps for iOS/Android.

***

# ClariFi Technical Architecture Document

## System Architecture Overview

ClariFi employs a cloud-native, microservices architecture with AI decisioning and omnichannel communications as first-class services. A three-tier pattern is extended with an AI orchestration layer, a feature store, and a vector index for unstructured content.

## Technology Stack

### Frontend Layer

- React with TypeScript, Material UI or Tailwind, Redux Toolkit or Zustand.
- React Hook Form with Yup, Axios interceptors, Vite or Next.js, Jest + RTL.
- Secure Web Workers for client-side redaction previews.

### Backend Layer

- Node.js with Express or Python with FastAPI.
- RESTful APIs with OpenAPI and API versioning.
- RBAC with policy evaluation and attribute-based checks where needed.
- Validation via Zod or Joi, file uploads via Multer to cloud storage.
- Background workers: queue-driven with idempotency keys.
- AI orchestration: LLM router, prompt templates, guardrails, RAG retrieval.

### Database Layer

- PostgreSQL for transactional data with ACID guarantees.
- Redis for cache and queues, S3-compatible storage for documents.
- Elasticsearch for search; pgvector or compatible vector index.
- Feature Store for model inputs and online features.

### Infrastructure

- Cloud provider agnostic (AWS, Azure, GCP).
- Docker, Kubernetes with HPA and PDBs.
- CI/CD via GitHub Actions or GitLab; IaC with Terraform.
- Observability: Prometheus, Grafana, ELK or OpenSearch.

## Database Design

### Schema Overview

The schema expands to 22 core tables and 240+ fields, adding AI decisioning, model governance, communications, and CRM entities while preserving normalization and performance.

### Key Design Principles

1. Normalization to 3NF with selective denormalization for read performance.
2. Indexed hot paths and covering indexes for dashboards.
3. Strong foreign keys and cascading strategies with soft deletes where required.
4. PII encryption and tokenization with role-scoped views for least privilege.
5. Partitioning for high-volume tables such as events, communications, and decisions.

### Critical Tables

#### Core Business Entities

```sql
CREATE TABLE loan_applications (
  loan_id BIGSERIAL PRIMARY KEY,
  loan_number VARCHAR(50) UNIQUE NOT NULL,
  loan_program_id INTEGER REFERENCES loan_programs(program_id),
  loan_officer_id BIGINT REFERENCES users(user_id),
  borrower_id BIGINT REFERENCES borrowers(borrower_id),
  co_borrower_id BIGINT REFERENCES borrowers(borrower_id),
  loan_amount DECIMAL(15,2),
  status VARCHAR(50) NOT NULL,
  sub_status VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  user_id BIGSERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role_id INTEGER REFERENCES user_roles(role_id),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);
```

#### Document Management Tables

```sql
CREATE TABLE documents (
  document_id BIGSERIAL PRIMARY KEY,
  loan_id BIGINT REFERENCES loan_applications(loan_id),
  document_type VARCHAR(100) NOT NULL,
  document_name VARCHAR(255),
  file_path VARCHAR(500),
  file_size BIGINT,
  mime_type VARCHAR(100),
  is_required BOOLEAN DEFAULT FALSE,
  is_received BOOLEAN DEFAULT FALSE,
  uploaded_by BIGINT REFERENCES users(user_id),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified_by BIGINT REFERENCES users(user_id),
  verified_at TIMESTAMP,
  ai_status VARCHAR(50),
  ai_extraction JSONB,
  redaction_applied BOOLEAN DEFAULT FALSE
);
```

#### AI and CRM Tables

```sql
-- Model registry and versions
CREATE TABLE ai_models (
  model_id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  version VARCHAR(50) NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'scorecard','llm','ensemble'
  status VARCHAR(30) NOT NULL, -- 'draft','approved','active','rolled_back'
  created_by BIGINT REFERENCES users(user_id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  metadata JSONB
);

-- Decisions with explainability
CREATE TABLE ai_decisions (
  decision_id BIGSERIAL PRIMARY KEY,
  loan_id BIGINT REFERENCES loan_applications(loan_id),
  model_id BIGINT REFERENCES ai_models(model_id),
  outcome VARCHAR(50) NOT NULL, -- 'approve','decline','refer'
  score DECIMAL(10,4),
  reasons JSONB, -- standardized reason codes and SHAP-like features
  confidence DECIMAL(5,2),
  requires_human BOOLEAN DEFAULT FALSE,
  overridden BOOLEAN DEFAULT FALSE,
  overridden_by BIGINT REFERENCES users(user_id),
  override_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Feature store linkage
CREATE TABLE ai_features (
  feature_id BIGSERIAL PRIMARY KEY,
  loan_id BIGINT REFERENCES loan_applications(loan_id),
  snapshot_at TIMESTAMP NOT NULL,
  features JSONB
);

-- Feedback loop for retraining
CREATE TABLE ai_feedback (
  feedback_id BIGSERIAL PRIMARY KEY,
  loan_id BIGINT REFERENCES loan_applications(loan_id),
  decision_id BIGINT REFERENCES ai_decisions(decision_id),
  label VARCHAR(50), -- 'good','bad','incomplete','fraud'
  notes TEXT,
  submitted_by BIGINT REFERENCES users(user_id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CRM entities
CREATE TABLE crm_leads (
  lead_id BIGSERIAL PRIMARY KEY,
  source VARCHAR(100),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  email VARCHAR(255),
  phone VARCHAR(50),
  status VARCHAR(50),
  lead_score DECIMAL(6,2),
  owner_id BIGINT REFERENCES users(user_id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  attributes JSONB
);

CREATE TABLE crm_contacts (
  contact_id BIGSERIAL PRIMARY KEY,
  lead_id BIGINT REFERENCES crm_leads(lead_id),
  account_id BIGINT,
  email VARCHAR(255),
  phone VARCHAR(50),
  preferences JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE crm_campaigns (
  campaign_id BIGSERIAL PRIMARY KEY,
  name VARCHAR(200),
  type VARCHAR(50), -- email,sms,ads,social
  status VARCHAR(50),
  budget DECIMAL(12,2),
  start_date DATE,
  end_date DATE,
  kpis JSONB
);

CREATE TABLE crm_segments (
  segment_id BIGSERIAL PRIMARY KEY,
  name VARCHAR(200),
  definition JSONB, -- audience rules
  last_refreshed TIMESTAMP
);

CREATE TABLE comms_messages (
  message_id BIGSERIAL PRIMARY KEY,
  channel VARCHAR(30), -- email,sms,voice,chat,social
  direction VARCHAR(10), -- out,in
  to_ref VARCHAR(255),
  from_ref VARCHAR(255),
  subject VARCHAR(255),
  body TEXT,
  template_id BIGINT,
  status VARCHAR(30),
  error TEXT,
  related_loan BIGINT REFERENCES loan_applications(loan_id),
  related_lead BIGINT REFERENCES crm_leads(lead_id),
  sentiment VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE social_accounts (
  account_id BIGSERIAL PRIMARY KEY,
  platform VARCHAR(50), -- linkedin,facebook,instagram,x,reddit
  handle VARCHAR(200),
  connected_by BIGINT REFERENCES users(user_id),
  connected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(30)
);

CREATE TABLE content_assets (
  asset_id BIGSERIAL PRIMARY KEY,
  title VARCHAR(255),
  type VARCHAR(50), -- post,article,video,ad
  body TEXT,
  metadata JSONB,
  created_by BIGINT REFERENCES users(user_id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API Architecture

### RESTful Endpoint Structure

```
/api/v1/
├── /auth
│   ├── POST /login
│   ├── POST /logout
│   ├── POST /refresh
│   └── GET  /profile
├── /loans
│   ├── GET  /loans
│   ├── POST /loans
│   ├── GET  /loans/{id}
│   ├── PUT  /loans/{id}
│   └── ...
├── /borrowers
│   ├── GET  /borrowers
│   ├── POST /borrowers
│   ├── GET  /borrowers/{id}
│   └── PUT  /borrowers/{id}
├── /documents
│   ├── POST /upload
│   ├── GET  /{id}/download
│   └── DELETE /{id}
├── /workflows
│   ├── GET  /workflows
│   ├── POST /workflows/{loan_id}/advance
│   └── GET  /workflows/{loan_id}/status
├── /ai
│   ├── GET  /models
│   ├── POST /models/{model_id}/approve
│   ├── POST /models/{model_id}/rollback
│   ├── POST /scorecards/{loan_id}/evaluate
│   ├── GET  /scorecards/{loan_id}/explain
│   ├── POST /underwriting/{loan_id}/decision
│   ├── POST /underwriting/{loan_id}/override
│   └── POST /feedback/{loan_id}
├── /comms
│   ├── POST /send
│   ├── POST /sequences/{sequence_id}/start
│   ├── GET  /conversations/{id}
│   └── POST /webhooks/{channel}
├── /crm
│   ├── GET  /leads
│   ├── POST /leads
│   ├── GET  /contacts
│   ├── POST /segments/{id}/activate
│   ├── POST /campaigns
│   ├── POST /content/generate
│   ├── GET  /social/accounts
│   └── POST /social/publish
└── /admin
    ├── /users
    ├── /roles
    ├── /loan-programs
    ├── /system-config
    └── /policies
```

### Authentication & Authorization

#### JWT Token Structure

```javascript
{
  "sub": "user_id",
  "email": "user@example.com",
  "role": "loan_officer",
  "permissions": ["loan:read", "loan:write", "document:upload", "ai:explain"],
  "exp": 1700000000,
  "iat": 1690000000
}
```

#### Permission System

```javascript
const permissions = {
  'back_office': ['*'],
  'branch': [
    'loan:read','loan:write','user:read','report:read',
    'ai:view','ai:override','crm:manage','comms:manage'
  ],
  'loan_officer': [
    'loan:read','loan:write','borrower:read','borrower:write',
    'document:read','document:upload','task:read','task:write',
    'ai:view','crm:read','comms:send'
  ],
  'broker': [
    'loan:create','loan:read','borrower:read','borrower:write',
    'document:read','document:upload','comms:send'
  ],
  'borrower': [
    'loan:read_own','document:read_own','document:upload_own',
    'profile:read','profile:write','comms:read_own'
  ]
};
```

## Workflow Engine Architecture

### Workflow State Machine

```javascript
const loanWorkflowStates = {
  'lead': {
    allowedTransitions: ['application_started'],
    requiredDocuments: [],
    automations: ['welcome_sequence','lead_qualification'],
    ai: ['lead_scoring','propensity_to_apply']
  },
  'application_started': {
    allowedTransitions: ['completed_app','cancelled'],
    requiredDocuments: ['loan_application','id_verification'],
    automations: ['document_request_email','bank_link_invite'],
    ai: ['kyc_aml','fraud_screen']
  },
  'completed_app': {
    allowedTransitions: ['processing','preapproved','denied'],
    requiredDocuments: ['complete_application','credit_report'],
    automations: ['underwriter_assignment'],
    ai: ['credit_decisioning','explainability']
  },
  'processing': {
    allowedTransitions: ['underwriting','more_info_needed'],
    requiredDocuments: ['income_verification','asset_verification'],
    automations: ['third_party_orders'],
    ai: ['document_extraction','discrepancy_checks']
  },
  'underwriting': {
    allowedTransitions: ['clear_to_close','declined','conditions_issued'],
    requiredDocuments: ['appraisal','title'],
    automations: ['conditions_request'],
    ai: ['underwriting_policy_eval','risk_banding']
  },
  'clear_to_close': {
    allowedTransitions: ['closed_loan'],
    requiredDocuments: ['final_disclosures'],
    automations: ['closing_schedule'],
    ai: ['pre_funding_checks']
  }
};
```

### Decisioning and Guardrails

- Policy graph represents eligibility, risk thresholds, and program rules with testable artifacts.
- Explainability for each decision using reason codes and feature attributions.
- Guardrails enforce human review for edge cases, low-confidence decisions, or adverse impact triggers.
- Adverse action templating with standardized disclosures and audit trails.

## Automation System

### Omnichannel Communications

- Email, SMS, voice, chat, and social messaging through a unified outbox with sequencing and throttling.
- Agentic assistants plan, write, schedule, and personalize content based on segment, journey stage, and compliance policies.
- Conversation unification across channels with sentiment analysis and suggested replies.

Example
```javascript
await comms.send({
  channel: 'email',
  to: borrower.email,
  template: 'docs-needed',
  params: { missing: ['W-2','Bank Statement'] },
  ai: { rewriteForTone: 'reassuring', readingLevel: '10th' }
});
```

### Task Automation

```javascript
class TaskAutomationService {
  async createAutomatedTask(trigger, loanId, taskConfig) {
    const assignee = await this.determineAssignee(loanId, taskConfig.assignmentRules);
    const task = {
      loanId,
      assignedTo: assignee.userId,
      title: this.renderTemplate(taskConfig.titleTemplate, { loan: loanId }),
      description: this.renderTemplate(taskConfig.descriptionTemplate, { loan: loanId }),
      priority: taskConfig.priority,
      dueDate: this.calculateDueDate(taskConfig.dueDateRules),
      type: taskConfig.taskType
    };
    await this.taskService.createTask(task);
    await this.notificationService.notifyAssignee(assignee, task);
  }
}
```

### AI Underwriting Pipeline

- Ingestion: credit reports, bank data, income docs, property data.
- Feature engineering: debt-to-income, LTV, payment shock, cash flow normalization.
- Scoring and decision: approve, decline, refer with confidence and reasons.
- Human-in-the-loop: exception queues, override workflow, and learning feedback.

## Security Implementation

### Data Encryption

```javascript
class EncryptionService {
  encryptPII(data) { return crypto.encrypt(data, process.env.ENCRYPTION_KEY); }
  decryptPII(encryptedData) { return crypto.decrypt(encryptedData, process.env.ENCRYPTION_KEY); }
}

// Example: tokenization for SSN
ALTER TABLE borrowers
  ADD COLUMN ssn_token TEXT,
  ADD COLUMN ssn_encrypted BYTEA;
```

### Audit Logging

```javascript
class AuditLogger {
  async logUserAction(userId, action, resource, details) {
    await db.auditLog.create({
      userId, action, resource, resourceId: details.resourceId,
      oldValues: details.oldValues, newValues: details.newValues,
      ipAddress: details.ipAddress, userAgent: details.userAgent,
      timestamp: new Date()
    });
  }
}
```

### AI Governance and Compliance

- Model approvals, version controls, rollback, and shadow deployments.
- Bias testing by protected class proxies where legally permitted with governance approval.
- Adverse action documentation, reason mapping, and reproducible decisions.
- Prompt security with PII masking, secrets filtering, and jailbreak defenses.

## Performance Optimization

### Caching Strategy

```javascript
class CacheService {
  async getLoanDetails(loanId) {
    const cacheKey = `loan:${loanId}`;
    let loan = await redis.get(cacheKey);
    if (!loan) {
      loan = await db.loans.findById(loanId);
      await redis.setex(cacheKey, 300, JSON.stringify(loan));
    }
    return JSON.parse(loan);
  }
}
```

### Database Optimization

```sql
SELECT l.loan_id, l.loan_number, l.status, l.loan_amount,
       b.first_name, b.last_name, u.username as loan_officer
FROM loan_applications l
JOIN borrowers b ON l.borrower_id = b.borrower_id
JOIN users u ON l.loan_officer_id = u.user_id
WHERE l.status IN ('processing','underwriting')
  AND l.created_at >= NOW() - INTERVAL '30 days'
ORDER BY l.updated_at DESC
LIMIT 50 OFFSET $1;

CREATE INDEX idx_loan_dashboard
ON loan_applications (status, created_at DESC, updated_at DESC)
INCLUDE (loan_id, loan_number, loan_amount, borrower_id, loan_officer_id);
```

### Model Serving Performance

- Dynamic batching and request coalescing for model inference.
- Feature cache with TTL and write-behind for online features.
- Graceful degradation: fallback models and policy defaults on timeout.

## Deployment Architecture

### Container Configuration

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["npm","start"]
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
meta
  name: clarifi-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: clarifi-api
  template:
    meta
      labels:
        app: clarifi-api
    spec:
      containers:
      - name: api
        image: clarifi/api:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "1"
```

### GPU and Model Rollouts

- Separate model-serving deployment with GPU node pools and autoscaling.
- Blue/green or canary rollouts for models with traffic splitting.
- Shadow inference for safety validation before promotion.

## Monitoring and Observability

### Health Check Endpoints

```javascript
app.get('/health', async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {
      database: await checkDatabaseConnection(),
      redis: await checkRedisConnection(),
      fileStorage: await checkFileStorageConnection(),
      modelServer: await checkModelServer()
    }
  };
  const isHealthy = Object.values(health.checks).every(c => c.status === 'healthy');
  res.status(isHealthy ? 200 : 503).json(health);
});
```

### Metrics Collection

```javascript
const prometheus = require('prom-client');

const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method','route','status_code']
});

const loanApplicationsCreated = new prometheus.Counter({
  name: 'loan_applications_created_total',
  help: 'Total number of loan applications created'
});
```

### Model and LLM Monitoring

- Metrics: request rates, latencies, token usage, errors, and cost per decision.
- Quality: approval accuracy, override rates, adverse impact indicators, drift.
- Safety: prompt injection detections, PII leaks prevented, toxicity scores.

***

# ClariFi by Clarity Financial - System Specifications

## Overview

ClariFi is an AI-first loan origination and CRM system designed to streamline the loan lifecycle and customer growth engine. The platform integrates agentic underwriting, credit decisioning, omnichannel communications, and an AI-powered CRM for lead generation, marketing, and brand management.

## System Architecture

### Technology Stack

- Frontend: Responsive SPA with secure client-side helpers.
- Backend: REST APIs with background workers and AI orchestration.
- Database: PostgreSQL with ACID guarantees and partitioned high-volume tables.
- Authentication: RBAC with optional ABAC; SSO support and MFA.
- Integration: Provider-agnostic connectors and resilient webhooks.
- Hosting: Cloud-native with regional failover.

## Core Components

### 1. User Management System

- Multi-role access with admin, branch, officer, broker, and borrower roles.
- Fine-grained permissions and policy packs per compliance requirements.
- SSO, MFA, and device trust; session controls and anomaly detection.

### 2. Loan Origination Module

- 1,400+ configurable fields with dynamic rendering by program.
- AI prefill, eligibility checks, and guided intake with clear explanations.
- Document intake with OCR, extraction, and reconciliation.

### 3. Workflow Management Engine (Specs)

- Four primary workflows: Application, Processing and Underwriting, Closing, Post-Closing.
- Conditional logic by program, property, transaction, and policy.
- SLA timers, escalations, and exception queues with audit trails.

### 4. Automation System (Specifications)

- Email and SMS automations with 26+ templates and AI personalization.
- Task automations across 24 types with dependency graphs.
- Webhook connectors to external services and compliance logging.
- Agentic orchestration for follow-ups, third-party orders, and status updates.

### 5. AI-Powered CRM Module

Capabilities
- Lead management: capture, enrichment, scoring, and routing to owners.
- Agentic communication: automated sequences and suggested replies.
- Marketing automation: campaigns, segments, journeys, and A/B testing.
- Social and brand: account connections, content calendar, generation, and publishing.
- Attribution and analytics: multi-touch models and ROI by campaign and channel.

Features
- Lead scoring using engagement, fit signals, and response propensities.
- Content generation aligned with brand voice and compliance guardrails.
- Social listening and sentiment analysis to inform outreach and product.
- Journey builder with event triggers and dynamic branching.
- Unified conversation history across email, SMS, chat, voice, and social.

### 6. AI Decisioning and Underwriting

- Scorecards and ensembles for credit risk and affordability.
- Explainable outcomes with reason codes and confidence bands.
- Human-in-the-loop controls for exceptions and overrides.
- Continuous learning with labeled feedback and retraining windows.

### 7. Omnichannel Communications (Specs)

- Unified outbox with rate limits, throttling, and deliverability monitoring.
- Sequencing engine with pause, resume, skip rules, and SLA-aware sends.
- Templates and snippets with token replacement and AI rewriting.

## Database Schema (Specifications)

### Core Tables (22 total, 240+ fields)

#### Primary Entities (Specs)

1. users
2. user_roles
3. loan_applications
4. borrowers
5. borrower_background
6. business_entities
7. properties

#### Supporting Entities (Specs)

8. loan_programs
9. documents
10. workflow_steps
11. loan_workflow_status
12. automations
13. tasks
14. communications

#### AI and CRM Tables (Specs)

15. ai_models
16. ai_decisions
17. ai_features
18. ai_feedback
19. crm_leads
20. crm_contacts
21. crm_campaigns
22. crm_segments
23. comms_messages
24. social_accounts
25. content_assets

## Loan Programs

### Commercial/Residential Real Estate Programs

- Bridge Loan
- Commercial
- Commercial Bridge
- Commercial Value Add
- Commercial Land
- Commercial New Construction
- Conventional Financing
- Fix and Flip
- Joint Venture Rehab
- Land
- New Construction
- Non-QM
- 1003 Loan Application
- Second Lien Trust Deed
- Line of Credit
- Rental Loan
- SBA 504
- Transactional Funding

### Business Funding Programs

- Accounts Receivable
- Asset Based Line of Credit
- Equipment
- Franchise Financing
- Funding Assessment
- Grants
- Merchant Cash Advance
- Mergers and Business Acquisitions
- Micro Loans
- Purchase Order Financing
- SBA 7a
- Term Loan Working Capital
- Unsecured Line of Credit

## Status Management

### Primary Loan Statuses

1. Lead
2. Application Started
3. Completed App
4. PreApproved
5. Processing
6. Underwriting
7. Clear to Close
8. Closed Loan
9. Servicing
10. Active Draws
11. Archived

### Sub-Status Categories

- Lead Management
- Application
- Processing
- Underwriting
- Servicing

### AI Review Sub-Statuses

- AI Screening
- Needs Human Review
- Conditions Issued
- Low Confidence
- Adverse Action Pending
- Override Requested
- Override Approved

## Security and Compliance

### Data Protection

- Encryption at rest and in transit with TLS 1.3 and KMS-backed keys.
- Field-level encryption and tokenization for PII and sensitive values.
- Access patterns enforced via RBAC and data masking in views.

### Regulatory Compliance

- TRID, HMDA reporting, and document retention requirements.
- Privacy compliance readiness including CCPA and GDPR.
- Adverse action workflows with standardized reason codes.

### Model Risk Management

- Documentation for models, data lineage, and approval records.
- Bias and impact tests with periodic attestations.
- Monitoring for drift, performance, and override rates.

## Integration Capabilities

### Third-Party Systems

- Credit bureaus, KYC/AML providers, bank-linking, AVM, title, AMCs.
- Email/SMS providers, telephony, chat, and social platforms.
- CRM and marketing systems interoperability.
- Loan servicers and payment processors for post-closing.

### API Architecture (Specifications)

- RESTful APIs, OAuth 2.0, and rate limiting.
- Webhooks for event-driven integrations with retries and signatures.
- Well-documented OpenAPI specs and SDKs.

## Performance Requirements

### Scalability Targets

- 500+ concurrent users, 10,000+ active loans.
- Sub-2-second response times for standard operations.
- 99.9 percent availability and 15-minute RPO.

### System Requirements (Specifications)

- Latest versions of major browsers and responsive mobile experience.

### AI SLOs

- Decision latency target: p95 under 800 ms for online scoring.
- Explanation fetch target: p95 under 1.5 s.
- Comms send queue drain within 60 s under typical peak loads.

## Implementation Roadmap (Specifications)

### Phase 1: Core System

- Core LOS workflows, document intake, and basic automations.
- Foundational AI setup with baseline scorecards and explainability.
- CRM entities, lead capture, and simple sequences.

### Phase 2: Advanced Features

- Full underwriting pipeline, human-in-the-loop, and override flows.
- Omnichannel communications and conversation unification.
- Marketing automation with segments, journeys, and attribution.

### Phase 3: AI CRM and Scale

- Content engine, social publishing, listening, and sentiment.
- Model governance, drift monitoring, and shadow deployments.
- Performance scaling with GPU model serving and canary rollouts.

## Support and Maintenance

### Training and Documentation

- Role-based training, runbooks, prompt libraries, and policy guides.

### Ongoing Support

- Help desk, incident response, SLAs, and regular release notes.

### Model Lifecycle Support

- Scheduled reviews, retraining windows, A/B testing, and rollback paths.
- Compliance attestations and audit packages for regulators and partners.

--- 

This document can be saved as clarifi-master-prd.md and used as an exportable artifact.

Sources


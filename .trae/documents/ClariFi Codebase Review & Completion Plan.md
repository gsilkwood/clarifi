## Verification Summary (Per-File Review)

* Backend

  * `src/index.ts`: Routes registered for `/api/health`, `/api/auth`, `/api/loans`, `/api/documents` (backend/src/index.ts:26-29). No `/api/ai`, `/api/crm`, `/api/comms` yet.

  * Loans

    * Controller: status transition returns updated loan; no automation trigger (`backend/src/controllers/loanController.ts:150-156`).

    * Service: valid transition matrix and audit logs present (`backend/src/services/loanService.ts:230-271,292-305`).

  * Documents

    * Routes & Multer: local uploads directory, 10MB limit (`backend/src/routes/documents.ts:10-36`).

    * Controller: expects `DOCUMENT_TYPE_NOT_FOUND`, but service never validates types (`backend/src/controllers/documentController.ts:77-82`).

    * Service: local disk storage and no `DocumentType` validation (`backend/src/services/documentService.ts:6,98-114,120-137`). Download path maps to local file system (`backend/src/services/documentService.ts:166-176`).

  * Workflow/Automation

    * Rules & helpers implemented (`backend/src/services/workflowService.ts:21-120,192-206`). Emails/notifications only logged, not dispatched (`backend/src/services/workflowService.ts:236-244`).

    * Admin controller endpoints present (`backend/src/controllers/workflowController.ts:98-110,122-141`), but not registered in app router.

  * Email & Notifications

    * EmailService: 26 templates; provider integration TODO (`backend/src/services/emailService.ts:381`).

    * NotificationService: in-memory notifications; TODO for persistence and unread count (`backend/src/services/notificationService.ts:29,92-101`).

  * Auth & Security

    * Auth flows implemented; JWT default secret present (`backend/src/services/jwtService.ts:4`).

  * Database

    * Prisma defines 14 core tables; AI/CRM/comms tables from PRD are not present.

  * Health

    * Basic `/api/health` only (`backend/src/routes/health.ts:5-11`).

* Frontend

  * Loan Application: Step 6 has TODO to submit (`frontend/app/apply/page.tsx:41`).

  * Dashboards

    * Admin (`frontend/app/dashboard/admin/page.tsx:46`), Loan Officer (`frontend/app/dashboard/loan-officer/page.tsx:45-57`), Branch Manager (`frontend/app/dashboard/branch-manager/page.tsx:45-69`), Broker (`frontend/app/dashboard/broker/page.tsx:37-53`), Borrower (`frontend/app/dashboard/borrower/page.tsx:38-56`) fetch loans only; no CRM/analytics views.

  * Status Transition uses hardcoded matrix (`frontend/components/LoanStatusTransition.tsx:12-24`), not server-driven.

  * Auth hook/store/API: present and consistent (`frontend/hooks/useAuth.ts:14-24`, `frontend/stores/authStore.ts:24-37`, `frontend/lib/api.ts:13-21`).

## LendingWise Feature Guide Alignment

* Treat LendingWise guide (`LENDINGWISE FEATURE GUIDE AND API LINKS.md`) as blueprint; introduce:

  * Conditional required documents by program, status, property, entity, credit score (sections 270–286).

  * Workflow automation triggers for status age, sub-status, and step completion (sections 316–326).

  * Customizable loan guidelines to gate inputs and issue warnings (sections 296–306).

  * Pipeline views, reports, drip campaigns, centralized storage, e-sign templates.

* Map features to ClariFi modules with our own endpoints/naming; do not copy URIs verbatim.

## Automated Underwriting Engine (AUE) – Detailed Plan

* Goals

  * Evaluate borrower application and initial documents; issue conditional approvals with explicit stipulations.

  * If the selected program fails, suggest alternative eligible programs.

* Architecture

  * Service: `UnderwritingService` with pipeline stages: ingestion → feature engineering → scoring → decision → stipulations → alternatives → explanation.

  * Schema: add `ai_models`, `ai_decisions`, `ai_features`, `ai_feedback` (per PRD 591–720) plus `underwriting_conditions` table to store generated conditions.

  * Policy Graph: per-program eligibility rules (LTV, DTI, FICO, income, property, loan amount bounds); YAML/JSON policy artifacts versioned and testable.

  * Scorecards: rule-based baseline (deterministic bands) with optional ML scoring later; ensure explainability with standard reason codes.

* Endpoints

  * `POST /api/ai/scorecards/:loan_id/evaluate` → returns outcome, score, reasons, required conditions.

  * `GET /api/ai/scorecards/:loan_id/explain` → returns explanation metadata.

  * `POST /api/ai/underwriting/:loan_id/decision` → persists decision and triggers workflow.

  * `POST /api/ai/underwriting/:loan_id/override` → logs human override.

* Integration

  * Workflow: auto-transition `COMPLETED_APP → PRE_APPROVED` when conditions met; else `MORE_INFO_NEEDED` with stipulations.

  * Documents: generate required docs checklist based on conditions; enqueue emails via templates (e.g., `DOCUMENT_REQUEST`).

  * Dashboards: show decision outcome, confidence, and conditions on officer/underwriter views.

* Alternative Program Matching

  * Implement comparator: evaluate all active `LoanProgram` configs; rank by fit; return suggestions.

* Open-Source Module Evaluation

  * Review `https://github.com/gsilkwood/agentic-los` for reusable AUE components; if viable, integrate as a module via adapter interfaces (scoring, policy evaluation, conditions generation), ensuring clean boundaries and consistent data contracts.

  * Survey additional OSS options (rules engines: JSONLogic, Open Policy Agent for ABAC/policies; light ML scorecards with scikit-learn) and determine fit.

## Completion Tasks (Adjusted)

### Phase A: End-to-End LOS Flow

* Wire status transitions to automation: call `WorkflowService.processWorkflowAutomation()` after `loanService.transitionLoanStatus` returns (`backend/src/controllers/loanController.ts`). Register admin workflow routes.

* Implement `POST /api/loans/applications` to accept 6-step payload; update frontend submit.

* Add `DocumentType` validation and required-docs mapping per status/program.

* Introduce pluggable storage adapters (`local | s3`) and env-based config.

### Phase B: Underwriting Engine

* Add AI/underwriting schema tables and migrations; define program policy artifacts.

* Implement AUE endpoints and baseline scoring; persist decisions and conditions; integrate with workflow and notifications.

* Alternative program suggestions endpoint and UI surface.

### Phase C: CRM Foundations

* Create CRM tables (`crm_leads`, `crm_contacts`, `crm_segments`, `crm_campaigns`, `comms_messages`, `social_accounts`, `content_assets`); implement minimal endpoints and dashboard views.

### Phase D: Comms Delivery

* Email provider adapter (SendGrid/AWS SES); Notification persistence and delivery (Redis + worker). Replace console logging with dispatch.

### Phase E: Observability & Performance

* Prometheus metrics and expanded `/health` checks; Redis cache for hot reads; indexes for dashboard queries.

### Phase F: Security & Compliance

* Enforce env JWT secret; PII encryption/tokenization for SSN; rate limiting; audit enrichment.

### Phase G: Reporting & Admin

* Reporting endpoints: pipeline, time-in-stage, override/adverse actions; connect dashboards.

### Phase H: Tests & Seed

* Unit/integration tests for services/controllers/AUE; seed demo data; target coverage per PRD.

## Notes

* All “complete” claims have been verified; gaps identified above will be addressed. We will adhere to LendingWise blueprint while using ClariFi’s own endpoints and architecture.

* After approval, implementation will proceed in the order above, starting with LOS wiring and AUE.


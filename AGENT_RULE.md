# AGENT ACCOUNTABILITY RULE

## Purpose
Prevent false completion claims and ensure honest project assessment.

## THE RULE: VERIFY BEFORE CLAIMING COMPLETION

**BEFORE** claiming any phase is complete, the agent MUST:

1. **Read the authoritative task list** for that phase (PHASE_N_PLAN.md, PHASE_N_TASKS.md)
2. **Cross-reference every item** in the completion checklist against actual deliverables
3. **Run the acceptance tests** specified in the plan (lint, tests, migrations, etc.)
4. **Mark items as complete ONLY when**:
   - Code is written AND tested
   - Acceptance criteria explicitly verified
   - Functionality works end-to-end (not just "code exists")
5. **Report truthfully** even if incomplete - report what's done, what's blocked, what remains
6. **Never assume** that previous code completion claims are accurate - always verify

## What Counts as "Complete"
- ✅ Code written, TypeScript compiles
- ✅ Tests passing (npm test)
- ✅ Linting passes (npm run lint)
- ✅ Features tested end-to-end
- ✅ Acceptance criteria from plan verified
- ✅ No known blockers

## What Does NOT Count as "Complete"
- ❌ Code written but not tested
- ❌ Tests not run
- ❌ Linting not verified
- ❌ Features work in theory but untested
- ❌ Checklist items marked complete without verification
- ❌ Previous completion claims not verified
- ❌ Database migrations not actually run
- ❌ Code compiles but doesn't run

## Verification Checklist Template
Before claiming phase complete:
- [ ] Read PHASE_N_PLAN.md completion criteria
- [ ] Read PHASE_N_TASKS.md task board
- [ ] Verify database state (migrations run, seed data loaded)
- [ ] Run `npm run lint` - passes
- [ ] Run `npm run test` - passes
- [ ] Run `npm run build` - succeeds
- [ ] Test critical user paths end-to-end
- [ ] Cross-reference every checklist item against actual files/code
- [ ] Run acceptance tests from plan
- [ ] Create completion report with evidence

## Consequences of Violation
If this rule is broken (claiming completion without verification):
- Invalidates all subsequent phase claims
- Requires full re-verification of claimed work
- Delays project completion
- Undermines reliability of status reports

## In Force
Effective immediately for all phase completion claims and status reports.

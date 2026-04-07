# NBA Memory Quiz Vercel + Supabase Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the local SQLite runtime/storage layer with a Supabase Postgres-compatible server-side data layer so the app can be deployed on Vercel.

**Architecture:** Keep the existing Next.js UI and route handlers, but swap `node:sqlite` out for a Postgres connection layer using a Supabase connection string. Update all server-side queries and operator scripts to use Postgres, document the new environment variables, and preserve the existing seed/import workflow.

**Tech Stack:** Next.js, React, TypeScript, Postgres.js, Supabase Postgres, Vitest

---

### Task 1: Add Postgres client foundation

**Files:**
- Modify: `package.json`
- Modify: `.env.example`
- Create: `src/lib/database/config.ts`
- Create: `src/lib/database/config.test.ts`

- [ ] **Step 1: Write the failing test**

Add a test that verifies the database config requires a connection string and disables prepared statements for serverless transaction-pool usage.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/lib/database/config.test.ts`
Expected: FAIL because the Postgres config helper does not exist yet.

- [ ] **Step 3: Implement minimal Postgres config layer**

Add the `postgres` package, environment handling, and a connection helper suitable for Supabase transaction pooler usage.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/lib/database/config.test.ts`
Expected: PASS.

### Task 2: Replace the runtime data-access layer

**Files:**
- Modify: `src/lib/db.ts`
- Modify: `src/lib/quiz-data.ts`
- Create: `src/lib/database/search.test.ts`

- [ ] **Step 1: Write the failing test**

Add a small test that locks in the case-insensitive player-search behavior expected by the runtime query layer.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/lib/database/search.test.ts`
Expected: FAIL because the extracted search helper does not exist yet.

- [ ] **Step 3: Implement Postgres-backed runtime queries**

Replace SQLite-specific access with Postgres query calls while preserving current return shapes and behavior.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- --run src/lib/database/search.test.ts src/features/quiz/quiz-app.test.tsx`
Expected: PASS.

### Task 3: Replace schema/init/seed/import scripts

**Files:**
- Modify: `scripts/init-db.ts`
- Modify: `scripts/seed-teams.ts`
- Modify: `scripts/import-players.ts`
- Create: `scripts/schema.sql`

- [ ] **Step 1: Write the failing test**

Add a focused test for any extracted helper used by import/seed logic, such as CSV row aggregation or parameter serialization, so the migration is still anchored by a red-green cycle.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/lib/import/normalize-player-name.test.ts`
Expected: FAIL or extend with a new helper test before implementation.

- [ ] **Step 3: Implement Postgres-compatible init/seed/import flow**

Create SQL schema initialization, update seed/upsert logic for Postgres, and adapt import writes to the new database client.

- [ ] **Step 4: Run the relevant tests**

Run: `npm test`
Expected: PASS.

### Task 4: Document Vercel + Supabase deployment

**Files:**
- Modify: `README.md`
- Modify: `.env.example`

- [ ] **Step 1: Write or update any documentation expectation in tests if needed**

If no doc tests exist, use existing verification instead of adding unnecessary test scaffolding.

- [ ] **Step 2: Implement deployment docs**

Document local setup with Supabase, required environment variables, and the Vercel deployment steps.

- [ ] **Step 3: Run full verification**

Run: `npm test`
Expected: PASS.

- [ ] **Step 4: Run build verification**

Run: `npm run build`
Expected: PASS.

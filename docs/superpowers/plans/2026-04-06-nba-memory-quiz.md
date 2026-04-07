# NBA Memory Quiz Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a publishable multi-user NBA memory quiz web app with age capture, team-by-team player selection, public results filtering, and historical player/stat comparison.

**Architecture:** Use a single `Next.js` application with App Router for UI and API routes, `PostgreSQL` for centralized persistence, and `Prisma` for schema and queries. Seed/import scripts load team metadata, player history, and franchise legend comparisons into the database so runtime requests stay fast and deterministic.

**Tech Stack:** Next.js, React, TypeScript, PostgreSQL, Prisma, Vitest, Testing Library, Playwright, Tailwind CSS

---

### Task 1: Scaffold the application foundation

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Create: `public/`
- Create: `vitest.config.ts`
- Create: `playwright.config.ts`

- [ ] **Step 1: Write the failing smoke test for the home page shell**

Create a test that renders the landing page component and expects the two primary actions (`Aloita visa`, `Katso tulokset`) to be visible.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/home/home-page.test.tsx`
Expected: FAIL because the component and/or test runner are not set up yet.

- [ ] **Step 3: Scaffold the Next.js app and minimal home page**

Add the application shell, global styles, and a minimal landing page that satisfies the smoke test.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/home/home-page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `chore: scaffold next app foundation`

### Task 2: Define domain constants and team order

**Files:**
- Create: `src/data/teams.ts`
- Create: `src/lib/age-bands.ts`
- Create: `src/features/quiz/order.test.ts`

- [ ] **Step 1: Write the failing test for team ordering**

Add a test that verifies all 30 teams appear in the required east-then-west alphabetical order.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/quiz/order.test.ts`
Expected: FAIL because the constants do not exist yet.

- [ ] **Step 3: Implement the team metadata and age-band helpers**

Create typed team metadata with conference, slug, display order, and placeholder logo references. Add reusable age band logic for results queries.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/quiz/order.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `feat: add team ordering and age bands`

### Task 3: Add database schema and Prisma client

**Files:**
- Create: `prisma/schema.prisma`
- Create: `src/lib/db.ts`
- Create: `.env.example`
- Create: `src/features/results/queries.test.ts`

- [ ] **Step 1: Write the failing test for aggregate result query shapes**

Add a test that describes the expected top-five result output and age filtering shape.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/results/queries.test.ts`
Expected: FAIL because no data access layer exists yet.

- [ ] **Step 3: Implement Prisma schema and database client**

Define models for teams, players, player-team associations, franchise legends, submissions, and answers. Add a shared Prisma client module.

- [ ] **Step 4: Run the test to verify it still fails for the next missing layer**

Run: `npm test -- --run src/features/results/queries.test.ts`
Expected: FAIL now because query functions are still unimplemented, proving the schema layer is in place.

- [ ] **Step 5: Commit**

Commit message: `feat: add prisma schema for quiz data`

### Task 4: Build seed/import pipeline

**Files:**
- Create: `scripts/seed-teams.ts`
- Create: `scripts/import-players.ts`
- Create: `src/lib/import/normalize-player-name.ts`
- Create: `src/lib/import/normalize-player-name.test.ts`
- Create: `src/data/franchise-legends.ts`

- [ ] **Step 1: Write the failing normalization test**

Verify player names normalize consistently for search and deduplication.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/lib/import/normalize-player-name.test.ts`
Expected: FAIL because the helper does not exist yet.

- [ ] **Step 3: Implement import helpers and scripts**

Create import utilities for teams, franchise legends, and player source rows. Make player import resilient to incomplete source rows and produce structured warnings.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/lib/import/normalize-player-name.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `feat: add player import pipeline`

### Task 5: Create quiz session APIs

**Files:**
- Create: `app/api/quiz/session/route.ts`
- Create: `app/api/quiz/session/[submissionId]/answer/route.ts`
- Create: `src/features/quiz/session.ts`
- Create: `src/features/quiz/session.test.ts`

- [ ] **Step 1: Write the failing test for creating a submission and saving answers**

Describe expected behavior for creating an anonymous submission with age and adding one answer per team.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/quiz/session.test.ts`
Expected: FAIL because session logic is missing.

- [ ] **Step 3: Implement session service and route handlers**

Add server-side validation for age, team identity, and player-team membership before persisting answers.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/quiz/session.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `feat: add quiz submission api`

### Task 6: Create team-scoped autocomplete API

**Files:**
- Create: `app/api/teams/[teamSlug]/players/route.ts`
- Create: `src/features/players/search.ts`
- Create: `src/features/players/search.test.ts`

- [ ] **Step 1: Write the failing test for team-scoped autocomplete**

Verify the search only returns players who have played for the selected team and respects query matching.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/players/search.test.ts`
Expected: FAIL because search logic is not implemented.

- [ ] **Step 3: Implement search service and route**

Add normalized matching and bounded result counts for autocomplete.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/players/search.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `feat: add team player autocomplete`

### Task 7: Build the landing page and results entry point

**Files:**
- Modify: `app/page.tsx`
- Create: `src/features/home/home-page.tsx`
- Create: `src/features/home/home-page.test.tsx`

- [ ] **Step 1: Write the failing test for landing page content**

Expect the story-led hero copy, start action, and results action to render.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/home/home-page.test.tsx`
Expected: FAIL until the real page exists.

- [ ] **Step 3: Implement the landing page**

Build the sports-themed hero and team/results entry points using the approved direction.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/home/home-page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `feat: add landing page`

### Task 8: Build the quiz flow UI

**Files:**
- Create: `app/quiz/page.tsx`
- Create: `app/quiz/[teamSlug]/page.tsx`
- Create: `src/features/quiz/age-form.tsx`
- Create: `src/features/quiz/team-step.tsx`
- Create: `src/features/quiz/team-step.test.tsx`

- [ ] **Step 1: Write the failing test for a team step**

Verify the page shows the team name, progress, autocomplete input, and next action.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/quiz/team-step.test.tsx`
Expected: FAIL because the components are missing.

- [ ] **Step 3: Implement the age page and team-by-team flow**

Create the age capture form, route transition logic, and team step UI with logo, autocomplete suggestions, and persistence to the submission API.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/quiz/team-step.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `feat: add quiz flow ui`

### Task 9: Build the personal results page

**Files:**
- Create: `app/results/[submissionId]/page.tsx`
- Create: `src/features/results/personal-results.tsx`
- Create: `src/features/results/personal-results.test.tsx`
- Create: `src/features/results/comparison.ts`

- [ ] **Step 1: Write the failing test for personal result comparison cards**

Expect the selected player and franchise legend metrics to both render for a team.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/results/personal-results.test.tsx`
Expected: FAIL because the result components and comparison mapping are missing.

- [ ] **Step 3: Implement personal results rendering**

Create result cards that show the participant's pick, core stats, and a neutral franchise legend comparison.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/results/personal-results.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `feat: add personal results view`

### Task 10: Build the public results page and filtering

**Files:**
- Create: `app/results/page.tsx`
- Create: `src/features/results/public-results.tsx`
- Modify: `src/features/results/queries.test.ts`
- Create: `src/features/results/public-results.test.tsx`

- [ ] **Step 1: Write the failing UI test for team and age filters**

Verify that the page can render filtered top-five results by team and age band.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/results/public-results.test.tsx`
Expected: FAIL because the UI and query wiring do not exist yet.

- [ ] **Step 3: Implement public result queries and page**

Add filter controls, top-five display, and reusable query functions for aggregate views.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/results/public-results.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `feat: add public results filters`

### Task 11: Add end-to-end coverage and developer docs

**Files:**
- Create: `tests/e2e/quiz-flow.spec.ts`
- Create: `README.md`
- Create: `docs/data-sources.md`

- [ ] **Step 1: Write the failing end-to-end test**

Describe the primary happy path from landing page to completed results.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm exec playwright test tests/e2e/quiz-flow.spec.ts`
Expected: FAIL because the app and test fixtures are incomplete.

- [ ] **Step 3: Implement remaining wiring and documentation**

Add any missing glue, local setup instructions, seed/import instructions, and source documentation.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm exec playwright test tests/e2e/quiz-flow.spec.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `docs: add setup and testing guide`

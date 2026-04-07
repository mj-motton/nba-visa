# NBA Memory Quiz Visual Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refresh the full app UI with a modern premium sports-media look and replace placeholder team badges with real NBA logos from an open source package.

**Architecture:** Keep the current routes and data flow intact, but move presentation into a shared design system built around global CSS tokens, `next/font`, and reusable UI components. Use an open source logo package for consistent SVG logos while preserving local rendering and stable sizing across landing, quiz, and results pages.

**Tech Stack:** Next.js, React, TypeScript, next/font, CSS, Vitest, react-nba-logos

---

### Task 1: Add logo and typography foundations

**Files:**
- Modify: `package.json`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Test: `src/features/teams/team-badge.test.tsx`

- [ ] **Step 1: Write the failing test**

Assert that the team logo component renders an accessible logo element for a known team abbreviation.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/teams/team-badge.test.tsx`
Expected: FAIL because the current placeholder badge does not expose the expected logo structure.

- [ ] **Step 3: Implement typography and logo foundations**

Install the open source logo package, wire in premium sports-media fonts with `next/font`, and update global tokens for the refreshed design system.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/teams/team-badge.test.tsx`
Expected: PASS.

### Task 2: Replace the placeholder badge with a reusable team logo card

**Files:**
- Modify: `src/features/teams/team-badge.tsx`
- Modify: `src/lib/quiz-data.ts`

- [ ] **Step 1: Write the failing test**

Extend the logo test to cover real logo rendering and team-name accessibility.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/teams/team-badge.test.tsx`
Expected: FAIL because the placeholder implementation is still present.

- [ ] **Step 3: Implement the new team logo component**

Render actual NBA logos from the open source package with a styled shell and fallback behavior.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/teams/team-badge.test.tsx`
Expected: PASS.

### Task 3: Refresh the landing page

**Files:**
- Modify: `src/features/home/home-page.tsx`
- Modify: `src/features/home/home-page.test.tsx`

- [ ] **Step 1: Write the failing test**

Add expectations for the premium hero content while keeping the existing CTAs.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/home/home-page.test.tsx`
Expected: FAIL until the new hero structure is implemented.

- [ ] **Step 3: Implement the landing-page redesign**

Create the upgraded hero, supporting highlights, and stronger CTA presentation.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- --run src/features/home/home-page.test.tsx`
Expected: PASS.

### Task 4: Refresh the quiz and results screens

**Files:**
- Modify: `src/features/quiz/quiz-app.tsx`
- Modify: `app/results/page.tsx`
- Modify: `app/results/[submissionId]/page.tsx`

- [ ] **Step 1: Reuse existing tests as the safety net**

Keep current test coverage green while performing the UI refactor.

- [ ] **Step 2: Implement the refreshed layouts**

Upgrade cards, spacing, filters, typography, progress, and selection states so all major screens share the new visual system.

- [ ] **Step 3: Run full verification**

Run: `npm test`
Expected: PASS.

- [ ] **Step 4: Run build verification**

Run: `npm run build`
Expected: PASS.

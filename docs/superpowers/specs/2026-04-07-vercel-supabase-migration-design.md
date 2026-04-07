# NBA Memory Quiz Vercel + Supabase Migration Design

## Overview

This design migrates the NBA Memory Quiz from a local SQLite-backed deployment model to a Vercel-compatible architecture using Supabase Postgres. The application should keep the current Next.js structure, routes, and user-facing behavior, while replacing the local filesystem database dependency with a hosted relational database.

The main reason for the migration is deployment compatibility. The current app stores data in a local SQLite file via Node's built-in sqlite module. That works locally, but it is not suitable for Vercel's serverless runtime model. Supabase Postgres provides a hosted database that can be used safely from Vercel while preserving the current product behavior.

## Goals

- Make the app deployable on Vercel
- Replace local SQLite persistence with Supabase Postgres
- Preserve current quiz, results, and import behavior
- Keep the existing Next.js route structure whenever possible
- Minimize frontend changes during the migration

## Non-Goals

- No auth or user-account system added in this migration
- No product redesign tied to the database migration
- No switch to a fully client-side Supabase architecture
- No unnecessary feature work outside deployment compatibility

## Chosen Direction

Selected approach: **Option 1**

- Keep the current app structure
- Use Supabase Postgres as the database
- Use a server-side SQL/data-access layer from the Next.js app
- Update import and seed scripts to write to Supabase

This approach keeps the migration focused on deployment compatibility rather than rewriting the entire application around Supabase client patterns.

## Architecture

### Application Layer

The current Next.js app remains the main application. Existing route handlers continue to serve quiz creation, answer submission, player search, and results views.

The frontend should not need a large rewrite. Instead, the server-side data layer becomes responsible for talking to Supabase Postgres instead of local SQLite.

### Database Layer

The current local database module in `src/lib/db.ts` should be replaced with a Postgres-compatible connection layer using environment-based configuration.

The data-access logic in `src/lib/quiz-data.ts` should remain conceptually the same:

- fetch ordered teams
- search players within a team
- create quiz submission
- save answer
- fetch personal results
- fetch public aggregate results

The SQL and connection implementation will change, but the responsibilities should remain stable.

## Database Schema

Supabase Postgres should contain the same core tables already represented in the local schema:

- `teams`
- `players`
- `franchise_player_stats`
- `franchise_legends`
- `quiz_submissions`
- `quiz_answers`

The migration should preserve the current meaning of the data model:

- team order for the quiz
- historical team-player associations
- franchise legend mapping
- anonymous submissions with age bands
- one answer per team per submission

## SQL Compatibility Changes

The migration needs careful review of SQL differences between SQLite and Postgres.

Likely areas to update:

- `ON CONFLICT` syntax assumptions
- timestamp handling
- id generation strategy
- `LIKE` versus case-insensitive search behavior
- boolean/nullable handling
- parameter placeholders and client API conventions

The key requirement is that runtime behavior stays the same even if the SQL implementation changes under the hood.

## Import and Seed Pipeline

The project already has scripts for:

- schema/database initialization
- team seeding
- historical player import

These scripts should be adapted so they populate Supabase Postgres instead of the local SQLite file.

The migration should preserve the current operator workflow:

- initialize schema
- seed teams
- import historical player data

Where useful, scripts can be consolidated or renamed, but they should remain straightforward to run locally before deployment.

## Environment Configuration

The app will need environment variables for Supabase/Postgres access.

At minimum, the migration should document and support:

- database connection string for server-side SQL access
- any Supabase project URL or keys only if they are needed by tooling

The runtime app should avoid requiring client-side Supabase credentials unless they are actually necessary.

## Vercel Compatibility

After migration, the app should be deployable on Vercel with:

- Next.js app hosted on Vercel
- Supabase Postgres as the external database
- environment variables configured in the Vercel dashboard

The app must no longer depend on writing local persistent files at runtime.

## Testing and Verification

The migration should be verified with:

- existing automated tests updated as needed
- full type-check passing
- production build passing
- manual verification of:
  - landing page
  - quiz start and age capture
  - team player autocomplete
  - answer submission
  - personal results page
  - public results page with filters

## Rollout Strategy

Recommended order:

1. Replace database connection layer
2. Update `quiz-data.ts` queries for Postgres
3. Update initialization/seed/import scripts
4. Add environment documentation for local + Vercel use
5. Verify locally against Supabase
6. Deploy to Vercel

This order minimizes the risk of partially migrated runtime behavior.

## Resolved Decisions

- Deployment target: Vercel
- Database provider: Supabase Postgres
- Migration strategy: keep current Next.js structure and move server-side persistence to hosted Postgres
- Frontend scope: minimal necessary change
- Import strategy: preserve current seed/import flow, adapted for Supabase

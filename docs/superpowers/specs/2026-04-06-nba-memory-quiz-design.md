# NBA Memory Quiz Design

## Overview

This project is a browser-based, multi-user NBA memory quiz application. The experience asks a participant's age first, then walks through all 30 NBA teams one at a time in a fixed order: Eastern Conference teams alphabetically, followed by Western Conference teams alphabetically. For each team, the participant enters the first player who comes to mind, with autocomplete suggestions limited to players who have played for that specific franchise at any point in its history.

The application also includes a public results experience. Users can review aggregate results from all quiz submissions, filter those results by team and age grouping, and inspect the top five most common answers per team. After an individual quiz is completed, the app presents the selected players with core information, key statistics, and a neutral comparison against the most significant player in each franchise's history.

## Goals

- Make the quiz fast and intuitive for casual users with no login required.
- Use trustworthy historical player data to power team-specific autocomplete and player result cards.
- Support centralized storage so many users can submit answers from different devices.
- Provide useful aggregate insights, especially top-five answers per team and age-based filtering.
- Keep the first version publishable without requiring live third-party data syncing.

## Non-Goals

- User accounts, login, profiles, or saved personal history.
- Real-time synchronization from external data providers.
- Editorial ranking workflows for manually curating every result shown in the UI.
- Advanced analytics beyond team-level popularity, age segmentation, and player/franchise comparison.

## Product Experience

### Landing Page

The home page offers two clear actions:

- `Aloita visa`
- `Katso tulokset`

The page should feel polished and sports-oriented rather than form-like. It introduces the quiz concept, explains that answers are collected across all NBA teams, and highlights that results can later be explored by team and age group.

### Quiz Flow

The quiz starts with an age question. After that, the participant is taken through the teams in this exact order:

#### East, alphabetical

1. Atlanta Hawks
2. Boston Celtics
3. Brooklyn Nets
4. Charlotte Hornets
5. Chicago Bulls
6. Cleveland Cavaliers
7. Detroit Pistons
8. Indiana Pacers
9. Miami Heat
10. Milwaukee Bucks
11. New York Knicks
12. Orlando Magic
13. Philadelphia 76ers
14. Toronto Raptors
15. Washington Wizards

#### West, alphabetical

1. Dallas Mavericks
2. Denver Nuggets
3. Golden State Warriors
4. Houston Rockets
5. LA Clippers
6. Los Angeles Lakers
7. Memphis Grizzlies
8. Minnesota Timberwolves
9. New Orleans Pelicans
10. Oklahoma City Thunder
11. Phoenix Suns
12. Portland Trail Blazers
13. Sacramento Kings
14. San Antonio Spurs
15. Utah Jazz

Each team step includes:

- Team name
- Team logo
- Progress indicator
- Text input with autocomplete suggestions
- Suggestions limited to players historically associated with that franchise

The user can only submit one player per team. The UI should strongly guide valid selections from the known player list rather than allowing arbitrary free text.

### Individual Results

After completing all teams, the user sees:

- Their selected player for each team
- Basic player identity details such as name, primary positions, active years, and notable franchise association
- Key statistical summary suitable for broad audiences
- A side-by-side comparison against the franchise's most significant player

The tone of the comparison must remain neutral. The app should avoid editorial language like "better" or "worse" and instead present measurable differences such as points, rebounds, assists, accolades, or franchise-specific standing.

### Public Results

The results view is accessible directly from the home page. Users can:

- Browse all teams
- Filter results by a selected team
- Filter results by age grouping
- See the top five most common player selections for each team

The team filter must work both from the dedicated results page and directly from the home page entry point. The first version should prioritize clarity and speed over highly complex dashboards.

## Data Model

The first version uses pre-imported historical data rather than live upstream synchronization. The application should store at least the following entities:

### Team

- Official franchise name
- Conference
- Display order
- Logo asset reference
- Stable slug

### Player

- Canonical full name
- Search-friendly normalized name
- Basketball Reference or equivalent source identifier
- Biographical basics when available
- Core career statistics used in result cards

### Player-Team Association

- Player reference
- Team reference
- Seasons or era metadata when available

This table powers autocomplete eligibility by team.

### Franchise Legend

- Team reference
- Player reference
- Documented rationale or criteria snapshot

This allows a transparent and repeatable comparison target per franchise.

### Quiz Submission

- Anonymous submission identifier
- Participant age
- Submission timestamp

### Quiz Answer

- Submission reference
- Team reference
- Player reference
- Team order index

## Data Sourcing

Historical player-team membership and player information should be imported from a trustworthy source such as Basketball Reference or another similarly reliable source. The system should not depend on live scraping during end-user requests.

The import process should:

- Fetch or ingest historical franchise player lists
- Normalize player names and source identifiers
- Build team-specific lookup tables for autocomplete
- Store core player statistics needed in the results view
- Populate franchise legend mappings

If some source rows are ambiguous or incomplete, the import pipeline should flag them for manual review rather than silently creating broken records.

## Franchise Legend Comparison

The app needs one neutral comparison target per team. The recommended first-version approach is to maintain an explicit franchise legend table populated during the data import or data curation step. The chosen player can be based on documented franchise-level significance, using a consistent rubric such as a combination of franchise records, awards, longevity, and cultural significance.

The important requirement is transparency and consistency:

- The same comparison target is used for all users of a team
- The app compares statistics rather than making subjective judgments in the UI
- The selection process can be documented for future revision

## Technical Direction

Recommended stack:

- `Next.js` for the web application and server endpoints
- `PostgreSQL` for centralized storage
- `Prisma` for schema management and data access

This stack keeps the first version in a single application while still supporting multi-user submissions, import scripts, and publishable deployment.

## Application Structure

### Frontend

The frontend should include at least:

- Landing page
- Quiz start page with age entry
- Team-by-team quiz route
- Final personal results page
- Public results page with filters

The visual direction should feel intentional and sports-themed. It should present team identity clearly with logos and strong hierarchy.

### Backend

Server-side logic should handle:

- Returning the team list in the correct order
- Returning autocomplete suggestions scoped to one team
- Creating a submission and storing its answers
- Returning individual result summaries
- Returning aggregate top-five results by team
- Applying age-based filters to aggregate queries

### Import Pipeline

The project should include a repeatable import process that loads:

- Team metadata
- Historical player-team associations
- Player details and key statistics
- Franchise legend mappings

The import can be manual or operator-triggered in the first release. It does not need to auto-run on a schedule.

## Age Filtering

The product requirement is to support screening results by participant age. The first version should use configurable age bands rather than freeform numeric filtering in every query. Example bands:

- Under 18
- 18-24
- 25-34
- 35-49
- 50+

The raw age should still be stored so bands can be recalculated later if needed.

## Autocomplete Behavior

Autocomplete is a core feature and must behave predictably:

- Suggestions are limited to the current team's historical players
- Matching should tolerate common capitalization differences
- Name normalization should support fast prefix or substring matching
- The UI should discourage invalid manual entries

If no results are found, the user should see a helpful empty state rather than a broken form.

## Statistical Presentation

The final user-facing results should present a compact set of metrics that non-experts can understand quickly. The first version should favor broadly recognizable numbers and recognitions, such as:

- Points per game
- Rebounds per game
- Assists per game
- Seasons played
- All-Star selections
- Championships, if available

Exact metrics can be adjusted later, but the first version should avoid overwhelming the user with too many advanced analytics.

## Error Handling

The product should handle failures gracefully:

- Missing autocomplete results should not break quiz progression
- Partially missing imported player data should degrade gracefully in result cards
- Aggregate result pages should still render if some team data is incomplete
- Import-time inconsistencies should be logged and reviewable

## Testing Priorities

The implementation plan should cover tests for:

- Team ordering across the full quiz
- Team-scoped autocomplete correctness
- Submission creation and answer persistence
- Public top-five aggregation logic
- Age band filtering
- Final result comparison payloads

## Deployment Assumption

The first release should be designed so it can run locally for development and be deployed later as a standard web app backed by PostgreSQL. No login or external runtime data dependency should be required for end users.

## Open Decisions Resolved

The following decisions are now fixed for the first version:

- Platform: web application
- Usage model: multi-user, centralized storage
- Authentication: none
- Data scope: full historical player data for autocomplete and player result cards
- Data refresh strategy: pre-imported data, no continuous auto-sync
- UX direction: story-led landing page with separate quiz and results entry points


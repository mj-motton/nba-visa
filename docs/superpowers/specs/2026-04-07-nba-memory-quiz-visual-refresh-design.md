# NBA Memory Quiz Visual Refresh Design

## Overview

This design updates the existing NBA Memory Quiz into a more modern, premium-looking product without changing the core quiz flow or data model. The selected direction is a clean premium interface with stronger sports-media typography, better visual hierarchy, and real NBA team logos sourced from an open source-friendly asset set.

The refresh keeps the product structure intact:

- Landing page with `Aloita visa` and `Katso tulokset`
- Age-first quiz flow
- Team-by-team player autocomplete
- Personal results with franchise legend comparison
- Public results with team and age filters

The work focuses on the visual system, shared UI presentation, and logo integration.

## Goals

- Make the app feel like a polished modern product rather than a prototype
- Introduce a stronger sports-oriented visual identity
- Use better typography with a dedicated display font for headings and a modern grotesk for UI text
- Replace placeholder team badges with real team logos
- Unify the visual style across landing, quiz, and results pages

## Non-Goals

- No change to quiz order, scoring, data import, or public-results logic
- No new product features beyond visual improvements and team logos
- No dependency on runtime logo fetching from third-party CDNs

## Visual Direction

### Chosen Style

The chosen direction is **Clean Premium**.

This means:

- bright and modern instead of heavy or overly dark
- strong editorial sports-inspired typography
- clean card layouts with premium spacing and shadow treatment
- restrained but confident use of team colors
- fast readability for long quiz and results sessions

### Typography

The selected typography direction is **sports media style**:

- a strong display font for hero headings, section titles, and large team names
- a clean grotesk sans-serif for UI labels, body text, filters, and autocomplete rows

The font pair should feel modern and sporty, not generic. It should preserve readability on both desktop and mobile while giving the app a more intentional identity.

## Logo Strategy

The app should use real NBA team logos from an open, stable source and store them locally in the project so the UI does not depend on remote image availability.

Recommended implementation:

- download team logo assets into `public/team-logos/`
- reference them by team slug or abbreviation through a shared mapping
- render them with a reusable team logo component

Benefits:

- reliable loading during development and deployment
- faster rendering than remote fetches
- easier styling and consistent sizing
- fewer runtime points of failure

## Application-Wide UI System

The refresh should introduce a shared visual language rather than isolated page tweaks.

### Core system pieces

- shared page shell spacing and max-width rules
- shared card treatments
- shared button styles
- shared form/input styles
- shared section eyebrow and heading styles
- shared team-logo presentation rules

The goal is to reduce inline-style drift and make all major views feel like they belong to the same product.

## Landing Page

The landing page should become a stronger premium hero experience.

It should include:

- a larger, more confident hero heading
- richer background treatment with layered gradients or subtle sports-poster energy
- clearer CTA hierarchy for starting the quiz versus viewing public results
- a supporting section that hints at the product value: historical autocomplete, franchise legend comparisons, and group trends

The landing page should feel like a finished product front door, not only a container for two links.

## Quiz Flow UI

The quiz interface should remain fast but become visually richer.

It should include:

- a larger team presentation block
- the real team logo
- better progress presentation
- a more polished text input
- autocomplete results as premium selection cards
- clearer status and empty states

The page must still prioritize speed and legibility because it is used 30 times in one session.

## Personal Results UI

The personal results page should look more like a premium comparison report.

It should include:

- better section hierarchy
- stronger team identity via logos and controlled team-color accents
- two clearly differentiated cards for selected player and franchise legend
- clean, neutral stat rows that are easy to scan
- improved whitespace and grouping so the page remains readable across 30 teams

## Public Results UI

The public results page should feel more intentional and less like a plain list.

It should include:

- a stronger header
- cleaner filter controls
- more polished team result cards
- better emphasis on rank and vote count in the top-five list
- visible alignment with the same typography and card language used elsewhere

## Responsive Behavior

The refreshed UI must work well on both desktop and mobile.

Key expectations:

- headline typography scales down cleanly on mobile
- card layouts collapse to one column when needed
- filters stack naturally on smaller screens
- quiz selection cards remain easy to tap
- logos stay visually crisp and consistently sized

## Technical Direction

Implementation should stay inside the current Next.js app and avoid unnecessary product-level refactors.

Recommended approach:

- move common styling into reusable CSS classes or shared style modules
- use `next/font` for the chosen font pair
- create a reusable `TeamLogo` component
- keep existing data and route structure intact

## Testing and Verification

The refresh should be verified with:

- existing automated tests still passing
- production build passing
- manual visual verification of landing, quiz, personal results, and public results pages
- confirmation that logos render correctly for all 30 teams

## Resolved Decisions

- Visual direction: Clean Premium
- Typography direction: sports media style
- Scope: full app visual refresh, not a partial page refresh
- Logos: real team logos from an open source, stored locally
- Product behavior: unchanged

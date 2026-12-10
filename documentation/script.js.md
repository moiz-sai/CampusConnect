# `js/script.js` Guide

## Purpose
Dashboard page ka main controller. It imports shared event data, club logic and shell behavior, then updates dashboard UI and handles search and registration actions.

## Key imports
- `campus-data.js`: event records, countdown, registration helpers.
- `clubs-logic.js`: joined club records.
- `shell.js`: theme and mobile menu.

## State and setup
`registrations = loadRegistrations()` browser ki saved event registrations load karta hai.

At startup:
1. `initTheme()` and `initMobileMenu()` run.
2. Dashboard date and countdown update.
3. Joined clubs render.
4. Event buttons sync with registration state.

## Main functions
- `updateDashboardDate()`: current date aur next upcoming event countdown update karta hai.
- `setEventRegistration()`: button text and registered/normal state update karta hai.
- `filterCampusUpdates(query)`: events and announcements filter karta hai.
- `renderJoinedClubs()`: saved club memberships dashboard mein chip links ke taur par render karta hai.
- `openGlobalSearch(query)`: full search page par navigate karta hai.

## Event flow
Search input live campus updates filter karta hai. Enter key search page kholta hai. Escape key search reset karta hai. Dashboard registration button `toggleRegistration()` use karke localStorage mein save karta hai.

```mermaid
flowchart TD
  A[Page load] --> B[Load theme/menu]
  B --> C[Load registrations]
  C --> D[Update date/countdown]
  D --> E[Render joined clubs]
  E --> F[Bind search and registration events]
```

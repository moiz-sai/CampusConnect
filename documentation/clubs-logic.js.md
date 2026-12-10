# `js/clubs-logic.js` Guide

## Purpose
Club search, category filtering, membership, member counts, club advisor aur club event feed ke pure helper functions.

## Search and filtering
- `clubText()`: club name, tagline, category, description aur location combine karta hai.
- `filterClubs()`: category, joined-only aur AND word search apply karta hai.
- `splitFeatured()` featured aur normal clubs separate karta hai.
- `countByCategory()` category totals banata hai.

## Membership
LocalStorage key: `cc-joined-clubs`.

- Default memberships: Coding Club aur Debating Society.
- `toggleJoined()` join/leave state change.
- `loadJoined()` duplicates/stale IDs remove karta hai.
- `saveJoined()` browser mein memberships save karta hai.
- `getJoinedClubs()` full club records sorted return karta hai.

## Member and event helpers
- `getClubMembers()` president, current user aur sample members banata hai.
- `getAdvisor()` club advisor lookup.
- `getClubEventFeed()` club-linked event feed.
- `getUpcomingClubEvents()` upcoming/recent club events limit ke saath deta hai.

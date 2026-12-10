# `js/clubs.js` Guide

## Purpose
Clubs & Societies page ka controller. Club search/category filters, featured/all cards, memberships, side lists aur detail dialog manage karta hai.

## State
State query, category, joined club IDs, detail stack aur opener element track karta hai.

## Main functions
- `renderFilters()` category filter pills.
- `syncSearchInputs()` duplicate search fields synchronized.
- `renderList()` featured aur remaining clubs.
- `renderMyClubs()` joined club sidebar.
- `renderClubEvents()` upcoming club events sidebar.
- `toggleJoin(club)` join/leave state and storage.
- `openClub(id)` club detail dialog.

## Membership flow
Join button `toggleJoined()` call karta hai, `saveJoined()` localStorage key `cc-joined-clubs` update karta hai, phir club cards aur My Clubs rerender hotay hain.

Club detail stack lets users move to related club/person views and Back action previous view restore karta hai.

URL `q`, `category` aur `club` parameters initialize page filters/deep-linked club details.

```mermaid
flowchart TD
  LOAD[Load joined clubs] --> FILTER[Apply query/category]
  FILTER --> CARDS[Render featured/all clubs]
  JOIN[Join/leave] --> SAVE[Save joined clubs]
  SAVE --> CARDS
  SAVE --> MY[Render My Clubs]
  OPEN[View club] --> DIALOG[Club detail]
```

# `css/clubs.css` Guide

## Contents
- Purpose
- Toolbar and artwork
- Featured and all clubs
- Side panel
- Dialog
- Responsive behavior
- Connections

## Purpose
`css/clubs.css` Clubs & Societies page ko search, category artwork, featured cards, club grid, memberships aur detail dialog deta hai.

## Toolbar and artwork
- `.club-search`: search field and clear button.
- `.club-head`, `.club-h`: section headings.
- `.link-more`: tablet/mobile View All link.
- `.club-art`: category gradient artwork.
- `.club-art.tile`: compact square for side lists.
- `.art-icon`, `.art-photo`: icon/photo artwork.
- `.art-tag`: category badge.

Category colors use Technology, Sports, Arts, Cultural, Academic aur Social Impact ke liye different green/teal/amber/terracotta palettes.

## Featured and all clubs
- `.feat-grid`: desktop two featured cards.
- `.feat-card`: artwork left, content right.
- `.go-btn`: circular club action.
- `.club-grid`: auto-fill cards of at least 176px.
- `.club-card`: artwork plus club body.
- `.bookmark`: join/save control.
- `.card-link::after`: stretched clickable area.

## Side panel
`.club-side` My Clubs aur Upcoming Club Events dikhata hai. `.my-list`, `.cev`, `.cev-date`, `.empty-note` and `.more-note` list states handle karte hain.

## Dialog
`.dialog-art` club banner hai. `.member-grid` aur `.member-chip` members show karte hain. `.is-you` current user member ko highlight karta hai.

## Responsive behavior
- 1024px: club layout single column; side cards 2 columns; View All visible.
- 640px: only first featured club, all clubs 2-column, side panels vertical.

## Connections

```mermaid
flowchart LR
  CH[clubs.html] --> CSS[clubs.css]
  CSS --> FEATURE[Featured clubs]
  CSS --> ALL[All clubs grid]
  CSS --> MY[My Clubs]
  CSS --> EVENTS[Upcoming events]
  CSS --> DETAIL[Club dialog]
```

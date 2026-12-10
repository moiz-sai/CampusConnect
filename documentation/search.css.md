# `css/search.css` Guide

## Contents
- Purpose
- Search and filters
- Results
- Side panel
- Dialog and responsive behavior
- Connections

## Purpose
`css/search.css` global search form, category filters, grouped result cards, recent searches aur detail dialog style karta hai.

## Search and filters
- `.search-top` aur `.search-form`: large search section.
- `.big-search`: 56px rounded input container.
- `.clear-btn`: clear search icon button.
- `.search-submit`: full search action.
- `.filter-count`: result count badge.

## Results
- `.search-layout`: desktop results plus 280px side panel.
- `.results-panel`: bordered surface panel.
- `.result-group`: category section.
- `.result`: full-width clickable result row.
- `.result-icon` / `.result-date`: visual result identifier.
- `.result-body`: title, subtitle and metadata.
- `mark`: matched search term highlight.

## Side panel
`.search-side` recent searches aur quick information cards dikhata hai. `.side-item` hover surface aur ellipsis text provide karta hai.

## Dialog and responsive behavior
`.detail-dialog` 620px detail modal hai. `.related`, `.floors`, `.floor`, `.profile-head` aur `.profile-avatar` result details layout karte hain.

- 1024px: single-column results and 2-column side cards.
- 640px: search form vertical, submit full-width, result icons smaller, tags hidden, side panel vertical.

## Connections

```mermaid
flowchart LR
  SH[search.html] --> CSS[search.css]
  CSS --> FORM[Search form]
  CSS --> GROUPS[Grouped results]
  CSS --> RECENT[Recent searches]
  CSS --> DETAIL[Detail dialog]
```

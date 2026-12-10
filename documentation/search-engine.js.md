# `js/search-engine.js` Guide

## Purpose
Global Search ka pure engine. It builds a flat searchable index and provides filtering, scoring, grouping, highlighting and debounce helpers.

## Search types
`SEARCH_TYPES`: Events, Buildings, Departments, Faculty aur Clubs.

## Search index
`buildSearchIndex()` each record ko common shape mein convert karta hai:
`{ key, type, id, title, subtitle, meta, text, url, start }`.

## Matching and scoring
- `tokenize()`: query words.
- `scoreRecord()`: title starts/words/title aur supporting text score.
- `searchRecords()`: AND matching, type filter aur score sorting.
- `groupByType()`: results category groups.
- `countByType()`: all/category totals.
- `orderGroups()`: strongest category first.

## Highlighting and debounce
`highlight()` matching words ko `<mark>` wrap karta hai aur HTML escape karta hai.
`debounce()` repeated typing ko 250ms delay ke baad execute karta hai.

```mermaid
flowchart LR
  D[Campus data] --> I[Build records]
  Q[Query + category] --> S[Search records]
  I --> S
  S --> G[Group by type]
  G --> O[Order groups]
  O --> UI[Search page UI]
```

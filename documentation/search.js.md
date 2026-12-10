# `js/search.js` Guide

## Purpose
Global Search page ka UI controller. Search index build karta hai, URL/query state maintain karta hai, results render karta hai aur detail dialogs open karta hai.

## State
`joinedClubs` aur search index startup par load hotay hain. State mein query, category type, recent searches, detail stack aur opener stored hotay hain.

## Main functions
- `syncUrl()` query/type/open state ko URL mein replace karta hai.
- `renderFilters(counts)` category pills and counts.
- `resultMedia(record)` event date ya category icon.
- `resultItem(record)` clickable event link ya detail button.
- `renderGroups(results)` category sections.
- `run()` intro, no-results ya result UI render karta hai.
- `openKey(key)` detail view open karta hai.

## Recent searches
Searches `cc-recent-searches` localStorage mein save hoti hain. Side panel recent terms aur Clear history offer karta hai.

## Interaction flow
Typing 250ms debounce ke baad results update karta hai. Category filter rerun karta hai. Event result Events page par deep link karta hai. Other records detail dialog mein open hotay hain.

```mermaid
flowchart TD
  INDEX[Build search index] --> RUN[Run query]
  TYPE[Debounced typing/category] --> RUN
  RUN --> MATCH[Score and group]
  MATCH --> UI[Render result groups]
  UI --> EVENT[Open Events page]
  UI --> DETAIL[Open detail dialog]
  RUN --> RECENT[Update recent search]
```

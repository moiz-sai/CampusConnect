# `js/departments.js` Guide

## Purpose
Departments & Faculty page ka controller. Tabs, filtering, bookmarks, cards, quick list aur detail dialog handle karta hai.

## State
View, query, per-view filter, saved-only mode, saved keys, quick panel view, detail stack aur opener tracked hain.

## Main functions
- `getVisible()`: active view ke matching records.
- `renderTabs()` tab aria-state update.
- `renderToolbar()` search, select and saved controls.
- `renderList()` department/faculty cards.
- `renderQuick()` quick side list.
- `bookmarkButton()` saved toggle button.
- `openDetails(type,id)` detail dialog stack.

## Filtering flow
Department view building filter use karta hai. Faculty view department filter use karta hai. Search text pure `directory-logic.js` functions se match hota hai.

Saved-only mode `cc-saved-directory` list ko filter karta hai. Bookmark action immediately localStorage update aur counts/cards refresh karta hai.

URL ke `?q`, `?view`, `?open` aur `?type` values deep-link support de sakte hain.

```mermaid
flowchart TD
  TAB[Department/Faculty tab] --> STATE[Update view]
  STATE --> VISIBLE[Apply search/filter]
  VISIBLE --> LIST[Render cards]
  SAVE[Bookmark] --> STORAGE[Save cc-saved-directory]
  STORAGE --> LIST
  OPEN[View button] --> MODAL[Detail dialog stack]
```

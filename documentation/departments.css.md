# `css/departments.css` Guide

## Contents
- Purpose
- Tabs and toolbar
- Directory cards
- Side panel
- Dialog
- Responsive behavior
- Connections

## Purpose
`css/departments.css` Departments aur Faculty directory ko tabs, filters, cards aur saved items ke saath style karta hai.

## Tabs and toolbar
- `.tabs`, `.tab-btn`: department/faculty view selector.
- `.dir-toolbar`: search, select filter aur saved toggle.
- `.dir-search`: text search field.
- `.select-wrap`, `select`: custom dropdown appearance.
- `.saved-toggle`, `.saved-count`: saved-only mode.

## Directory cards
- `.dir-layout`: main list plus 300px side panel.
- `.dir-grid`: auto-fill cards of at least 290px.
- `.dir-card`: image/initials plus text body.
- `.dir-desc`: 2-line description limit.
- `.dir-facts`, `.dir-tags`: facts and category tags.
- `.bookmark`: saved state button.
- `.avatar-circle`: faculty initials.

## Side panel
`.side-card`, `.segmented`, `.quick-list`, `.quick-item`, `.person` aur `.locate-card` quick links aur map navigation provide karte hain.

## Dialog
`.detail-dialog` 600px modal deta hai. Detail list, faculty profile, bullet lists, person lists aur location groups directory details arrange karte hain.

## Responsive behavior
- 1024px: directory single column; quick side panel hidden.
- 640px: 2-column tabs, full-width search, 1-column cards, compact thumbnails, vertical detail lists.

## Connections

```mermaid
flowchart LR
  DH[departments.html] --> CSS[departments.css]
  CSS --> TABS[Directory tabs]
  CSS --> TOOL[Search/filter toolbar]
  CSS --> GRID[Department/faculty cards]
  CSS --> SIDE[Quick panel]
  CSS --> MODAL[Detail dialog]
```

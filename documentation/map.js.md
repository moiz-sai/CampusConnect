# `js/map.js` Guide

## Purpose
Campus Map page ka DOM controller. Building selection, floors, category filters, zoom, detail links aur URL deep links handle karta hai.

## State
- `selectedBuildingId`: initially Business Block.
- `selectedFloor`: initially ground floor 0.
- `zoom`: 1.

## Main functions
- `renderRooms(building, floor)`: selected floor ke rooms render.
- `renderBuilding(building)`: title, facts, departments, faculty, facilities aur events render.
- `selectBuilding(id)`: selection reset aur detail panel open.
- `setZoom(value)`: SVG viewBox update aur zoom limits.

## Interactions
Building click/keyboard Enter/Space selection karta hai. Category filter selected category buildings ko hide karta hai; agar selected building hidden ho to first visible building select hota hai.

Floor button room list update karta hai. Close panel button layout ko panel-full state deta hai. Top search Enter par global search page kholta hai.

URL `?building=` valid ID ho to matching building open hota hai.

```mermaid
flowchart TD
  LOAD[Page load] --> INIT[Theme/menu]
  INIT --> URL[Check building URL]
  URL --> SELECT[Select building]
  SELECT --> PANEL[Render building panel]
  FILTER[Category filter] --> SELECTED[Select visible building]
  FLOOR[Floor button] --> ROOMS[Render rooms]
  ZOOM[Zoom button] --> VIEW[Update SVG viewBox]
```

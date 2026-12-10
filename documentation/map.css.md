# `css/map.css` Guide

## Contents
- Purpose
- Map layout
- SVG styling
- Building panel
- Controls
- Responsive behavior
- Connections

## Purpose
`css/map.css` Campus Map module ki SVG map, building shapes, filters aur detail panel style karta hai. Ye `style.css` ke variables reuse karta hai.

## Map layout
- `.map-welcome`: title aur sample note.
- `.map-filters`: category filter pills.
- `.map-layout`: desktop map plus right building panel.
- `.map-layout.panel-closed`: panel closed hone par map full width.
- `.map-board`: 550px SVG canvas, hidden overflow aur soft green background.

## SVG styling
- `.map-walkways`: white campus paths.
- `.map-path-lines`: dashed route lines.
- `.map-greenery`: park/green areas.
- `.map-water`: water area.
- `.map-building rect`: building shape, stroke aur shadow.
- `.map-building text`: building labels.

States:
- Hover/focus: lighter fill and primary stroke.
- Selected: green fill and white text.
- Filtered-out: building hidden.

## Building panel
`.building-panel` scrollable 550px panel hai:

- `.panel-heading`: title and close control.
- `.building-summary`: art, name and category.
- `.building-facts`: floors, facilities and type.
- `.floor-options`: floor pills.
- `.room-list`: room names and kinds.
- `.facility-list`: facility chips.
- `.data-disclaimer`: sample data notice.

## Controls
`.map-tools` top-left zoom/reset buttons rakhta hai. `.map-legend` bottom legend dikhata hai with selected, building and path indicators.

## Responsive behavior
- 1024px: map and panel stack; map 430px; panel 2-column sections.
- 640px: map 320px, filters horizontal scroll, controls compact, panel flex column.

## Connections

```mermaid
flowchart LR
  MAP[map.html] --> STYLE[style.css]
  MAP --> CSS[map.css]
  CSS --> BOARD[SVG board]
  CSS --> PANEL[Building panel]
  CSS --> FILTER[Category/filter states]
```

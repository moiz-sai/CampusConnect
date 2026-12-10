# `css/navigation.css` Guide

## Contents
- Purpose
- Layout
- Route SVG
- Form and directions
- Responsive behavior
- Connections

## Purpose
`css/navigation.css` campus route map, graph edges, start/end markers aur BFS directions panel style karta hai.

## Layout
- `.navigation-layout`: desktop map plus 280px route sidebar.
- `.route-map-board`: 550px route canvas.
- `.route-sidebar`: route form aur directions stack.

## Route SVG
- `.route-walkways`: white walkways.
- `.route-path-lines`: dotted campus paths.
- `.route-greenery`: green areas.
- `.route-buildings rect/text`: buildings and labels.
- `.connection-line`: graph connection edges.
- `.connection-node`: graph nodes.
- `.active-route`: thick green shortest route.
- `.route-point.is-start`: green start point.
- `.route-point.is-end`: red end point.
- `.route-stop-label`: start/end name card.

## Form and directions
`.route-form` dropdowns aur find-route button style karta hai. Select focus primary border aur 25% colored outline use karta hai.

`.directions-panel` step count aur vertical timeline dikhata hai:
- `.direction-number`: circular step number.
- `.direction-copy`: instruction text.
- `.is-arrival`: arrival step strong style.
- `.is-empty`: no-route text.

## Responsive behavior
- 1024px: single-column layout; map 430px; sidebar 2-column grid.
- 640px: map 300px; sidebar vertical; controls and legend compact.

## Connections

```mermaid
flowchart LR
  NAV[navigation.html] --> CSS[navigation.css]
  CSS --> MAP[Route map]
  CSS --> FORM[Start/end form]
  CSS --> STEPS[Directions timeline]
```

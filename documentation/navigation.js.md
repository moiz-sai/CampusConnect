# `js/navigation.js` Guide

## Purpose
Navigation page ka DOM controller. It populates location dropdowns, draws graph edges and BFS route, and renders step directions.

## State and setup
`zoom` SVG zoom controls karta hai. `fillLocations()` every building aur room ko dropdown mein add karta hai.

Startup theme/menu initialize karta hai, URL `from`/`to` parameters read karta hai, defaults set karta hai, aur initial route find karta hai.

## Main functions
- `locationLabel(location)`: rooms ke saath building name deta hai.
- `pointForLocation(locationId)`: room/building SVG coordinate.
- `renderConnections()`: graph lines aur node markers.
- `renderStop()`: start/end label marker.
- `renderDirections(route)`: numbered step list.
- `showNoRoute()`: disconnected/no-route state.
- `findRoute()`: shortest route calculate aur render.
- `setZoom(value)`: SVG viewBox update.

## Route flow
Form submit par `findShortestRoute()` BFS call hota hai. Result line ke `points` update karta hai, start/end markers render karta hai aur directions list generate karta hai.

Same start/end par separate same-location message dikhata hai.

```mermaid
flowchart TD
  A[Select start/end] --> B[Submit route form]
  B --> C[findShortestRoute BFS]
  C -->|Route| D[Draw active route]
  D --> E[Draw start/end markers]
  E --> F[Render directions]
  C -->|Null| G[Show no route]
```

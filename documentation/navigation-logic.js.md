# `js/navigation-logic.js` Guide

## Purpose
Campus navigation graph aur BFS shortest-path algorithm. This module DOM-independent hai.

## Graph data
`buildingConnections` undirected sample walking edges ki array hai. `locations` har building aur uske rooms ko endpoint records mein convert karta hai.

`campusGraph` object every location ke neighbors list rakhta hai:
- Building-to-building edges add hote hain.
- Every room building se connected hota hai.

## Core functions
- `getLocationById(id)`: building/room lookup.
- `findShortestRoute(startId, destinationId, graph)`: BFS shortest route return karta hai.

## BFS flow
1. Start/destination existence check.
2. Same location par `[startId]` return.
3. Queue aur visited set initialize.
4. Neighbor nodes FIFO queue mein visit.
5. Destination milne par parent map trace back.
6. No route milne par `null`.

BFS edges ki minimum count minimize karta hai, real walking distance nahi.

```mermaid
flowchart TD
  A[Start and destination] --> B[Validate graph nodes]
  B --> C{Same location?}
  C -->|Yes| D[[startId]]
  C -->|No| E[BFS queue]
  E --> F[Track visited/parents]
  F --> G[Destination found?]
  G -->|Yes| H[Rebuild route]
  G -->|No| I[Return null]
```

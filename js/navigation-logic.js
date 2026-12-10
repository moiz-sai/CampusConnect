import { buildings } from './directory-data.js';

/* Sample walkable connections between buildings. Replace with verified campus paths. */
export const buildingConnections = [
  ['library', 'academic-block-1'],
  ['library', 'admin-block'],
  ['library', 'student-center'],
  ['academic-block-1', 'academic-block-2'],
  ['academic-block-1', 'admin-block'],
  ['academic-block-1', 'student-center'],
  ['academic-block-2', 'education-block'],
  ['admin-block', 'business-block'],
  ['admin-block', 'student-center'],
  ['business-block', 'education-block'],
  ['business-block', 'sports-complex'],
  ['student-center', 'sports-complex']
];

export const locations = buildings.flatMap((building) => [
  { id: building.id, name: building.name, buildingId: building.id },
  ...building.rooms.map((room) => ({
    id: room.id,
    name: room.name,
    buildingId: building.id
  }))
]);

export const campusGraph = Object.fromEntries(
  locations.map((location) => [location.id, []])
);

buildingConnections.forEach(([first, second]) => {
  campusGraph[first].push(second);
  campusGraph[second].push(first);
});

/* Rooms connect to their building, so any listed room can be a route endpoint. */
buildings.forEach((building) => {
  building.rooms.forEach((room) => {
    campusGraph[building.id].push(room.id);
    campusGraph[room.id].push(building.id);
  });
});

export const getLocationById = (id) => locations.find((location) => location.id === id);

export const findShortestRoute = (startId, destinationId, graph = campusGraph) => {
  if (!graph[startId] || !graph[destinationId]) return null;
  if (startId === destinationId) return [startId];

  const queue = [startId];
  const visited = new Set([startId]);
  const parents = new Map([[startId, null]]);

  while (queue.length > 0) {
    const current = queue.shift();
    if (current === destinationId) break;

    (graph[current] ?? []).forEach((neighbor) => {
      if (!graph[neighbor] || visited.has(neighbor)) return;
      visited.add(neighbor);
      parents.set(neighbor, current);
      queue.push(neighbor);
    });
  }

  if (!visited.has(destinationId)) return null;

  const route = [];
  let current = destinationId;
  while (current !== null) {
    route.unshift(current);
    current = parents.get(current);
  }
  return route;
};
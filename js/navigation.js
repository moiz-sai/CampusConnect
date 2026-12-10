import { escapeHtml } from './campus-data.js';
import { buildings } from './directory-data.js';
import { initMobileMenu, initTheme } from './shell.js';
import {
  buildingConnections,
  campusGraph,
  findShortestRoute,
  getLocationById,
  locations
} from './navigation-logic.js';

const buildingPoints = {
  library: { x: 232, y: 110 },
  'academic-block-1': { x: 472, y: 113 },
  'academic-block-2': { x: 772, y: 157 },
  'admin-block': { x: 422, y: 258 },
  'business-block': { x: 630, y: 306 },
  'education-block': { x: 852, y: 302 },
  'student-center': { x: 247, y: 304 },
  'sports-complex': { x: 307, y: 447 }
};

const roomOffsets = [
  { x: -26, y: -16 },
  { x: 25, y: -12 },
  { x: -22, y: 17 },
  { x: 25, y: 17 },
  { x: 0, y: -24 },
  { x: 0, y: 24 }
];

const form = document.querySelector('#route-form');
const fromSelect = document.querySelector('#route-from');
const toSelect = document.querySelector('#route-to');
const routeLine = document.querySelector('#active-route');
const routeMarkers = document.querySelector('#route-markers');
const directions = document.querySelector('#directions-list');
const routeStatus = document.querySelector('#route-status');
const stepCount = document.querySelector('#step-count');
const routeMap = document.querySelector('#route-map');
let zoom = 1;

const locationLabel = (location) => {
  const building = buildings.find((item) => item.id === location.buildingId);
  if (location.id === location.buildingId) return location.name;
  return `${location.name} - ${building.name}`;
};

const fillLocations = (select) => {
  select.innerHTML = locations.map((location) =>
    `<option value="${escapeHtml(location.id)}">${escapeHtml(locationLabel(location))}</option>`
  ).join('');
};

const pointForLocation = (locationId) => {
  const location = getLocationById(locationId);
  if (!location) return null;

  const point = buildingPoints[location.buildingId];
  if (locationId === location.buildingId) return point;

  const building = buildings.find((item) => item.id === location.buildingId);
  const roomIndex = building.rooms.findIndex((room) => room.id === locationId);
  const offset = roomOffsets[roomIndex % roomOffsets.length];
  return { x: point.x + offset.x, y: point.y + offset.y };
};

const renderConnections = () => {
  document.querySelector('#route-connections').innerHTML = buildingConnections.map(([first, second]) => {
    const start = buildingPoints[first];
    const end = buildingPoints[second];
    return `<line class="connection-line" x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}" />`;
  }).join('');

  document.querySelector('#location-labels').innerHTML = buildings.map((building) => {
    const { x, y } = buildingPoints[building.id];
    return `<circle class="connection-node" cx="${x}" cy="${y}" r="8" />`;
  }).join('');
};

const renderStop = (locationId, kind, isSameLocation = false) => {
  const location = getLocationById(locationId);
  const point = pointForLocation(locationId);
  if (!location || !point) return '';

  const isEnd = kind === 'end';
  const label = isSameLocation ? 'START / END' : isEnd ? 'END' : 'START';
  const labelY = Math.max(34, point.y - 62);
  const name = location.name;
  const width = Math.min(190, Math.max(82, name.length * 9));
  return `<g class="route-stop-label${isEnd ? ' is-end' : ''}">
    <circle class="route-point${isEnd && !isSameLocation ? ' is-end' : ' is-start'}" cx="${point.x}" cy="${point.y}" r="13" />
    <circle cx="${point.x}" cy="${point.y}" r="4" fill="#fff" />
    <g transform="translate(${point.x} ${labelY})">
      <rect class="stop-tag" x="-${width / 2}" y="-24" width="${width}" height="24" rx="12" />
      <text class="stop-tag-text" x="0" y="-8">${label}</text>
      <rect x="-${width / 2}" y="4" width="${width}" height="26" rx="13" />
      <text x="0" y="22">${escapeHtml(name)}</text>
    </g>
  </g>`;
};

const renderDirections = (route) => {
  const routeNames = route.map((id) => getLocationById(id)?.name ?? id);
  stepCount.textContent = `${route.length - 1} step${route.length === 2 ? '' : 's'}`;

  if (route.length === 1) {
    directions.innerHTML = `<li class="is-empty">You are already at ${escapeHtml(routeNames[0])}.</li>`;
    return;
  }

  const items = routeNames.map((name, index) => {
    if (index === 0) return { text: `Start at ${name}`, arrival: false };
    if (index === routeNames.length - 1) return { text: `You have reached ${name}.`, arrival: true };
    return { text: `Go towards ${name}`, arrival: false };
  });

  directions.innerHTML = items.map((item, index) =>
    `<li${item.arrival ? ' class="is-arrival"' : ''}><span class="direction-number">${index + 1}</span><span class="direction-copy">${escapeHtml(item.text)}</span></li>`
  ).join('');
};

const showNoRoute = () => {
  routeLine.setAttribute('points', '');
  routeMarkers.innerHTML = '';
  document.querySelectorAll('.route-buildings g').forEach((building) => building.classList.remove('is-endpoint'));
  directions.innerHTML = '<li class="is-empty">No route is available between these locations.</li>';
  stepCount.textContent = 'No route';
  routeStatus.textContent = 'These locations are not connected in the sample path network.';
};

const findRoute = () => {
  const startId = fromSelect.value;
  const destinationId = toSelect.value;
  const route = findShortestRoute(startId, destinationId, campusGraph);

  if (!route) {
    showNoRoute();
    return;
  }

  const points = route.map(pointForLocation).filter(Boolean);
  routeLine.setAttribute('points', points.map(({ x, y }) => `${x},${y}`).join(' '));
  const isSameLocation = startId === destinationId;
  const endpointBuildings = new Set([
    getLocationById(startId).buildingId,
    getLocationById(destinationId).buildingId
  ]);
  document.querySelectorAll('.route-buildings g').forEach((building) => {
    building.classList.toggle('is-endpoint', endpointBuildings.has(building.dataset.buildingId));
  });
  routeMarkers.innerHTML = isSameLocation
    ? renderStop(startId, 'start', true)
    : `${renderStop(startId, 'start')}${renderStop(destinationId, 'end')}`;

  renderDirections(route);
  routeStatus.textContent = isSameLocation
    ? `You are already at ${getLocationById(startId).name}.`
    : `Shortest route found with ${route.length - 1} connection${route.length === 2 ? '' : 's'}.`;
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  findRoute();
});

const setZoom = (value) => {
  zoom = Math.max(0.8, Math.min(1.8, value));
  const width = 1000 / zoom;
  const height = 560 / zoom;
  routeMap.setAttribute('viewBox', `${(1000 - width) / 2} ${(560 - height) / 2} ${width} ${height}`);
};

document.querySelector('[aria-label="Zoom in"]').addEventListener('click', () => setZoom(zoom + 0.2));
document.querySelector('[aria-label="Zoom out"]').addEventListener('click', () => setZoom(zoom - 0.2));
document.querySelector('[aria-label="Reset map view"]').addEventListener('click', () => setZoom(1));

document.querySelector('.topbar .search input').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    const query = event.currentTarget.value.trim();
    location.href = query ? `search.html?q=${encodeURIComponent(query)}` : 'search.html';
  }
});
document.querySelector('.topbar .icon-btn[aria-label="Search campus"]')
  ?.addEventListener('click', () => { location.href = 'search.html'; });

fillLocations(fromSelect);
fillLocations(toSelect);
renderConnections();
initTheme();
initMobileMenu();

const params = new URLSearchParams(location.search);
const requestedStart = params.get('from');
const requestedDestination = params.get('to');
fromSelect.value = locations.some((item) => item.id === requestedStart) ? requestedStart : 'library';
toSelect.value = locations.some((item) => item.id === requestedDestination) ? requestedDestination : 'main-auditorium';
findRoute();
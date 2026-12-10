import { escapeHtml, formatEventDate, formatEventTime } from './campus-data.js';
import {
  buildings,
  getBuildingById,
  getDepartmentsInBuilding,
  getEventsInBuilding,
  getFacultyInBuilding,
  floorName
} from './directory-data.js';
import { initMobileMenu, initTheme } from './shell.js';

const map = document.querySelector('.campus-map');
const panel = document.querySelector('#building-panel');
const buildingShapes = [...document.querySelectorAll('.map-building')];
const status = document.querySelector('#map-status');
const categoryNames = {
  academic: 'Academic',
  facilities: 'Facilities',
  administrative: 'Administrative',
  other: 'Other'
};

let selectedBuildingId = 'business-block';
let selectedFloor = 0;
let zoom = 1;

const renderRooms = (building, floor) => {
  const rooms = building.rooms.filter((room) => room.floor === floor);
  document.querySelector('#room-count').textContent = `${rooms.length} room${rooms.length === 1 ? '' : 's'}`;
  document.querySelector('#room-list').innerHTML = rooms.length
    ? rooms.map((room) => `<li>${escapeHtml(room.name)} <span>${escapeHtml(room.kind)}</span></li>`).join('')
    : '<li class="muted">No rooms listed on this floor.</li>';
};

const renderBuilding = (building) => {
  const category = buildingShapes.find((shape) => shape.dataset.buildingId === building.id)?.dataset.category ?? 'other';
  const departments = getDepartmentsInBuilding(building.id);
  const faculty = getFacultyInBuilding(building.id);
  const events = getEventsInBuilding(building.id);

  document.querySelector('#building-title').textContent = building.name;
  document.querySelector('.building-category').textContent = categoryNames[category];
  document.querySelector('#building-description').textContent = `${building.description} Sample information.`;
  document.querySelector('#building-facts').innerHTML = [
    `${building.floors} floor${building.floors === 1 ? '' : 's'}`,
    `${departments.length} department${departments.length === 1 ? '' : 's'}`,
    `${faculty.length} faculty member${faculty.length === 1 ? '' : 's'}`
  ].map((fact) => `<span>${escapeHtml(fact)}</span>`).join('');

  document.querySelector('#floor-options').innerHTML = Array.from({ length: building.floors }, (_, floor) =>
    `<button type="button" class="floor-option${floor === selectedFloor ? ' is-active' : ''}" data-floor="${floor}" aria-pressed="${floor === selectedFloor}">${escapeHtml(floorName(floor))}</button>`
  ).join('');
  renderRooms(building, selectedFloor);

  document.querySelector('#facility-list').innerHTML = building.facilities
    .map((facility) => `<span>${escapeHtml(facility)}</span>`).join('');
  document.querySelector('#department-list').innerHTML = departments.length
    ? departments.map((department) => `<a href="search.html?type=department&amp;q=${encodeURIComponent(department.name)}">${escapeHtml(department.name)}</a>`).join('')
    : '<p class="muted small">No departments listed.</p>';
  document.querySelector('#faculty-list').innerHTML = faculty.length
    ? faculty.map((member) => `<a href="search.html?type=faculty&amp;q=${encodeURIComponent(member.name)}">${escapeHtml(member.name)}</a>`).join('')
    : '<p class="muted small">No faculty profiles listed.</p>';
  document.querySelector('#building-events').innerHTML = events.length
    ? events.map((event) => `<div class="building-event"><a href="events.html?event=${encodeURIComponent(event.id)}">${escapeHtml(event.title)}</a><span>${escapeHtml(formatEventDate(event))} · ${escapeHtml(formatEventTime(event))}</span></div>`).join('')
    : '<p class="muted small">No events currently listed.</p>';

  buildingShapes.forEach((shape) => {
    const isSelected = shape.dataset.buildingId === building.id;
    shape.classList.toggle('is-selected', isSelected);
    if (isSelected) shape.setAttribute('aria-pressed', 'true');
    else shape.removeAttribute('aria-pressed');
  });
  panel.hidden = false;
  document.querySelector('.map-layout').classList.remove('panel-closed');
  status.textContent = `${building.name} selected.`;
};

const selectBuilding = (buildingId) => {
  const building = getBuildingById(buildingId);
  if (!building) return;
  selectedBuildingId = buildingId;
  selectedFloor = 0;
  renderBuilding(building);
};

buildingShapes.forEach((shape) => {
  shape.addEventListener('click', () => selectBuilding(shape.dataset.buildingId));
  shape.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectBuilding(shape.dataset.buildingId);
    }
  });
});

document.querySelector('.map-filters').addEventListener('click', (event) => {
  const button = event.target.closest('[data-map-filter]');
  if (!button) return;

  document.querySelectorAll('[data-map-filter]').forEach((filter) => {
    const active = filter === button;
    filter.classList.toggle('is-active', active);
    filter.setAttribute('aria-pressed', String(active));
  });

  const category = button.dataset.mapFilter;
  buildingShapes.forEach((shape) => {
    shape.classList.toggle('is-filtered-out', category !== 'all' && shape.dataset.category !== category);
  });

  const selectedShape = buildingShapes.find((shape) => shape.dataset.buildingId === selectedBuildingId);
  if (selectedShape?.classList.contains('is-filtered-out')) {
    const firstVisible = buildingShapes.find((shape) => !shape.classList.contains('is-filtered-out'));
    if (firstVisible) selectBuilding(firstVisible.dataset.buildingId);
  }
});

document.querySelector('#floor-options').addEventListener('click', (event) => {
  const button = event.target.closest('[data-floor]');
  if (!button) return;
  selectedFloor = Number(button.dataset.floor);
  document.querySelectorAll('.floor-option').forEach((option) => {
    const active = option === button;
    option.classList.toggle('is-active', active);
    option.setAttribute('aria-pressed', String(active));
  });
  renderRooms(getBuildingById(selectedBuildingId), selectedFloor);
});

document.querySelector('.panel-close').addEventListener('click', () => {
  panel.hidden = true;
  document.querySelector('.map-layout').classList.add('panel-closed');
});

const setZoom = (value) => {
  zoom = Math.max(0.8, Math.min(1.8, value));
  const width = 1000 / zoom;
  const height = 560 / zoom;
  map.setAttribute('viewBox', `${(1000 - width) / 2} ${(560 - height) / 2} ${width} ${height}`);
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

initTheme();
initMobileMenu();

const buildingFromUrl = new URLSearchParams(location.search).get('building');
if (buildingFromUrl && buildings.some((building) => building.id === buildingFromUrl)) {
  selectBuilding(buildingFromUrl);
} else {
  selectBuilding(selectedBuildingId);
}
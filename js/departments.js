import { escapeHtml, pluralize } from './campus-data.js';
import {
  buildings,
  departments,
  faculty,
  floorName,
  getBuildingById,
  getDepartmentById,
  getFacultyById,
  getFacultyInDepartment
} from './directory-data.js';
import {
  buildingsWithDepartments,
  filterDepartments,
  filterFaculty,
  initials,
  loadSaved,
  saveSaved,
  savedKey,
  summarize,
  toggleSaved
} from './directory-logic.js';
import { initMobileMenu, initTheme } from './shell.js';

/* ---------- DOM references ---------- */

const $ = (selector) => document.querySelector(selector);
const el = {
  topSearch: $('#campus-search'),
  tabs: [...document.querySelectorAll('[data-action="tab"]')],
  panel: $('#dir-panel'),
  search: $('#dir-search'),
  select: $('#dir-select'),
  selectLabel: $('#select-label'),
  savedToggle: $('#saved-toggle'),
  savedCount: $('#saved-count'),
  heading: $('#dir-heading'),
  status: $('#dir-status'),
  clear: $('#clear-filters'),
  list: $('#dir-list'),
  empty: $('#dir-empty'),
  emptyTitle: $('#empty-title'),
  emptyText: $('#empty-text'),
  quickList: $('#quick-list'),
  dialog: $('#detail-dialog'),
  dialogContent: $('#detail-content')
};

/* ---------- Icons (inline SVG paths, same style as the rest of the app) ---------- */

const ICONS = {
  building: 'M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3',
  people: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 010 6.5M18 14c2 .6 3.5 2.5 3.5 6',
  pin: 'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM9 7h6',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  chevron: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14'
};

const icon = (path, size = 16) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

const VIEWS = {
  departments: {
    label: 'Departments',
    noun: 'department',
    placeholder: 'Search departments…',
    allLabel: 'All buildings',
    filterBy: 'Filter departments by building'
  },
  faculty: {
    label: 'Faculty',
    noun: 'faculty member',
    placeholder: 'Search faculty…',
    allLabel: 'All departments',
    filterBy: 'Filter faculty by department'
  }
};

/* ---------- State ---------- */

const isKnownKey = (key) => {
  const [type, id] = key.split(':');
  return Boolean({ department: getDepartmentById, faculty: getFacultyById }[type]?.(id));
};

const state = {
  view: 'departments',
  query: '',
  filters: { departments: 'all', faculty: 'all' }, // one filter value per tab
  savedOnly: false,
  saved: loadSaved(isKnownKey),
  quickView: 'departments',
  stack: [], // detail views open in the dialog, newest last: { type, id }
  opener: null
};

/* ---------- Small helpers ---------- */

const buildingLine = (building) => (building ? `${building.name} (${building.short})` : 'Location not listed');

const programTags = (programs) => programs.map((program) => `<span class="tag">${escapeHtml(program)}</span>`).join('');

const avatar = (name, large = false) =>
  `<span class="avatar-circle${large ? ' is-large' : ''}" aria-hidden="true">${escapeHtml(initials(name))}</span>`;

const savedBy = (type, id) => state.saved.includes(savedKey(type, id));

/* ---------- Current list ---------- */

const getVisible = () => {
  const saved = state.savedOnly ? state.saved : null;
  const filter = state.filters[state.view];
  return state.view === 'departments'
    ? filterDepartments(departments, { query: state.query, buildingId: filter, saved })
    : filterFaculty(faculty, { query: state.query, departmentId: filter, saved });
};

const filterName = () => {
  const value = state.filters[state.view];
  if (value === 'all') return '';
  return (state.view === 'departments' ? getBuildingById(value)?.name : getDepartmentById(value)?.name) ?? '';
};

const hasActiveFilters = () => Boolean(state.query.trim()) || state.filters[state.view] !== 'all' || state.savedOnly;

/* ---------- Tabs and toolbar ---------- */

const renderTabs = () => {
  el.tabs.forEach((tab) => {
    const selected = tab.dataset.view === state.view;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  el.panel.setAttribute('aria-labelledby', `tab-${state.view}`);
};

const renderToolbar = () => {
  const view = VIEWS[state.view];
  el.search.placeholder = view.placeholder;
  el.search.setAttribute('aria-label', view.placeholder.replace('…', ''));
  el.search.value = state.query;
  el.selectLabel.textContent = view.filterBy;

  const options =
    state.view === 'departments'
      ? buildingsWithDepartments(departments, buildings).map(({ id, name }) => [id, name])
      : departments.map(({ id, name }) => [id, name]);

  el.select.innerHTML = [['all', view.allLabel], ...options]
    .map(([value, label]) => `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`)
    .join('');
  el.select.value = state.filters[state.view];

  el.savedToggle.setAttribute('aria-pressed', String(state.savedOnly));
  el.savedCount.textContent = state.saved.length;
};

/* ---------- Cards ---------- */

const bookmarkButton = (type, id, name) => {
  const saved = savedBy(type, id);
  return `
    <button type="button" class="bookmark" data-action="save" data-key="${savedKey(type, id)}"
      aria-pressed="${saved}" aria-label="${saved ? 'Remove from saved' : 'Save'}: ${escapeHtml(name)}">${icon(ICONS.bookmark, 20)}</button>`;
};

const departmentCard = (department) => {
  const building = getBuildingById(department.buildingId);
  const count = getFacultyInDepartment(department.id).length;
  const name = escapeHtml(department.name);
  return `
    <article class="dir-card" aria-labelledby="dept-${department.id}">
      <div class="dir-thumb" aria-hidden="true">${icon(ICONS.building, 44)}</div>
      <div class="dir-body">
        <h3 class="dir-title" id="dept-${department.id}">${name}</h3>
        <p class="dir-desc">${escapeHtml(department.description)}</p>
        <ul class="dir-facts">
          <li>${icon(ICONS.people, 14)}<span>${count} Faculty</span></li>
          <li>${icon(ICONS.pin, 14)}<span>${escapeHtml(building?.name ?? 'Location not listed')}</span></li>
        </ul>
        <p class="dir-tags" aria-label="Programs">${programTags(department.programs)}</p>
        <button type="button" class="btn btn-primary btn-sm" data-action="open" data-type="department"
          data-id="${department.id}" aria-label="View department: ${name}">View Department${icon(ICONS.arrow, 16)}</button>
      </div>
      ${bookmarkButton('department', department.id, department.name)}
    </article>`;
};

const facultyCard = (member) => {
  const department = getDepartmentById(member.departmentId);
  const building = getBuildingById(member.buildingId);
  const name = escapeHtml(member.name);
  return `
    <article class="dir-card is-person" aria-labelledby="fac-${member.id}">
      <div class="dir-thumb is-person">${avatar(member.name, true)}</div>
      <div class="dir-body">
        <h3 class="dir-title" id="fac-${member.id}">${name}</h3>
        <p class="dir-desc">${escapeHtml(member.designation)} · ${escapeHtml(department?.name ?? '')}</p>
        <ul class="dir-facts">
          <li>${icon(ICONS.pin, 14)}<span>${escapeHtml(member.office)}, ${escapeHtml(building?.short ?? '')}</span></li>
          <li>${icon(ICONS.clock, 14)}<span>${escapeHtml(member.officeHours)}</span></li>
        </ul>
        <button type="button" class="btn btn-primary btn-sm" data-action="open" data-type="faculty"
          data-id="${member.id}" aria-label="View profile: ${name}">View Profile${icon(ICONS.arrow, 16)}</button>
      </div>
      ${bookmarkButton('faculty', member.id, member.name)}
    </article>`;
};

const renderList = () => {
  const items = getVisible();
  const view = VIEWS[state.view];
  const card = state.view === 'departments' ? departmentCard : facultyCard;

  el.list.innerHTML = items.map(card).join('');
  el.list.hidden = items.length === 0;
  el.empty.hidden = items.length > 0;
  el.clear.hidden = !hasActiveFilters();

  el.heading.innerHTML = `${view.label} <span class="found">(${items.length} found)</span>`;
  el.status.textContent = summarize({
    count: items.length,
    noun: view.noun,
    query: state.query,
    filterLabel: filterName(),
    savedOnly: state.savedOnly
  });

  if (items.length === 0) {
    const nothingSaved = state.savedOnly && state.saved.length === 0;
    el.emptyTitle.textContent = nothingSaved ? 'Nothing saved yet' : `No ${view.noun}s found`;
    el.emptyText.textContent = nothingSaved
      ? 'Tap the bookmark on a card to keep it here for later.'
      : 'Try a different word or clear the filters.';
  }
};

/* ---------- Quick directory ---------- */

const renderQuick = () => {
  el.quickList.innerHTML =
    state.quickView === 'departments'
      ? [...departments]
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((department) => {
            const count = getFacultyInDepartment(department.id).length;
            return quickItem('department', department.id, department.name, `${count} Faculty`, ICONS.building);
          })
          .join('')
      : filterFaculty(faculty)
          .map((member) => quickItem('faculty', member.id, member.name, member.designation, ICONS.people))
          .join('');

  document.querySelectorAll('[data-action="quick"]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.view === state.quickView));
  });
};

const quickItem = (type, id, name, sub, path) => `
  <li><button type="button" class="quick-item" data-action="open" data-type="${type}" data-id="${id}"
    aria-label="${type === 'department' ? 'View department' : 'View profile'}: ${escapeHtml(name)}">
    <span class="quick-icon">${icon(path, 22)}</span>
    <span class="grow"><span class="quick-name">${escapeHtml(name)}</span><span class="quick-sub">${escapeHtml(sub)}</span></span>
    ${icon(ICONS.chevron, 18)}
  </button></li>`;

/* ---------- Dialog ---------- */

const current = () => state.stack.at(-1);

const titleOf = (entry) => {
  if (entry.type === 'department') return getDepartmentById(entry.id)?.name ?? 'Department';
  if (entry.type === 'faculty') return getFacultyById(entry.id)?.name ?? 'Faculty';
  return 'Department locations';
};

const mapNote = (label) => `
  <div class="map-note">
    <button type="button" class="btn btn-outline" disabled>${icon(ICONS.map, 18)}${label}</button>
    <p class="muted small">The Campus Map module is coming soon. For now, use the building and room shown above.</p>
  </div>`;

const detailHead = (tag) => {
  const previous = state.stack.at(-2);
  return `
    <div class="dialog-head">
      <div class="dialog-tags">
        ${previous ? `<button type="button" class="link link-sm" data-action="back">${icon(ICONS.back, 16)}Back to ${escapeHtml(titleOf(previous))}</button>` : ''}
        <span class="tag">${tag}</span>
      </div>
      <button type="button" class="icon-btn" data-action="close" aria-label="Close details">${icon(ICONS.close, 20)}</button>
    </div>`;
};

const renderDepartmentDetail = (department) => {
  const building = getBuildingById(department.buildingId);
  const people = getFacultyInDepartment(department.id);
  return `
    ${detailHead('Department')}
    <h2 id="detail-title" class="disp dialog-title" tabindex="-1">${escapeHtml(department.name)}</h2>
    <p class="dialog-desc">${escapeHtml(department.description)}</p>
    <dl class="detail-list">
      <dt>Programs</dt><dd class="dir-tags">${programTags(department.programs)}</dd>
      <dt>Location</dt><dd>${escapeHtml(buildingLine(building))}${building ? `<span class="detail-sub">${pluralize(building.floors, 'floor')}</span>` : ''}</dd>
      <dt>Facilities</dt><dd>${
        department.facilities.length
          ? `<ul class="plain-list">${department.facilities.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
          : 'None listed'
      }</dd>
    </dl>
    <section aria-labelledby="people-title">
      <h3 id="people-title" class="sub-heading">Faculty (${people.length})</h3>
      ${
        people.length
          ? `<ul class="person-list">${people
              .map(
                (member) => `
          <li><button type="button" class="person" data-action="open" data-type="faculty" data-id="${member.id}"
            aria-label="View profile: ${escapeHtml(member.name)}">
            ${avatar(member.name)}
            <span class="grow"><span class="quick-name">${escapeHtml(member.name)}</span><span class="quick-sub">${escapeHtml(member.designation)}</span></span>
            ${icon(ICONS.chevron, 18)}
          </button></li>`
              )
              .join('')}</ul>`
          : '<p class="muted">No faculty members listed yet.</p>'
      }
    </section>
    ${mapNote('Show department on map')}
    <div class="dialog-actions"><button type="button" class="btn btn-outline" data-action="close">Close</button></div>`;
};

const renderFacultyDetail = (member) => {
  const department = getDepartmentById(member.departmentId);
  const building = getBuildingById(member.buildingId);
  const list = (items, empty) =>
    items.length ? `<ul class="plain-list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : empty;

  return `
    ${detailHead('Faculty')}
    <div class="profile-head">
      ${avatar(member.name, true)}
      <div>
        <h2 id="detail-title" class="disp dialog-title" tabindex="-1">${escapeHtml(member.name)}</h2>
        <p class="dialog-desc">${escapeHtml(member.designation)}</p>
      </div>
    </div>
    <dl class="detail-list">
      <dt>Department</dt><dd>${
        department
          ? `<button type="button" class="link link-inline" data-action="open" data-type="department" data-id="${department.id}">${escapeHtml(department.name)}</button>`
          : 'Not listed'
      }</dd>
      <dt>Office</dt><dd>${escapeHtml(member.office)}<span class="detail-sub">${escapeHtml(buildingLine(building))}</span></dd>
      <dt>Office hours</dt><dd>${escapeHtml(member.officeHours)}</dd>
      <dt>Email</dt><dd><a class="link link-inline" href="mailto:${escapeHtml(member.email)}">${escapeHtml(member.email)}</a></dd>
      <dt>Research</dt><dd>${list(member.research, 'Not listed')}</dd>
      <dt>Publications</dt><dd>${list(member.publications, 'No publications listed')}</dd>
    </dl>
    ${mapNote('Locate office on map')}
    <div class="dialog-actions"><button type="button" class="btn btn-outline" data-action="close">Close</button></div>`;
};

const renderLocations = () => `
  ${detailHead('Locations')}
  <h2 id="detail-title" class="disp dialog-title" tabindex="-1">Department locations</h2>
  <p class="dialog-desc">Which building each department is in.</p>
  <div class="location-groups">${buildingsWithDepartments(departments, buildings)
    .map((building) => {
      const here = departments.filter(({ buildingId }) => buildingId === building.id);
      return `
      <section class="location-group" aria-labelledby="loc-${building.id}">
        <h3 id="loc-${building.id}" class="sub-heading">${icon(ICONS.pin, 16)}${escapeHtml(building.name)} <span class="muted">(${escapeHtml(building.short)} · ${pluralize(building.floors, 'floor')})</span></h3>
        <ul class="person-list">${here
          .map(
            (department) => `
          <li><button type="button" class="person" data-action="open" data-type="department" data-id="${department.id}"
            aria-label="View department: ${escapeHtml(department.name)}">
            <span class="quick-icon">${icon(ICONS.building, 22)}</span>
            <span class="grow"><span class="quick-name">${escapeHtml(department.name)}</span><span class="quick-sub">${escapeHtml(department.facilities.join(', ') || 'No facilities listed')}</span></span>
            ${icon(ICONS.chevron, 18)}
          </button></li>`
          )
          .join('')}</ul>
      </section>`;
    })
    .join('')}</div>
  <div class="dialog-actions"><button type="button" class="btn btn-outline" data-action="close">Close</button></div>`;

const renderDialog = () => {
  const entry = current();
  if (!entry) return;
  const record = { department: getDepartmentById, faculty: getFacultyById }[entry.type]?.(entry.id);

  if (entry.type === 'locations') el.dialogContent.innerHTML = renderLocations();
  else if (!record) el.dialogContent.innerHTML = `${detailHead('Not found')}<h2 id="detail-title" class="disp dialog-title" tabindex="-1">Not found</h2><p class="muted">That record is not in the directory.</p>`;
  else el.dialogContent.innerHTML = entry.type === 'department' ? renderDepartmentDetail(record) : renderFacultyDetail(record);

  el.dialog.setAttribute('aria-labelledby', 'detail-title');
};

/* ---------- Deep links (?view=faculty&q=...&department=cs) ---------- */

const syncUrl = () => {
  const params = new URLSearchParams();
  if (state.view !== 'departments') params.set('view', state.view);
  if (state.query.trim()) params.set('q', state.query.trim());
  const entry = current();
  if (entry && entry.type !== 'locations') params.set(entry.type, entry.id);
  const query = params.toString();
  try {
    history.replaceState(null, '', `${location.pathname}${query ? `?${query}` : ''}`);
  } catch {
    // The URL is a convenience; the page works without it.
  }
};

const openDetail = (entry, { push = false, opener = document.activeElement } = {}) => {
  state.stack = push ? [...state.stack, entry] : [entry];
  if (!push) state.opener = opener;
  renderDialog();

  if (!el.dialog.open) {
    if (typeof el.dialog.showModal === 'function') el.dialog.showModal();
    else el.dialog.setAttribute('open', '');
  }
  // Moving between views inside the dialog replaces the buttons, so put focus on the new title.
  $('#detail-title')?.focus();
  el.dialog.scrollTop = 0;
  syncUrl();
};

const goBack = () => {
  if (state.stack.length < 2) return;
  state.stack = state.stack.slice(0, -1);
  renderDialog();
  $('#detail-title')?.focus();
  syncUrl();
};

el.dialog.addEventListener('close', () => {
  state.stack = [];
  syncUrl();
  const opener = state.opener?.isConnected ? state.opener : null;
  (opener ?? el.panel.querySelector('[data-action="open"]') ?? el.tabs.find((tab) => tab.tabIndex === 0))?.focus();
});

/* ---------- Rendering and state changes ---------- */

const renderAll = () => {
  renderTabs();
  renderToolbar();
  renderList();
  renderQuick();
  syncUrl();
};

const setView = (view) => {
  if (!VIEWS[view] || view === state.view) return;
  state.view = view;
  renderAll();
};

const resetFilters = () => {
  state.query = '';
  state.filters[state.view] = 'all';
  state.savedOnly = false;
  renderAll();
  el.search.focus();
};

const changeSaved = (key) => {
  state.saved = toggleSaved(state.saved, key);
  saveSaved(state.saved);
  renderToolbar();
  renderList();
  // Re-rendering replaced the buttons: put focus back on the same bookmark, or on the filter if it is gone.
  (document.querySelector(`[data-action="save"][data-key="${CSS.escape(key)}"]`) ?? el.savedToggle).focus();
  el.status.textContent = `${savedBy(...key.split(':')) ? 'Saved' : 'Removed from saved'}. ${el.status.textContent}`;
};

/* ---------- Events ---------- */

el.search.addEventListener('input', ({ currentTarget }) => {
  state.query = currentTarget.value;
  renderList();
  syncUrl();
});

el.search.addEventListener('keydown', ({ key }) => {
  if (key === 'Escape' && state.query) {
    state.query = '';
    el.search.value = '';
    renderList();
    syncUrl();
  }
});

el.select.addEventListener('change', ({ currentTarget }) => {
  state.filters[state.view] = currentTarget.value;
  renderList();
});

// The header search is the campus-wide search: Enter opens the Global Search page.
const openGlobalSearch = (query = '') => {
  const value = query.trim();
  location.href = value ? `search.html?q=${encodeURIComponent(value)}` : 'search.html';
};

el.topSearch.addEventListener('keydown', ({ key }) => {
  if (key === 'Enter') openGlobalSearch(el.topSearch.value);
  if (key === 'Escape') el.topSearch.value = '';
});

// Roving tab index: arrow keys move between the two tabs.
$('#tabs').addEventListener('keydown', ({ key }) => {
  const order = el.tabs.map((tab) => tab.dataset.view);
  const index = order.indexOf(state.view);
  const next = { ArrowRight: (index + 1) % order.length, ArrowLeft: (index - 1 + order.length) % order.length, Home: 0, End: order.length - 1 }[key];
  if (next === undefined) return;
  setView(order[next]);
  el.tabs[next].focus();
});

const handlers = {
  tab: ({ view }) => setView(view),
  quick: ({ view }) => {
    state.quickView = view;
    renderQuick();
  },
  open: ({ type, id }, trigger) =>
    openDetail({ type, id }, { push: el.dialog.open, opener: trigger }),
  locations: (_data, trigger) => openDetail({ type: 'locations', id: 'all' }, { opener: trigger }),
  back: goBack,
  close: () => el.dialog.close(),
  save: ({ key }) => changeSaved(key),
  'toggle-saved': () => {
    state.savedOnly = !state.savedOnly;
    renderToolbar();
    renderList();
  },
  'clear-filters': resetFilters
};

document.addEventListener('click', ({ target }) => {
  if (target === el.dialog) {
    el.dialog.close(); // click on the backdrop
    return;
  }
  const trigger = target.closest('[data-action]');
  if (trigger) handlers[trigger.dataset.action]?.(trigger.dataset, trigger);
});

/* ---------- Start ---------- */

initTheme();
initMobileMenu();

const params = new URLSearchParams(location.search);
const linkedDepartment = getDepartmentById(params.get('department') ?? '');
const linkedFaculty = getFacultyById(params.get('faculty') ?? '');

state.view = VIEWS[params.get('view')] ? params.get('view') : linkedFaculty && !linkedDepartment ? 'faculty' : 'departments';
state.quickView = state.view;
state.query = params.get('q') ?? '';

renderAll();

if (linkedDepartment) openDetail({ type: 'department', id: linkedDepartment.id }, { opener: null });
else if (linkedFaculty) openDetail({ type: 'faculty', id: linkedFaculty.id }, { opener: null });

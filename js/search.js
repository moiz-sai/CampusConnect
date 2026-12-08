/* =========================================================
   CampusConnect – Global Search page (Module 4)
   Search-as-you-type across events, buildings, departments,
   faculty and clubs, with category filters, grouped results,
   recent searches and detail views.
   ========================================================= */

import {
  escapeHtml,
  formatEventMonth,
  formatEventTime,
  formatEventWeekday,
  getStartDate,
  pluralize,
  sortEvents
} from './campus-data.js';
import {
  floorName,
  getBuildingById,
  getClubById,
  getClubEvents,
  getDepartmentById,
  getDepartmentsInBuilding,
  getEventsInBuilding,
  getFacultyById,
  getFacultyInBuilding,
  getFacultyInDepartment,
  getMemberCount
} from './directory-data.js';
import {
  SEARCH_TYPES,
  addRecent,
  buildSearchIndex,
  countByType,
  debounce,
  getSearchType,
  groupByType,
  highlight,
  loadRecent,
  orderGroups,
  saveRecent,
  searchRecords
} from './search-engine.js';
import { loadJoined } from './clubs-logic.js';
import { initMobileMenu, initTheme } from './shell.js';

/* ---------- DOM references ---------- */

const $ = (selector) => document.querySelector(selector);
const el = {
  form: $('#search-form'),
  input: $('#search-input'),
  topInput: $('#campus-search'),
  clear: $('.clear-btn'),
  filters: $('#search-filters'),
  title: $('#results-title'),
  count: $('#results-count'),
  results: $('#search-results'),
  recent: $('#recent-list'),
  clearRecent: $('[data-action="clear-recent"]'),
  browse: $('#browse-list'),
  dialog: $('#detail-dialog'),
  detail: $('#detail-content')
};

/* ---------- Icons (inline SVG paths, same style as the other pages) ---------- */

const ICONS = {
  event: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  building: 'M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3',
  department: 'M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5',
  faculty:
    'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 010 6.5M18 14c2 .6 3.5 2.5 3.5 6',
  club: 'M5 21V4M5 4h12l-2 4 2 4H5',
  chevron: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  history: 'M3 12a9 9 0 109-9 9 9 0 00-6.7 3M3 3v4h4M12 8v4l3 2',
  pin: 'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2'
};

const icon = (path, size = 18) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

const SUGGESTIONS = ['Computer Science', 'Library', 'Workshop', 'Sports', 'Dr.', 'Lab'];

/* ---------- State ---------- */

const joinedClubs = loadJoined();
const index = buildSearchIndex({ joinedIds: joinedClubs });
const totals = countByType(index);
const validTypes = ['all', ...SEARCH_TYPES.map(({ id }) => id)];

const state = {
  query: '',
  type: 'all',
  recent: loadRecent(),
  stack: [], // keys of the detail views opened, newest last (for the Back button)
  opener: null
};

/* ---------- URL (so a search can be bookmarked or shared) ---------- */

const syncUrl = () => {
  const params = new URLSearchParams();
  if (state.query.trim()) params.set('q', state.query.trim());
  if (state.type !== 'all') params.set('type', state.type);
  if (state.stack.length) params.set('open', state.stack.at(-1));
  const search = params.toString();
  try {
    history.replaceState(null, '', `${location.pathname}${search ? `?${search}` : ''}`);
  } catch {
    // The URL is a convenience; search works without it.
  }
};

/* ---------- Filters ---------- */

const renderFilters = (counts) => {
  const options = [{ id: 'all', label: 'All' }, ...SEARCH_TYPES];
  el.filters.innerHTML = options
    .map(
      ({ id, label }) => `
    <button type="button" class="filter" data-action="filter" data-type="${id}" aria-pressed="${id === state.type}">
      ${label}<span class="filter-count">${counts[id]}</span>
    </button>`
    )
    .join('');
};

/* ---------- Results ---------- */

const resultMedia = (record) => {
  if (record.type !== 'event') return `<span class="result-icon">${icon(ICONS[record.type], 26)}</span>`;
  const event = { start: record.start };
  return `<span class="result-date"><span class="mon">${formatEventMonth(event)}</span><span class="disp day">${getStartDate(event).getDate()}</span></span>`;
};

const resultItem = (record) => {
  const { single } = getSearchType(record.type);
  const body = `
    ${resultMedia(record)}
    <span class="result-body">
      <span class="result-title">${highlight(record.title, state.query)}</span>
      <span class="result-sub">${highlight(record.subtitle, state.query)}</span>
      <span class="result-meta">${icon(record.type === 'event' ? ICONS.clock : ICONS.pin, 14)}<span>${escapeHtml(record.meta)}</span></span>
    </span>
    <span class="tag result-tag">${single}</span>
    <span class="result-chevron">${icon(ICONS.chevron, 20)}</span>`;

  // Events open on the Events page; the other categories open a detail view here.
  return record.url
    ? `<li><a class="result" href="${escapeHtml(record.url)}" data-action="result">${body}</a></li>`
    : `<li><button type="button" class="result" data-action="open" data-key="${escapeHtml(record.key)}"
         aria-haspopup="dialog">${body}</button></li>`;
};

const renderGroups = (results) => {
  const groups = groupByType(results);
  return orderGroups(groups)
    .map((type) => {
      const { label } = getSearchType(type);
      return `
      <section class="result-group" aria-labelledby="group-${type}">
        <h3 class="group-title" id="group-${type}">${icon(ICONS[type], 20)}${label} <span class="muted">(${groups[type].length})</span></h3>
        <ul class="result-list">${groups[type].map(resultItem).join('')}</ul>
      </section>`;
    })
    .join('');
};

const renderIntro = () => `
  <div class="search-intro">
    <p class="muted">Search across events, buildings, departments, faculty members and clubs. Try one of these:</p>
    <div class="suggestions">
      ${SUGGESTIONS.map((query) => `<button type="button" class="chip-btn" data-action="suggest" data-query="${escapeHtml(query)}">${escapeHtml(query)}</button>`).join('')}
    </div>
  </div>`;

const renderEmpty = () => `
  <div class="empty-state">
    <h3 class="disp">No results found</h3>
    <p class="muted">Nothing matches “${escapeHtml(state.query.trim())}”${state.type === 'all' ? '' : ` in ${getSearchType(state.type).label}`}. Check the spelling or try a shorter word.</p>
    <div class="btn-row">
      ${state.type === 'all' ? '' : '<button type="button" class="btn btn-outline" data-action="filter" data-type="all">Search all categories</button>'}
      <button type="button" class="btn btn-outline" data-action="clear">Clear search</button>
    </div>
  </div>`;

const run = () => {
  const query = state.query.trim();
  const all = searchRecords(index, query, 'all');
  const counts = query ? countByType(all) : totals;
  const results = state.type === 'all' ? all : searchRecords(index, query, state.type);
  const typeLabel = getSearchType(state.type)?.label;

  renderFilters(counts);

  if (!query && state.type === 'all') {
    el.title.textContent = 'Start searching';
    el.count.textContent = '';
    el.results.innerHTML = renderIntro();
  } else if (!results.length) {
    el.title.textContent = `No results for “${query}”`;
    el.count.textContent = '0 results found';
    el.results.innerHTML = renderEmpty();
  } else {
    el.title.textContent = query ? `Search results for “${query}”` : `All ${typeLabel}`;
    el.count.textContent = `${pluralize(results.length, 'result')} found${typeLabel ? ` in ${typeLabel}` : ''}`;
    el.results.innerHTML = renderGroups(results);
  }

  syncUrl();
};

const debouncedRun = debounce(run, 250);

/* ---------- Side panel: recent searches and categories ---------- */

const renderRecent = () => {
  el.clearRecent.hidden = state.recent.length === 0;
  el.recent.innerHTML = state.recent.length
    ? state.recent
        .map(
          (query) => `
      <li><button type="button" class="side-item" data-action="suggest" data-query="${escapeHtml(query)}">
        ${icon(ICONS.history)}<span class="grow">${escapeHtml(query)}</span></button></li>`
        )
        .join('')
    : '<li class="muted small side-empty">Your searches will appear here.</li>';
};

const renderBrowse = () => {
  el.browse.innerHTML = SEARCH_TYPES.map(
    ({ id, label }) => `
    <li><button type="button" class="side-item" data-action="browse" data-type="${id}">
      ${icon(ICONS[id])}<span class="grow">${label}</span><span class="muted small">${totals[id]}</span></button></li>`
  ).join('');
};

const rememberQuery = () => {
  const next = addRecent(state.recent, state.query);
  if (next === state.recent) return;
  state.recent = next;
  saveRecent(state.recent);
  renderRecent();
};

/* ---------- Query input (page field and header field stay in sync) ---------- */

const setQuery = (value, source = null) => {
  state.query = value;
  [el.input, el.topInput].forEach((input) => {
    if (input !== source) input.value = value;
  });
  el.clear.hidden = value === '';
};

const runNow = () => {
  debouncedRun.cancel();
  run();
};

[el.input, el.topInput].forEach((input) => {
  input.addEventListener('input', ({ currentTarget }) => {
    setQuery(currentTarget.value, currentTarget);
    debouncedRun();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      setQuery('');
      runNow();
    }
  });
});

el.form.addEventListener('submit', (event) => {
  event.preventDefault();
  runNow();
  rememberQuery();
});

// The header field is outside the form, so Enter there searches too.
el.topInput.addEventListener('keydown', ({ key }) => {
  if (key === 'Enter') {
    runNow();
    rememberQuery();
  }
});

/* ---------- Detail views ---------- */

const relatedButton = (key, title, sub, path) => `
  <li><button type="button" class="related" data-action="open" data-key="${escapeHtml(key)}">
    <span class="related-icon">${icon(path)}</span>
    <span class="grow"><span class="related-title">${escapeHtml(title)}</span>${sub ? `<span class="related-sub">${escapeHtml(sub)}</span>` : ''}</span>
    ${icon(ICONS.chevron)}
  </button></li>`;

const eventLink = (event) => `
  <li><a class="related" href="events.html?event=${encodeURIComponent(event.id)}">
    <span class="date-sm"><span class="disp day">${getStartDate(event).getDate()}</span><span class="mon">${formatEventMonth(event)}</span></span>
    <span class="grow"><span class="related-title">${escapeHtml(event.title)}</span>
      <span class="related-sub">${formatEventWeekday(event)}, ${formatEventTime(event)}, ${escapeHtml(event.venue)}</span></span>
    ${icon(ICONS.chevron)}
  </a></li>`;

const section = (title, body) =>
  body ? `<section class="detail-section"><h3 class="detail-h">${title}</h3>${body}</section>` : '';

const list = (items, render) => (items.length ? `<ul class="related-list">${items.map(render).join('')}</ul>` : '');

const departmentButton = (department) =>
  relatedButton(`department:${department.id}`, department.name, `Programs: ${department.programs.join(', ')}`, ICONS.department);
const facultyButton = (member) =>
  relatedButton(`faculty:${member.id}`, member.name, member.designation, ICONS.faculty);
const buildingButton = (building, sub = building.description) =>
  relatedButton(`building:${building.id}`, building.name, sub, ICONS.building);

const tags = (items) => `<div class="tag-row">${items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join('')}</div>`;

const DETAILS = {
  building: (building) => {
    const floors = Array.from({ length: building.floors }, (_, floor) => floor)
      .map((floor) => {
        const rooms = building.rooms.filter((room) => room.floor === floor);
        if (!rooms.length) return '';
        return `
          <div class="floor">
            <h4 class="floor-name">${floorName(floor)}</h4>
            <ul class="room-list">${rooms
              .map((room) => `<li><span>${escapeHtml(room.name)}</span><span class="tag tag-muted">${room.kind}</span></li>`)
              .join('')}</ul>
          </div>`;
      })
      .join('');
    const events = sortEvents(getEventsInBuilding(building.id));
    return {
      title: building.name,
      body: `
        <p class="dialog-desc">${escapeHtml(building.description)}</p>
        <dl class="detail-list">
          <dt>Code</dt><dd>${escapeHtml(building.short)}</dd>
          <dt>Floors</dt><dd>${building.floors}</dd>
        </dl>
        ${section('Facilities', tags(building.facilities))}
        ${section('Floors, rooms and labs', `<div class="floors">${floors}</div>`)}
        ${section('Departments here', list(getDepartmentsInBuilding(building.id), departmentButton))}
        ${section('Faculty offices here', list(getFacultyInBuilding(building.id), facultyButton))}
        ${section('Events here', list(events, eventLink))}`
    };
  },

  department: (department) => {
    const building = getBuildingById(department.buildingId);
    return {
      title: department.name,
      body: `
        <p class="dialog-desc">${escapeHtml(department.description)}</p>
        ${section('Programs offered', tags(department.programs))}
        ${section('Facilities', tags(department.facilities))}
        ${section('Location', building ? list([building], (item) => buildingButton(item)) : '')}
        ${section(`Faculty (${getFacultyInDepartment(department.id).length})`, list(getFacultyInDepartment(department.id), facultyButton))}`
    };
  },

  faculty: (member) => {
    const department = getDepartmentById(member.departmentId);
    const building = getBuildingById(member.buildingId);
    const initials = member.name
      .replace(/^(Dr|Mr|Ms|Mrs|Engr|Prof)\.\s*/, '')
      .split(' ')
      .map((word) => word[0])
      .join('')
      .slice(0, 2);
    return {
      title: member.name,
      body: `
        <div class="profile-head">
          <span class="profile-avatar disp" aria-hidden="true">${escapeHtml(initials)}</span>
          <p class="dialog-desc">${escapeHtml(member.designation)}${department ? `, ${escapeHtml(department.name)}` : ''}</p>
        </div>
        <dl class="detail-list">
          <dt>Office</dt><dd>${escapeHtml(member.office)}${building ? `, ${escapeHtml(building.name)}` : ''}</dd>
          <dt>Office hours</dt><dd>${escapeHtml(member.officeHours)}</dd>
          <dt>Email</dt><dd><a class="link" href="mailto:${escapeHtml(member.email)}">${escapeHtml(member.email)}</a></dd>
        </dl>
        ${section('Research interests', tags(member.research))}
        ${section('Publications', member.publications.length ? `<ul class="plain-list">${member.publications.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : '<p class="muted small">No publications listed.</p>')}
        ${section('Department', department ? list([department], departmentButton) : '')}
        ${section('Office location', building ? list([building], (item) => buildingButton(item, `${member.office}, ${item.name}`)) : '')}`
    };
  },

  club: (club) => {
    const building = getBuildingById(club.buildingId);
    const events = sortEvents(getClubEvents(club));
    return {
      title: club.name,
      body: `
        <p class="dialog-desc">${escapeHtml(club.description)}</p>
        <dl class="detail-list">
          <dt>Category</dt><dd>${escapeHtml(club.category)}</dd>
          <dt>Members</dt><dd>${getMemberCount(club, joinedClubs)}</dd>
        </dl>
        ${section('Objectives', `<ul class="plain-list">${club.objectives.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`)}
        ${section('Announcements', `<ul class="plain-list">${club.announcements.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`)}
        ${section('Club events', list(events, eventLink))}
        ${section('Meets at', building ? list([building], (item) => buildingButton(item)) : '')}
        <div class="dialog-actions"><a class="btn btn-primary" href="clubs.html?club=${encodeURIComponent(club.id)}">Open in Clubs &amp; Societies</a></div>`
    };
  }
};

const LOOKUPS = { building: getBuildingById, department: getDepartmentById, faculty: getFacultyById, club: getClubById };

const findItem = (key = '') => {
  const [type, id] = key.split(':');
  const item = LOOKUPS[type]?.(id);
  return item ? { type, item } : null;
};

const renderDetail = () => {
  const found = findItem(state.stack.at(-1));
  if (!found) return;
  const { title, body } = DETAILS[found.type](found.item);
  const previous = findItem(state.stack.at(-2));

  el.detail.innerHTML = `
    <div class="dialog-head">
      <div class="dialog-tags">
        ${previous ? `<button type="button" class="link link-sm back-btn" data-action="back">${icon(ICONS.back, 16)}Back to ${escapeHtml(previous.item.name)}</button>` : ''}
        <span class="tag">${getSearchType(found.type).single}</span>
      </div>
      <button type="button" class="icon-btn" data-action="close" aria-label="Close details">${icon(ICONS.close, 20)}</button>
    </div>
    <h2 id="detail-title" class="disp dialog-title" tabindex="-1">${escapeHtml(title)}</h2>
    ${body}`;
  el.dialog.scrollTop = 0;
  syncUrl();
};

const openDetail = (key, trigger = document.activeElement) => {
  if (!findItem(key)) return;
  if (el.dialog.open) {
    state.stack.push(key);
  } else {
    state.stack = [key];
    state.opener = trigger;
  }
  renderDetail();
  if (!el.dialog.open) {
    if (typeof el.dialog.showModal === 'function') el.dialog.showModal();
    else el.dialog.setAttribute('open', '');
  }
  el.detail.querySelector('#detail-title')?.focus();
};

el.dialog.addEventListener('close', () => {
  state.stack = [];
  syncUrl();
  if (document.contains(state.opener)) state.opener.focus();
});

/* ---------- Click handling (one delegated listener) ---------- */

const handlers = {
  filter: ({ type }) => {
    state.type = validTypes.includes(type) ? type : 'all';
    runNow();
  },
  browse: ({ type }) => {
    state.type = type;
    runNow();
    el.results.scrollIntoView({ block: 'start', behavior: 'smooth' });
  },
  suggest: ({ query }) => {
    setQuery(query);
    runNow();
    rememberQuery();
    el.input.focus();
  },
  clear: () => {
    setQuery('');
    runNow();
    el.input.focus();
  },
  'clear-recent': () => {
    state.recent = [];
    saveRecent(state.recent);
    renderRecent();
    el.input.focus();
  },
  result: () => rememberQuery(), // the link itself navigates to the Events page
  open: ({ key }, trigger) => {
    if (!el.dialog.open) rememberQuery();
    openDetail(key, trigger);
  },
  back: () => {
    state.stack.pop();
    renderDetail();
    el.detail.querySelector('[data-action="close"]')?.focus();
  },
  close: () => el.dialog.close()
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
renderRecent();
renderBrowse();

const params = new URLSearchParams(location.search);
const initialType = params.get('type');
if (validTypes.includes(initialType)) state.type = initialType;
setQuery(params.get('q') ?? '');
run();

const initialOpen = params.get('open');
if (initialOpen) openDetail(initialOpen, el.input);
else if (!state.query) el.input.focus();

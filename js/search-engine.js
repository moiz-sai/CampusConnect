/* =========================================================
   CampusConnect – Global Search engine (Module 4)
   Pure functions only (no DOM), so they can be tested on their own:
   building the index, scoring, grouping with reduce, debounce,
   highlighting and the recent-searches list.
   ========================================================= */

import {
  campusEvents,
  escapeHtml,
  formatEventDate,
  formatEventTime,
  formatEventWeekday,
  normalize,
  sortEvents
} from './campus-data.js';
import {
  buildings,
  clubs,
  departments,
  faculty,
  getBuildingById,
  getBuildingForLocation,
  getDepartmentById,
  getDepartmentsInBuilding,
  getFacultyInDepartment,
  getMemberCount
} from './directory-data.js';

/* Display order of the categories and their labels. */
export const SEARCH_TYPES = [
  { id: 'event', label: 'Events', single: 'Event' },
  { id: 'building', label: 'Buildings', single: 'Building' },
  { id: 'department', label: 'Departments', single: 'Department' },
  { id: 'faculty', label: 'Faculty', single: 'Faculty' },
  { id: 'club', label: 'Clubs', single: 'Club' }
];

export const getSearchType = (id) => SEARCH_TYPES.find((type) => type.id === id);

/* ---------- Index ----------
   Every searchable item becomes one flat record with the same shape:
   { key, type, id, title, subtitle, meta, text, url, start }
   `text` holds the extra words a record can be found by. `url` is set
   when another page can show the item (events open on events.html). */

const join = (...parts) => parts.flat().filter(Boolean).join(' ');

const eventRecord = (event) => {
  const building = getBuildingForLocation(event.locationId);
  return {
    key: `event:${event.id}`,
    type: 'event',
    id: event.id,
    title: event.title,
    subtitle: `${event.category} · ${event.venue}`,
    meta: `${formatEventWeekday(event)}, ${formatEventDate(event)}, ${formatEventTime(event)}`,
    text: join(event.category, event.venue, building?.name, event.organizer, event.description, formatEventDate(event)),
    url: `events.html?event=${encodeURIComponent(event.id)}`,
    start: event.start
  };
};

const buildingRecord = (building) => {
  const inside = getDepartmentsInBuilding(building.id).map(({ name }) => name);
  return {
    key: `building:${building.id}`,
    type: 'building',
    id: building.id,
    title: building.name,
    subtitle: `${building.floors} floor${building.floors === 1 ? '' : 's'}${inside.length ? ` · ${inside.join(', ')}` : ''}`,
    meta: building.facilities.slice(0, 3).join(', '),
    text: join(building.short, building.description, building.facilities, building.rooms.map(({ name }) => name), inside),
    url: null
  };
};

const departmentRecord = (department) => {
  const building = getBuildingById(department.buildingId);
  const people = getFacultyInDepartment(department.id);
  return {
    key: `department:${department.id}`,
    type: 'department',
    id: department.id,
    title: department.name,
    subtitle: `Department of ${department.name}`,
    meta: `Programs: ${department.programs.join(', ')}`,
    text: join(department.description, department.programs, department.facilities, building?.name, `${people.length} faculty`),
    url: null
  };
};

const facultyRecord = (member) => {
  const department = getDepartmentById(member.departmentId);
  const building = getBuildingById(member.buildingId);
  return {
    key: `faculty:${member.id}`,
    type: 'faculty',
    id: member.id,
    title: member.name,
    subtitle: `${member.designation} · ${department?.name ?? ''}`,
    meta: `${member.office}, ${building?.name ?? ''}`,
    text: join(member.designation, department?.name, building?.name, member.office, member.research, member.publications),
    url: null
  };
};

const clubRecord = (club, joinedIds) => ({
  key: `club:${club.id}`,
  type: 'club',
  id: club.id,
  title: club.name,
  subtitle: `${club.tagLabel ?? club.category} · ${getMemberCount(club, joinedIds)} members`,
  meta: club.description,
  text: join(club.category, club.tagLabel, club.tagline, club.description, club.objectives),
  url: null
});

export const buildSearchIndex = ({
  events = campusEvents,
  buildingList = buildings,
  departmentList = departments,
  facultyList = faculty,
  clubList = clubs,
  joinedIds = [] // clubs the student has joined, so member counts match the Clubs page
} = {}) => [
  ...sortEvents(events).map(eventRecord),
  ...buildingList.map(buildingRecord),
  ...departmentList.map(departmentRecord),
  ...facultyList.map(facultyRecord),
  ...clubList.map((club) => clubRecord(club, joinedIds))
];

/* ---------- Matching and scoring ---------- */

export const tokenize = (query = '') => normalize(query).split(/\s+/).filter(Boolean);

const WORD_SPLIT = /[\s\-–&,.()/·:]+/;

/* Every word of the query must appear somewhere (AND search).
   Title matches score higher than matches in the other fields,
   so "library" ranks the Central Library above events held there. */
export const scoreRecord = (record, tokens) => {
  if (!tokens.length) return 0;
  const title = normalize(record.title);
  const titleWords = title.split(WORD_SPLIT);
  const other = normalize(`${record.subtitle} ${record.meta} ${record.text}`);

  let score = 0;
  for (const token of tokens) {
    if (title.startsWith(token)) score += 10;
    else if (titleWords.some((word) => word.startsWith(token))) score += 7;
    else if (title.includes(token)) score += 4;
    else if (other.includes(token)) score += 1;
    else return 0;
  }
  if (title === tokens.join(' ')) score += 20;
  return score;
};

/* Returns matching records, best first. With an empty query a single
   category is listed in full (browse mode); "all" returns nothing. */
export const searchRecords = (index, query, type = 'all') => {
  const tokens = tokenize(query);
  const inType = (record) => type === 'all' || record.type === type;

  if (!tokens.length) {
    return type === 'all' ? [] : index.filter(inType).map((record) => ({ ...record, score: 0 }));
  }

  return index
    .filter(inType)
    .map((record) => ({ ...record, score: scoreRecord(record, tokens) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
};

/* { event: [...], faculty: [...] } */
export const groupByType = (results) =>
  results.reduce((groups, result) => ({ ...groups, [result.type]: [...(groups[result.type] ?? []), result] }), {});

/* { all: 6, event: 2, building: 0, ... } */
export const countByType = (results) =>
  results.reduce(
    (counts, { type }) => ({ ...counts, all: counts.all + 1, [type]: counts[type] + 1 }),
    Object.fromEntries([['all', 0], ...SEARCH_TYPES.map(({ id }) => [id, 0])])
  );

/* Groups in the order of their best result; ties keep the SEARCH_TYPES order. */
export const orderGroups = (groups) =>
  SEARCH_TYPES.map(({ id }) => id)
    .filter((id) => groups[id]?.length)
    .sort((a, b) => groups[b][0].score - groups[a][0].score);

/* ---------- Highlighting ---------- */

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* Escapes the text and wraps each matched query word in <mark>. */
export const highlight = (text = '', query = '') => {
  const tokens = tokenize(query);
  if (!tokens.length) return escapeHtml(text);
  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'gi');
  return String(text)
    .split(pattern)
    .map((part, index) => (index % 2 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
    .join('');
};

/* ---------- Debounce ---------- */

export const debounce = (fn, wait = 250) => {
  let timer;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
};

/* ---------- Recent searches (localStorage) ---------- */

const RECENT_KEY = 'cc-recent-searches';
export const MAX_RECENT = 5;

export const addRecent = (list, query) => {
  const value = query.trim();
  if (!value) return list;
  const rest = list.filter((item) => normalize(item) !== normalize(value));
  return [value, ...rest].slice(0, MAX_RECENT);
};

export const loadRecent = (storage = globalThis.localStorage) => {
  try {
    const saved = JSON.parse(storage.getItem(RECENT_KEY));
    return Array.isArray(saved) ? saved.filter((item) => typeof item === 'string').slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
};

export const saveRecent = (list, storage = globalThis.localStorage) => {
  try {
    storage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    // Recent searches are a convenience; search works without them.
  }
};

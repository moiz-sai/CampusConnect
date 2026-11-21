/* =========================================================
   CampusConnect – Departments & Faculty logic (Module 5)
   Pure functions with no DOM access, so they can be tested in
   Node and reused by other modules (Campus Map, Clubs).
   ========================================================= */

import { normalize } from './campus-data.js';
import {
  getBuildingById,
  getDepartmentById,
  getFacultyInDepartment
} from './directory-data.js';

/* ---------- Names ---------- */

const HONORIFIC = /^(dr|mr|ms|mrs|prof|engr)\.?\s+/i;

/* "Dr. Ayesha Khan" -> "Ayesha Khan" (used for sorting and initials). */
export const plainName = (name = '') => name.replace(HONORIFIC, '').trim();

/* "Dr. Ayesha Khan" -> "AK" */
export const initials = (name = '') =>
  plainName(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

const byName = (a, b) => plainName(a.name).localeCompare(plainName(b.name));

/* ---------- Search text ---------- */

export const tokenize = (query = '') => [...new Set(normalize(query).split(/\s+/).filter(Boolean))];

const join = (...parts) => normalize(parts.flat().filter(Boolean).join(' '));

export const departmentText = (department) => {
  const building = getBuildingById(department.buildingId);
  const people = getFacultyInDepartment(department.id);
  return join(
    department.name,
    department.description,
    department.programs,
    department.facilities,
    building?.name,
    building?.short,
    people.map((person) => person.name)
  );
};

export const facultyText = (member) => {
  const department = getDepartmentById(member.departmentId);
  const building = getBuildingById(member.buildingId);
  return join(
    member.name,
    member.designation,
    department?.name,
    building?.name,
    building?.short,
    member.office,
    member.research,
    member.publications
  );
};

/* Every typed word must appear somewhere in the item (AND search). */
const matchesTokens = (text, tokens) => tokens.every((token) => text.includes(token));

/* ---------- Filtering ---------- */

export const savedKey = (type, id) => `${type}:${id}`;

/* options: { query, buildingId, saved: string[] | null }
   `saved` is only passed when the "Saved" filter is on. */
export const filterDepartments = (list, { query = '', buildingId = 'all', saved = null } = {}) => {
  const tokens = tokenize(query);
  return list
    .filter((department) => buildingId === 'all' || department.buildingId === buildingId)
    .filter((department) => !saved || saved.includes(savedKey('department', department.id)))
    .filter((department) => matchesTokens(departmentText(department), tokens))
    .sort(byName);
};

/* options: { query, departmentId, saved } */
export const filterFaculty = (list, { query = '', departmentId = 'all', saved = null } = {}) => {
  const tokens = tokenize(query);
  return list
    .filter((member) => departmentId === 'all' || member.departmentId === departmentId)
    .filter((member) => !saved || saved.includes(savedKey('faculty', member.id)))
    .filter((member) => matchesTokens(facultyText(member), tokens))
    .sort(byName);
};

/* Buildings that actually host a department, for the department filter menu. */
export const buildingsWithDepartments = (departments, buildings) =>
  buildings.filter(({ id }) => departments.some((department) => department.buildingId === id));

/* ---------- Saved items (bookmarks) ---------- */

export const SAVED_KEY = 'cc-saved-directory';

export const toggleSaved = (list, key) => (list.includes(key) ? list.filter((item) => item !== key) : [...list, key]);

/* Drops saved keys whose record no longer exists, so stale browser data cannot break the page. */
export const loadSaved = (isKnown = () => true, storage = globalThis.localStorage) => {
  try {
    const saved = JSON.parse(storage.getItem(SAVED_KEY));
    return Array.isArray(saved) ? saved.filter((key) => typeof key === 'string' && isKnown(key)) : [];
  } catch {
    return [];
  }
};

export const saveSaved = (list, storage = globalThis.localStorage) => {
  try {
    storage.setItem(SAVED_KEY, JSON.stringify(list));
  } catch {
    // Bookmarks still work for this visit when storage is unavailable.
  }
};

/* ---------- Result summary (screen-reader friendly) ---------- */

export const summarize = ({ count, noun, query = '', filterLabel = '', savedOnly = false }) => {
  if (count === 0) return `No ${noun}s match your filters.`;
  const parts = [`Showing ${count} ${noun}${count === 1 ? '' : 's'}`];
  if (savedOnly) parts.push('you saved');
  if (filterLabel) parts.push(`in ${filterLabel}`);
  if (query.trim()) parts.push(`matching “${query.trim()}”`);
  return `${parts.join(' ')}.`;
};

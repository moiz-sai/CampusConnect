/* =========================================================
   CampusConnect – Clubs & Societies logic (Module 6)
   Pure functions with no DOM access, so they can be tested in
   Node and reused by the Dashboard, Events and Search modules.
   Club records live in directory-data.js (one copy for the whole app).
   ========================================================= */

import { campusEvents, hasStarted, normalize, sortEvents } from './campus-data.js';
import {
  CLUB_CATEGORIES,
  clubs as allClubs,
  getBuildingById,
  getClubByName,
  getClubById,
  getFacultyById,
  getMemberCount
} from './directory-data.js';
import { initials, plainName, summarize, tokenize } from './directory-logic.js';

export { CLUB_CATEGORIES, summarize };

/* ---------- Names and labels ---------- */

/* The demo student, same name as the header on every page. */
export const DEMO_STUDENT = 'Sample Student';

/* "Debating Society" -> "DS" (used by the Dashboard's joined-club chips and the member list). */
export const clubInitials = (club) => initials(club.name);

/* The label printed on a card: the friendly tag when a club has one, otherwise its category. */
export const clubTagLabel = (club) => club.tagLabel ?? club.category;

const byName = (a, b) => plainName(a.name).localeCompare(plainName(b.name));

/* ---------- Search and filters ---------- */

/* Everything a club can be found by, lower-cased, so "debate", "blood" or "AB-1" all work. */
export const clubText = (club) => {
  const building = getBuildingById(club.buildingId);
  return normalize(
    [club.name, club.tagline, clubTagLabel(club), club.category, club.description, club.objectives, building?.name, building?.short]
      .flat()
      .filter(Boolean)
      .join(' ')
  );
};

/* options: { query, category, joined: string[] | null }
   Every typed word must appear somewhere in the club (AND search). */
export const filterClubs = (list, { query = '', category = 'All', joined = null } = {}) => {
  const tokens = tokenize(query);
  return list
    .filter((club) => category === 'All' || club.category === category)
    .filter((club) => !joined || joined.includes(club.id))
    .filter((club) => {
      const text = clubText(club);
      return tokens.every((token) => text.includes(token));
    })
    .sort(byName);
};

/* Featured clubs go in the top row; the rest are listed under "Explore All Clubs". */
export const splitFeatured = (list) => ({
  featured: list.filter(({ featured }) => featured),
  rest: list.filter(({ featured }) => !featured)
});

/* { Technology: 3, Sports: 1, ... } – clubs per category, for the filter pills. */
export const countByCategory = (list = allClubs) =>
  list.reduce((counts, { category }) => ({ ...counts, [category]: (counts[category] ?? 0) + 1 }), {});

/* ---------- Membership (join / leave), saved in localStorage ---------- */

export const JOINED_KEY = 'cc-joined-clubs';

/* Matches the sample "Joined clubs" the Dashboard showed before memberships were shared. */
export const DEFAULT_JOINED = ['coding-club', 'debating-society'];

export const toggleJoined = (ids, clubId) => (ids.includes(clubId) ? ids.filter((id) => id !== clubId) : [...ids, clubId]);

/* Falls back to the sample memberships on a first visit; unknown or duplicate ids are dropped. */
export const loadJoined = (storage = globalThis.localStorage) => {
  try {
    const saved = JSON.parse(storage.getItem(JOINED_KEY));
    if (!Array.isArray(saved)) return [...DEFAULT_JOINED];
    return [...new Set(saved.filter((id) => typeof id === 'string' && getClubById(id)))];
  } catch {
    return [...DEFAULT_JOINED];
  }
};

export const saveJoined = (ids, storage = globalThis.localStorage) => {
  try {
    storage.setItem(JOINED_KEY, JSON.stringify(ids));
  } catch {
    // Membership still works for this visit when storage is unavailable.
  }
};

/* The clubs the student has joined, as full records, A–Z. */
export const getJoinedClubs = (ids, list = allClubs) => list.filter(({ id }) => ids.includes(id)).sort(byName);

/* ---------- Member list ---------- */

/* [{ name, role, you }] – the president first, then the demo student when joined, then the sample members.
   `hiddenCount` is how many more members the club has than are named here. */
export const getClubMembers = (club, joinedIds = []) => {
  const joined = joinedIds.includes(club.id);
  const named = [
    { name: club.president, role: 'President', you: false },
    ...(joined ? [{ name: DEMO_STUDENT, role: 'Member', you: true }] : []),
    ...club.memberNames.map((name) => ({ name, role: 'Member', you: false }))
  ];
  return { named, hiddenCount: Math.max(0, getMemberCount(club, joinedIds) - named.length) };
};

export const getAdvisor = (club) => getFacultyById(club.advisorId);

/* ---------- Club events ---------- */

/* Events run by any club, upcoming ones first (soonest first), then events that have already started.
   Each entry also carries its club so the Clubs page can show who runs it. */
export const getClubEventFeed = (events = campusEvents, now = new Date()) =>
  sortEvents(events, now)
    .map((event) => ({ event, club: getClubByName(event.organizer) }))
    .filter(({ club }) => club);

/* The short "Upcoming Club Events" list. When nothing is upcoming (sample dates pass),
   the most recent events are returned instead and `isUpcoming` is false so the page can say so. */
export const getUpcomingClubEvents = (events = campusEvents, now = new Date(), limit = 2) => {
  const feed = getClubEventFeed(events, now);
  const upcoming = feed.filter(({ event }) => !hasStarted(event, now));
  const isUpcoming = upcoming.length > 0;
  return { items: (isUpcoming ? upcoming : feed).slice(0, limit), isUpcoming };
};

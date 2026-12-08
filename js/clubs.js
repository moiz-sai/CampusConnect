import {
  escapeHtml,
  formatEventMonth,
  formatEventTime,
  formatEventWeekday,
  getCountdown,
  getStartDate,
  hasStarted,
  pluralize,
  sortEvents
} from './campus-data.js';
import { clubs, getBuildingById, getClubById, getClubEvents, getMemberCount } from './directory-data.js';
import { initials } from './directory-logic.js';
import {
  CLUB_CATEGORIES,
  clubTagLabel,
  filterClubs,
  getAdvisor,
  getClubMembers,
  getJoinedClubs,
  getUpcomingClubEvents,
  loadJoined,
  saveJoined,
  splitFeatured,
  summarize,
  toggleJoined
} from './clubs-logic.js';
import { initMobileMenu, initTheme } from './shell.js';

/* ---------- DOM references ---------- */

const $ = (selector) => document.querySelector(selector);
const el = {
  topSearch: $('#campus-search'),
  search: $('#club-search'),
  clear: $('#club-clear'),
  filters: $('#club-filters'),
  status: $('#club-status'),
  featuredSection: $('#featured-section'),
  featuredHeading: $('#featured-heading'),
  featuredList: $('#featured-list'),
  exploreSection: $('#explore-section'),
  list: $('#club-list'),
  empty: $('#club-empty'),
  myClubs: $('#my-clubs-body'),
  clubEvents: $('#club-events-body'),
  dialog: $('#detail-dialog'),
  dialogContent: $('#detail-content'),
  dialogStatus: $('#detail-status')
};

/* ---------- Icons (inline SVG paths, same style as the rest of the app) ---------- */

const ICONS = {
  // club artwork
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  chip: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  speech: 'M4 4h11a1 1 0 011 1v7a1 1 0 01-1 1H9l-4 3v-3H4a1 1 0 01-1-1V5a1 1 0 011-1zM19 9h1a1 1 0 011 1v7a1 1 0 01-1 1h-1v3l-4-3h-5',
  quiz: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.1-1.5 2.2M12 17h.01',
  ball: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 8l3.5 2.5-1.3 4h-4.4l-1.3-4zM12 3v5M20.5 9.5l-5-1M17.5 19l-3.3-4.5M6.5 19l3.3-4.5M3.5 9.5l5-1',
  palette: 'M12 3a9 9 0 100 18c1.4 0 2-1 2-2s-.6-1.6-.6-2.5S14 15 15.5 15H18a3 3 0 003-3c0-4.4-4-9-9-9zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01',
  music: 'M9 18V6l10-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.4A4 4 0 0119 10c0 5.6-7 10-7 10z',
  flag: 'M5 21V4M5 4h12l-2 4 2 4H5',
  // interface
  people: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 010 6.5M18 14c2 .6 3.5 2.5 3.5 6',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  chevron: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  pin: 'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14'
};

const icon = (path, size = 16, className = '') =>
  `<svg class="icon${className ? ` ${className}` : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

const ALL = 'All';
const MAX_MY_CLUBS = 3;

/* ---------- State ---------- */

const params = new URLSearchParams(location.search);

const state = {
  query: params.get('q') ?? '',
  category: [ALL, ...CLUB_CATEGORIES].includes(params.get('category')) ? params.get('category') : ALL,
  joined: loadJoined(),
  stack: [], // detail views open in the dialog, newest last: { type: 'club' | 'list', id }
  opener: null
};

/* ---------- Small helpers ---------- */

const isJoined = (club) => state.joined.includes(club.id);
const memberCount = (club) => getMemberCount(club, state.joined);
const membersText = (club) => `${memberCount(club)} Members`;

const announce = (message) => {
  el.status.textContent = message;
  if (el.dialog.open) el.dialogStatus.textContent = message;
};

const joinedBadge = () => `<span class="registered">${icon(ICONS.check, 14)}Joined</span>`;

/* Photo when a club has one; otherwise artwork: a category colour with the club's icon. */
const clubArt = (club, size = 56) => `
  <div class="club-art" data-cat="${escapeHtml(club.category)}" aria-hidden="true">
    ${club.image ? `<img class="art-photo" src="${escapeHtml(club.image)}" alt="" loading="lazy">` : icon(ICONS[club.icon] ?? ICONS.flag, size, 'art-icon')}
  </div>`;

const clubTile = (club) => `
  <span class="club-art tile" data-cat="${escapeHtml(club.category)}" aria-hidden="true">${icon(ICONS[club.icon] ?? ICONS.flag, 26)}</span>`;

/* ---------- Filters ---------- */

const renderFilters = () => {
  el.filters.innerHTML = [ALL, ...CLUB_CATEGORIES]
    .map(
      (category) => `
    <button type="button" class="filter" data-action="filter" data-category="${escapeHtml(category)}"
      aria-pressed="${category === state.category}">${escapeHtml(category)}</button>`
    )
    .join('');
};

const syncFilterState = () => {
  el.filters.querySelectorAll('.filter').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.category === state.category));
  });
};

const syncSearchInputs = (source) => {
  [el.topSearch, el.search].forEach((input) => {
    if (input !== source) input.value = state.query;
  });
  el.clear.hidden = !state.query;
};

/* ---------- Cards ---------- */

/* Joining is the bookmark button on a card; the club detail has the full Join / Leave button. */
const bookmarkButton = (club) => {
  const joined = isJoined(club);
  return `
    <button type="button" class="bookmark" data-action="toggle-join" data-id="${club.id}" aria-pressed="${joined}"
      title="${joined ? 'Leave club' : 'Join club'}" aria-label="Join club: ${escapeHtml(club.name)}">${icon(ICONS.bookmark, 20)}</button>`;
};

const memberLine = (club) => `
  <p class="member-line">
    <span>${icon(ICONS.people, 14)}${membersText(club)}</span>
    ${isJoined(club) ? joinedBadge() : ''}
  </p>`;

const featuredCard = (club) => {
  const name = escapeHtml(club.name);
  return `
    <article class="feat-card" aria-labelledby="feat-${club.id}">
      <div class="club-media">${clubArt(club, 72)}</div>
      <div class="feat-body">
        <span class="tag feat-tag">${escapeHtml(clubTagLabel(club))}</span>
        <h3 class="disp feat-title" id="feat-${club.id}"><button type="button" class="card-link" data-action="open"
          data-id="${club.id}" aria-label="View club: ${name}">${name}</button></h3>
        <p class="club-tagline">${escapeHtml(club.tagline)}</p>
        <div class="feat-foot">
          ${memberLine(club)}
          <span class="go-btn" aria-hidden="true">${icon(ICONS.arrow, 20)}</span>
        </div>
      </div>
      ${bookmarkButton(club)}
    </article>`;
};

const clubCard = (club) => {
  const name = escapeHtml(club.name);
  return `
    <article class="club-card" aria-labelledby="club-${club.id}">
      <div class="club-media">
        ${clubArt(club)}
        <span class="art-tag">${escapeHtml(clubTagLabel(club))}</span>
        ${bookmarkButton(club)}
      </div>
      <div class="club-card-body">
        <h3 class="club-name" id="club-${club.id}">${name}</h3>
        <p class="club-tagline">${escapeHtml(club.tagline)}</p>
        ${memberLine(club)}
        <button type="button" class="btn btn-outline btn-sm card-link" data-action="open" data-id="${club.id}"
          aria-label="View club: ${name}">Explore Club${icon(ICONS.arrow, 16)}</button>
      </div>
    </article>`;
};

const getVisible = () => filterClubs(clubs, { query: state.query, category: state.category });

const renderList = () => {
  const items = getVisible();
  const { featured, rest } = splitFeatured(items);

  // "Featured Club(s)": the trailing "s" is hidden on phones, which show only the first card.
  el.featuredHeading.innerHTML = `${icon(ICONS.star, 22)}<span>Featured Club${featured.length === 1 ? '' : '<span class="feat-s">s</span>'}</span>`;
  el.featuredList.innerHTML = featured.map(featuredCard).join('');
  el.list.innerHTML = rest.map(clubCard).join('');

  el.featuredSection.hidden = featured.length === 0;
  el.exploreSection.hidden = rest.length === 0;
  el.empty.hidden = items.length > 0;

  return items.length;
};

/* ---------- Side column ---------- */

const renderMyClubs = () => {
  const mine = getJoinedClubs(state.joined);

  if (!mine.length) {
    el.myClubs.innerHTML = `
      <div class="empty-note">
        <p class="muted">You haven’t joined any clubs yet.</p>
        <p class="muted small">Tap the bookmark on a club to join it.</p>
      </div>`;
    return;
  }

  el.myClubs.innerHTML = `<ul class="my-list">${mine
    .slice(0, MAX_MY_CLUBS)
    .map(
      (club) => `
    <li><button type="button" class="quick-item" data-action="open" data-id="${club.id}"
      aria-label="View club: ${escapeHtml(club.name)}">
      ${clubTile(club)}
      <span class="grow"><span class="quick-name">${escapeHtml(club.name)}</span><span class="quick-sub">${escapeHtml(clubTagLabel(club))}</span></span>
      ${icon(ICONS.chevron, 18)}
    </button></li>`
    )
    .join('')}</ul>
    ${mine.length > MAX_MY_CLUBS ? `<p class="muted tiny more-note">+${mine.length - MAX_MY_CLUBS} more in View All</p>` : ''}`;
};

const eventRow = ({ event }, now) => {
  const ended = hasStarted(event, now);
  return `
    <li><a class="cev" href="events.html?event=${encodeURIComponent(event.id)}"
      aria-label="View event: ${escapeHtml(event.title)}">
      <span class="cev-date" aria-hidden="true"><span class="mon">${formatEventMonth(event)}</span><span class="disp day">${getStartDate(event).getDate()}</span></span>
      <span class="grow">
        <span class="quick-name">${escapeHtml(event.title)}</span>
        <span class="quick-sub">${formatEventTime(event)} &bull; ${escapeHtml(event.venue)}</span>
        ${ended ? `<span class="tag tag-muted cev-tag">${getCountdown(event, now)}</span>` : ''}
      </span>
    </a></li>`;
};

const renderClubEvents = () => {
  const now = new Date();
  const { items, isUpcoming } = getUpcomingClubEvents(undefined, now, 2);

  if (!items.length) {
    el.clubEvents.innerHTML = '<p class="muted">No club events are listed yet.</p>';
    return;
  }

  el.clubEvents.innerHTML = `
    <ul class="my-list">${items.map((item) => eventRow(item, now)).join('')}</ul>
    ${isUpcoming ? '' : '<p class="muted tiny more-note">No upcoming club events right now, so the latest ones are shown (sample dates).</p>'}`;
};

/* ---------- Dialog (club details and club lists) ---------- */

const current = () => state.stack.at(-1);

const LISTS = {
  featured: {
    title: 'Featured clubs',
    intro: 'Clubs highlighted this semester.',
    pick: () => clubs.filter(({ featured }) => featured),
    empty: 'No featured clubs right now.'
  },
  all: {
    title: 'All clubs',
    intro: 'Every club and society on campus.',
    pick: () => clubs,
    empty: 'No clubs are listed yet.'
  },
  mine: {
    title: 'My Clubs',
    intro: 'Clubs you have joined.',
    pick: () => getJoinedClubs(state.joined),
    empty: 'You haven’t joined any clubs yet. Open a club and choose Join club.'
  }
};

const titleOf = (entry) => (entry.type === 'list' ? LISTS[entry.id].title : (getClubById(entry.id)?.name ?? 'Club'));

const detailHead = (tag, extra = '') => {
  const previous = state.stack.at(-2);
  return `
    <div class="dialog-head">
      <div class="dialog-tags">
        ${previous ? `<button type="button" class="link link-sm" data-action="back">${icon(ICONS.back, 16)}Back to ${escapeHtml(titleOf(previous))}</button>` : ''}
        <span class="tag">${escapeHtml(tag)}</span>${extra}
      </div>
      <button type="button" class="icon-btn" data-action="close" aria-label="Close details">${icon(ICONS.close, 20)}</button>
    </div>`;
};

const bulletList = (items, empty) =>
  items.length ? `<ul class="plain-list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : `<p class="muted">${empty}</p>`;

const memberChip = ({ name, role, you }) => `
  <li class="member-chip${you ? ' is-you' : ''}">
    <span class="avatar-circle" aria-hidden="true">${escapeHtml(initials(name))}</span>
    <span><span class="quick-name">${escapeHtml(name)}${you ? ' (you)' : ''}</span><span class="quick-sub">${role}</span></span>
  </li>`;

const eventLink = (event, now) => `
  <li><a class="person" href="events.html?event=${encodeURIComponent(event.id)}"
    aria-label="View event: ${escapeHtml(event.title)}">
    <span class="cev-date" aria-hidden="true"><span class="mon">${formatEventMonth(event)}</span><span class="disp day">${getStartDate(event).getDate()}</span></span>
    <span class="grow">
      <span class="quick-name">${escapeHtml(event.title)}</span>
      <span class="quick-sub">${formatEventWeekday(event)}, ${formatEventTime(event)} &bull; ${escapeHtml(event.venue)}</span>
    </span>
    ${hasStarted(event, now) ? `<span class="tag tag-muted">${getCountdown(event, now)}</span>` : icon(ICONS.chevron, 18)}
  </a></li>`;

const renderClubDetail = (club) => {
  const joined = isJoined(club);
  const building = getBuildingById(club.buildingId);
  const advisor = getAdvisor(club);
  const now = new Date();
  const events = sortEvents(getClubEvents(club), now);
  const { named, hiddenCount } = getClubMembers(club, state.joined);

  return `
    ${detailHead(clubTagLabel(club), joined ? joinedBadge() : '')}
    <div class="club-media dialog-art">${clubArt(club, 48)}</div>
    <h2 id="detail-title" class="disp dialog-title" tabindex="-1">${escapeHtml(club.name)}</h2>
    <p class="dialog-desc">${escapeHtml(club.description)}</p>
    <dl class="detail-list">
      <dt>Category</dt><dd>${escapeHtml(club.category)}</dd>
      <dt>Members</dt><dd>${memberCount(club)}</dd>
      <dt>Status</dt><dd>${joined ? 'You are a member' : 'Not joined'}</dd>
      <dt>President</dt><dd>${escapeHtml(club.president)}</dd>
      <dt>Advisor</dt><dd>${
        advisor
          ? `<a class="link link-inline" href="departments.html?faculty=${encodeURIComponent(advisor.id)}">${escapeHtml(advisor.name)}</a><span class="detail-sub">${escapeHtml(advisor.designation)}</span>`
          : 'Not listed'
      }</dd>
      <dt>Meets at</dt><dd>${building ? `${escapeHtml(building.name)} (${escapeHtml(building.short)})` : 'Not listed'}</dd>
    </dl>
    <section aria-labelledby="objectives-title">
      <h3 id="objectives-title" class="sub-heading">Objectives</h3>
      ${bulletList(club.objectives, 'No objectives listed.')}
    </section>
    <section aria-labelledby="announce-title">
      <h3 id="announce-title" class="sub-heading">Announcements</h3>
      ${bulletList(club.announcements, 'No announcements right now.')}
    </section>
    <section aria-labelledby="events-title">
      <h3 id="events-title" class="sub-heading">Events (${events.length})</h3>
      ${
        events.length
          ? `<ul class="person-list">${events.map((event) => eventLink(event, now)).join('')}</ul>`
          : '<p class="muted">No events are listed for this club yet.</p>'
      }
    </section>
    <section aria-labelledby="members-title">
      <h3 id="members-title" class="sub-heading">Members (${memberCount(club)})</h3>
      <ul class="member-grid">${named.map(memberChip).join('')}</ul>
      ${hiddenCount ? `<p class="muted small more-note">and ${hiddenCount} more members (sample list).</p>` : ''}
    </section>
    <div class="map-note">
      <button type="button" class="btn btn-outline" disabled>${icon(ICONS.map, 18)}Show club room on map</button>
      <p class="muted small">The Campus Map module is coming soon. For now, use the building shown above.</p>
    </div>
    <p class="reg-note">Demo membership: your choice is saved in this browser only and is not sent to the university. Sample club data.</p>
    <div class="dialog-actions">
      <button type="button" class="btn ${joined ? 'btn-outline' : 'btn-primary'}" data-action="toggle-join" data-id="${club.id}"
        aria-label="${joined ? 'Leave club' : 'Join club'}: ${escapeHtml(club.name)}">${joined ? 'Leave club' : 'Join club'}</button>
      <button type="button" class="btn btn-outline" data-action="close">Close</button>
    </div>`;
};

const renderClubList = (mode) => {
  const { title, intro, pick, empty } = LISTS[mode];
  const items = filterClubs(pick());

  return `
    ${detailHead('Clubs')}
    <h2 id="detail-title" class="disp dialog-title" tabindex="-1">${escapeHtml(title)}</h2>
    <p class="dialog-desc">${escapeHtml(intro)}</p>
    ${
      items.length
        ? `<ul class="person-list">${items
            .map(
              (club) => `
      <li><button type="button" class="person" data-action="open" data-id="${club.id}"
        aria-label="View club: ${escapeHtml(club.name)}">
        ${clubTile(club)}
        <span class="grow"><span class="quick-name">${escapeHtml(club.name)}</span><span class="quick-sub">${escapeHtml(clubTagLabel(club))} &middot; ${membersText(club)}</span></span>
        ${isJoined(club) ? joinedBadge() : ''}
        ${icon(ICONS.chevron, 18)}
      </button></li>`
            )
            .join('')}</ul>`
        : `<p class="muted">${empty}</p>`
    }
    <div class="dialog-actions"><button type="button" class="btn btn-outline" data-action="close">Close</button></div>`;
};

const renderDialog = () => {
  const entry = current();
  if (!entry) return;
  const club = entry.type === 'club' ? getClubById(entry.id) : null;

  if (entry.type === 'list') el.dialogContent.innerHTML = renderClubList(entry.id);
  else if (club) el.dialogContent.innerHTML = renderClubDetail(club);
  else
    el.dialogContent.innerHTML = `${detailHead('Not found')}<h2 id="detail-title" class="disp dialog-title" tabindex="-1">Not found</h2><p class="muted">That club is not in the directory.</p><div class="dialog-actions"><button type="button" class="btn btn-outline" data-action="close">Close</button></div>`;

  el.dialog.setAttribute('aria-labelledby', 'detail-title');
};

/* ---------- URL (?club=ai-club&category=Technology&q=music) ---------- */

const syncUrl = () => {
  const urlParams = new URLSearchParams();
  if (state.query.trim()) urlParams.set('q', state.query.trim());
  if (state.category !== ALL) urlParams.set('category', state.category);
  const entry = current();
  if (entry?.type === 'club') urlParams.set('club', entry.id);
  const query = urlParams.toString();
  try {
    history.replaceState(null, '', `${location.pathname}${query ? `?${query}` : ''}${location.hash}`);
  } catch {
    // The URL is a convenience; the page works without it.
  }
};

const openDetail = (entry, { push = false, opener = document.activeElement } = {}) => {
  state.stack = push ? [...state.stack, entry] : [entry];
  if (!push) state.opener = opener;
  el.dialogStatus.textContent = '';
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
  (opener ?? el.list.querySelector('[data-action="open"]') ?? el.filters.querySelector('[aria-pressed="true"]'))?.focus();
});

/* ---------- Rendering and state changes ---------- */

const applyFilters = () => {
  const count = renderList();
  syncFilterState();
  el.clear.hidden = !state.query;
  syncUrl();
  announce(
    summarize({
      count,
      noun: 'club',
      query: state.query,
      filterLabel: state.category === ALL ? '' : state.category
    })
  );
};

const renderAll = () => {
  renderFilters();
  renderList();
  renderMyClubs();
  renderClubEvents();
  syncSearchInputs(null);
  syncUrl();
};

const setQuery = (value, source) => {
  state.query = value;
  syncSearchInputs(source);
  applyFilters();
};

const resetFilters = () => {
  state.category = ALL;
  setQuery('', null);
  el.search.focus();
};

const changeJoined = (clubId) => {
  const club = getClubById(clubId);
  if (!club) return;

  state.joined = toggleJoined(state.joined, clubId);
  saveJoined(state.joined);

  renderList();
  renderMyClubs();
  if (el.dialog.open) renderDialog();

  // Re-rendering replaced the buttons: put focus back on the same control.
  const scope = el.dialog.open ? el.dialog : document;
  scope.querySelector(`[data-action="toggle-join"][data-id="${CSS.escape(clubId)}"]`)?.focus();

  announce(
    `${isJoined(club) ? 'You joined' : 'You left'} ${club.name}. It now has ${pluralize(memberCount(club), 'member')}.`
  );
};

/* ---------- Events ---------- */

[el.topSearch, el.search].forEach((input) => {
  input.addEventListener('input', ({ currentTarget }) => setQuery(currentTarget.value, currentTarget));
  input.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && state.query) setQuery('', null);
  });
});

const handlers = {
  filter: ({ category }) => {
    state.category = category;
    applyFilters();
  },
  'clear-search': () => {
    setQuery('', null);
    el.search.focus();
  },
  'clear-filters': resetFilters,
  open: ({ id }, trigger) => openDetail({ type: 'club', id }, { push: el.dialog.open, opener: trigger }),
  list: ({ mode }, trigger) => openDetail({ type: 'list', id: mode }, { opener: trigger }),
  'toggle-join': ({ id }) => changeJoined(id),
  back: goBack,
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

// Keep the "Upcoming Club Events" list honest while the page stays open.
setInterval(renderClubEvents, 60_000);

/* ---------- Start ---------- */

initTheme();
initMobileMenu();
renderAll();

const linkedClub = getClubById(params.get('club') ?? '');
if (linkedClub) openDetail({ type: 'club', id: linkedClub.id }, { opener: null });

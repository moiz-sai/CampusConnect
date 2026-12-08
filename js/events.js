import {
  EVENT_CATEGORIES,
  campusEvents,
  countEventsByDay,
  dayKey,
  escapeHtml,
  formatEventDate,
  formatEventMonth,
  formatEventTime,
  formatEventWeekday,
  getCountdown,
  getEventById,
  getMonthGrid,
  getRegistrationState,
  getStartDate,
  hasStarted,
  loadRegistrations,
  matchesEvent,
  pluralize,
  saveRegistrations,
  sortEvents,
  toggleRegistration
} from './campus-data.js';
import { getClubByName } from './directory-data.js';
import { initMobileMenu, initTheme } from './shell.js';

/* ---------- DOM references ---------- */

const $ = (selector) => document.querySelector(selector);
const el = {
  topSearch: $('#campus-search'),
  inlineSearch: $('#event-search'),
  filters: $('#filters'),
  status: $('#events-status'),
  clearDay: $('#clear-day'),
  list: $('#events-list'),
  empty: $('#events-empty'),
  featured: $('#featured'),
  featuredSlide: $('#featured-slide'),
  featuredDots: $('#featured-dots'),
  calMonth: $('#cal-month'),
  calBody: $('#cal-body'),
  myEvents: $('#my-events'),
  dialog: $('#event-dialog'),
  dialogContent: $('#dialog-content'),
  dialogStatus: $('#dialog-status')
};

/* ---------- Icons (inline SVG paths, same style as the dashboard) ---------- */

const ICONS = {
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  pin: 'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.6-7 8-7s8 3 8 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18'
};

const CATEGORY_ICONS = {
  Academic: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM9 7h6',
  Workshop: 'M5 5h14v10H5zM2 19h20',
  Seminar: 'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3M8 21h8',
  Competition: 'M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8 20h8M10 17h4',
  Social: 'M9 18V6l10-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z',
  Other: 'M12 20s-7-4.4-7-10a4 4 0 017-2.4A4 4 0 0119 10c0 5.6-7 10-7 10z'
};

const icon = (path, size = 16) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

/* Uses the event photo when one is set; otherwise a category illustration placeholder. */
const eventMedia = ({ image, category }) =>
  image
    ? `<img src="${escapeHtml(image)}" alt="" loading="lazy">`
    : `<svg class="icon thumb-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${CATEGORY_ICONS[category] ?? CATEGORY_ICONS.Other}"/></svg>`;

/* ---------- State ---------- */

const firstUpcoming = sortEvents(campusEvents).find((event) => !hasStarted(event));
const startMonth = getStartDate(firstUpcoming ?? campusEvents[0]);

const state = {
  category: 'All',
  query: '',
  day: null,
  slide: 0,
  month: { year: startMonth.getFullYear(), month: startMonth.getMonth() },
  registrations: loadRegistrations(),
  openId: null,
  opener: null
};

let featuredEvents = [];

/* ---------- Small helpers ---------- */

const monthTitle = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const monthLong = new Intl.DateTimeFormat('en-US', { month: 'long' });
const dayLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const shiftMonth = ({ year, month }, step) => {
  const date = new Date(year, month + step, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
};

const seatsLabel = ({ status, seatsLeft }) =>
  ({ closed: 'Registration closed', full: 'Event full' })[status] ?? `${pluralize(seatsLeft, 'seat')} left`;

const announce = (message) => {
  el.status.textContent = message;
  if (state.openId) el.dialogStatus.textContent = message;
};

/* Re-rendering replaces buttons, so put keyboard focus back on the matching one. */
const focusSelector = (node) => {
  const { action, eventId, day, category, index } = node?.dataset ?? {};
  if (!action) return null;
  return Object.entries({ action, 'event-id': eventId, day, category, index })
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `[data-${key}="${CSS.escape(value)}"]`)
    .join('');
};

const keepFocus = (render) => {
  const active = document.activeElement;
  const selector = focusSelector(active);
  const position = selector ? [...document.querySelectorAll(selector)].indexOf(active) : -1;
  render();
  if (position >= 0) document.querySelectorAll(selector)[position]?.focus();
};

/* ---------- Featured carousel ---------- */

const renderFeatured = () => {
  const now = new Date();
  featuredEvents = sortEvents(
    campusEvents.filter(({ featured }) => featured),
    now
  ).filter((event) => !hasStarted(event, now));

  el.featured.hidden = featuredEvents.length === 0;
  if (!featuredEvents.length) return;

  state.slide = Math.min(state.slide, featuredEvents.length - 1);
  const event = featuredEvents[state.slide];
  const { registered } = getRegistrationState(event, state.registrations, now);

  el.featuredSlide.setAttribute('role', 'group');
  el.featuredSlide.setAttribute('aria-roledescription', 'slide');
  el.featuredSlide.setAttribute('aria-label', `Featured event ${state.slide + 1} of ${featuredEvents.length}`);
  el.featuredSlide.innerHTML = `
    <div class="featured-copy">
      <div class="btn-row">
        <span class="featured-tag">Featured Event</span>
        ${registered ? `<span class="pill">${icon(ICONS.check, 14)}Registered</span>` : ''}
      </div>
      <h3 class="disp featured-title">${escapeHtml(event.title)}</h3>
      <p class="featured-desc">${escapeHtml(event.description)}</p>
      <ul class="featured-meta">
        <li>${icon(ICONS.clock)}<span>${formatEventDate(event)}, ${formatEventTime(event)}</span></li>
        <li>${icon(ICONS.pin)}<span>${escapeHtml(event.venue)}</span></li>
        <li>${icon(ICONS.user)}<span>By ${escapeHtml(event.organizer)}</span></li>
      </ul>
      <p class="featured-countdown" aria-live="off" data-countdown="${event.id}">${getCountdown(event, now)}</p>
      <button type="button" class="btn btn-accent" data-action="details" data-event-id="${event.id}"
        aria-label="View details: ${escapeHtml(event.title)}">View Details</button>
    </div>
    <div class="featured-art">${eventMedia(event)}</div>`;

  el.featuredDots.innerHTML = featuredEvents
    .map(
      ({ id, title }, index) => `
    <button type="button" class="dot-btn" data-action="slide-to" data-index="${index}"
      aria-label="Show featured event ${index + 1}: ${escapeHtml(title)}"
      ${index === state.slide ? 'aria-current="true"' : ''}></button>`
    )
    .join('');
};

const moveSlide = (step) => {
  if (!featuredEvents.length) return;
  state.slide = (state.slide + step + featuredEvents.length) % featuredEvents.length;
  renderFeatured();
};

/* ---------- Filters and event list ---------- */

const renderFilters = () => {
  el.filters.innerHTML = ['All', ...EVENT_CATEGORIES]
    .map(
      (category) => `
    <button type="button" class="filter" data-action="filter" data-category="${category}"
      aria-pressed="${category === state.category}">${category}</button>`
    )
    .join('');
};

const syncFilterState = () => {
  el.filters.querySelectorAll('.filter').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.category === state.category));
  });
};

const getVisibleEvents = (now = new Date()) =>
  sortEvents(
    campusEvents.filter(
      (event) =>
        (state.category === 'All' || event.category === state.category) &&
        matchesEvent(event, state.query) &&
        (!state.day || dayKey(getStartDate(event)) === state.day)
    ),
    now
  );

const renderCard = (event, now) => {
  const registration = getRegistrationState(event, state.registrations, now);
  const { registered, seatsLeft, status } = registration;
  const start = getStartDate(event);
  const title = escapeHtml(event.title);
  const isLow = status === 'open' && seatsLeft <= 10;

  return `
    <article class="event-card${status === 'closed' ? ' is-closed' : ''}" aria-labelledby="card-${event.id}">
      <div class="event-thumb">
        ${eventMedia(event)}
        <div class="date-badge"><span class="disp day">${start.getDate()}</span><span class="mon">${formatEventMonth(event)}</span></div>
      </div>
      <div class="event-card-body">
        <span class="tag">${escapeHtml(event.category)}</span>
        <h3 class="event-title" id="card-${event.id}">${title}</h3>
        <ul class="event-facts">
          <li>${icon(ICONS.clock, 14)}<span>${formatEventWeekday(event)}, ${formatEventTime(event)}</span></li>
          <li>${icon(ICONS.pin, 14)}<span>${escapeHtml(event.venue)}</span></li>
          <li>${icon(ICONS.user, 14)}<span>By ${escapeHtml(event.organizer)}</span></li>
        </ul>
        <p class="event-state">
          ${registered ? `<span class="registered">${icon(ICONS.check, 14)}Registered</span>` : ''}
          <span class="seats${isLow ? ' is-low' : ''}">${seatsLabel(registration)}</span>
        </p>
      </div>
      <div class="event-action">
        <button type="button" class="btn btn-outline" data-action="details" data-event-id="${event.id}"
          aria-label="View details: ${title}">View Details</button>
      </div>
    </article>`;
};

const renderList = () => {
  const now = new Date();
  const events = getVisibleEvents(now);
  el.list.innerHTML = events.map((event) => renderCard(event, now)).join('');
  el.list.hidden = events.length === 0;
  el.empty.hidden = events.length > 0;
  return events.length;
};

const summaryText = (count) => {
  if (count === 0) return 'No events match your filters.';
  const query = state.query.trim();
  const parts = [`Showing ${pluralize(count, 'event')}`];
  if (state.category !== 'All') parts.push(`in ${state.category}`);
  if (state.day) parts.push(`on ${dayLabel.format(new Date(`${state.day}T00:00:00`))}`);
  if (query) parts.push(`matching “${query}”`);
  return `${parts.join(' ')}.`;
};

const applyFilters = () => {
  const count = renderList();
  syncFilterState();
  renderCalendar();
  el.clearDay.hidden = !state.day;
  announce(summaryText(count));
};

/* ---------- Calendar ---------- */

const renderCalendar = () => {
  const { year, month } = state.month;
  const todayKey = dayKey(new Date());
  const counts = countEventsByDay(campusEvents, year, month);
  const cells = getMonthGrid(year, month);
  const weeks = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));
  const weekdays = [
    ['Sun', 'Sunday'], ['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'],
    ['Thu', 'Thursday'], ['Fri', 'Friday'], ['Sat', 'Saturday']
  ];

  const renderDay = (day) => {
    if (!day) return '<td></td>';
    const key = dayKey(new Date(year, month, day));
    const count = counts[day] ?? 0;
    const isToday = key === todayKey;
    const isSelected = key === state.day;
    const classes = ['cal-day', count && 'has-events', isToday && 'is-today', isSelected && 'is-selected']
      .filter(Boolean)
      .join(' ');
    const label = `${day} ${monthLong.format(new Date(year, month, 1))} ${year}${count ? `, ${pluralize(count, 'event')}` : ''}`;

    return count
      ? `<td><button type="button" class="${classes}" data-action="day" data-day="${key}"
           aria-pressed="${isSelected}" aria-label="${label}">${day}</button></td>`
      : `<td><span class="${classes}"${isToday ? ' aria-current="date"' : ''}>${day}</span></td>`;
  };

  el.calMonth.textContent = monthTitle.format(new Date(year, month, 1));
  el.calBody.innerHTML = `
    <table class="cal-table">
      <caption class="visually-hidden">${monthTitle.format(new Date(year, month, 1))}. Days with events are buttons.</caption>
      <thead><tr>${weekdays.map(([short, long]) => `<th scope="col" abbr="${long}">${short}</th>`).join('')}</tr></thead>
      <tbody>${weeks.map((week) => `<tr>${week.map(renderDay).join('')}</tr>`).join('')}</tbody>
    </table>`;
};

/* ---------- My Events ---------- */

const renderMyEvents = () => {
  const now = new Date();
  const mine = sortEvents(
    state.registrations.map((id) => getEventById(id)).filter(Boolean),
    now
  );

  if (!mine.length) {
    el.myEvents.innerHTML = `
      <div class="empty-note">
        <p class="muted">You haven’t registered for any events yet.</p>
        <a href="#events-title" class="link">Browse events</a>
      </div>`;
    return;
  }

  el.myEvents.innerHTML = `<ul>${mine
    .map((event) => {
      const started = hasStarted(event, now);
      return `
      <li>
        <button type="button" class="mini-event" data-action="details" data-event-id="${event.id}"
          aria-label="View details: ${escapeHtml(event.title)}">
          <span class="date-sm"><span class="disp day">${getStartDate(event).getDate()}</span><span class="mon">${formatEventMonth(event)}</span></span>
          <span class="grow">
            <span class="mini-title">${escapeHtml(event.title)}</span>
            <span class="muted small">${formatEventTime(event)}, ${escapeHtml(event.venue)}</span>
          </span>
          <span class="tag${started ? ' tag-muted' : ''}">${started ? getCountdown(event, now) : 'Registered'}</span>
        </button>
      </li>`;
    })
    .join('')}</ul>`;
};

/* ---------- Details dialog ---------- */

/* Student clubs link to their page in Clubs & Societies; offices are plain text. */
const organizerMarkup = (name) => {
  const club = getClubByName(name);
  return club
    ? `<a class="link" href="clubs.html?club=${encodeURIComponent(club.id)}">${escapeHtml(name)}</a>`
    : escapeHtml(name);
};

const renderDialog = () => {
  const event = getEventById(state.openId);
  if (!event) return;

  const now = new Date();
  const { registered, seatsLeft, status, canToggle } = getRegistrationState(event, state.registrations, now);
  const taken = event.seatsTaken + (registered ? 1 : 0);
  const percent = Math.min(100, Math.round((taken / event.capacity) * 100));
  const actionLabel = { open: registered ? 'Cancel registration' : 'Register', full: 'Event full', closed: 'Registration closed' }[status];
  const stateTag = { full: 'Full', closed: getCountdown(event, now) }[status];

  el.dialogContent.innerHTML = `
    <div class="dialog-head">
      <div class="dialog-tags">
        <span class="tag">${escapeHtml(event.category)}</span>
        ${registered ? `<span class="registered">${icon(ICONS.check, 14)}Registered</span>` : ''}
        ${stateTag ? `<span class="tag tag-muted">${stateTag}</span>` : ''}
      </div>
      <button type="button" class="icon-btn" data-action="close" aria-label="Close event details">${icon(ICONS.close, 20)}</button>
    </div>
    <h2 id="dialog-title" class="disp dialog-title">${escapeHtml(event.title)}</h2>
    <p class="dialog-desc">${escapeHtml(event.description)}</p>
    <dl class="detail-list">
      <dt>Date</dt><dd>${formatEventWeekday(event, 'long')}, ${formatEventDate(event)}</dd>
      <dt>Time</dt><dd>${formatEventTime(event)}</dd>
      <dt>Venue</dt><dd>${escapeHtml(event.venue)}</dd>
      <dt>Organizer</dt><dd>${organizerMarkup(event.organizer)}</dd>
    </dl>
    <div class="seat-block">
      <div class="row-between small"><span>Available seats</span><strong>${seatsLeft} of ${event.capacity}</strong></div>
      <div class="progress" role="img" aria-label="${taken} of ${event.capacity} seats taken">
        <div class="progress-bar" style="width:${percent}%"></div>
      </div>
    </div>
    <p class="countdown-line" data-countdown="${event.id}">${getCountdown(event, now)}</p>
    <p class="reg-note">Demo registration: your choice is saved in this browser only and is not sent to the university. Sample event data.</p>
    <div class="dialog-actions">
      <button type="button" class="btn ${registered ? 'btn-outline' : 'btn-primary'}" data-action="toggle-registration"
        data-event-id="${event.id}" ${canToggle ? '' : 'disabled'}>${actionLabel}</button>
      <button type="button" class="btn btn-outline" data-action="close">Close</button>
    </div>`;
};

const openDialog = (eventId, opener = document.activeElement) => {
  if (!getEventById(eventId)) return;
  state.openId = eventId;
  state.opener = opener;
  el.dialogStatus.textContent = '';
  renderDialog();
  if (typeof el.dialog.showModal === 'function') el.dialog.showModal();
  else el.dialog.setAttribute('open', '');
  try {
    history.replaceState(null, '', `${location.pathname}?event=${encodeURIComponent(eventId)}`);
  } catch {
    // The deep link is a convenience; the dialog works without it.
  }
};

el.dialog.addEventListener('close', () => {
  const closedId = state.openId;
  state.openId = null;
  try {
    history.replaceState(null, '', location.pathname);
  } catch {
    // See openDialog.
  }
  const opener = document.contains(state.opener)
    ? state.opener
    : document.querySelector(`[data-action="details"][data-event-id="${closedId}"]`);
  opener?.focus();
});

/* ---------- Registration ---------- */

const renderAll = () => {
  renderFeatured();
  renderList();
  renderCalendar();
  renderMyEvents();
  if (state.openId) renderDialog();
};

const changeRegistration = (eventId) => {
  const event = getEventById(eventId);
  if (!event) return;

  const { canToggle, status } = getRegistrationState(event, state.registrations);
  if (!canToggle) {
    announce(`Registration for ${event.title} is ${status === 'full' ? 'full' : 'closed'}.`);
    return;
  }

  state.registrations = toggleRegistration(state.registrations, eventId);
  saveRegistrations(state.registrations);

  const { registered, seatsLeft } = getRegistrationState(event, state.registrations);
  renderAll();
  announce(
    `${registered ? 'You are registered for' : 'Registration cancelled for'} ${event.title}. ${pluralize(seatsLeft, 'seat')} left.`
  );
};

/* ---------- Search ---------- */

const setQuery = (value, source) => {
  state.query = value;
  [el.topSearch, el.inlineSearch].forEach((input) => {
    if (input !== source) input.value = value;
  });
  applyFilters();
};

[el.topSearch, el.inlineSearch].forEach((input) => {
  input.addEventListener('input', ({ currentTarget }) => setQuery(currentTarget.value, currentTarget));
});

const clearSearch = () => {
  setQuery('', null);
};

$('.topbar').addEventListener('keydown', ({ key }) => {
  if (key === 'Escape') {
    clearSearch();
    el.topSearch.focus();
  }
});
el.inlineSearch.addEventListener('keydown', ({ key }) => {
  if (key === 'Escape') clearSearch();
});

// On phones the header shows a search icon; send it to the in-page search field.
$('.topbar .icon-btn[aria-label="Search events"]')?.addEventListener('click', () => {
  el.inlineSearch.scrollIntoView({ block: 'center' });
  el.inlineSearch.focus();
});

/* ---------- Click handling (one delegated listener) ---------- */

const resetFilters = () => {
  Object.assign(state, { category: 'All', day: null });
  setQuery('', null);
  el.filters.querySelector('[aria-pressed="true"]')?.focus();
};

const handlers = {
  details: ({ eventId }, trigger) => openDialog(eventId, trigger),
  close: () => el.dialog.close(),
  'toggle-registration': ({ eventId }) => keepFocus(() => changeRegistration(eventId)),
  filter: ({ category }) => {
    state.category = category;
    applyFilters();
  },
  day: ({ day }) =>
    keepFocus(() => {
      state.day = state.day === day ? null : day;
      applyFilters();
    }),
  'clear-day': () => {
    state.day = null;
    applyFilters();
    el.filters.querySelector('[aria-pressed="true"]')?.focus();
  },
  'clear-filters': resetFilters,
  'cal-step': ({ step }) =>
    keepFocus(() => {
      state.month = shiftMonth(state.month, Number(step));
      state.day = null;
      applyFilters();
    }),
  'slide-prev': () => moveSlide(-1),
  'slide-next': () => moveSlide(1),
  'slide-to': ({ index }) =>
    keepFocus(() => {
      state.slide = Number(index);
      renderFeatured();
    })
};

document.addEventListener('click', ({ target }) => {
  if (target === el.dialog) {
    el.dialog.close(); // click on the backdrop
    return;
  }
  const trigger = target.closest('[data-action]');
  if (trigger) handlers[trigger.dataset.action]?.(trigger.dataset, trigger);
});

/* ---------- Countdowns ---------- */

const updateCountdowns = () => {
  const now = new Date();
  document.querySelectorAll('[data-countdown]').forEach((node) => {
    const event = getEventById(node.dataset.countdown);
    if (event) node.textContent = getCountdown(event, now);
  });
};

setInterval(updateCountdowns, 30_000);

/* ---------- Start ---------- */

initTheme();
initMobileMenu();
renderFilters();
renderFeatured();
renderMyEvents();
applyFilters();

const deepLinkId = new URLSearchParams(location.search).get('event');
if (deepLinkId) openDialog(deepLinkId);

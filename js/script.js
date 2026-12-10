import {
  campusEvents,
  escapeHtml,
  getCountdown,
  getEventById,
  getRegistrationState,
  hasStarted,
  loadRegistrations,
  matchesSearch,
  saveRegistrations,
  sortEvents,
  toggleRegistration
} from './campus-data.js';
import { clubInitials, getJoinedClubs, loadJoined } from './clubs-logic.js';
import { initMobileMenu, initTheme } from './shell.js';

const searchInput = document.querySelector('#campus-search');
const searchStatus = document.querySelector('#search-status');
const eventActions = [...document.querySelectorAll('.event-action')];
const searchableItems = [
  ...document.querySelectorAll('.event'),
  ...document.querySelectorAll('.ann')
];

let registrations = loadRegistrations();

const updateDashboardDate = () => {
  const date = document.querySelector('.welcome .muted');
  if (date) {
    date.textContent = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());
  }

  const nextEvent = sortEvents(campusEvents).find((event) => !hasStarted(event));
  const countdownLabel = document.querySelector('.countdown-label');
  const countdownValue = document.querySelector('.countdown-value');
  if (!countdownLabel || !countdownValue) return;

  if (!nextEvent) {
    countdownLabel.textContent = 'Upcoming events';
    countdownValue.textContent = 'Check back soon';
    return;
  }

  const countdown = getCountdown(nextEvent);
  if (countdown.startsWith('Starts in ')) {
    countdownLabel.textContent = 'Starts in';
    countdownValue.textContent = countdown.replace('Starts in ', '');
  } else {
    countdownLabel.textContent = 'Event status';
    countdownValue.textContent = countdown;
  }
};

const setEventRegistration = (eventId, registered) => {
  const action = eventActions.find(({ dataset }) => dataset.eventId === eventId);
  if (!action) return;
  const event = getEventById(eventId);

  action.textContent = registered ? 'Registered' : 'Register';
  action.classList.toggle('is-registered', registered);
  action.setAttribute(
    'aria-label',
    `${registered ? 'Cancel registration for' : 'Register for'} ${event?.title ?? 'event'}`
  );
};

const filterCampusUpdates = (query) => {
  const visibleCount = searchableItems.reduce((count, item) => {
    const visible = matchesSearch(item, query);
    item.hidden = !visible;
    return count + Number(visible);
  }, 0);

  searchStatus.textContent = query
    ? `${visibleCount} campus update${visibleCount === 1 ? '' : 's'} match “${query}”.`
    : 'Showing all campus updates. Sample data for design preview.';
};

/* "Joined clubs" shows the memberships saved by the Clubs page. */
const renderJoinedClubs = () => {
  const container = document.querySelector('#joined-clubs');
  if (!container) return;
  const joined = getJoinedClubs(loadJoined());
  container.innerHTML = joined.length
    ? joined
        .map(
          (club) =>
            `<a href="clubs.html?club=${encodeURIComponent(club.id)}" class="club"><span class="club-init">${escapeHtml(clubInitials(club))}</span>${escapeHtml(club.name)}</a>`
        )
        .join('')
    : '<p class="muted small">You haven’t joined any clubs yet. <a href="clubs.html" class="link">Browse clubs</a></p>';
};

initTheme();
initMobileMenu();
updateDashboardDate();
renderJoinedClubs();

// Registrations are shared with the Events page through localStorage.
eventActions.forEach(({ dataset }) => {
  setEventRegistration(dataset.eventId, registrations.includes(dataset.eventId));
});

searchInput.addEventListener('input', ({ currentTarget }) => {
  filterCampusUpdates(currentTarget.value);
});

eventActions.forEach((action) => {
  action.addEventListener('click', () => {
    const event = getEventById(action.dataset.eventId);
    if (!event) return;

    const { canToggle, status } = getRegistrationState(event, registrations);
    if (!canToggle) {
      searchStatus.textContent = `Registration for ${event.title} is ${status === 'full' ? 'full' : 'closed'}.`;
      return;
    }

    registrations = toggleRegistration(registrations, event.id);
    saveRegistrations(registrations);

    const isRegistered = registrations.includes(event.id);
    setEventRegistration(event.id, isRegistered);
    searchStatus.textContent = isRegistered
      ? `You are registered for ${event.title}.`
      : `Registration cancelled for ${event.title}.`;
  });
});

// Enter opens the full Global Search page with the typed words.
const openGlobalSearch = (query = '') => {
  const value = query.trim();
  location.href = value ? `search.html?q=${encodeURIComponent(value)}` : 'search.html';
};

searchInput.addEventListener('keydown', ({ key }) => {
  if (key === 'Enter') openGlobalSearch(searchInput.value);
});

// On phones the header shows only a search icon.
document
  .querySelector('.topbar .icon-btn[aria-label="Search campus"]')
  ?.addEventListener('click', () => openGlobalSearch());

document.querySelector('.topbar').addEventListener('keydown', ({ key }) => {
  if (key === 'Escape') {
    searchInput.value = '';
    filterCampusUpdates('');
    searchInput.focus();
  }
});

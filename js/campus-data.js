/* =========================================================
   CampusConnect – shared sample data and reusable helpers
   Every event, venue, organizer and seat count below is SAMPLE
   data for design preview. Replace it with verified IBA Sukkur
   information before the final demonstration.
   ========================================================= */

export const EVENT_CATEGORIES = ['Academic', 'Workshop', 'Seminar', 'Competition', 'Social', 'Other'];

const REGISTRATION_KEY = 'cc-registrations';
// Matches the sample "My Campus" widget on the dashboard on first visit.
const DEFAULT_REGISTRATIONS = ['ml-workshop', 'quiz-competition'];

/* locationId values are placeholders; they become the building IDs
   from the Campus Map module once that data has been collected.
   seatsTaken counts seats held by other students (not this browser's user). */
export const campusEvents = [
  {
    id: 'ml-workshop',
    title: 'Intro to Machine Learning Workshop',
    category: 'Workshop',
    start: '2026-11-12T10:00:00',
    venue: 'Seminar Hall',
    locationId: 'seminar-hall',
    organizer: 'AI Club',
    capacity: 60,
    seatsTaken: 41,
    featured: false,
    image: null,
    description: 'A hands-on introduction to machine learning: what models are, how they learn from data, and how to train a simple one.'
  },
  {
    id: 'career-seminar',
    title: 'Career Guidance Seminar',
    category: 'Seminar',
    start: '2026-11-16T14:00:00',
    venue: 'Main Auditorium',
    locationId: 'main-auditorium',
    organizer: 'Career Services Office',
    capacity: 200,
    seatsTaken: 132,
    featured: false,
    image: null,
    description: 'Guest speakers explain how to prepare a CV, approach interviews and plan the first years of a career.'
  },
  {
    id: 'tech-summit',
    title: 'Tech Innovation Summit 2026',
    category: 'Seminar',
    start: '2026-11-18T10:00:00',
    venue: 'Main Auditorium',
    locationId: 'main-auditorium',
    organizer: 'IBA Tech Club',
    capacity: 300,
    seatsTaken: 187,
    featured: true,
    image: null,
    description: 'Explore the future of technology with industry experts. Talks and panels on AI, software and student start-ups.'
  },
  {
    id: 'intro-ai',
    title: 'Introduction to AI',
    category: 'Workshop',
    start: '2026-11-18T14:00:00',
    venue: 'Computer Lab',
    locationId: 'computer-lab',
    organizer: 'AI Club',
    capacity: 40,
    seatsTaken: 33,
    featured: false,
    image: null,
    description: 'A beginner-friendly session on the basics of artificial intelligence, with live demos and time for questions.'
  },
  {
    id: 'quiz-competition',
    title: 'Inter-Department Quiz Competition',
    category: 'Competition',
    start: '2026-11-20T11:00:00',
    venue: 'Lecture Hall 2',
    locationId: 'lecture-hall-2',
    organizer: 'Quiz Society',
    capacity: 80,
    seatsTaken: 52,
    featured: false,
    image: null,
    description: 'Teams from each department compete in a general knowledge and subject quiz. Teams of three.'
  },
  {
    id: 'sports-gala',
    title: 'IBA Sports Gala 2026',
    category: 'Competition',
    start: '2026-11-20T15:00:00',
    venue: 'Sports Complex',
    locationId: 'sports-complex',
    organizer: 'Sports Society',
    capacity: 250,
    seatsTaken: 140,
    featured: true,
    image: null,
    description: 'A day of friendly matches and races between departments, with prizes for the top teams.'
  },
  {
    id: 'poster-workshop',
    title: 'Poster Design Workshop',
    category: 'Workshop',
    start: '2026-11-21T13:00:00',
    venue: 'Design Studio',
    locationId: 'design-studio',
    organizer: 'Art Society',
    capacity: 30,
    seatsTaken: 30,
    featured: false,
    image: null,
    description: 'Learn layout, colour and type basics by designing a poster for a campus event. Bring a laptop.'
  },
  {
    id: 'music-night',
    title: 'Music Night',
    category: 'Social',
    start: '2026-11-22T19:00:00',
    venue: 'Open Air Theater',
    locationId: 'open-air-theater',
    organizer: 'Cultural Club',
    capacity: 150,
    seatsTaken: 96,
    featured: true,
    image: null,
    description: 'An evening of live music by student performers on the open-air stage.'
  },
  {
    id: 'research-session',
    title: 'Research Paper Writing Session',
    category: 'Academic',
    start: '2026-11-24T11:00:00',
    venue: 'Lecture Hall 1',
    locationId: 'lecture-hall-1',
    organizer: 'Academic Office',
    capacity: 70,
    seatsTaken: 25,
    featured: false,
    image: null,
    description: 'How to structure, cite and revise a research paper. Aimed at students writing their first report.'
  },
  {
    id: 'cultural-evening',
    title: 'Cultural Evening',
    category: 'Social',
    start: '2026-11-25T18:00:00',
    venue: 'Open Courtyard',
    locationId: 'open-courtyard',
    organizer: 'Cultural Club',
    capacity: 200,
    seatsTaken: 88,
    featured: false,
    image: null,
    description: 'Performances, food stalls and displays celebrating the cultures of the campus community.'
  },
  {
    id: 'blood-drive',
    title: 'Blood Donation Drive',
    category: 'Other',
    start: '2026-11-26T10:00:00',
    venue: 'Student Center',
    locationId: 'student-center',
    organizer: 'Health Society',
    capacity: 100,
    seatsTaken: 40,
    featured: false,
    image: null,
    description: 'A volunteer blood donation drive run with student volunteers. Please bring your student card.'
  }
];

/* ---------- Text helpers ---------- */

export const normalize = (value = '') => value.trim().toLowerCase();

export const matchesSearch = (element, query) => {
  const text = normalize(element.textContent);
  return !query || text.includes(normalize(query));
};

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

export const pluralize = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/* ---------- Event lookup, dates and search ---------- */

export const getEventById = (id, events = campusEvents) => events.find((event) => event.id === id);

export const getStartDate = ({ start }) => new Date(start);

export const hasStarted = (event, now = new Date()) => getStartDate(event) <= now;

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short' });

export const formatEventDate = (event) => dateFormat.format(getStartDate(event));
export const formatEventTime = (event) => timeFormat.format(getStartDate(event));
export const formatEventMonth = (event) => monthFormat.format(getStartDate(event));
export const formatEventWeekday = (event, weekday = 'short') =>
  new Intl.DateTimeFormat('en-US', { weekday }).format(getStartDate(event));

export const matchesEvent = (event, query = '') => {
  const needle = normalize(query);
  if (!needle) return true;
  const { title, category, venue, organizer, description } = event;
  const haystack = [title, category, venue, organizer, description, formatEventDate(event)].join(' ');
  return normalize(haystack).includes(needle);
};

/* Upcoming events first (soonest first), then events that have started (latest first). */
export const sortEvents = (events, now = new Date()) => {
  const byStart = (a, b) => getStartDate(a) - getStartDate(b);
  const upcoming = events.filter((event) => !hasStarted(event, now)).sort(byStart);
  const started = events.filter((event) => hasStarted(event, now)).sort((a, b) => byStart(b, a));
  return [...upcoming, ...started];
};

/* ---------- Countdown ---------- */

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

export const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const getCountdown = (event, now = new Date()) => {
  const start = getStartDate(event);
  const diff = start - now;
  if (diff <= 0) return isSameDay(start, now) ? 'Started today' : 'Ended';
  if (diff < MINUTE) return 'Starting now';
  const days = Math.floor(diff / DAY);
  const hours = Math.floor((diff % DAY) / HOUR);
  const minutes = Math.floor((diff % HOUR) / MINUTE);
  if (days > 0) return `Starts in ${pluralize(days, 'day')} ${pluralize(hours, 'hour')}`;
  if (hours > 0) return `Starts in ${pluralize(hours, 'hour')} ${minutes} min`;
  return `Starts in ${minutes} min`;
};

/* ---------- Registration and seats ---------- */

export const getRegistrationState = (event, registeredIds = [], now = new Date()) => {
  const registered = registeredIds.includes(event.id);
  const seatsLeft = Math.max(0, event.capacity - event.seatsTaken - (registered ? 1 : 0));
  let status = 'open';
  if (hasStarted(event, now)) status = 'closed';
  else if (!registered && seatsLeft === 0) status = 'full';
  return { registered, seatsLeft, status, canToggle: status === 'open' };
};

export const toggleRegistration = (ids, eventId) =>
  ids.includes(eventId) ? ids.filter((id) => id !== eventId) : [...ids, eventId];

export const loadRegistrations = (storage = globalThis.localStorage) => {
  try {
    const saved = JSON.parse(storage.getItem(REGISTRATION_KEY));
    if (!Array.isArray(saved)) return [...DEFAULT_REGISTRATIONS];
    return saved.filter((id) => getEventById(id));
  } catch {
    return [...DEFAULT_REGISTRATIONS];
  }
};

export const saveRegistrations = (ids, storage = globalThis.localStorage) => {
  try {
    storage.setItem(REGISTRATION_KEY, JSON.stringify(ids));
  } catch {
    // Registration still works for this visit when storage is unavailable.
  }
};

/* ---------- Calendar ---------- */

const pad = (value) => String(value).padStart(2, '0');

export const dayKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/* Day numbers for one month, padded with null so weeks start on Sunday. */
export const getMonthGrid = (year, month) => {
  const offset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
};

/* { 18: 2, 20: 2, ... } – number of events on each day of the given month. */
export const countEventsByDay = (events, year, month) =>
  events.reduce((counts, event) => {
    const date = getStartDate(event);
    if (date.getFullYear() !== year || date.getMonth() !== month) return counts;
    const day = date.getDate();
    return { ...counts, [day]: (counts[day] ?? 0) + 1 };
  }, {});

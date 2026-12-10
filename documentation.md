## CampusConnect

## Semester Project Documentation

Project goal • Seven modules • UI/UX screens • Development workflow • Demo guide

## PROJECT TEAM

Muhammad Hussain Sahito

Abdul Moiz

CMS-ID: 023-24-0060

CMS-ID: 023-24-0059

Project identity A frontend campus information and navigation platform for IBA Sukkur students.


## 1. Project overview

CampusConnect is a student-focused frontend web application intended to bring useful campus information and common student activities into one place. Instead of moving between separate sources to find buildings, events, departments, faculty, clubs, or routes, a student can use one connected interface.

## The problem it addresses

- Campus information can be spread across different places and may take time to find.

- Students need a clear way to discover events, clubs, departments, faculty, and campus facilities.

- Students may need help locating a building or finding a route between two campus locations.

## Main project goal

Build one responsive campus portal that lets students explore campus resources, find relevant information, discover activities, manage demo registrations and memberships, and navigate between campus locations.

## Project objectives

- Bring seven connected modules into one consistent application.

- Make information discoverable through clear navigation and global search.

- Make the campus map interactive and connect it to departments, faculty, events, and navigation.

- Demonstrate frontend interactions and local persistence using JavaScript and localStorage.

- Provide a responsive experience for desktop, tablet, and mobile screens.

## Project scope and limitations

Important scope The supplied module breakdown defines CampusConnect as a frontend-only project. Real authentication, backend services, live multi-user updates, and actual administrative management are not included. Registrations and memberships are simulated and stored in the browser using localStorage. Use verified IBA campus information when available. Any sample building, faculty member, club, event, count,

or route used during design/testing must be labelled as sample data until verified. UI mockups are design references, not proof that the functionality has already been implemented.

## 2. The seven modules at a glance

| Module | Main goal |
| --- | --- |
| 1. Dashboard | Give students one starting point for a quick overview of |
|   | campus information and their own campus activity. |
| 2. Interactive Campus Map | Let students visually explore the campus and inspect |
|   | buildings, floors, rooms, labs, and facilities. |
| 3. Event Management | Help students discover campus events, understand |
|   | event details, and manage demo registrations. |
| 4. Global Search | Provide one search point across the main |
|   | CampusConnect information categories. |
| 5. Departments & Faculty Directory | Help students find department information and faculty |
|   | profiles, including office locations. |
| 6. Clubs & Societies | Let students explore campus clubs and societies and |
|   | manage their locally simulated memberships. |
| 7. Campus Navigation (BFS) | Find and display a route between two campus locations |
|   | using Breadth-First Search. |


## 3. Shared UI/UX design system

The module mockups follow one shared visual direction so the application feels like one product rather than

seven separate pages.

- Primary colour: deep green (#0F5C54) for primary actions, selected navigation, and key highlights.

- Page background: warm cream/off-white; content cards use white or light neutral surfaces.

- Typography: clear, readable sans-serif typography with strong headings and restrained text sizes.

- Layout: consistent application shell with sidebar on desktop, compact icon rail on tablet, and bottom navigation on mobile.

- Responsive behavior: desktop (1024px and wider), tablet (640px31023px), and mobile (below 640px) as the design breakpoints.

- Interaction feedback: selected states, clear buttons, empty states, validation messages, and consistent navigation.

## Shared application shell

- Desktop: approximately 240px sidebar, top header with global search/theme/profile controls, and main content area.

- Tablet: approximately 72px icon rail and a wider content region.

- Mobile: compact top header and bottom navigation for the most-used sections.

## UX principles used across modules

- Clarity: show the page purpose and primary action immediately.

- Consistency: reuse navigation, cards, filters, typography, spacing, and colour meanings.

- Efficiency: reduce unnecessary steps and provide quick links between related modules.

- Feedback: show what changed after actions such as registering, joining, selecting a building, or calculating a route.

- Accessibility: maintain readable contrast, clear labels, touch-friendly controls, and keyboard-operable controls where implemented.

## 4. Module-by-module goals, screens, and interactions

## Module 1: Dashboard

Goal: Give students one starting point for a quick overview of campus information and their own campus activity.

The dashboard is the homepage. It brings together a greeting, campus statistics, upcoming events,

announcements, quick access to other modules, and a My Campus area.

## Screens / UI sections

- Main dashboard / homepage

- Upcoming events preview

- Announcements preview


- Quick-access links

- My Campus: registered events and joined clubs

## Module 1 responsive screen references

*Figure 1A. Dashboard desktop layout (1280px).*


## Tablet and mobile layouts

*Figure 1B. Tablet layout (820px).*

*Figure 1C. Mobile layout (390px).*


## UX decisions

- Put the most useful information near the top: greeting, date, and key campus updates.

- Use cards and short summaries so students can scan rather than read long blocks.

- Make quick-access items recognizable and link each one to its related module.

- Use local/sample student data for the greeting; do not imply real account authentication.

## Main interactions

- Open Campus Map, Events, Faculty, Clubs, Departments, or Navigation from quick access.

- Open an upcoming event to view its details.

- Open personal activity links from My Campus.

## Data and module connections

Campus statistics are derived from shared data collections. Upcoming events link to the Events module. My Campus reads locally saved event registrations and club memberships.

## Development focus

Create the greeting and responsive dashboard layout; add statistics, upcoming events, announcements, quick- access cards, and My Campus; begin with clearly labelled sample data.

## Module 2: Interactive Campus Map

Goal: Let students visually explore the campus and inspect buildings, floors, rooms, labs, and facilities.

The map presents the campus layout with clickable building markers. Selecting a building opens information

about the building and its related campus resources.

## Screens / UI sections

- Campus map overview

- Selected-building information panel

- Floor selector / floor information

- Rooms, classrooms, labs, and facilities

- Related departments, faculty, and events


*Figure 2: Module 2 responsive UI mockup (desktop, tablet, and mobile composition).*

## UX decisions

- Keep the map as the main visual focus and provide a clear building detail panel.

- Use a visible selected state for the active building.

- Organize floor and room information so users can move from campus-level view to building-level detail.

- Use the same building IDs across the application so other modules can link to map locations.

## Main interactions

- Click a building to open its details.

- Select a floor to inspect rooms and facilities.

- Navigate between building information.

- Open related department, faculty, or event information where available.

## Data and module connections

The map is the source of building/location records used by faculty office locations, event venues, and BFS navigation. The actual campus layout and building information must be verified before being presented as

factual.

## Development focus

Design the actual campus map; make buildings clickable; create building information panels; add floors, labs, and classrooms; connect buildings to departments, faculty, and events.

## Module 3: Event Management

Goal: Help students discover campus events, understand event details, and manage demo registrations.


Students can browse events, filter by category, inspect event details, register or cancel, and see their registered

events.

## Screens / UI sections

- Events listing

- Category filters

- Event detail view

- Registration status and available seats

- My Registered Events

- Event countdown

*Figure 3: Module 3 responsive UI mockup (desktop, tablet, and mobile composition).*

## UX decisions

- Make event title, date/time, venue, and category easy to scan.

- Keep the registration action clear on the event detail view.

- Show registration state so students can distinguish registered from unregistered events.

- Connect event venues to campus buildings where the map data supports it.

## Main interactions

- Filter events by academic, workshop, seminar, competition, social, or other category.

- Open an event detail view.

- Register or cancel registration.

- Update available seat counts in the local demo state.

- View registered events and countdowns.


## Data and module connections

Event records have stable IDs and can reference building/location and organizer IDs. Registration state is stored in localStorage. The proposal does not provide a backend or live multi-user registration.

## Development focus

Build event listing and filters; create detail views; implement registration/cancellation; update available seats; persist registrations in localStorage; add countdowns; connect upcoming events to Dashboard.

## Module 4: Global Search

Goal: Provide one search point across the main CampusConnect information categories.

Students can search buildings, events, faculty members, departments, and clubs from a single input, narrow results by category, and open the matching detail view.

## Screens / UI sections

- Global search input

- Search results grouped by category

- Category filters

- No-results state

- Recent/popular search support if included in the final UI

*Figure 4: Module 4 responsive UI mockup (desktop, tablet, and mobile composition).*

## UX decisions

- Make search available consistently from the shared application header.

- Show useful result labels and a short identifying detail.


- Group results by category to reduce scanning effort.

- Provide a clear no-results message and a way to broaden the search.

## Main interactions

- Search as the user types using debouncing.

- Filter results by category.

- Group results by category (the workflow PDF suggests reduce).

- Open the relevant building, event, faculty, club, or department detail.

## Data and module connections

Search depends on the searchable module data being available first. Results should preserve stable IDs and a

destination/module type so selecting a result opens the correct detail view.

## Development focus

Implement after searchable datasets and detail views exist; search all supported categories; add filters,

grouped results, debounce, and deep links.

## Module 5: Departments & Faculty Directory

Goal: Help students find department information and faculty profiles, including office locations.

The module combines department listings and details with a faculty directory and individual faculty profiles.

## Screens / UI sections

- Department listing

- Department detail view

- Faculty directory

- Faculty profile

- Office location / map link


*Figure 5: Module 5 responsive UI mockup (desktop, tablet, and mobile composition).*

## UX decisions

- Separate department browsing from faculty browsing while keeping both connected.

- Show department overview, programs, facilities, and associated faculty.

- Make office location and office hours easy to find on a faculty profile.

- Link faculty offices to the corresponding campus map building when that data is known.

## Main interactions

- Open department details and view programs/facilities.

- Browse faculty by department.

- Open a faculty profile.

- Use the office-location link to locate the relevant building on the map.

## Data and module connections

Department records connect to faculty through department IDs and to campus buildings through location/building IDs. Faculty profiles may include designation, office location, office hours, publications, and

contact information.

## Development focus

Create department listings and detail views; add programs and facilities; build faculty listings and profiles; add office locations/hours; connect departments and faculty to map buildings.

## Module 6: Clubs & Societies

Goal: Let students explore campus clubs and societies and manage their locally simulated memberships.


Students can browse clubs by category, view club information and activities, join or leave a club, and review

their clubs.

## Screens / UI sections

- Club listing

- Category filters

- Club detail view

- My Clubs / membership status

- Club announcements, events, and member list

*Figure 6: Module 6 responsive UI mockup (desktop, tablet, and mobile composition).*

## UX decisions

- Make club category and purpose visible in the listing.

- Use a clear Join/Leave action and show the current membership state.

- Keep club announcements and upcoming events connected to the club detail view.

- Explain that membership changes are saved locally in this frontend demo.

## Main interactions

- Browse technical, sports, literary, cultural, and other student organizations.

- Open club details and objectives.

- Join or leave a club.

- View membership status, member list, announcements, and upcoming events.

## Data and module connections

Club records can reference related events, departments, buildings, and leadership/member information.

Membership changes and My Clubs state use localStorage, not a central university system.


## Development focus

Create club listings/categories and detail views; show member counts; implement join/leave; save membership state in localStorage; add club events, announcements, and member lists; connect relevant information to

Dashboard.

## Module 7: Campus Navigation (BFS)

Goal: Find and display a route between two campus locations using Breadth-First Search.

Students select a starting location and destination. CampusConnect models campus locations as graph nodes and walkable paths as edges, then uses BFS to find a shortest route by number of edges.

## Screens / UI sections

- Route planner with start and destination selectors

- Campus map with highlighted route

- Start, destination, and intermediate location markers

- Step-by-step directions

- No-route / invalid-selection states

*Figure 7: Module 7 responsive UI mockup (desktop, tablet, and mobile composition).*

## UX decisions

- Keep start and destination selectors easy to identify.

- Highlight the computed route clearly on the same campus map used by Module 2.

- Distinguish start, destination, and intermediate locations.

- Keep directions in the same order as the route on the map.

- Do not show a walking-time estimate unless the project has a defined, defensible calculation for it.


## Main interactions

- Select starting point and destination.

- Run BFS and display the resulting path.

- Highlight the start, destination, and intermediate nodes.

- Show step-by-step directions.

- Handle identical selections and disconnected locations.

## Data and module connections

Requires Module 2's verified location IDs and walkable connections. Store connections in an adjacency list. BFS uses a queue, visited set, and parent mapping to reconstruct the route. BFS minimizes edge count when edges are treated equally; it does not necessarily minimize physical distance.

## Development focus

Create the graph and adjacency list; implement BFS; add selectors; connect the result to the map; highlight the route; display directions; test direct, multi-step, cyclic, equal-length, and unreachable cases.

## 5. How the modules work together

CampusConnect is designed as one connected application. The modules share data through stable IDs and relationships rather than maintaining unrelated copies of the same information.

| Module | Relationship |
| --- | --- |
| Dashboard | Summarizes events, announcements, statistics, |
|   | registrations, and joined clubs. |
| Campus Map | Provides building/location data used by faculty offices, |
|   | event venues, and campus navigation. |
| Event Management | Connects events to venues and organizers; registrations |
|   | feed the Dashboard's My Campus area. |
| Global Search | Searches buildings, events, faculty, departments, and |
|   | clubs, then opens the relevant module/detail view. |
| Departments & Faculty | Connects faculty to departments and office locations to |
|   | campus buildings. |
| Clubs & Societies | Connects clubs to events and relevant campus |
|   | information; memberships feed My Campus. |
| Campus Navigation | Uses the map's location graph and displays BFS routes |
|   | on the campus map. |

## 6. Actual development workflow

The recommended build order below follows the supplied Development Workflow PDF. It deliberately establishes shared layout and data before building modules that depend on those foundations.

- 1. Project setup Create the GitHub repository and project folders. Set up the main HTML, CSS, and JavaScript files.

- 2. Main application layout Build the sidebar/navigation, header, content area, page containers, and responsive foundation.

- 3. Dashboard UI Build greeting, statistics, upcoming events, announcements, quick access, and My Campus using sample data initially.


4. Data foundation Create data.js for buildings, departments, faculty, events, clubs, announcements, classrooms, and labs. Give each item a unique ID and define relationships. 5. Reusable JavaScript functions Create data retrieval/rendering helpers, search helpers, localStorage helpers, and common UI rendering functions. 6. Interactive campus map Design the actual map, make buildings clickable, create detail panels, add floors/labs/classrooms, and connect related data. 7. Event management Build listing, filters, detail views, registration/cancellation, seat updates, localStorage persistence, countdowns, and Dashboard connection. 8. Departments & faculty Build department listings/details, programs/facilities, faculty listings/profiles, office locations/hours, and map connections. 9. Clubs & societies Build club listings/categories/details, join/leave, member counts, localStorage memberships, announcements/events/member lists, and Dashboard connection. 10. Global search Search buildings, events, faculty, clubs, and departments; add filters, category grouping, debounce, and result navigation. 11. BFS campus navigation Build graph and adjacency list, implement BFS, select start/destination, find path, highlight route, and show directions. 12. Integration Connect dashboard with events; map with departments/faculty; search with every module; map locations with navigation; registrations/memberships with dashboard. 13. Testing & polish Test controls, forms, search, registration/cancellation, localStorage, BFS edge cases, responsive layouts, empty states, and errors. 14. Deployment Deploy with GitHub Pages, write README, add screenshots, and prepare the presentation. Feature development loop Learn the concept Build the HTML Style it with CSS → → → Add JavaScript

functionality → Test it → Commit it to GitHub → Move to the next feature.

## Why this order matters

- Create the initial data structure early and expand it as modules are added.

- Build the campus map before BFS navigation because navigation needs real map locations and connections.

- Build the searchable modules before Global Search so there is real data to search.

- Connect modules after their individual features work, then test the complete user journey.

## 7. Data foundation and frontend architecture

The workflow document recommends a shared data.js file containing buildings, departments, faculty, events, clubs, announcements, classrooms, and labs. Each item should have a unique ID, with relationships defined

between records.

- Use stable IDs rather than array positions to connect records.

- Keep reusable JavaScript functions for retrieving data, rendering UI, searching, and reading/writing localStorage.

- Keep UI rendering data-driven so cards, lists, filters, and detail views can be generated from shared data.

- Use SVG for the interactive campus map and route highlighting.


- Use localStorage for demo registrations, club memberships, and user preferences.

## Example relationship model (conceptual)

An event can reference a building/location ID and an organizer ID. A faculty record can reference a department ID and an office building ID. A club can reference related event IDs. Navigation uses the map's location IDs as graph nodes.

Data accuracy Do not present invented names, buildings, faculty, event details, counts, room numbers, or routes as official IBA information. Mark placeholders as sample data and replace them with verified data before the final demonstration.

## 8. Testing and quality checklist

- Check that every navigation item opens the correct module.

- Check that search handles partial input, filters, grouped results, and no-results states.

- Check that building selection opens the correct map details.

- Check that department and faculty links open the correct profiles and map locations.

- Check event registration and cancellation, seat updates, and localStorage persistence.

- Check club join/leave behavior, membership status, and localStorage persistence.

- Check BFS direct routes, multi-step routes, cycles, equal-length routes, identical start/destination, invalid IDs, and disconnected destinations.

- Check that the map route and written directions describe the same path.

- Check desktop, tablet, and mobile layouts and touch target sizes.

- Check empty states, validation messages, and error handling.

## 9. One-minute demo video plan

The following is a concise recording plan for the required one-minute demo and code explanation. Show the working application and a small amount of relevant source code; do not claim unfinished features are complete.

| Time | What to show / say |
| --- | --- |
|   | Introduce CampusConnect: a frontend campus portal that |
| 0–8 sec | brings campus information, activities, and navigation into |
|   | one place. |
|   | Show the Dashboard and explain that it summarizes |
| 8–18 sec | campus information and provides quick access to the |
|   | modules. |
|   | Show the Campus Map, Events, Departments/Faculty, and |
| 18–34 sec | Clubs. Demonstrate one meaningful interaction, such as |
|   | opening a building or viewing an event. |
| 34–45 sec | Show Global Search and explain that it searches multiple |
|   | data categories and opens the related details. |
| 45–55 sec | Show Campus Navigation: select a start and destination, |
|   | run BFS, and show the highlighted route and directions. |
|   | Briefly show the code: shared data.js, localStorage helper, |
| 55–60 sec | or BFS function. Close by naming HTML, CSS, JavaScript, |
|   | SVG, and localStorage. |


## Suggested short narration

“CampusConnect is a frontend campus platform designed to help students find campus information in one place. It includes a dashboard, interactive campus map, event management, global search, departments and faculty, clubs and societies, and BFS-based campus navigation. The modules share structured data and connect to each other. JavaScript handles the interactions, localStorage saves demo registrations and memberships, SVG supports the map, and BFS finds a route by exploring connected locations. The interface is designed to

work across desktop, tablet, and mobile.”

## 10. Submission checklist

- Design screens: include the responsive UI/UX mockups and explain the user flow for each module.

- Document: submit this combined project document, updated with your name, course, instructor, and final implementation status.

- One-minute video: record a concise demo with at least one real interaction and a short code explanation.

- Before submission: replace sample data with verified information where available and clearly disclose any remaining demo-only behavior.

## 11. Source documents and design references

This document combines and reorganizes the contents of the following user-provided source PDFs:

- CampusConnect_Complete_Module_Breakdown.pdf (9 pages): module purposes, screens, features,

- supporting features, application structure, and frontend-only scope. CampusConnect_Development_Workflow.pdf (4 pages): recommended implementation sequence, integration tasks, testing, deployment, and feature development loop.

The responsive mockup images included in the module sections are design references generated during the CampusConnect UI/UX planning conversation. They illustrate intended layouts and are not evidence that the application has already been coded or tested.

Core technologies: HTML, CSS, and vanilla JavaScript only. No frontend framework, CSS framework, backend, or database is part of the project. The source documents also specify SVG for drawing the interactive campus map and localStorage for saving demo registrations, memberships, and preferences. SVG is used within the HTML interface, while localStorage is accessed through JavaScript; these are supporting browser capabilities, not additional frameworks. GitHub Pages is listed as the proposed deployment target.

## Technology clarification: CampusConnect is implemented using HTML, CSS, and vanilla JavaScript only. SVG and localStorage are browser features used by the project as described above.

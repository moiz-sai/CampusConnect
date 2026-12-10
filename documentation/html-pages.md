# CampusConnect HTML Pages

Yeh guide sirf HTML files explain karti hai. Har page mein HTML ka kaam layout aur controls ki jagah banana hai. CSS page ko style karti hai, aur JavaScript user actions handle karke data ko page par dikhati hai.

## Common Page Structure

Har page ka `<head>` browser ko page ka title, mobile viewport, fonts, aur CSS files batata hai. `<body>` mein aam tor par shared app shell hota hai:

- `.sidebar`: desktop navigation links.
- `.topbar`: mobile menu, global search, theme button, aur sample student profile.
- `<main>`: us HTML page ka main content.
- `.tabbar`: mobile par bottom navigation.
- `<script type="module">`: us page ki JavaScript file load karta hai. `type="module"` se JavaScript doosri files se imports use kar sakti hai.

HTML mein `id` aur `data-*` attributes JavaScript ke liye hooks hain. Example: script `#route-form` ko dhoondh kar form submit event handle kar sakti hai. `aria-label`, headings aur `role` assistive technology ko controls ka maqsad samajhne mein help karte hain.

## 1. [index.html](../index.html) - Dashboard

### Purpose

Yeh student ka home page hai. Is par next event, saved campus activity, quick links, announcements aur campus summary dikhte hain.

### HTML mein kya hai?

- Shared sidebar aur topbar app navigation aur global controls dete hain.
- Welcome section greeting aur date dikhata hai.
- `hero-grid` mein Next Up event aur My Campus sections hain.
- Quick Access links map, events, faculty, clubs, departments aur navigation pages tak le jaate hain.
- Neeche event list, announcements aur campus statistics ke sections hain.
- `#search-status` screen readers ko search ya registration ka result announce karne ke liye hai.

### Flow aur connections

1. Browser `css/style.css` load karta hai aur page ka dashboard layout banata hai.
2. `js/script.js` shared theme/menu controls set karta hai, dashboard ki date aur next-event countdown update karta hai, aur joined clubs ko render karta hai.
3. Dashboard event data `js/campus-data.js` se aata hai; club membership `js/clubs-logic.js` se milti hai.
4. Event Register buttons registration state browser ke `localStorage` mein save karte hain. Quick Access aur sidebar links doosre HTML pages kholte hain.

## 2. [map.html](../map.html) - Campus Map

### Purpose

Yeh page campus ka illustrated SVG map aur selected building ki information dikhata hai.

### HTML mein kya hai?

- `css/style.css` shared shell ko style karti hai; `css/map.css` map aur detail panel ko style karti hai.
- SVG ke andar walkways, green spaces aur clickable building groups hain. Har building ka `data-building-id` usay shared data record se connect karta hai.
- Category buttons buildings ko group ke hisaab se filter karne ke liye hain.
- `#building-panel` mein building summary, floor selector, rooms, facilities, departments, faculty aur events ke containers hain.
- Zoom buttons, reset button, legend, aur mobile bottom tabs bhi HTML mein maujood hain.

### Flow aur connections

1. `js/map.js` page load par `js/directory-data.js` se building records leta hai.
2. Student map par building click ya keyboard se select karta hai; script us building ke details panel ko update karti hai.
3. Floor select karne se us floor ke rooms filter ho kar `#room-list` mein aate hain.
4. Related departments, faculty aur events apne shared records se link hote hain. Events ke liye script `js/campus-data.js` use karti hai.
5. `?building=...` URL parameter kisi known building ko seedha selected state mein khol sakta hai.

Map geometry aur building information sample data hai; actual campus layout verify karna zaroori hai.

## 3. [navigation.html](../navigation.html) - Campus Navigation

### Purpose

Student start aur destination choose karta hai. Page un ke darmiyan BFS se shortest route by number of connections nikalta hai.

### HTML mein kya hai?

- `css/style.css` shared shell deti hai; `css/navigation.css` route map, form aur directions ko style karti hai.
- `#route-from` aur `#route-to` dropdowns starting aur ending location choose karte hain.
- SVG mein map background aur building shapes hain. `#route-connections`, `#active-route`, aur `#route-markers` JavaScript ke liye khaali layers hain; route nikalne ke baad in mein paths aur markers draw hote hain.
- `#directions-list` ordered route steps dikhata hai; `#route-status` screen readers ke liye result announce karta hai.
- Zoom controls aur mobile bottom navigation bhi isi page ka hissa hain.

### Flow aur connections

1. `js/navigation.js` `js/navigation-logic.js` se locations aur BFS function import karta hai.
2. `js/navigation-logic.js` building connections ko adjacency list mein rakhta hai. Har listed room apni building se linked hota hai.
3. Page load par dropdown options `js/directory-data.js` ke building aur room IDs se bante hain.
4. Find Route submit par BFS queue aur visited set ke zariye path find karta hai. Wohi path SVG line, start/end markers aur ordered directions mein use hota hai.
5. Equal start/destination par zero-step message aata hai. Invalid ya disconnected route par no-route message aata hai.

Connections sample hain. BFS connections ki tadaad kam karta hai, physical distance ya walking time nahi.

## 4. [events.html](../events.html) - Events

### Purpose

Yeh page campus events browse, search, filter aur register/cancel karne ke liye hai.

### HTML mein kya hai?

- `css/style.css` shared shell hai; `css/events.css` event-specific cards, filters, calendar aur dialog ko style karti hai.
- Featured events carousel ke liye `#featured-slide` aur `#featured-dots` containers hain.
- `#event-search`, `#filters` aur `#events-list` event search/filter/list ke controls hain.
- Side area mein event calendar aur My Events section hain.
- `#event-dialog` event details aur registration action ke liye dialog hai.
- `#events-empty` no-results message ke liye hai; JavaScript zaroorat par isay show ya hide karti hai.

### Flow aur connections

1. `js/events.js` `js/campus-data.js` se events, dates aur registration helpers leta hai.
2. Page load par events list, featured events, calendar aur registered events render hote hain.
3. Search, category button ya calendar date badalne par list dobara filter hoti hai.
4. View Details event dialog kholta hai. Register/cancel state `localStorage` mein save hoti hai.
5. Venue/building links ke liye event records aur `js/directory-data.js` use hote hain. Club-organized event ka club `directory-data.js` se mil sakta hai.

Event names, dates, venues aur seat counts sample data hain.

## 5. [search.html](../search.html) - Global Search

### Purpose

Ek search field se buildings, events, departments, faculty aur clubs ke records dhoondhne hain.

### HTML mein kya hai?

- Page shared CSS ke saath `css/events.css` ke common controls aur `css/search.css` ke search layout ko load karta hai.
- `#search-form` aur `#search-input` main query receive karte hain.
- `#search-filters` category filter buttons ke liye hai.
- `#search-results` generated grouped results dikhata hai; `#results-count` result count announce karta hai.
- Side panel recent searches aur browse categories dikhata hai.
- `#detail-dialog` selected result ki detailed information dikhata hai.

### Flow aur connections

1. `js/search.js` form, filters, result list aur dialog ko control karta hai.
2. `js/search-engine.js` different data categories ko search index mein rakhta, query match karta aur results group karta hai.
3. Event, building, department, faculty aur club records shared data modules se aate hain: `js/campus-data.js` aur `js/directory-data.js`.
4. Typing ya category change se results update hote hain. Result click par relevant detail dialog ya destination page khulta hai.
5. Recent searches browser mein save ho sakti hain; “Clear” control unhein remove karta hai.

## 6. [departments.html](../departments.html) - Departments & Faculty

### Purpose

Yeh combined directory departments aur faculty profiles browse karne, filter karne aur save karne ke liye hai.

### HTML mein kya hai?

- Page `css/style.css`, shared event/dialog styles in `css/events.css`, aur `css/departments.css` load karta hai.
- Departments aur Faculty tabs `#tabs` mein hain; `#dir-panel` active directory ka content rakhta hai.
- Search input, building/department dropdown aur Saved filter results control karte hain.
- `#dir-list` cards ke liye, `#dir-empty` empty state ke liye, aur `#quick-list` side directory ke liye hai.
- Find Department Location button location list kholta hai; `#detail-dialog` profiles/details dikhata hai.

### Flow aur connections

1. `js/departments.js` tabs, search, filters, saves aur detail dialog ko manage karta hai.
2. `js/directory-logic.js` query/filter/saved-item logic deta hai.
3. `js/directory-data.js` departments, faculty aur unke building IDs rakhta hai.
4. Tab badalne par department ya faculty records `#dir-list` mein render hote hain. Search, building filter aur saved filter list ko narrow karte hain.
5. Building location map ke shared building IDs se connect hoti hai; global search aur map bhi isi directory data ko use karte hain.

Directory names, offices aur contact details sample placeholders hain.

## 7. [clubs.html](../clubs.html) - Clubs & Societies

### Purpose

Students clubs explore karte hain, category/search se filter karte hain, club details dekhte hain, aur demo membership join/leave karte hain.

### HTML mein kya hai?

- Page shared shell ke saath `css/events.css`, `css/departments.css`, aur `css/clubs.css` load karta hai. Shared styles reuse karne se cards, dialogs aur controls consistent rehte hain.
- Search input aur `#club-filters` clubs filter karte hain.
- `#featured-list` featured cards aur `#club-list` all-club cards ke liye containers hain.
- Side panel mein `#my-clubs-body` aur `#club-events-body` render hote hain.
- `#club-empty` no-results state aur `#detail-dialog` club details ke liye hai.

### Flow aur connections

1. `js/clubs.js` HTML controls se events listen karta aur club lists/dialog render karta hai.
2. `js/clubs-logic.js` search/filter, member state aur join/leave helpers provide karta hai.
3. Club, advisor, building aur related event records `js/directory-data.js` aur `js/campus-data.js` se aate hain.
4. Join/Leave action membership ko browser `localStorage` mein save karta hai; My Clubs section updated list dikhata hai.
5. Clubs ke upcoming events Events page se link hote hain, aur campus building links Map data se connect hote hain.

Club details aur memberships sample/demo data hain; membership real university system ko update nahi karti.
# `css/style.css` Guide

## Contents
- Purpose
- Design variables
- Shared layout
- Dashboard components
- Responsive behavior
- Connections

## Purpose
`css/style.css` CampusConnect ka shared stylesheet hai. Ye har page ke liye theme colors, typography, sidebar, topbar, buttons, cards aur mobile shell provide karta hai. Har HTML page isko load karta hai.

## Design variables
`:root` mein brand variables hain:

- `--primary`: main green
- `--primary-dark`: dark green text/actions
- `--accent`: yellow highlight
- `--bg`: page background
- `--surface`: card/panel background
- `--surface-soft`: soft green areas
- `--border`: dividers and borders
- `--text`, `--text-2`, `--muted`: text levels
- `--shadow`, `--font-body`, `--font-display`: shadow and fonts

`[data-theme="dark"]` in variables ko dark values se override karta hai. JavaScript theme toggle is HTML attribute ko change karta hai.

## Shared layout
- `*` aur `*::before/after`: border-box sizing.
- `body`: base font, background aur text color.
- `.app`: sidebar plus content flex layout.
- `.sidebar`: 232px desktop sidebar.
- `.brand` aur `.logo`: brand section.
- `.nav-link`: navigation item with hover and active states.
- `.topbar`: search, theme control aur user section.
- `.main`: max-width 1280px content area.

## Dashboard components
- `.hero-grid`: next-event aur My Campus columns.
- `.next-up`: green featured-event panel.
- `.countdown-value`: accent-colored countdown.
- `.my-campus`: registered clubs, events aur progress.
- `.progress-bar`: completion visual.
- `.chips` aur `.chip`: quick-access actions.
- `.lists-grid`: events aur announcements columns.
- `.event`, `.ann`: list entries.
- `.stats`, `.stat`: campus summary counters.

Common button classes `.btn`, `.btn-accent`, `.btn-ghost`, `.btn-outline` aur text `.link` provide karte hain.

## Responsive behavior
### 1024px tak
Sidebar 72px icon rail ban jati hai, nav text hide hota hai, aur hero/list grids single-column ho jati hain.

### 640px tak
Desktop sidebar aur search hide hotay hain. Mobile top bar sticky hota hai, sidebar drawer ban sakta hai, quick access 3-column tiles hota hai, aur fixed bottom tab bar visible hoti hai.

## Connections
`style.css` module-specific CSS se pehle load hota hai, taake module CSS shared variables aur common classes reuse kar saken.

```mermaid
flowchart LR
  HTML[HTML pages] --> STYLE[style.css]
  STYLE --> SHELL[Sidebar/topbar/main]
  STYLE --> SHARED[Buttons/cards/tags]
  STYLE --> THEME[Light/dark theme]
  STYLE --> MOBILE[Responsive layout]
```

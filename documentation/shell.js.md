# `js/shell.js` Guide

## Purpose
`js/shell.js` application-wide theme aur mobile sidebar behavior provide karta hai. Ye sab pages ke shared header/navigation ko initialize karta hai.

## Exports
- `initTheme(button)`: light/dark theme setup.
- `initMobileMenu(options)`: mobile drawer setup.

## Theme flow
Theme key `cc-theme` localStorage mein save hota hai.

- First visit: `light` fallback.
- `applyTheme()`: root element par `data-theme="dark"` set/remove karta hai.
- Theme button click dark/light switch karta hai.
- Button aria-label current action describe karta hai.
- Storage unavailable ho to current-page theme still work karta hai.

## Mobile menu flow
`initMobileMenu()` sidebar aur menu button selects karta hai:

- Button click `is-open` class toggle karta hai.
- `aria-expanded` and `aria-label` update hote hain.
- Sidebar ke andar link click par drawer close hoti hai.

## Connections

```mermaid
flowchart LR
  PAGE[Every module] --> SHELL[shell.js]
  SHELL --> THEME[Light/dark theme]
  SHELL --> MENU[Mobile drawer]
  THEME --> CSS[CSS data-theme selector]
```

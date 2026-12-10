# `js/campus-data.js` Guide

## Purpose
Events ka central sample data aur reusable event/helper functions file hai. CampusConnect ke dashboard, events aur search modules isi data ko share karte hain.

## Contents
- `campusEvents`: event records.
- `EVENT_CATEGORIES`: category names.
- Date, time, sorting and countdown helpers.
- Search/text helper functions.
- Event registration and localStorage helpers.

## Event data
Har event mein id, title, category, date, venue, organizer, capacity, seatsTaken aur description hoti hai. Sab data sample hai aur verified campus information nahi hai.

## Text helpers
- `normalize()`: lower-case trimmed text.
- `matchesSearch()`: DOM text mein query find karta hai.
- `escapeHtml()`: HTML injection se text safely escape karta hai.
- `pluralize()`: singular/plural labels.

## Event helpers
- `getEventById()`
- `getStartDate()`
- `hasStarted()`
- `formatEventDate()`, `formatEventTime()`
- `matchesEvent()`
- `sortEvents()`
- `getCountdown()`

## Registration flow
Registration key `cc-registrations` hai. Default registrations two sample events ke liye saved state behave karte hain.

- `getRegistrationState()`: open, closed ya full status.
- `toggleRegistration()`: add/remove event id.
- `loadRegistrations()`: browser storage load with safe fallback.
- `saveRegistrations()`: registration list save.

```mermaid
flowchart TD
  DATA[campusEvents] --> DATE[Dates/countdown]
  DATA --> SEARCH[Search helpers]
  DATA --> EVENTS[Events page]
  DATA --> DASH[Dashboard]
  DATA --> GLOBAL[Global search]
  REG[localStorage] --> DATA
```

# `js/events.js` Guide

## Purpose
Events page ka full controller. Featured carousel, filters, search, calendar, event cards, registration aur details dialog manage karta hai.

## State
State mein category, query, selected day, active slide, calendar month, registrations aur open dialog id tracked hotay hain.

## Main UI functions
- `renderFeatured()` featured upcoming events carousel render karta hai.
- `moveSlide(step)` previous/next slide.
- `renderFilters()` category pills.
- `getVisibleEvents()` filters aur date apply karta hai.
- `renderCard()` event card with seats/registration state.
- `renderCalendar()` month grid aur event dots.
- `renderMyEvents()` joined/registered events.
- `openDialog(eventId)` details modal open karta hai.

## Interaction flow
Category/search/day selections `getVisibleEvents()` ko rerender karte hain. Registration button state check karta hai, then localStorage update aur UI refresh karta hai.

Dialog close focus ko opener button par return karta hai. Deep link `?event=id` direct event dialog open kar sakta hai.

```mermaid
flowchart TD
  LOAD[Page load] --> FEAT[Featured carousel]
  LOAD --> CARD[Event cards]
  LOAD --> CAL[Calendar]
  FILTER[Filter/search/day] --> CARD
  REGISTER[Register button] --> STORAGE[Save registrations]
  STORAGE --> CARD
  STORAGE --> MY[My Events]
  DETAILS[Details button] --> DIALOG[Event dialog]
```

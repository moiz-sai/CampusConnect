# `css/events.css` Guide

## Contents
- Purpose
- Carousel and filters
- Event cards
- Calendar and My Events
- Dialog
- Responsive behavior
- Connections

## Purpose
`css/events.css` Events page ko featured carousel, filters, cards, calendar, registered events aur detail dialog ka visual system deta hai.

## Carousel and filters
- `.featured`: green rounded carousel container.
- `.featured-slide`: desktop copy/art 1.25:1 grid.
- `.featured-art`: gradient with optional image.
- `.dot-btn[aria-current="true"]`: active slide dot.
- `.filter[aria-pressed="true"]`: selected category.
- `.event-search`: mobile-only search box.

## Event cards
- `.event-grid`: responsive auto-fill cards.
- `.event-card`: surface card with border/shadow.
- `.event-thumb`: image or gradient media.
- `.date-badge`: top-left date.
- `.event-card-body`: title, facts and state.
- `.event-action`: registration action.
- `.is-closed`: grayscale closed event.
- `.empty-state`: no matching events.

## Calendar and My Events
- `.calendar`: side calendar card.
- `.cal-table`, `.cal-day`: month grid.
- `.has-events`: event dot and bold date.
- `.is-today`: primary ring.
- `.is-selected`: green selected date.
- `.my-events`: registered event list.

## Dialog
`.event-dialog` native modal ko 560px width, backdrop, max height aur padded dialog inner deta hai. `.detail-list`, `.seat-block` aur `.dialog-actions` event information aur buttons arrange karte hain.

## Responsive behavior
- 1024px: event layout 280px side column, cards horizontal rows.
- 900px: side panels move below and become 2 columns.
- 640px: search visible, filters scroll, featured art first, event cards wrap, side panels stack, My Events first.

## Connections

```mermaid
flowchart TD
  EH[events.html] --> EC[events.css]
  EC --> FEATURE[Featured carousel]
  EC --> GRID[Event cards]
  EC --> CAL[Calendar]
  EC --> MY[My Events]
  EC --> DIALOG[Event dialog]
```

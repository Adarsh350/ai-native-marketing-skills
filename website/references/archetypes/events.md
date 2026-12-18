# Archetype: events

Dated happenings: conferences, meetups, classes, shows, launches, recurring series.

## Pick when / not when
- Pick when the brief centres on dates, lineups, schedules, tickets, RSVPs or a calendar.
- Not when dates are incidental (`marketing.md`) or a single appointment slot is sold (`booking.md`).
- Ticket sales: link to a hosted ticketing page or use `ecommerce.md` tier A or B.

## Stack ladder
1. Free: events as repo data (or MDX); one `.ics` file per event generated at build; RSVP by link or `mailto`.
2. Free: hosted free-tier RSVP or ticketing page linked out; embed only on click.
3. Free: contact form via Server Action for RSVPs, no-JS POST, honeypot and time-trap.
4. Paid, opt-in: ticketing platform with fees, attendee database, email blasts. Quote cost first (verify at use).

## Data model
- `Event`: slug, name, summary, description, startDate and endDate (ISO with offset), timeZone, status (scheduled, cancelled, postponed, rescheduled), attendanceMode (in person, online, mixed), location (venue name, address, geo) or online URL, image, organizer, performers[], offers[] (price, url, availability, validFrom), series slug.
- `Series`: slug, title, recurrence text, nextEventSlug.
- `Speaker` or `Performer`: name, role, bio, photo with alt.
- `Session[]` for multi-track schedules: time, room, title, speakers[].
- Archive is derived: an event is past when its end date has passed; nothing is deleted.

## Pages & routes
| Route | Schema type | Indexable |
|---|---|---|
| `/events` | CollectionPage, ItemList | yes, upcoming first |
| `/events/[slug]` | Event | yes, permanently |
| `/events/archive` and `/events/archive/[year]` | CollectionPage | yes |
| `/series/[slug]` | EventSeries | yes |
| `/speakers/[slug]` | Person | yes |
| `/events/[slug]/rsvp/thanks` | none | noindex |
- Event JSON-LD: `name`, `startDate`, `endDate`, `eventStatus` (EventStatusType URL), `eventAttendanceMode`, `location` (Place with PostalAddress, or VirtualLocation), `image`, `description`, `organizer`, `offers`. Keep the schema in step with the visible page.

## Features
- Add to calendar: a downloadable `.ics` per event (UID stable per event, correct time zone, a description, the canonical URL), plus Google and Outlook links. Done when: the file opens in a desktop calendar and a phone calendar with the right time.
- Upcoming and past lists. Done when: the split is computed from the event end date at build and again at request for the boundary day.
- Past events archived, not 404: the page stays, gains a "this event has ended" notice, drops the RSVP button, and links to the next in the series and to recordings or recap if any. Done when: an old event URL returns 200 with that notice.
- Cancelled or rescheduled states. Done when: status text shows on the page and `eventStatus` matches; a rescheduled event keeps its URL.
- Schedule view by day and track. Done when: it works as a plain list without JS.
- RSVP or ticket link. Done when: visible while upcoming and absent after the end.
- Time zone display. Done when: the event's zone is stated and the visitor's local time shown as an enhancement.

## Next 16 notes
- Generate `.ics` in a Route Handler or at build with static output; escape commas and line breaks, fold long lines.
- Date logic runs on the server with explicit zones; avoid hydration mismatches by rendering the event's zone, then enhancing.
- A scheduled rebuild or revalidate flips events from upcoming to past.
- Sitemap includes every event ever published with a real `lastmod`.

## Indexability delta
`../indexability.md` §2 and §3: one permanent canonical URL per event, never reused for a later edition (new edition, new slug, linked as a series). Past events stay in the sitemap (Google ignores `priority`, so no priority tricks) and linked from the archive. Pagination uses real URLs. Expired events are never redirected to the homepage. Both trees emit identical Event JSON-LD.

## Mobile delta
`../mobile-native.md` §4: phone tree leads with date, place and one primary action in a sticky bar (RSVP or tickets, then add to calendar); agenda as a day-tabbed list with sticky time headers; map as an outbound link. Desktop may show the schedule as a grid. Same sessions and speakers in both trees (§2).

## Free-tier budget
- Static hosting free tier; no database for read-only events.
- `.ics` files are tiny static assets.
- RSVP email through the owner's free-tier provider if opted in (verify at use).
- Speaker photos sized through the optimiser; cap the gallery.

## Quality bar
- Date, time zone, place and how to attend are visible before any scroll.
- Every event URL still resolves years later.
- `.ics` verified in at least two calendar clients.
- Event schema validates and matches the visible text.
- No countdown theatre or invented attendee counts.

## Content to request
Event names, dates with time zone, venues or online links, descriptions, speaker or performer bios and photos, ticket or RSVP links and prices, cancellation policy, recurrence pattern, recordings or recaps for past events, organiser contact.

## Handoff
Tell the owner: how to add an event; that old events archive automatically and must not be deleted; how to mark cancelled or rescheduled; how `.ics` files are produced; how a new edition of a series is added; where RSVPs arrive.

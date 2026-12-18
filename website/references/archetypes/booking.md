# Archetype: booking

Appointments, consultations, classes, reservations. The site sells a slot; a scheduler owns availability.

## Pick when / not when
- Pick when the brief says book, appointment, consultation, schedule a call, reserve, session.
- Not when payment of goods is the point (`ecommerce.md`), a restaurant with walk-ins (`local-business.md`), or ticketed dates (`events.md`).
- Combine with `local-business.md` for clinics, salons and studios.

## Stack ladder
1. Free: Cal.com embedded as a click-to-load facade. The page renders a plain link to the public booking URL plus a button; the embed script loads only on click. Free personal plan limits (verify at use).
2. Free fallback: Google Calendar appointment scheduling link, or a `mailto` and a request form with no live availability.
3. Paid, opt-in: scheduler paid plan for team routing, payments or reminders, or a self-hosted Cal.com. Quote the cost first (verify at use).
- Never load the scheduler script on page load. It is third-party weight and a privacy surface.

## Data model
- `Service`: slug, name, summary, duration, price or "free", prerequisites, whoItsFor, bookingUrl.
- `Provider` (optional): name, role, bio, photo with alt, services[].
- `Policy`: cancellation, lateness, what to bring.
- No bookings are stored on the site; the scheduler is the source of truth.

## Pages & routes
| Route | Schema type | Indexable |
|---|---|---|
| `/` | Organization or LocalBusiness | yes |
| `/services` and `/services/[slug]` | Service, Offer | yes |
| `/book` | WebPage | yes (facade and link visible in HTML) |
| `/team/[slug]` | Person | yes |
| `/book/thanks` | none | noindex |
| `/policies` | WebPage | yes |
- Service JSON-LD: `Service` with `provider`, `areaServed`, and `offers` only when a real price exists.

## Features
- Click-to-load embed: the facade shows service name, duration and a "Pick a time" button; clicking injects the scheduler. Done when: with JS off the same button is a working link to the booking URL, and no scheduler request fires before the click.
- Service picker deep links per service. Done when: each service page opens its own event type.
- Prefill from query string (name, email, service). Done when: the scheduler receives them and nothing sensitive is logged.
- Time zone clarity. Done when: the visitor's zone and the business zone are both shown or the scheduler handles it visibly.
- Confirmation and cancel instructions page. Done when: linked from the confirmation email template the owner configures.
- Contact fallback. Done when: phone or email sits next to the button.

## Next 16 notes
- Facade is a small client component; the rest is static or Server Components.
- Load the embed with a dynamic script insert on click; no `<Script>` strategy that runs early.
- Webhook from the scheduler (optional) verifies its signature on the raw body before acting.
- Reserve the embed's height in the layout to avoid shift when it opens.

## Indexability delta
`../indexability.md` §1: the booking URL, service names, durations and policies are in the first HTML, never only inside the embed. `/book` is indexable and canonical; thank-you pages are `noindex`. Each service has its own page and schema; do not put all services on one URL. Both trees emit identical Service JSON-LD.

## Mobile delta
`../mobile-native.md` §4 and §5: the phone tree opens the scheduler as a full-height bottom sheet or a dedicated route, not a small iframe in the page. Sticky "Book" bar in the thumb zone, tap targets at the platform minimum, tel and mail links one tap. Desktop may use an inline panel or modal. Same services and policies in both (§2).

## Free-tier budget
- Hosting free tier; zero database.
- One scheduler account on a free plan; check seat and event-type limits before promising team calendars (verify at use).
- Transactional email for confirmations comes from the scheduler, not the site.
- Zero third-party requests before interaction.

## Quality bar
- A visitor can book in three taps from any service page.
- The page is fully useful and linkable with scripts blocked.
- No layout shift when the embed opens.
- Cancellation and rescheduling are explained before the click.
- Consent: if the scheduler sets cookies, disclose it in the privacy page.

## Content to request
Services with durations and prices; working hours and time zone; buffer rules; provider bios and photos; cancellation policy; scheduler account and the event-type URLs; confirmation wording; contact phone and email.

## Handoff
Tell the owner: where availability is edited (the scheduler, not the site); how to add a service (new event type plus one data entry); what the facade does and why; which scheduler plan is in use and its limits; how to disconnect or replace the scheduler.

# Archetype: local-business

A physical place people find by searching nearby: restaurant, clinic, salon, shop, trade, studio.

## Pick when / not when
- Pick when the brief gives a street address, opening hours, or "near me" discovery.
- Not when there is no physical location or service area (`marketing.md`), or many locations in a searchable index (`listings-map.md`).
- Combine with `booking.md` for appointments and `ecommerce.md` for online sales.

## Stack ladder
1. Free: static site, data in repo, map as an outbound link plus a static map image; hours and menu as HTML.
2. Free: Google Business Profile claimed and kept in sync by the owner (the site cannot do this for them).
3. Free: contact form via Server Action with a `mailto` fallback; no-JS POST works.
4. Paid, opt-in: reservation or ordering platform, review widget, premium map tiles. Quote cost first (verify at use).

## Data model
- `Business`: legal and trading name, category, description, phone, email, address (street, locality, region, postal, country), geo (lat, lng), priceRange, sameAs[] (profile links), logo, images[].
- `Hours`: per weekday `{opens, closes}[]` (several ranges allowed), plus `exceptions[]` `{date, closed or hours, note}` for holidays.
- `MenuSection` and `MenuItem` (if food): section, name, description, price, dietary tags[], available flag.
- `Service[]` (if trade or clinic): name, summary, price from.
- `Review[]` only if real and quoted with the reviewer's permission. Never self-serve `AggregateRating` schema for the business's own reviews (Google does not show review snippets for self-serving reviews).

## Pages & routes
| Route | Schema type | Indexable |
|---|---|---|
| `/` | LocalBusiness (or a subtype such as Restaurant, Dentist) | yes |
| `/menu` or `/services` | Menu, MenuSection, MenuItem or Service | yes |
| `/about` | AboutPage | yes |
| `/contact` | ContactPage | yes |
| `/gallery` | ImageGallery | yes |
| `/thanks` | none | noindex |
- LocalBusiness JSON-LD: `name`, `address` (PostalAddress), `geo`, `telephone`, `url`, `openingHoursSpecification` generated from the Hours data (one source), `priceRange`, `image`, `sameAs`. Use the most specific subtype available.
- NAP (name, address, phone) must match the schema, the page text and the business profile exactly.

## Features
- Menu as real HTML: sections with headings, items as text with prices. Done when: it reads fully with images off, and no PDF or image is the only copy. A downloadable PDF is an extra, never the menu.
- Hours block that states today's hours in a sentence ("Open until 6pm today"), never an "Open now" label (TF Definitions). Done when: it renders correct static hours with JS off and uses the business time zone, with holiday exceptions applied.
- Map: static image plus "Open in Maps" link and a directions link. Done when: address is selectable text beside it.
- Click-to-call and click-to-mail links. Done when: tel and mailto work on a phone.
- Contact form. Done when: honeypot and a time-trap in place, success page tested, mailto fallback visible.
- Service area or parking and access notes. Done when: stated in plain text.

## Next 16 notes
- Fully static or ISR; the today's-hours sentence is a tiny client island that hydrates over correct static hours.
- Generate JSON-LD from the same Hours and Business data the UI reads.
- Form is a Server Action; email sending is opt-in via env var.
- Images through the platform optimiser, with real alt text describing the place or dish.

## Indexability delta
`../indexability.md` §7: title and description carry category plus place name. One canonical homepage per location. Menu and service content in HTML (§1). Multiple locations: one page per location with its own LocalBusiness block, never one blended page. Both trees emit identical schema and identical NAP.

## Mobile delta
`../mobile-native.md` §4: a sticky bottom action bar with Call, Directions and Book or Order; hours near the top, stated in a sentence ("Open today until 10pm"), never a status label (TF Definitions); menu per `../mobile-native.md` §4 (Restaurant menu row); tap-to-call and maps deep links. Desktop shows hours, map and address side by side. Same menu and hours in both trees (§2).

## Healthcare clinic
Ask the jurisdiction at intake; the rules differ. In every one: the contact and booking forms ask only name, contact details and a non-clinical reason for the visit, never symptoms, conditions or medications, and the content checklist is insurance or fees accepted, an emergency line (and when to call emergency services) and new-patient forms.
- **US:** where the client is a covered entity, link its Notice of Privacy Practices in the footer and near the form. Any vendor that receives PHI (forms, email, scheduling, chat) must sign a BAA; check that before choosing a free tier, a tier without a BAA is out.
- **UK:** health data is special-category data under UK GDPR Article 9, so it needs a lawful basis plus an Article 9 condition; the client registers with the ICO and publishes a privacy notice linked from every form. Show regulator details where they apply: dentists' GDC registration numbers, the CQC registration where the service is registered, and NHS and private fee transparency. Processors (forms, email, scheduling) sign a data processing agreement; a UK or adequate-country region is preferred.
- **EU:** GDPR Article 9 special-category rules and the member state's regulator and professional-registration display; a privacy notice and processor agreements as in the UK.
- **Elsewhere:** verify the local health-privacy law and professional-registration display at use, and record the answer in BRIEF.

## Free-tier budget
- Static hosting free tier; no database.
- Map: static image generated at build or a self-hosted file; no tile API key needed (verify at use if a provider is chosen).
- Form email provider only if the owner opts in, within its free allowance (verify at use).
- Gallery capped to the images the brief needs.

## Quality bar
- A visitor learns what, where, when and how to contact in one phone screen.
- NAP identical everywhere; hours correct including exceptions.
- Menu readable without images and prices current.
- Real photos of the real place; request them, never substitute stock as if it were the venue.
- Rich Results test passes for the LocalBusiness subtype.

## Content to request
Trading and legal name; address, phone, email; coordinates or confirmation of the pin; weekly hours and holiday dates; full menu or service list with prices; dietary and allergen notes; photos with permission; profile links; how bookings or orders are taken.

## Handoff
Tell the owner: where hours and menu are edited and how exceptions are added; that the business profile must be updated separately; how form submissions arrive; how to add a location; the review-request link to share with customers.

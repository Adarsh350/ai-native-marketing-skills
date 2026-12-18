# Archetype: listings-map

Property, vehicles, jobs, venues, stores: many records, each with a place, browsed as a list and a map.

## Pick when / not when
- Pick when the brief says listings, locations, properties, find near me, store locator, map of results.
- Not when there are only a few places (`local-business.md` with a static map), or text search is the main need (`directory-search.md`; combine the two when both apply).

## Stack ladder
1. Free: MapLibre GL JS with an open or self-hosted tile source; data in repo or a static JSON/GeoJSON file built per deploy. Check tile provider terms and free quotas before choosing (verify at use).
2. Free: a pre-rendered static map image per listing and per results view, so no-JS users and crawlers get a map.
3. Free: client-side filter over a prebuilt index for small sets (a few thousand records).
4. Paid, opt-in: managed tile service with a key, a hosted database with geo queries, geocoding at scale. Quote cost first (verify at use).
- Do not hotlink a free tile server that forbids heavy use; read its usage policy.

## Data model
- `Listing`: id, slug, title, summary, description, status (active, sold or closed, archived), price or terms, category, attributes (typed), address, lat, lng, images[] with alt, updatedAt, contact or enquiry URL.
- `Area`: slug, name, bounds, description, listingIds derived.
- `Category`: slug, title, intro.
- Export a GeoJSON FeatureCollection at build for the map; the HTML list reads the same records.
- Geocode once at ingest and store coordinates; never geocode on page load.

## Pages & routes
| Route | Schema type | Indexable |
|---|---|---|
| `/listings` | CollectionPage, ItemList | yes, paginated as real, linked URLs (`?page=2` or `/page/2`), each self-canonical |
| `/listings/[category]` and `/areas/[slug]` | CollectionPage | yes |
| `/listings/[category]/[slug]` | the fitting type (Product, Offer, JobPosting, RealEstateListing, Place) | yes |
| `/map` | WebPage | yes, with the static image and list in HTML |
| `/listings/closed/[slug]` | same as listing | yes while useful, then 404/410, or a 301 only to a true replacement listing (redirecting to the area page is a soft 404) |
- Choose the schema type from the domain; use JobPosting `validThrough` and remove expired jobs from the index by status.
- Filter and sort parameters canonicalise to the clean list URL; only curated area and category pages are indexable.

## Features
- Results list as HTML with the map beside it. Done when: the list is complete and linkable with JS off.
- MapLibre map: markers or clusters from GeoJSON, keyboard-focusable markers, popups with a link to the listing. Done when: every marker has a text equivalent in the list and the map is not the only way to find a record.
- Static map image fallback. Done when: a `<noscript>` or pre-hydration image shows the area with the listing pins, generated at build, with alt text naming the area.
- Sync list and map (hover or tap highlights, "search this area"). Done when: moving the map updates the list without a full reload and the URL reflects the view.
- Filters (category, price, attributes). Done when: they are plain links or a GET form that works without JS, enhanced client-side.
- Listing detail with gallery, key facts table, enquiry action, and a small map. Done when: key facts are real text.
- Closed listings handled. Done when: they show a status and similar listings rather than a dead page.

## Next 16 notes
- MapLibre is client-only: load it via dynamic import on interaction or when the map enters view; the list and static image render on the server.
- Keep the GeoJSON out of the main bundle; fetch it lazily, and split it by area when large.
- Search params for map state go through the router with shallow updates; avoid hydration mismatch by rendering the static state first.
- Rebuild or revalidate by tag when listings change.

## Indexability delta
`../indexability.md` §1 and §3: every listing and area page is crawlable by plain link, with its facts in HTML, not only on the map. Paginated lists use stable URLs and self-canonicals (§2). Sitemap is split once it grows; closed listings leave it. Map-only interactions never gate content. Both trees emit identical item schema and breadcrumbs.

## Mobile delta
`../mobile-native.md` §4 and §6: the phone tree is list-first with a draggable bottom sheet over a full-bleed map, filters in a sheet, tap targets sized for thumbs, and no page-scroll trap inside the map (a clear two-finger or locked-gesture rule). Desktop shows a split list and map. Same records and filters in both (§2). Load the map lazily to protect the mobile budget (§7).

## Free-tier budget
- Static JSON plus static hosting covers small and mid sets; no database.
- Tile requests are the cost driver: cache, lazy-load, and cap zoom range (verify provider quota at use).
- Static map images generated at build; cap how many per deploy.
- Images through the optimiser; limit gallery sizes.

## Quality bar
- The list, filters and detail pages work with the map disabled.
- Map attribution is shown as the tile licence requires.
- Pins are accurate; a spot-check of ten records matches the source addresses.
- Map JS never blocks first paint or largest content.
- Expired content is never presented as live.

## Content to request
The full dataset (spreadsheet or export) with addresses or coordinates; field definitions and units; categories and areas; photos with rights; status rules (when a listing closes); enquiry method; data refresh cadence; licence for any third-party data.

## Handoff
Tell the owner: how data is updated and rebuilt; how coordinates were produced; which tile source is used with its limits and attribution; how closed listings behave; how to add a category or area; what a managed map or database upgrade would cost.

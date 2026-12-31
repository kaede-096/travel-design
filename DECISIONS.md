# Decisions — Journey PH

This record covers the three architecture choices in Journey PH that would be hardest to reverse later, written so they can be followed without reading the code.

## 1. Keep accounts and saved places in browser storage instead of a backend database

- **What was decided:** Store sign-in sessions and saved destinations per account in the browser's local storage (`src/shared/utils/auth.js`) with no server or database.
- **Alternatives considered:** Adding a hosted backend with Firebase or MongoDB, or skipping accounts completely and saving one flat list for everyone.
- **Why this one:** Wiring Firebase or MongoDB adds auth rules, environment setup, and deployment overhead that gets in the way of testing destination discovery quickly, while a single shared list makes testing per-account saves awkward.
- **What it costs:** Users cannot access their saved places on another phone or browser, clearing site data wipes their list, and the sign-in flow is not safe for real passwords. Moving to Firebase or MongoDB later means migrating storage keys and rewriting auth flows.

## 2. Centralize discovery state and GSAP motion inside a single page shell

- **What was decided:** Keep search, vibe/saved filtering, active showcase state, and GSAP `ScrollTrigger` animations coordinated in `src/App.jsx`, while keeping modals and the map under `src/features/`.
- **Alternatives considered:** Splitting state across a global store or URL query parameters from day one, or dropping scroll-linked motion in favor of plain CSS transitions.
- **Why this one:** For a small catalog of Philippine destinations, keeping filtering and animation refs in one place made wiring auth-gated saves, modals, and scroll transitions fast without extra boilerplate.
- **What it costs:** **This has already proved awkward.** Every time the layout or animation style shifted (from editorial split views to a Trail Makers-style landing page), `App.jsx` grew heavier and risked coupling visual polish to state logic. Untangling it later into smaller hooks or route-level views takes careful refactoring.

## 3. Use Leaflet with external Esri map tiles and local destination data

- **What was decided:** Pair a static local catalog (`src/data/destinations.js`) with Leaflet markers and Esri map tiles instead of a paid geocoding/map SDK and live API.
- **Alternatives considered:** Mapbox or Google Maps SDKs with live search/routing APIs, or skipping the map and showing static region cards.
- **Why this one:** No API keys or billing setup are needed to run the project locally or review a demo, and the map still lets visitors locate every place in the catalog.
- **What it costs:** There is no live search, directions, or dynamic inventory, and if Esri tiles fail or slow down, the map degrades without a rich fallback. Switching to a commercial tile/routing provider later would require reworking marker popups, attribution, and offline expectations.

## Future revisit

- **Move off browser storage (to Firebase or MongoDB)** once users need saved places across devices, real password security, or shared accounts.
- **Split `src/App.jsx`** if adding new pages (such as destination detail routes or trip itineraries) makes GSAP scroll triggers and filter state hard to debug separately.
- **Revisit map tiles and data source** if Esri tile outages become noticeable or if live search, routing, or user-submitted places are added.

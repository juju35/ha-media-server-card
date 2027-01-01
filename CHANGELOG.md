# Changelog

## 1.2.3 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.2.2 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.2.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.2.0 - 2026-12-22

### Features
- The illustrated header is redrawn as a film library, day and night: posters on a rail, shelves of films, a small server and a projector.
- While something plays, the projector lights the screen, its beam breathing and its reels turning; idle, its lamp is out.
- The picture fades in right of the text, whatever the length of the title and the width of the card.

## 1.1.2 - 2026-12-13

### Fixes
- Mini card: `illustration: false` now applies to the collapsed view too. Only the expanded view honoured it: the collapsed card kept the illustrated header. It now shows the plain compact header — the server badge, the title, the status and the next episode chip — and the zoom button works as before. A chip with no entity to open no longer reacts to a tap.

## 1.1.1 - 2026-12-12

### Fixes
- **Sonarr, coming up**: the list read Sonarr's calendar one day ahead only (Home Assistant's default for `sonarr.get_upcoming`), so it often stayed empty; it now looks 7 days ahead, set with the new YAML option `upcoming_days` (1 to 30) (#20).

## 1.1.0 - 2026-12-10

### Features
- Requests: optional **Approve** / **Decline** buttons on each pending Seerr request (`requests_actions`, off by default), running your own `approve_action` / `decline_action` (a script or a `rest_command`) with the request's `request_id`, `media_title`, `media_type` and `requested_by`. Decline asks first in a popup at the top of the card; the button spins while the call runs; a failure shows in a toast. Also in the mini card's full view (#17).

### Fixes
- Translations: a card built before its language file was in, and not attached to the page then (masonry view, cached view, cold start of the iOS app), is redrawn once it is in — not only the cards in the page; a language file that fails to load is fetched again (after 1, 2, 4, 8 then 16 s); the language picked in Home Assistant is fetched at start too, not only the page's. The visual editor takes the texts of its language once they are in.
- Card charter: every button (the tabs' cross, Approve / Decline, the popup's Cancel and Decline) takes the outlined style shared by the ha-* cards — see-through, 1 px outline at 18 % of the text colour, accent tint on hover, the active one's outline, icon and text in its accent — never filled; the tabs look like the other ha-* cards' tabs (plain text over a divider, the open one underlined in the card's colour, one line scrolled sideways on a narrow card); the mini card's collapse button goes under the popup's veil (its frosted layer no longer shows above it, WebKit included); the counters and the list panel have the 10 px tile radius.

## 1.0.5 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.0.4 - 2026-11-27

### Fixes
- Tiles have the 10 px corner radius shared by the ha-* cards.
- Counters: neutral tile background, the colour stays on the icon and the figures (card charter).

## 1.0.3 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/shared/` (entry `src/shared/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.0.2 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.0.1 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.0.0 - 2026-11-22

### Features
- First release: `media-server-card` and `media-server-mini-card`. Four counters (streams, coming up, downloading, requests) that open their list in tabs, what is playing on each session with its progress, and the download queue with the free disk space; an illustrated living room whose television plays while something streams. Jellyfin, Plex and Emby sessions, Tautulli, Sonarr, Radarr, Lidarr and Seerr (Overseerr), the lists from their actions.

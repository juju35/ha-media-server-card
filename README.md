# ha-media-server-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-media-server-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-media-server-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-media-server-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-media-server-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-media-server-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-media-server-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-media-server-card)](https://github.com/juju35/ha-media-server-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-media-server-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/icon.svg" alt="Media Server Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-media-server-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/jellyfin.png" alt="Jellyfin" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/plex.png" alt="Plex" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/emby.png" alt="Emby" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/tautulli.png" alt="Tautulli" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/sonarr.png" alt="Sonarr" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/radarr.png" alt="Radarr" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/lidarr.png" alt="Lidarr" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/overseerr.png" alt="Seerr" height="24">
</p>

A Lovelace card for **your media server**: what is playing and for whom, the upcoming episodes and films, the download queue and the pending requests.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-media-server-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Media server](#screenshots) | `custom:media-server-card` | Four counters that open their list, what is playing on each session, and the download queue. |
| [Media server mini](#media-server-mini) | `custom:media-server-mini-card` | Streams now and the next release on two lines, with a zoom to the full card. |

| Playing | Coming up |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-playing.png" alt="Playing" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-coming.png" alt="Coming up" width="400"> |

## Features

- **Four counters**: streams (with the bandwidth and the transcodes, from Tautulli), coming up (with the next one), downloading and the pending requests; a tap on a counter opens its list, in tabs (Streams, Coming up, Downloading, Requests), and a second tap or the cross brings the overview back
- **Now playing**: each session of Jellyfin, Plex or Emby, the series, season and episode or the film, the device, paused or not, and how far it is; a tap opens the player's details
- **Queue**: the downloads of Sonarr, Radarr and Lidarr with their progress, the furthest first, and the free disk space
- **Coming up**: the next episodes, films and albums, by day and time; **requests**: Seerr's pending requests with who asked
- **Approve / decline** (opt-in): Approve and Decline buttons on each pending request, backed by your own script or `rest_command` (the request's id is passed to it); Decline asks first, the button spins while the call runs, a failure shows in a toast
- **Illustrated header**: a film library with its posters, its shelves and a projector that lights the screen while something plays, its reels turning, and goes out when idle; the dark theme dims the room
- **Mini card**: the state as the pill (what plays), the next episode or film as a chip; its zoom button opens the full card in place
- Abstract thumbnails coloured from each title, never the artwork; visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

The card reads the sensors and actions of these integrations:

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/jellyfin.png" alt="Jellyfin" height="16"> | [Jellyfin](https://www.home-assistant.io/integrations/jellyfin/) (built in) | Sessions and what is playing |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/plex.png" alt="Plex" height="16"> | [Plex](https://www.home-assistant.io/integrations/plex/) (built in) | Sessions and what is playing |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/emby.png" alt="Emby" height="16"> | [Emby](https://www.home-assistant.io/integrations/emby/) (built in) | Sessions and what is playing |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/tautulli.png" alt="Tautulli" height="16"> | [Tautulli](https://www.home-assistant.io/integrations/tautulli/) (built in) | Plex streams and bandwidth |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/sonarr.png" alt="Sonarr" height="16"> | [Sonarr](https://www.home-assistant.io/integrations/sonarr/) (built in) | Upcoming episodes, queue and missing |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/radarr.png" alt="Radarr" height="16"> | [Radarr](https://www.home-assistant.io/integrations/radarr/) (built in) | Upcoming films and queue |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/lidarr.png" alt="Lidarr" height="16"> | [Lidarr](https://www.home-assistant.io/integrations/lidarr/) (built in) | Upcoming albums and queue |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/images/overseerr.png" alt="Seerr" height="16"> | [Seerr](https://www.home-assistant.io/integrations/overseerr/) (built in) | Pending, approved and available requests (Overseerr, Jellyseerr) |

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-media-server-card&category=plugin)

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-media-server-card` — Type: **Dashboard**
3. Open **Media Server Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-media-server-card/ha-media-server-card.js`.

### Manual

1. Download `ha-media-server-card.js` and the `ha-media-server-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-media-server-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-media-server-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor. In YAML:

```yaml
type: custom:media-server-card

# Only the living room's players, longer lists, no requests
type: custom:media-server-card
players:
  - media_player.living_room_tv
  - media_player.bedroom_tablet
max_items: 8
show_requests: false

# Two lines on a phone dashboard
type: custom:media-server-mini-card

# A role the discovery missed
type: custom:media-server-card
entities:
  queue:
    - sensor.sonarr_queue
    - sensor.radarr_queue
```

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | string | `Media server` | Both: card title |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: the integrations found, under the title |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `players` | list | every session player found | The media players of the server's sessions (Jellyfin, Plex, Emby) |
| `max_items` | number | `4` | Items per list, 1 to 20 |
| `upcoming_days` | number | `7` | YAML only: how many days ahead Sonarr's upcoming episodes are read, 1 to 30 |
| `show_requests` | boolean | `true` | The requests counter and tab |
| `requests_actions` | boolean | `false` | Both: Approve / Decline buttons on each pending request (needs `approve_action` and/or `decline_action`; read-only by default) |
| `approve_action` | action | | YAML only: the Home Assistant action run by **Approve** (`perform-action`), with the request's data — see [Approve and decline requests](#approve-and-decline-requests) |
| `decline_action` | action | | YAML only: the action run by **Decline**, after a confirmation — same format as `approve_action` |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: the projector's beam and reels while something plays. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `entities` | map | | Advanced (YAML only): the sensors of a role, over the discovery — `watching`, `transcoding`, `bandwidth`, `upcoming`, `queue`, `wanted`, `diskspace`, `requests` (one id or a list) |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

### Approve and decline requests

The Home Assistant Seerr integration has no action to approve or decline a request, so the card calls an action of your own — a script or a `rest_command` talking to Seerr's API. Turn on `requests_actions` and set `approve_action` and/or `decline_action`, in the standard Home Assistant action format (`action: perform-action`, `perform_action`, optional `data` and `target`; `call-service` / `service` work too). A button shows only for the actions that are set; requests without an id in the integration's answer get no buttons.

The card adds the request's details to the action's `data` (your own `data` keys are kept):

| Variable | Example | Description |
|---|---|---|
| `request_id` | `42` | Seerr's request id |
| `media_title` | `Glass Garden` | The film or series |
| `media_type` | `tv` | `movie` or `tv` |
| `requested_by` | `Sam` | Who asked |

A **script** receives them as variables (`{{ request_id }}`), a **`rest_command`** as template variables. **Approve** runs at once; **Decline** asks first, in a popup at the top of the card. While the call runs, the button spins and the request's buttons wait; once done, the row says *Approved* / *Declined* until the list is fetched again (a couple of seconds later). A failed call shows a toast naming the request. Any other action type (`fire-dom-event`, `navigate`…) goes to Home Assistant's action handler, with the same variables next to it, and is not awaited.

A complete example with `rest_command`, calling `POST /api/v1/request/{id}/approve` and `/decline` with a Seerr API key (Seerr → Settings → General → API Key):

```yaml
# configuration.yaml
rest_command:
  seerr_approve:
    url: "http://seerr.local:5055/api/v1/request/{{ request_id }}/approve"
    method: post
    headers:
      X-Api-Key: !secret seerr_api_key
      accept: application/json
  seerr_decline:
    url: "http://seerr.local:5055/api/v1/request/{{ request_id }}/decline"
    method: post
    headers:
      X-Api-Key: !secret seerr_api_key
      accept: application/json
```

```yaml
# The card
type: custom:media-server-card
requests_actions: true
approve_action:
  action: perform-action
  perform_action: rest_command.seerr_approve
decline_action:
  action: perform-action
  perform_action: rest_command.seerr_decline
```

A `rest_command` that reaches Seerr counts as done even when Seerr answers with an error (a wrong key: 401). To see those failures in the card's toast too, go through a script that checks the status:

```yaml
# scripts.yaml
seerr_approve:
  fields:
    request_id:
      description: Seerr request id
  sequence:
    - action: rest_command.seerr_approve
      data:
        request_id: "{{ request_id }}"
      response_variable: seerr
    - if: "{{ seerr.status >= 400 }}"
      then:
        - stop: "Seerr answered {{ seerr.status }}"
          error: true
```

…and set `perform_action: script.seerr_approve` in the card. The same works for `decline` with `rest_command.seerr_decline`.

## Screenshots

| Playing | Coming up | Downloading (queue tab) |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-playing.png" alt="Playing" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-coming.png" alt="Coming up" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-queue.png" alt="Queue" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-playing-dark.png" alt="Playing, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-coming-dark.png" alt="Coming up, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-queue-dark.png" alt="Queue, dark" width="400"> |

| Requests | Downloading | Idle |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-requests.png" alt="Requests" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-downloading.png" alt="Downloading" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-idle.png" alt="Idle" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-requests-dark.png" alt="Requests, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-downloading-dark.png" alt="Downloading, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-idle-dark.png" alt="Idle, dark" width="400"> |

**Approve / decline** (`requests_actions`): the buttons on each pending request, and the confirmation before declining.

| Requests with actions | Decline confirmation |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-requests-actions.png" alt="Requests with Approve and Decline" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-requests-confirm.png" alt="Decline confirmation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-requests-actions-dark.png" alt="Requests with Approve and Decline, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-requests-confirm-dark.png" alt="Decline confirmation, dark" width="400"> |

| Narrow | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-narrow.png" alt="Narrow" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-narrow-dark.png" alt="Narrow, dark" width="300"> |

**Playing animation**: the projector's beam breathes and its reels turn while something plays (still with `animations: false`, or when the system asks for reduced motion).

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-playing.gif" alt="Playing animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-playing-dark.gif" alt="Playing animation, dark" width="400"> |

### Media server mini

| Playing | Zoomed in |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-mini-playing.png" alt="Mini, playing" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-mini-zoom.png" alt="Mini, zoomed in" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-mini-playing-dark.png" alt="Mini, playing, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-mini-zoom-dark.png" alt="Mini, zoomed in, dark" width="400"> |

| Playing animation | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-mini-playing.gif" alt="Mini, playing animation" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-media-server-card/main/screenshots/ms-mini-playing-dark.gif" alt="Mini, playing animation, dark" width="320"> |

## How it works

- **Sessions**: the `media_player` entities of Jellyfin, Plex and Emby (or `players`) that are playing or paused: their media title, series, season and episode, position and duration
- **Counts**, by platform and translation key or entity id: Tautulli's watching, transcode and total bandwidth sensors; the upcoming, queue, wanted and disk space sensors of Sonarr, Radarr and Lidarr (added up); Seerr's pending requests; `entities` sets any role
- **Lists**: the integrations' actions, when Home Assistant has them — `sonarr.get_upcoming`, `radarr.get_upcoming`, `lidarr.get_upcoming`, `sonarr.get_queue`, `radarr.get_queue`, `lidarr.get_queue`, `overseerr.get_requests` — called with `return_response` and the integration's config entry (from its device, so no admin rights are needed); all at once, at first, every 5 minutes and 2 seconds after a count changes (once for a burst of changes). The way each action answered is kept; an action that never answers is tried again after 15 minutes. Without them, the counters show the sensors' counts and the lists a hint
- **Read only**: the card calls no action that changes anything

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-media-server-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock media server into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from.

### Releasing

1. Bump `version` in `package.json`
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-media-server-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `ha-media-server-card.js` and its translation files

## Translations

The card auto-detects the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-media-server-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>

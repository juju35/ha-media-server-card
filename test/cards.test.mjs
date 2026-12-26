import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass, NOW } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const ms = load({ now: NOW });
const { cards } = ms;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = async () => {
  for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
};

// A card whose shadow root answers every selector with nodes recording their click listeners; the lists fetched
// (callWS) before the test reads them.
const make = async (tag, config = {}, hass = makeHass()) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  return card;
};

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["media-server-card", "media-server-mini-card"]) {
    assert.ok(ms.customElements.get(tag), tag);
    assert.ok(ms.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(ms.window.customCards.map((c) => c.type)), ["media-server-card", "media-server-mini-card"]);
});

test("discovery: the sessions' players and the sensors of each role, by platform; overrides win", () => {
  const h = makeHass();
  const f = ms.msFind(h);
  assert.equal(f.players.length, 3);
  assert.deepEqual(json(f.roles.queue), ["sensor.sonarr_queue", "sensor.radarr_queue"]);
  assert.deepEqual(json(f.roles.watching), ["sensor.tautulli_watching"]);
  assert.deepEqual(json(f.roles.transcoding), ["sensor.tautulli_stream_count_transcode"]);
  assert.deepEqual(json(f.roles.bandwidth), ["sensor.tautulli_total_bandwidth"]);
  assert.deepEqual(json(f.roles.diskspace), ["sensor.sonarr_disk_space"]);
  assert.deepEqual(json(f.roles.requests), ["sensor.overseerr_pending_requests"]);
  assert.deepEqual(json(f.platforms), ["jellyfin", "tautulli", "sonarr", "radarr", "overseerr"]);
  assert.deepEqual(json(ms.msFind(h, { queue: "sensor.x" }).roles.queue), ["sensor.x"]);
});

test("items: lists, records keyed by title, nested media, progress from the size left", () => {
  const a = ms.msItems({ episodes: [{ series_title: "A", season_number: 1, episode_number: 2, title: "Pilot", air_date_utc: "2026-06-20T19:00:00Z" }] }, "coming");
  assert.equal(a[0].title, "A");
  assert.deepEqual(json(a[0].ep), { s: 1, e: 2 });
  assert.equal(a[0].episode, "Pilot");
  const b = ms.msItems({ shows: { "B S01E01": { progress: "40.5%" } } }, "queue");
  assert.deepEqual([b[0].title, b[0].progress], ["B S01E01", 40.5]);
  const c = ms.msItems({ movies: [{ title: "C", size: 100, sizeleft: 25 }] }, "queue");
  assert.equal(c[0].progress, 75);
  const d = ms.msItems([{ media: { title: "D" }, requested_by: { display_name: "Sam" }, status: 1 }], "requests");
  assert.deepEqual([d[0].title, d[0].user, d[0].status, d[0].id], ["D", "Sam", "pending", null]);
  const e = ms.msItems({ requests: [{ id: 7, media: { name: "E", media_type: "tv" }, status: 1 }] }, "requests");
  assert.deepEqual([e[0].title, e[0].id, e[0].type], ["E", 7, "tv"], "the request id and the media type kept");
});

test("a session: the series and the episode, the device, paused, the progress", () => {
  const h = makeHass();
  const s = ms.msSession(h.states["media_player.bedroom_tablet"]);
  assert.deepEqual([s.title, s.episode, s.device, s.paused], ["Paper Lanterns", "The Long Walk", "Bedroom tablet", true]);
  assert.deepEqual(json(s.ep), { s: 2, e: 3 });
  assert.ok(Math.abs(s.progress - 520 / 2900) < 1e-9);
  assert.equal(ms.msHue("x").length, 2);
});

test("full card: counters, what is playing, the queue, the lists from the actions", async () => {
  const hass = makeHass();
  const card = await make("media-server-card", {}, hass);
  const m = card._items;
  const calls = hass.ws.filter((w) => w.type === "call_service").map((w) => `${w.domain}.${w.service}`);
  assert.deepEqual([...new Set(calls)], ["sonarr.get_upcoming", "radarr.get_upcoming", "sonarr.get_queue", "radarr.get_queue", "overseerr.get_requests"]);
  assert.equal(m.state, "playing");
  assert.equal(m.streams, 2);
  assert.equal(m.nComing, 4);
  assert.equal(m.nQueue, 2);
  assert.equal(m.nReq, 2);
  assert.equal(m.coming[0].title, "Harbor Lights", "the next one first");
  assert.equal(m.queue[0].title, "Harbor Lights", "the furthest download first");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Playing: 2<\/span>/);
  assert.match(html, /<div class="subt">Jellyfin · Tautulli · Sonarr · Radarr · Seerr<\/div>/);
  assert.match(html, /<span class="cs">18\.4 Mb\/s · transcoding: 1<\/span>/);
  assert.match(html, /<span class="cs">next Today 9:00\s?PM<\/span>/);
  assert.match(html, /<span class="tl">The Quiet Orbit<\/span>/);
  assert.match(html, /S2 E3 · Bedroom tablet · paused/);
  assert.match(html, /3\.1 TB free/);
  assert.match(html, /<span class="pc">74%<\/span>/);
});

test("Sonarr's upcoming episodes: 7 days ahead by default, upcoming_days from 1 to 30 (#20)", async () => {
  const days = async (config) => {
    const hass = makeHass();
    await make("media-server-card", config, hass);
    const up = (d) => hass.ws.find((w) => w.type === "call_service" && w.domain === d && w.service === "get_upcoming")?.service_data;
    return [up("sonarr").days, "days" in (up("radarr") || {})];
  };
  assert.deepEqual(await days({}), [7, false], "Home Assistant's one day is often empty; only Sonarr's action takes days");
  assert.deepEqual(await days({ upcoming_days: 14 }), [14, false]);
  assert.deepEqual(await days({ upcoming_days: 90 }), [30, false]);
  assert.deepEqual(await days({ upcoming_days: 0 }), [1, false]);
});

test("lists: the config entry from hass.devices, never the admin-only entity registry", async () => {
  const hass = makeHass();
  const card = await make("media-server-card", {}, hass);
  assert.equal(hass.ws.filter((w) => w.type !== "call_service").length, 0, "no registry call");
  assert.equal(card._items.nComing, 4);
  assert.deepEqual(json(ms.msEntries(hass, "sonarr")), ["sonarr_entry"]);
  assert.deepEqual(json(ms.msEntries({ entities: hass.entities }, "sonarr")), [], "no devices yet: no entry");
});

test("lists: the way that answered is kept; an action that never answers waits before it is tried again", async () => {
  const hass = makeHass();
  delete hass.__data["radarr.get_upcoming"];
  const card = await make("media-server-card", {}, hass);
  const calls = (from) => hass.ws.slice(from).map((w) => `${w.domain}.${w.service}`);
  assert.equal(calls(0).filter((c) => c === "radarr.get_upcoming").length, 2, "both field names tried");
  assert.equal(card._failed["radarr.get_upcoming"], NOW);
  let from = hass.ws.length;
  await card._fetch();
  assert.deepEqual(calls(from), ["sonarr.get_upcoming", "sonarr.get_queue", "radarr.get_queue", "overseerr.get_requests"], "one call each, the failed one skipped");
  card._failed["radarr.get_upcoming"] = NOW - 16 * 60 * 1000;
  from = hass.ws.length;
  await card._fetch();
  assert.ok(calls(from).includes("radarr.get_upcoming"), "tried again after the delay");
  // The registry not loaded yet: nothing is kept, the next fetch tries again.
  const early = await make("media-server-card", {}, { ...makeHass(), devices: {} });
  assert.deepEqual(json(early._failed), {});
  assert.equal(early._items.hasLists, false);
});

test("lists: a count that changes fetches once, a moment later", async () => {
  const hass = makeHass();
  const card = await make("media-server-card", {}, hass);
  const from = hass.ws.length;
  const bump = (v) => {
    const states = { ...hass.states, "sensor.sonarr_queue": { ...hass.states["sensor.sonarr_queue"], state: v } };
    card.hass = { ...hass, states };
  };
  bump("2");
  const timer = card._soon;
  assert.ok(timer, "scheduled");
  bump("3");
  assert.equal(card._soon, timer, "one fetch for the burst");
  assert.equal(hass.ws.length, from, "nothing fetched at once");
  await new Promise((r) => setTimeout(r, 2100));
  await settle();
  assert.equal(hass.ws.length - from, 5, "one round of the five actions");
  card.disconnectedCallback();
});

test("the counters open their list, the tabs switch, the counter or the cross closes it", async () => {
  const card = await make("media-server-card");
  const buttons = [];
  card.shadowRoot.querySelectorAll = (s) => (s === "[data-tab]" ? buttons : []);
  const button = (tab, toggle) => ({ dataset: { tab, ...(toggle ? { toggle: "1" } : {}) }, addEventListener(_t, fn) { this.fn = fn; } });
  const coming = button("coming", true);
  const tabRequests = button("requests");
  const back = button("");
  buttons.push(coming, tabRequests, back);
  card._bindAfter(card.shadowRoot);
  const ev = { stopPropagation() {} };
  coming.fn(ev);
  assert.equal(card._tab, "coming");
  assert.match(card.shadowRoot.innerHTML, /class="tabs"/);
  assert.match(card.shadowRoot.innerHTML, /Copper Valley S3 E1/);
  tabRequests.fn(ev);
  assert.equal(card._tab, "requests");
  assert.match(card.shadowRoot.innerHTML, /Glass Garden/);
  assert.match(card.shadowRoot.innerHTML, /by Sam/);
  card._tab = "coming";
  coming.fn(ev);
  assert.equal(card._tab, null, "the open counter closes its list");
  card._tab = "queue";
  back.fn(ev);
  assert.equal(card._tab, null);
});

test("states: downloading, idle, no server; without the actions, the counts alone", async () => {
  assert.equal((await make("media-server-card", {}, makeHass("downloading")))._items.state, "downloading");
  const idle = await make("media-server-card", {}, makeHass("idle"));
  assert.equal(idle._items.state, "idle");
  assert.match(idle.shadowRoot.innerHTML, /Nothing playing/);
  const none = await make("media-server-card", {}, { ...makeHass("idle"), entities: {}, states: {} });
  assert.equal(none._items.state, "none");
  assert.match(none.shadowRoot.innerHTML, /No media server found/);
  const counts = await make("media-server-card", {}, makeHass("playing", { ws: false }));
  assert.equal(counts._items.hasLists, false);
  assert.equal(counts._items.nComing, 3, "Sonarr's upcoming sensor");
  assert.equal(counts._items.nQueue, 2);
});

test("mini card: the state as the pill, the next episode as a chip", async () => {
  const card = await make("media-server-mini-card");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-playing bn">/);
  assert.match(html, /Next: Harbor Lights S1 E9 · Today 9:00\s?PM/);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="ctr"/);
});

test("mini card: illustration false is plain collapsed and zoomed, true or omitted keeps the banner", async () => {
  for (const extra of [{}, { illustration: true }]) {
    const c = await make("media-server-mini-card", extra);
    assert.match(c.shadowRoot.innerHTML, /class="banner/, JSON.stringify(extra));
  }
  const card = await make("media-server-mini-card", { illustration: false });
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /class="banner/, "no banner collapsed");
  assert.match(html, /<div class="mini">/);
  assert.match(html, /<span class="st" title="Playing: 2">/);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="banner/, "no banner zoomed");
  assert.match(card.shadowRoot.innerHTML, /class="ctr"/);
});

test("the dark theme", async () => {
  const card = await make("media-server-card", {}, makeHass("playing", { themes: { darkMode: true } }));
  assert.match(card.shadowRoot.innerHTML, /<ha-card class="lvl-playing dk">/);
  assert.match(card.shadowRoot.innerHTML, /class="banner night"/);
});

test("translations: every language has every English key", () => {
  const en = Object.keys(ms.MS_I18N.en);
  for (const [lang, table] of Object.entries(ms.MS_I18N)) assert.deepEqual(en.filter((k) => !(k in table)), [], lang);
  assert.equal(Object.keys(ms.MS_I18N).length, 22);
});

test("the editor writes only what differs from the defaults", () => {
  const ed = new (ms.customElements.get("media-server-card-editor"))();
  ed.setConfig({ type: "custom:media-server-card" });
  ed.hass = makeHass();
  const form = ed.children[0];
  const names = form.schema.flatMap((s) => (s.schema ? s.schema.map((x) => x.name) : [s.name]));
  for (const n of ["players", "max_items", "show_requests", "requests_actions", "illustration_theme", "entities", "language"]) assert.ok(names.includes(n), n);
  let out;
  ed.dispatchEvent = (e) => {
    out = e.detail.config;
  };
  form.listeners["value-changed"]({ detail: { value: { type: "custom:media-server-card", max_items: 4, show_requests: true, title: "Plex" } } });
  assert.deepEqual(json(out), { type: "custom:media-server-card", title: "Plex" });
});

// ── Approve / decline (requests_actions) ──
const ACTIONS = {
  requests_actions: true,
  approve_action: { action: "perform-action", perform_action: "script.seerr_approve", data: { source: "card" } },
  decline_action: { action: "perform-action", perform_action: "rest_command.seerr_decline" },
};
const openRequests = (card) => {
  card._tab = "requests";
  card._sig = null;
  card._render();
  return card.shadowRoot.innerHTML;
};

test("requests: read-only by default, the buttons only with requests_actions and an action set", async () => {
  const plain = await make("media-server-card");
  const html = openRequests(plain);
  assert.match(html, /Glass Garden/);
  assert.doesNotMatch(html, /class="ra /);
  assert.match(html, /<span class="rq">Pending<\/span>/);
  const half = await make("media-server-card", { approve_action: ACTIONS.approve_action }, makeHass());
  assert.doesNotMatch(openRequests(half), /class="ra /, "an action without requests_actions: still read-only");
  const one = await make("media-server-card", { requests_actions: true, approve_action: ACTIONS.approve_action });
  const h1 = openRequests(one);
  assert.match(h1, /class="ra approve" data-act="approve" data-rid="42"/);
  assert.doesNotMatch(h1, /data-act="decline"/, "no decline_action: no Decline button");
  const both = await make("media-server-card", ACTIONS);
  const h2 = openRequests(both);
  assert.match(h2, /data-act="decline" data-rid="43"/);
  assert.match(h2, /aria-label="Decline “Amber Fields”"/);
  assert.doesNotMatch(h2, /class="rq"/, "the buttons take the pill's place");
});

test("requests: approve runs its action with the request's id, title, type and who asked, then says so", async () => {
  const hass = makeHass();
  const card = await make("media-server-card", ACTIONS, hass);
  openRequests(card);
  const req = card._request("42");
  let resolve;
  hass.callService = (...a) => {
    hass.calls.push(a);
    return new Promise((r) => {
      resolve = r;
    });
  };
  const run = card._act("approve", req);
  assert.match(card.shadowRoot.innerHTML, /class="ra approve busy"[^>]*disabled aria-busy="true"><ha-icon icon="mdi:loading">/, "spinning while it runs");
  assert.match(card.shadowRoot.innerHTML, /data-act="decline" data-rid="42"[^>]*disabled>/, "the other button waits");
  resolve();
  await run;
  assert.deepEqual(json(hass.calls[0]), ["script", "seerr_approve", { source: "card", request_id: 42, media_title: "Glass Garden", media_type: "tv", requested_by: "Sam" }, null, false]);
  assert.match(card.shadowRoot.innerHTML, /<span class="rq approved">Approved<\/span>/);
  assert.ok(card._soon, "the list fetched again shortly");
  card.disconnectedCallback();
});

test("requests: decline asks first, in a popup at the top of the card; Cancel and Escape do nothing", async () => {
  const hass = makeHass();
  const card = await make("media-server-card", ACTIONS, hass);
  openRequests(card);
  card._openConfirm(card._request("43"));
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-playing dialog-open">/);
  assert.match(html, /role="dialog"/);
  assert.match(html, /Decline the request for “Amber Fields” by Alex\?/);
  card._closeConfirm();
  assert.equal(card._confirm, null);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /role="dialog"/);
  card._openConfirm(card._request("43"));
  ms.window.fire("keydown", { key: "Escape", stopPropagation() {} });
  assert.equal(card._confirm, null, "Escape closes it");
  assert.equal(hass.calls.length, 0);
  // OK: the action runs.
  card._openConfirm(card._request("43"));
  const backdrop = { listeners: {}, addEventListener(t, fn) { this.listeners[t] = fn; } };
  card.shadowRoot.querySelector = (s) => (s === ".backdrop" ? backdrop : null);
  card._bindAfter(card.shadowRoot);
  backdrop.listeners.click({ stopPropagation() {}, target: { closest: () => ({ dataset: { confirm: "ok" } }) } });
  await settle();
  assert.equal(card._confirm, null);
  assert.deepEqual(json(hass.calls[0].slice(0, 2)), ["rest_command", "seerr_decline"]);
  assert.equal(hass.calls[0][2].request_id, 43);
  // Left the page: the popup does not come back.
  card._openConfirm(card._request("42"));
  card.disconnectedCallback();
  assert.equal(card._confirm, null);
});

test("requests: a failed action is a toast naming the request, and the buttons come back", async () => {
  const hass = makeHass();
  const card = await make("media-server-card", ACTIONS, hass);
  openRequests(card);
  hass.callService = async () => {
    throw new Error("401 Unauthorized");
  };
  const events = [];
  card.dispatchEvent = (e) => events.push(e);
  await card._act("approve", card._request("42"));
  const toast = events.find((e) => e.type === "hass-notification");
  assert.equal(toast.detail.message, "Could not approve “Glass Garden”: 401 Unauthorized");
  assert.match(card.shadowRoot.innerHTML, /class="ra approve" data-act="approve" data-rid="42"/);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="rq approved"/);
  // Another kind of action goes to Home Assistant's action handler, with the request's data.
  const other = await make("media-server-card", { ...ACTIONS, approve_action: { action: "fire-dom-event", x: 1 } });
  const sent = [];
  other.dispatchEvent = (e) => sent.push(e);
  await other._act("approve", other._request("42"));
  assert.equal(sent[0].type, "hass-action");
  assert.equal(sent[0].detail.config.tap_action.action, "fire-dom-event");
  assert.equal(sent[0].detail.config.request_id, 42);
});

test("requests: the mini card's full view has the buttons; folded back, no popup left", async () => {
  const card = await make("media-server-mini-card", ACTIONS);
  card._zoomed = true;
  const html = openRequests(card);
  assert.match(html, /data-act="approve" data-rid="42"/);
  card._openConfirm(card._request("42"));
  assert.match(card.shadowRoot.innerHTML, /role="dialog"/);
  card._zoomed = false;
  card._sig = null;
  card._render();
  assert.equal(card._confirm, null);
  const ed = new (ms.customElements.get("media-server-mini-card-editor"))();
  ed.setConfig({ type: "custom:media-server-mini-card" });
  ed.hass = makeHass();
  const names = ed.children[0].schema.flatMap((s) => (s.schema ? s.schema.map((x) => x.name) : [s.name]));
  assert.ok(names.includes("requests_actions"));
});

test("card charter: one outlined button style, no filled one, the collapse button under the popup's veil, 10 px tiles", () => {
  const css = ms.cards["media-server-mini-card"].styles;
  const rule = (sel) => css.match(new RegExp(`\\n\\s*${sel.replace(/[.*()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  // The ha-* reference button (ha-cover-card): see-through, 1 px outline at 18 % of the text colour, for every button.
  const base = rule(".tb.back, .ra, .mb");
  assert.match(base, /background: transparent;/);
  assert.match(base, /border: 1px solid color-mix\(in srgb, var\(--primary-text-color, #212121\) 18%, transparent\)/);
  assert.match(rule(".ra, .mb.ok"), /var\(--a\) 60%/, "active: the outline in the accent");
  // Tabs as on the other ha-* cards: no face, no outline; the open one underlined in the card's colour.
  assert.match(rule(".tb:not(.back)"), /border-bottom: 2px solid transparent/);
  assert.match(rule(".tb.on:not(.back)"), /border-bottom-color: var\(--c\)/);
  assert.doesNotMatch(css, /\.(tb|ra|mb)[^{]*\{[^}]*background: (var\(--secondary-background-color|color-mix\(in srgb, var\(--[a-z-]+\) 1[0-9]%)/, "no filled button");
  assert.match(css, /ha-card\.dialog-open \.banner \.zoom \{ z-index: 0; backdrop-filter: none;/);
  assert.match(rule(".cn"), /border-radius: 10px/);
  assert.match(rule(".box"), /border-radius: 10px/);
});

test("the editor takes the texts of its language once they are in, in the same language", () => {
  const ed = new (ms.customElements.get("media-server-card-editor"))();
  const config = { type: "custom:media-server-card", language: "fr" };
  ed.setConfig(config);
  ed.hass = makeHass();
  const form = ed.children[0];
  const before = form.schema;
  const label = form.computeLabel;
  ed.setConfig(config);
  assert.equal(form.schema, before, "nothing new: the same schema");
  // The French file comes in (scripts/i18n-split.mjs fills the table): the labels and the options are drawn again.
  const fr = ms.MS_I18N.fr;
  const saved = [fr.ed_title, fr.ed_theme_auto];
  fr.ed_title = "Titre (chargé)";
  fr.ed_theme_auto = "Auto (chargé)";
  try {
    ed.setConfig(config);
    assert.notEqual(form.schema, before);
    assert.notEqual(form.computeLabel, label, "a new computeLabel redraws the labels");
    assert.equal(form.computeLabel({ name: "title" }), "Titre (chargé)");
    const theme = form.schema.find((f) => f.name === "illustration_theme");
    assert.equal(theme.selector.select.options[0].label, "Auto (chargé)");
  } finally {
    [fr.ed_title, fr.ed_theme_auto] = saved;
  }
});

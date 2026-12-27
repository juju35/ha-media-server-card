/**
 * media-server-card / media-server-mini-card: what the media server is doing. Four counters (streams, coming up,
 * downloading, requests) that open their list, what is playing and the download queue.
 * https://github.com/juju35/ha-media-server-card
 */

// The badge's icon of each state (its colour is the stylesheet's).
const MS_ICONS = { playing: "mdi:play-box-multiple", downloading: "mdi:download-box", idle: "mdi:play-box-multiple-outline", offline: "mdi:lan-disconnect", none: "mdi:play-box-multiple-outline" };
const MS_TABS = [
  ["playing", "c_streams", "mdi:play"],
  ["coming", "c_coming", "mdi:calendar-clock"],
  ["queue", "c_downloads", "mdi:download"],
  ["requests", "c_requests", "mdi:account-clock"],
];
// One loop of the banner's animation (s): the projector's beam breathes and its reels turn while something plays.
const MS_LOOP = 3;
// How often the lists are fetched again (ms); a count that changes fetches them MS_DEBOUNCE later, once for a burst of
// changes; an action that never answered is tried again after MS_RETRY.
const MS_REFRESH = 5 * 60 * 1000;
const MS_DEBOUNCE = 2000;
const MS_RETRY = 15 * 60 * 1000;
// A request id the buttons can carry in data-rid and a selector (Seerr's are numbers).
const MS_RID = /^[\w-]{1,64}$/;

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 230 × 80 (x 200 to 430), drawn from the banner's right edge and fading in after the
// text. A film library: posters on a rail, shelves of films, a small server and a projector. While something plays, the
// projector lights the screen, its beam breathing and its reels turning; idle, its lamp is out. By night (the dark theme),
// the room is dark. No ids, so that two cards on a page never share one.
const msScene = ({ night, playing, animate }) => {
  const k = (day, dark) => (night ? dark : day);
  const films = (y, colors, drop) =>
    Array.from({ length: 21 }, (_, i) => `<rect x="${(226 + i * 4.2).toFixed(1)}" y="${y + (i % 2) * drop}" width="3.6" height="${12 - (i % 2) * drop}" fill="${colors[i % 3]}" rx=".4"/>`).join("");
  const move = animate && playing;
  const beam = move ? `<animate attributeName="opacity" values="${k(".75;.5;.7;.55;.75", ".42;.28;.4;.3;.42")}" dur="${MS_LOOP}s" repeatCount="indefinite"/>` : "";
  // A reel of film: five holes, a fifth of a turn per loop, so that it loops without a jump.
  const reel = (x, y, r) => {
    const holes = [0, 1, 2, 3, 4]
      .map((i) => `<circle cx="${(x + r * 0.63 * Math.cos((i * 2 * Math.PI) / 5)).toFixed(2)}" cy="${(y + r * 0.63 * Math.sin((i * 2 * Math.PI) / 5)).toFixed(2)}" r="${(r * 0.25).toFixed(2)}" fill="#24303d"/>`)
      .join("");
    const turn = move ? `<animateTransform attributeName="transform" type="rotate" values="0 ${x} ${y};72 ${x} ${y}" dur="${MS_LOOP}s" repeatCount="indefinite"/>` : "";
    return `<circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="#24303d"/><circle cx="${x}" cy="${y}" r="${r}" fill="#8b98a8"/><g>${holes}${turn}</g><circle cx="${x}" cy="${y}" r="1.5" fill="#24303d"/>`;
  };
  return `<rect x="222" y="4" width="96" height="3" fill="#c9a227" rx="1"/>
    <rect x="226" y="9" width="20" height="29" fill="#e2574c" rx="1" stroke="#fff" stroke-width="1.2"/>
    <circle cx="236" cy="21" r="5.5" fill="#ffd98a"/>
    <rect x="229" y="33" width="14" height="2" fill="#ffd98a" rx="0.5"/>
    <rect x="249.5" y="9" width="20" height="29" fill="#2f7fa0" rx="1" stroke="#fff" stroke-width="1.2"/>
    <path d="M251.5 35l8 -14l8 14Z" fill="#cfeefd"/>
    <rect x="252.5" y="33" width="14" height="2" fill="#cfeefd" rx="0.5"/>
    <rect x="273" y="9" width="20" height="29" fill="#6f4bc0" rx="1" stroke="#fff" stroke-width="1.2"/>
    <circle cx="283" cy="21" r="5.5" fill="#ffb3dc"/>
    <rect x="276" y="33" width="14" height="2" fill="#ffb3dc" rx="0.5"/>
    <rect x="296.5" y="9" width="20" height="29" fill="#2f8f6a" rx="1" stroke="#fff" stroke-width="1.2"/>
    <path d="M298.5 35l8 -14l8 14Z" fill="#e6f7c9"/>
    <rect x="299.5" y="33" width="14" height="2" fill="#e6f7c9" rx="0.5"/>
    <rect x="222" y="46" width="96" height="34" fill="${k("#7d5230", "#3f2d20")}" rx="1"/>
    <rect x="225" y="48" width="90" height="14" fill="${k("#5b3a20", "#2a1d13")}"/>
    ${films(50, ["#e2574c", "#f2b03d", "#2fae9a"], 0)}
    <rect x="225" y="64" width="90" height="14" fill="${k("#5b3a20", "#2a1d13")}"/>
    ${films(66, ["#4f86c6", "#8f6bd0", "#dfe5ea"], 1)}
    ${playing ? `<path class="beam" d="M380 47L331 12V64Z" fill="#fff3c4" opacity="${k("0.7", "0.4")}">${beam}</path>` : ""}
    <rect x="326" y="8" width="5" height="60" fill="${k("#fff", "#cfc9e0")}" rx="1"/>
    <rect x="384" y="38" width="34" height="22" fill="#434d59" rx="3"/>
    <rect x="378" y="42" width="8" height="11" fill="#24303d" rx="1"/>
    <circle cx="379" cy="47.5" r="3" fill="${playing ? "#ffe9a8" : "#59636f"}"/>
    ${reel(392, 24, 10.5)}${reel(416, 26, 8.5)}
    <circle cx="410" cy="46" r="2" fill="#2fb457"/>
    <path d="M400 60L388 80M400 60L414 80M400 60V80" stroke="#59636f" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="340" y="70" width="32" height="10" fill="#24303d" rx="1.5"/>
    <circle cx="346" cy="75" r="1.3" fill="#2fb457"/>
    <path d="M352 75h15" stroke="#6b7786" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
};

// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".room")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const msTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const msPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? msTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (msTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// ── Card ─────────────────────────────────────────────────────────────────────
class MediaServerCard extends RcCard {
  static tag = "media-server-card";
  static i18n = MS_I18N;
  static defaults = { illustration: true, illustration_theme: "auto", show_subtitle: true, show_requests: true, requests_actions: false, animations: true, max_items: 4 };

  static getStubConfig() {
    return {};
  }

  getCardSize() {
    return 7;
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._timer ??= setInterval(() => this._fetch(), MS_REFRESH);
    // A click elsewhere on the page closes the confirmation popup (as Cancel).
    this._outside ??= watchOutside(this, (ev) => {
      if (this._confirm && rcOutside(this, ev)) this._closeConfirm(false);
    });
    this._outside.on();
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._timer = undefined;
    clearTimeout(this._soon);
    this._soon = undefined;
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
    // Left (another view): back to the overview, the confirmation popup closed.
    this._tab = null;
    this._outside?.off();
    this._confirm = null;
    window.removeEventListener("keydown", this._onConfirmKey);
  }

  // The lists from the integrations' actions (with return_response), for the platforms found, all at once. A second
  // request while one runs is done right after it.
  async _fetch() {
    const h = this._hass;
    if (!h?.callWS) return;
    if (this._busy) {
      this._again = true;
      return;
    }
    this._busy = true;
    const started = Date.now();
    const lists = { coming: [], queue: [], requests: [] };
    let any = false;
    try {
      this._ways ||= {};
      this._failed ||= {};
      const now = Date.now();
      const jobs = MS_ACTIONS.filter(([d, s]) => h.services?.[d]?.[s] && !(now - (this._failed[`${d}.${s}`] ?? -Infinity) < MS_RETRY));
      const done = await Promise.all(jobs.map(([d, s, kind]) => this._call(h, d, s).then((resp) => [d, kind, resp])));
      for (const [domain, kind, resp] of done) {
        if (!resp) continue;
        any = true;
        lists[kind].push(...msItems(resp.response ?? resp, kind).map((x) => ({ ...x, app: domain })));
      }
    } finally {
      this._busy = false;
    }
    this._lists = any ? lists : null;
    this._listsAt = Date.now();
    // A request approved or declined before this fetch started is no longer pending in its answer: its row goes.
    for (const [rid, done] of Object.entries(this._acted || {})) if (done.at <= started) delete this._acted[rid];
    this._sig = null;
    this._render();
    if (this._again) {
      this._again = false;
      this._fetch();
    }
  }

  // One action: called the way that answered last time, else each way in turn (the integration's config entries ×
  // the entry field's two names × Seerr's filter) until one answers, which is kept. When none answers, the action
  // waits MS_RETRY before it is tried again; with no config entry known yet (the registry still loading), nothing is
  // kept and it is tried at the next fetch.
  async _call(h, domain, service) {
    const key = `${domain}.${service}`;
    // Sonarr's calendar looks one day ahead by default, often empty: `upcoming_days` (7 by default, 1 to 30)
    const ahead = domain === "sonarr" && service === "get_upcoming" ? { days: msDays(this._config?.upcoming_days) } : {};
    const call = (w) => h.callWS({ type: "call_service", domain, service, service_data: { [w.field]: w.entry, ...w.more, ...ahead }, return_response: true }).catch(() => null);
    const known = this._ways[key];
    if (known) {
      const resp = await call(known);
      if (resp) return resp;
      delete this._ways[key];
    }
    const entries = msEntries(h, domain);
    if (!entries.length) return null;
    const extra = domain === "overseerr" ? [{ status: "pending" }, {}] : [{}];
    for (const entry of entries)
      for (const field of ["entry_id", "config_entry_id"])
        for (const more of extra) {
          const way = { entry, field, more };
          const resp = await call(way);
          if (resp) {
            this._ways[key] = way;
            delete this._failed[key];
            return resp;
          }
        }
    this._failed[key] = Date.now();
    return null;
  }

  _fmt(v, digits) {
    try {
      return msIntl(Intl.NumberFormat, this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  _pct(v) {
    try {
      return msIntl(Intl.NumberFormat, this._lang(), { style: "percent", maximumFractionDigits: 0 }).format(Math.round(v) / 100);
    } catch {
      return `${Math.round(v)}%`;
    }
  }

  // A disk size: in TB from 1000 GB on.
  _size(v, unit) {
    if (/^GB$/i.test(unit) && v >= 1000) return `${this._fmt(v / 1000, 1)} TB`;
    return `${this._fmt(v, v >= 100 ? 0 : 1)} ${unit}`;
  }

  // A date as a day and a time: "Today 21:00", "Tomorrow 20:30", "Friday 22:00".
  _when(t) {
    if (t == null) return "";
    const lang = this._lang();
    const d0 = new Date();
    d0.setHours(0, 0, 0, 0);
    const days = Math.floor((t - d0.getTime()) / 864e5);
    const time = msIntl(Intl.DateTimeFormat, lang, { hour: "numeric", minute: "2-digit" }).format(new Date(t));
    const day = days === 0 ? this._t("today") : days === 1 ? this._t("tomorrow") : msIntl(Intl.DateTimeFormat, lang, days < 7 && days > 0 ? { weekday: "long" } : { day: "numeric", month: "short" }).format(new Date(t));
    return `${day} ${time}`;
  }

  // The sessions, the counts and the lists.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const found = rcMemo((this._memo ||= {}), "find", [c.entities, h.entities], () => msFind(h, c.entities || {}));
    const players = (c.players?.length ? c.players : found.players).filter((id) => h.states[id]);
    const sessions = players
      .map((id) => h.states[id])
      .filter((st) => st.state === "playing" || st.state === "paused")
      .map(msSession)
      .sort((a, b) => a.paused - b.paused);
    const sum = (role) => {
      const vals = (found.roles[role] || []).map((id) => msNum(h.states[id])).filter((v) => v != null);
      return vals.length ? vals.reduce((a, b) => a + b, 0) : null;
    };
    const counts = { upcoming: sum("upcoming"), queue: sum("queue"), wanted: sum("wanted"), requests: sum("requests"), transcoding: sum("transcoding"), watching: sum("watching") };
    const bwSt = (found.roles.bandwidth || []).map((id) => h.states[id]).find((st) => msNum(st) != null);
    const diskSt = (found.roles.diskspace || []).map((id) => h.states[id]).find((st) => msNum(st) != null);
    // The lists, fetched at first, every MS_REFRESH and shortly after a count changes (see MS_DEBOUNCE).
    const key = JSON.stringify(counts);
    const stale = !this._listsAt || Date.now() - this._listsAt > MS_REFRESH;
    if (h.callWS && !this._soon && (this._listsKey !== key || (stale && !this._busy))) {
      this._listsKey = key;
      if (!this._listsAt && !this._busy) this._fetch();
      else
        this._soon = setTimeout(() => {
          this._soon = undefined;
          this._fetch();
        }, MS_DEBOUNCE);
    }
    const L = this._lists;
    const now = Date.now();
    const coming = (L?.coming || []).filter((x) => x.date == null || x.date >= now - 3 * 3.6e6).sort((a, b) => (a.date ?? Infinity) - (b.date ?? Infinity));
    const queue = (L?.queue || []).slice().sort((a, b) => (b.progress ?? -1) - (a.progress ?? -1));
    const requests = (L?.requests || []).filter((x) => !x.status || /pending|1/.test(x.status) || x.status === "pending");
    const streams = sessions.length || counts.watching || 0;
    const nComing = L ? coming.length : (counts.upcoming ?? 0);
    const nQueue = L ? queue.length : (counts.queue ?? 0);
    const nReq = L?.requests.length ? requests.length : (counts.requests ?? 0);
    const none = !found.platforms.length && !players.length;
    const playing = sessions.some((s) => !s.paused) || (!sessions.length && streams > 0);
    const state = none ? "none" : streams > 0 ? "playing" : nQueue > 0 ? "downloading" : "idle";
    const unit = bwSt?.attributes?.unit_of_measurement || "kbit/s";
    const mbps = bwSt ? (/^Mbit/i.test(unit) ? msNum(bwSt) : /^Gbit/i.test(unit) ? msNum(bwSt) * 1000 : msNum(bwSt) / 1000) : null;
    return {
      none,
      state,
      playing,
      name: c.title || this._t("title"),
      sub: found.platforms.map((p) => MS_NAMES[p]).join(" · "),
      sessions,
      streams,
      transcoding: counts.transcoding,
      mbps,
      disk: diskSt ? this._size(msNum(diskSt), diskSt.attributes?.unit_of_measurement || "GB") : null,
      coming,
      queue,
      requests,
      nComing,
      nQueue,
      nReq,
      wanted: counts.wanted,
      hasLists: !!L,
      roles: found.roles,
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  _status(m) {
    return m.state === "playing" ? this._t("st_playing", { n: m.streams }) : this._t(`st_${m.state === "none" ? "offline" : m.state}`);
  }

  // The illustrated header: the badge (the state's icon, in the state's colour), the title and `sub` on the wall at
  // the left, the film library at the right, a 10 px parquet strip edge to edge.
  _banner(m, sub, pill = "") {
    const nav = this._config.navigation_path;
    const night = this._night();
    const scene = msScene({ night, playing: m.playing, animate: this._animate() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge"><ha-icon icon="${MS_ICONS[m.state]}"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see msPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      msPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
    fitScene(this.shadowRoot, ".head :is(.title, .subt, .bpill, .rs)", 0.5);
  }

  _ep(x) {
    return x.ep ? this._t("episode", { s: x.ep.s, e: x.ep.e }) : "";
  }

  _thumb(title) {
    const [a, b] = msHue(title);
    return `<span class="th" style="background:linear-gradient(135deg, ${a}, ${b})" aria-hidden="true"></span>`;
  }

  _bar(p, cls = "") {
    return p == null ? "" : `<span class="bar${cls}"><span style="width:${Math.round(p)}%"></span></span>`;
  }

  // The four counters, each opening its list.
  _counters(m) {
    const c = this._config;
    const subs = {
      playing: m.streams ? [m.mbps != null && `${this._fmt(m.mbps, m.mbps >= 100 ? 0 : 1)} Mb/s`, m.transcoding ? this._t("sub_transcode", { n: m.transcoding }) : null].filter(Boolean).join(" · ") || this._t("now_playing") : this._t("sub_none"),
      coming: m.coming[0]?.date ? this._t("sub_next", { d: this._when(m.coming[0].date) }) : m.nComing ? "" : this._t("sub_none"),
      queue: m.nQueue ? this._t("sub_queued") : m.wanted ? this._t("sub_wanted", { n: m.wanted }) : this._t("sub_none"),
      requests: m.nReq ? this._t("sub_pending") : this._t("sub_none"),
    };
    const value = { playing: m.streams, coming: m.nComing, queue: m.nQueue, requests: m.nReq };
    return `<div class="ctr">${MS_TABS.filter(([k]) => k !== "requests" || c.show_requests !== false)
      .map(
        ([k, label, icon]) =>
          `<button class="cn c-${k}${this._tab === k ? " on" : ""}" data-tab="${k}" data-toggle="1" data-k="tab-${k}" aria-pressed="${this._tab === k}"><span class="cl"><ha-icon icon="${icon}"></ha-icon>${rcEsc(this._t(label))}</span><span class="cv">${value[k]}</span><span class="cs">${rcEsc(subs[k])}</span></button>`,
      )
      .join("")}</div>`;
  }

  _rows(kind, m) {
    const max = Math.max(1, Math.min(20, Number(this._config.max_items) || 4));
    if (kind === "playing") {
      if (!m.sessions.length) return `<div class="empty">${rcEsc(this._t("nothing_playing"))}</div>`;
      return `<div class="pl">${m.sessions
        .slice(0, max)
        .map(
          (s) =>
            `<button class="ps" data-id="${rcEsc(s.id)}">${this._thumb(s.title)}<span class="pt2"><span class="tl">${rcEsc(s.title)}</span><span class="sb">${rcEsc([this._ep(s), s.device, s.paused ? this._t("paused") : ""].filter(Boolean).join(" · "))}</span>${this._bar(s.progress == null ? null : s.progress * 100)}</span></button>`,
        )
        .join("")}</div>`;
    }
    if (!m.hasLists) return `<div class="empty">${rcEsc(this._t("no_list"))}</div>`;
    const list = { coming: m.coming, queue: m.queue, requests: m.requests }[kind];
    if (!list.length) return `<div class="empty">${rcEsc(this._t({ coming: "nothing_coming", queue: "nothing_queued", requests: "nothing_requested" }[kind]))}</div>`;
    return `<div class="li">${list
      .slice(0, max)
      .map((x) => {
        const title = [x.title, this._ep(x)].filter(Boolean).join(" ");
        if (kind === "queue")
          return `<div class="qi"><span class="tl">${rcEsc(title)}</span><span class="pc">${x.progress == null ? "" : this._pct(x.progress)}</span>${this._bar(x.progress, " dl")}</div>`;
        if (kind === "coming") return `<div class="ci">${this._thumb(x.title)}<span class="pt2"><span class="tl">${rcEsc(title)}</span><span class="sb">${rcEsc([x.episode, MS_NAMES[x.app]].filter(Boolean).join(" · "))}</span></span><span class="wh">${rcEsc(this._when(x.date))}</span></div>`;
        const rid = x.id == null ? "" : String(x.id);
        const done = this._acted?.[rid]?.status;
        const st = done ? this._t(`req_${done}`) : x.status && this._t(`req_${x.status}`) !== `req_${x.status}` ? this._t(`req_${x.status}`) : this._t("req_pending");
        const acts = !done && MS_RID.test(rid) ? this._reqButtons(rid, title) : "";
        return `<div class="ci">${this._thumb(x.title)}<span class="pt2"><span class="tl">${rcEsc(title)}</span><span class="sb">${rcEsc(x.user ? this._t("by", { u: x.user }) : "")}</span></span>${acts || `<span class="rq${done ? ` ${done}` : ""}">${rcEsc(st)}</span>`}</div>`;
      })
      .join("")}</div>`;
  }

  // Under the counters: the overview (what is playing, the queue), or the list of the counter tapped, with its tabs.
  _panel(m) {
    if (this._tab) {
      const tabs = MS_TABS.filter(([k]) => k !== "requests" || this._config.show_requests !== false)
        .map(([k, label]) => `<button class="tb${this._tab === k ? " on" : ""}" data-tab="${k}" data-k="tb-${k}" aria-pressed="${this._tab === k}">${rcEsc(this._t(label))}</button>`)
        .join("");
      return `<div class="box"><div class="tabs"><div class="tbs" role="group">${tabs}</div><button class="tb back" data-tab="" data-k="tb-back" title="${rcEsc(this._t("back"))}" aria-label="${rcEsc(this._t("back"))}"><ha-icon icon="mdi:close"></ha-icon></button></div>${this._rows(this._tab, m)}</div>`;
    }
    const playing = `<div class="box"><div class="bh"><span><ha-icon icon="mdi:play"></ha-icon>${rcEsc(this._t("now_playing"))}</span></div>${this._rows("playing", m)}</div>`;
    const queue = m.nQueue || m.disk ? `<div class="box"><div class="bh"><span><ha-icon icon="mdi:download"></ha-icon>${rcEsc(this._t("queue"))}</span>${m.disk ? `<span>${rcEsc(this._t("free", { v: m.disk }))}</span>` : ""}</div>${this._rows("queue", m)}</div>` : "";
    return playing + queue;
  }

  _draw(m) {
    const c = this._config;
    const status = this._status(m);
    if (!this._changed([m, this._tab, this._night(), this._dark(), this._confirm, this._acting, this._acted])) return;
    const sub = c.show_subtitle !== false && m.sub ? `<div class="subt">${rcEsc(m.sub)}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, sub, m.none ? "" : status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="${MS_ICONS[m.state]}"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${m.none ? "" : `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>`}</div>${sub}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    if (m.none) {
      this._paint("none", `${head}<div class="box empty">${rcEsc(this._t("no_server"))}</div>`, "", dk);
      this._fitPill();
      return;
    }
    this._paint(m.state, head + this._counters(m) + this._panel(m), "", `${dk}${this._confirm ? " dialog-open" : ""}`);
    this._fitPill();
  }

  _bindAfter(root) {
    for (const b of root.querySelectorAll("[data-tab]") || [])
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const tab = b.dataset.tab || null;
        // A counter opens its list, and closes it when it is the one open; a tab opens its list; the cross closes.
        this._tab = b.dataset.toggle && tab === this._tab ? null : tab;
        this._sig = null;
        this._render();
      });
    for (const b of root.querySelectorAll(".ps[data-id]") || []) b.addEventListener("click", () => rcMoreInfo(this, b.dataset.id));
    // A narrow card scrolls its tab list sideways: the open tab is brought into view (that list only, never the page).
    const open = root.querySelector(".tb.on:not(.back)");
    const list = open?.parentElement;
    if (list && list.scrollWidth > list.clientWidth) list.scrollLeft = Math.max(0, open.offsetLeft - list.offsetLeft + open.offsetWidth - list.clientWidth);
    // Approve at once; decline after the confirmation popup.
    for (const b of root.querySelectorAll(".ra[data-act]") || [])
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const req = this._request(b.dataset.rid);
        if (!req || this._acting?.[b.dataset.rid]) return;
        if (b.dataset.act === "decline") this._openConfirm(req);
        else this._act("approve", req);
      });
    const backdrop = root.querySelector(".backdrop");
    backdrop?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const act = ev.target?.closest?.("[data-confirm]")?.dataset.confirm;
      if (act === "ok") {
        const req = this._request(this._confirm?.rid);
        this._closeConfirm();
        if (req) this._act("decline", req);
      } else if (act === "cancel" || ev.target === backdrop) this._closeConfirm();
    });
  }

  // ── Approve / decline (requests_actions) ──
  // The action of `approve` or `decline` when it is set (YAML: approve_action, decline_action), else null.
  _reqAction(kind) {
    const a = this._config.requests_actions ? this._config[`${kind}_action`] : null;
    return a && typeof a === "object" && a.action && a.action !== "none" ? a : null;
  }

  // A pending request's buttons, for the actions that are set: green Approve, red Decline (outlined, never filled).
  // While its action runs, the button pressed spins and both wait.
  _reqButtons(rid, title) {
    const busy = this._acting?.[rid];
    const btn = (kind, icon) => {
      if (!this._reqAction(kind)) return "";
      const label = this._t(kind);
      const aria = this._t(`${kind}_title`, { t: title });
      return `<button class="ra ${kind}${busy === kind ? " busy" : ""}" data-act="${kind}" data-rid="${rid}" data-k="${kind}-${rid}" title="${rcEsc(aria)}" aria-label="${rcEsc(aria)}"${busy ? ` disabled${busy === kind ? ' aria-busy="true"' : ""}` : ""}><ha-icon icon="${busy === kind ? "mdi:loading" : icon}"></ha-icon><span class="rl">${rcEsc(label)}</span></button>`;
    };
    const out = btn("approve", "mdi:check") + btn("decline", "mdi:close");
    return out ? `<span class="ras">${out}</span>` : "";
  }

  _request(rid) {
    return rid ? (this._items?.requests || []).find((x) => x.id != null && String(x.id) === rid) : undefined;
  }

  // Runs the action with the request's id, title, type and who asked as its data (a script's variables, a
  // rest_command's template variables): perform-action (or call-service) is awaited, its failure shown in a toast;
  // any other action goes to Home Assistant's action handler. Done, the row says so until the list is fetched again.
  async _act(kind, req) {
    const a = this._reqAction(kind);
    const rid = String(req.id);
    if (!a || this._acting?.[rid]) return;
    const vars = { request_id: req.id, media_title: req.title, media_type: req.type || "", requested_by: req.user || "" };
    this._acting = { ...this._acting, [rid]: kind };
    this._sig = null;
    this._render();
    try {
      if (a.action === "perform-action" || a.action === "call-service") {
        const [domain, service] = String(a.perform_action ?? a.service ?? "").split(".");
        if (!domain || !service) throw new Error("perform_action");
        // notifyOnError false: the card's own toast says which request failed.
        await this._hass.callService(domain, service, { ...(a.data ?? a.service_data ?? {}), ...vars }, a.target, false);
      } else {
        this.dispatchEvent(new CustomEvent("hass-action", { bubbles: true, composed: true, detail: { config: { tap_action: a, ...vars }, action: "tap" } }));
      }
      this._acted = { ...this._acted, [rid]: { status: kind === "approve" ? "approved" : "declined", at: Date.now() } };
      clearTimeout(this._soon);
      this._soon = setTimeout(() => {
        this._soon = undefined;
        this._fetch();
      }, MS_DEBOUNCE);
    } catch (err) {
      const message = this._t(`${kind}_failed`, { t: req.title, e: err?.message || err?.code || String(err) });
      this.dispatchEvent(new CustomEvent("hass-notification", { bubbles: true, composed: true, detail: { message } }));
    } finally {
      const { [rid]: _, ...rest } = this._acting || {};
      this._acting = rest;
      this._sig = null;
      this._render();
    }
  }

  // The confirmation before declining, at the top of the card: Cancel, Escape, the backdrop or a click elsewhere
  // close it without acting. Tab stays on its two buttons.
  _openConfirm(req) {
    this._confirm = { rid: String(req.id), title: [req.title, this._ep(req)].filter(Boolean).join(" "), user: req.user || "" };
    this._onConfirmKey ??= (ev) => {
      if (!this._confirm) return;
      if (ev.key === "Escape") {
        ev.stopPropagation();
        this._closeConfirm();
      } else if (ev.key === "Tab") {
        const btns = [...(this.shadowRoot.querySelectorAll(".modal .mb") || [])];
        if (!btns.length) return;
        ev.preventDefault();
        const i = btns.indexOf(this.shadowRoot.activeElement);
        btns[(i + (ev.shiftKey ? -1 : 1) + btns.length) % btns.length].focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", this._onConfirmKey);
    this._sig = null;
    this._render();
    // The keyboard lands on Decline; no focus ring after a tap.
    if (this._byPointer === false) this.shadowRoot.querySelector(".modal .mb.ok")?.focus?.({ preventScroll: true });
  }

  _closeConfirm(restoreFocus = true) {
    const rid = this._confirm?.rid;
    this._confirm = null;
    window.removeEventListener("keydown", this._onConfirmKey);
    this._sig = null;
    this._render();
    if (restoreFocus && rid && !this._byPointer) this.shadowRoot.querySelector(`[data-k="decline-${rid}"]`)?.focus?.({ preventScroll: true });
  }

  _afterGrid() {
    const c = this._confirm;
    if (!c) return "";
    const msg = this._t(c.user ? "decline_confirm_by" : "decline_confirm", { t: c.title, u: c.user });
    return `<div class="backdrop"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="ms-confirm"><div class="mh"><ha-icon icon="mdi:account-cancel"></ha-icon><span id="ms-confirm">${rcEsc(msg)}</span></div><div class="mbs"><button type="button" class="mb" data-confirm="cancel">${rcEsc(this._t("cancel"))}</button><button type="button" class="mb ok" data-confirm="ok"><ha-icon icon="mdi:close"></ha-icon>${rcEsc(this._t("decline"))}</button></div></div></div>`;
  }

  static styles = `
    :host { --ms-play: #ae3ec9; --ms-coming: #7048e8; --ms-dl: #1c7ed6; --ms-req: #d9480f; }
    ha-card.lvl-playing { --c: var(--ms-play); }
    ha-card.lvl-downloading { --c: var(--ms-dl); }
    ha-card.lvl-idle, ha-card.lvl-offline, ha-card.lvl-none { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .ctr { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
    .cn { all: unset; box-sizing: border-box; cursor: pointer; min-width: 0; display: flex; flex-direction: column; gap: 3px; padding: 10px 12px; border-radius: 10px;
          --t: var(--ms-play); background: var(--secondary-background-color, rgba(127,127,127,.08)); box-shadow: inset 0 0 0 1px transparent; }
    .cn.c-coming { --t: var(--ms-coming); } .cn.c-queue { --t: var(--ms-dl); } .cn.c-requests { --t: var(--ms-req); }
    .cn:hover { background: color-mix(in srgb, var(--t) 15%, var(--card-background-color, #fff)); }
    .cn.on { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--t) 70%, transparent); }
    .cn:focus-visible, .ps:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .cl { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cl ha-icon { --mdc-icon-size: 18px; color: var(--t); flex: none; }
    .cv { font-size: 26px; font-weight: 500; line-height: 1.1; color: var(--primary-text-color); }
    .cs { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-height: 15px; }
    .box { margin-top: 10px; border-radius: 10px; padding: 10px 12px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .box.empty, .empty { font-size: 13px; color: var(--secondary-text-color); }
    .bh { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; color: var(--secondary-text-color); margin-bottom: 8px; }
    .bh span { display: inline-flex; align-items: center; gap: 6px; }
    .bh ha-icon { --mdc-icon-size: 16px; color: var(--c); }
    .pl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .ps { all: unset; cursor: pointer; display: flex; gap: 8px; align-items: center; min-width: 0; border-radius: 8px; }
    .th { flex: none; width: 36px; height: 50px; border-radius: 8px; }
    .pt2 { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
    .tl { font-size: 13px; font-weight: 500; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .bar { display: block; height: 6px; border-radius: 3px; overflow: hidden; background: color-mix(in srgb, var(--ms-play) 16%, transparent); }
    .bar span { display: block; height: 100%; background: var(--ms-play); }
    .bar.dl { grid-column: 1 / -1; background: color-mix(in srgb, var(--ms-dl) 16%, transparent); }
    .bar.dl span { background: var(--ms-dl); }
    .li { display: flex; flex-direction: column; gap: 8px; }
    .qi { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 10px; font-size: 13px; }
    .pc { color: var(--secondary-text-color); font-size: 12px; }
    .ci { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .ci .th { width: 28px; height: 40px; border-radius: 6px; }
    .wh { flex: none; font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; }
    .rq { flex: none; font-size: 11px; font-weight: 500; padding: 1px 8px; border-radius: 999px; color: color-mix(in srgb, var(--ms-req) 55%, var(--primary-text-color, #212121)); background: color-mix(in srgb, var(--ms-req) 14%, transparent); }
    .rq.approved { color: color-mix(in srgb, var(--rc-ok) 55%, var(--primary-text-color, #212121)); background: color-mix(in srgb, var(--rc-ok) 14%, transparent); }
    .rq.declined { color: color-mix(in srgb, var(--rc-alert) 55%, var(--primary-text-color, #212121)); background: color-mix(in srgb, var(--rc-alert) 14%, transparent); }
    /* Buttons (the tabs' cross, Approve / Decline, the popup's): never filled (ha-* charter), the same on every ha-* card — a
       see-through face with a 1 px outline at 18 % of the text colour at rest, a light accent tint on hover; the active
       one (Approve, Decline, the popup's Decline) has its outline, icon and text in its accent. Border-box:
       the outline keeps their height. */
    .tb.back, .ra, .mb { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 4px;
                    border-radius: 999px; font-weight: 500; white-space: nowrap; color: var(--primary-text-color); background: transparent;
                    border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); --a: var(--c, var(--primary-color)); }
    .tb.back:hover, .ra:not([disabled]):hover, .mb:hover { background: color-mix(in srgb, var(--a) 8%, transparent); border-color: color-mix(in srgb, var(--a) 40%, transparent); }
    .ra, .mb.ok { border-color: color-mix(in srgb, var(--a) 60%, transparent); color: color-mix(in srgb, var(--a) 40%, var(--primary-text-color, #212121)); }
    .tb.back ha-icon, .ra ha-icon, .mb ha-icon { flex: none; --mdc-icon-size: 16px; }
    .ra ha-icon, .mb.ok ha-icon { color: var(--a); }
    .tb:focus-visible, .ra:focus-visible, .mb:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    /* Approve (green) and Decline (red) on each pending request. */
    .ras { flex: none; display: inline-flex; gap: 6px; }
    .ra { height: 30px; padding: 0 9px 0 7px; font-size: 12px; --a: var(--rc-ok); }
    .ra.decline, .mb.ok { --a: var(--rc-alert); }
    .ra[disabled] { cursor: default; opacity: .45; }
    .ra.busy { opacity: 1; }
    .ra.busy ha-icon { animation: ms-spin 1s linear infinite; }
    @keyframes ms-spin { to { transform: rotate(360deg); } }
    /* Narrow card: the buttons keep their icon alone (the label stays in title and aria-label). */
    @container (max-width: 400px) { .ra { width: 30px; padding: 0; } .ra .rl { display: none; } }
    /* The confirmation popup, at the top of the card over a backdrop (never centred: a long card keeps it in view). */
    ha-card.dialog-open { position: relative; min-height: 150px; }
    .backdrop { position: absolute; inset: 0; z-index: 9; display: flex; align-items: flex-start; justify-content: center; padding-top: 12px;
                box-sizing: border-box; background: rgba(0,0,0,.45); border-radius: inherit; }
    .modal { width: min(92%, 340px); box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; padding: 14px 16px; border-radius: 14px;
             background: var(--card-background-color, #fff); color: var(--primary-text-color); box-shadow: 0 8px 30px rgba(0,0,0,.4); }
    .mh { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; line-height: 1.4; }
    .mh ha-icon { --mdc-icon-size: 20px; flex: none; width: 32px; height: 32px; display: grid; place-items: center; border-radius: 50%;
                  color: var(--rc-alert); background: color-mix(in srgb, var(--rc-alert) 14%, transparent); }
    .mbs { display: flex; justify-content: flex-end; gap: 8px; }
    .mb { height: 32px; padding: 0 13px; font-size: 13px; }
    .mb.ok { padding-left: 9px; }
    /* Under the popup's veil, the mini card's collapse button too: no frosted layer of its own (WebKit composites a
       backdrop-filter above later siblings), out of reach until the popup closes. */
    ha-card.dialog-open .banner .zoom { z-index: 0; backdrop-filter: none; -webkit-backdrop-filter: none; pointer-events: none; }
    /* Tabs, as on the other ha-* cards with tabs (ha-zigbee-card, ha-bluetooth-card): plain text over a divider, no
       face and no outline; the open one in the primary text colour, underlined in the card's colour. One line, scrolled
       sideways when narrow; the cross (a button) stays at the end. */
    .tabs { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; border-bottom: 1px solid var(--divider-color, rgba(127,127,127,.2)); }
    .tbs { flex: 1 1 auto; min-width: 0; display: flex; gap: 18px; overflow-x: auto; scrollbar-width: none; }
    .tbs::-webkit-scrollbar { display: none; }
    .tb:not(.back) { all: unset; cursor: pointer; flex: none; white-space: nowrap; padding: 9px 0 7px; margin-bottom: -1px; font-size: 14px; font-weight: 500;
                     color: var(--secondary-text-color); border-bottom: 2px solid transparent; }
    .tb:not(.back):hover { color: var(--primary-text-color); }
    .tb.on:not(.back) { color: var(--primary-text-color); border-bottom-color: var(--c); }
    .tb:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .tb.back { flex: none; margin-bottom: 4px; width: 32px; height: 32px; padding: 0; }
    .tb.back ha-icon { --mdc-icon-size: 18px; }
    @container (max-width: 300px) {
      .pl { grid-template-columns: minmax(0, 1fr); }
      .cv { font-size: 22px; }
    }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the wall, the film library at the right,
       a 10 px parquet strip at the bottom. The badge's icon is in the state's colour, grey when idle, by day and night. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden;
              background: linear-gradient(180deg, #f1e9fc 0%, #ddccf3 100%);
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(200px, 56%); }
    .banner.night { background: linear-gradient(180deg, #271d3d 0%, #3a2a58 100%); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-idle .banner, .lvl-offline .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-idle .banner.night, .lvl-offline .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    /* --sw is the width the text leaves the picture, which fades in after it; --sk its scale. */
    .banner .room { position: absolute; right: 0; bottom: 10px; width: calc(230px * var(--sk, 1)); height: calc(80px * var(--sk, 1)); overflow: hidden;
                    -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); }
    .banner:has(.zoom) .room { right: 26px; --sf2: 14px; }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(#b598b4, #b598b4) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #8f7391 0 1px, #a98aa8 1px 40px); }
    .banner.night .ground { background: linear-gradient(#5d4a68, #5d4a68) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #2f2438 0 1px, #40324c 1px 40px); }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see msPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips on the wall. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(200px, 46%); }
    /* Narrower cards: the room is drawn smaller (75 %, then 55 % of its height). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 150px; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 112px; --sk: .75; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 70px; --sk: .55; } }
    /* The chips that do not fit wrap to a second line, hidden: never a chip cut to "R…". */
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); }
    .banner.night .r { background: rgba(10,20,40,.4); }
    .banner span.r { cursor: default; }
    .banner .ringb { position: absolute; inset: 0; }
    /* Home Assistant's dark theme: the sun's colours on a dark tile. */
    ha-card.dk { --sf-l1: #4a3d1f; --sf-l2: #7a5a1c; --sf-l3: #b07818; --sf-l4: #e08a18; --sf-l5: #f76707; }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const msSchema = (booleans) => (lang) => [
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  { name: "players", selector: { entity: { domain: "media_player", multiple: true } } },
  { name: "max_items", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(MS_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(MS_I18N, lang, "entities", "language"),
];

const MS_HELPERS = ["title", "players", "max_items", "requests_actions", "zoom", "entities", "language"];

const MediaServerCardEditor = rcEditor({
  card: MediaServerCard,
  helpers: MS_HELPERS,
  schema: msSchema(["show_title", "show_subtitle", "illustration", "show_requests", "requests_actions", "animations"]),
});

rcRegister(MediaServerCard, MediaServerCardEditor, "Media Server Card", "What the media server is doing: streams, coming up, downloads and requests from Jellyfin, Plex, Emby, Tautulli, the *arr apps and Seerr");

// ── Mini card ────────────────────────────────────────────────────────────────
// The server on two lines: the state as the pill (what plays), the next episode or film as a chip; the zoom button
// opens the full card in place.
class MediaServerMiniCard extends rcMini(MediaServerCard, "media-server-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    // Folded back: no confirmation left open for the full card's next zoom.
    if (this._confirm) {
      this._confirm = null;
      window.removeEventListener("keydown", this._onConfirmKey);
    }
    const night = this._night();
    const next = m.coming[0];
    if (!this._changed(["mini", m.state, m.streams, m.playing, next?.title, next?.date, night, this._dark()])) return;
    const status = this._status(m);
    const chip = m.none
      ? this._t("no_server")
      : next
        ? this._t("chip_next", { t: [next.title, this._ep(next)].filter(Boolean).join(" "), d: this._when(next.date) })
        : m.sessions[0]
          ? m.sessions[0].title
          : "";
    const c = this._config;
    const chips = chip ? `<span class="r" title="${rcEsc(chip)}"><span>${rcEsc(chip)}</span></span>` : "";
    // `illustration: false`: the plain mini card, like the full card's plain header.
    if (c.illustration === false) {
      this._paintMini({ level: m.state, icon: MS_ICONS[m.state], status: m.none ? "" : status, chips, cls: this._dark() ? " dk" : "" });
      return;
    }
    this._fill(`lvl-${m.state} bn${this._dark() ? " dk" : ""}`, this._banner(m, chips ? `<div class="rs">${chips}</div>` : "", m.none ? "" : status));
    if (c.navigation_path) rcBindNav(this.shadowRoot.querySelector(".head"), c.navigation_path);
    this._fitPill();
  }
}

const MediaServerMiniCardEditor = rcEditor({
  card: MediaServerMiniCard,
  helpers: MS_HELPERS,
  schema: msSchema(["show_title", "show_subtitle", "illustration", "show_requests", "requests_actions", "animations", "zoom"]),
});

rcRegister(MediaServerMiniCard, MediaServerMiniCardEditor, "Media Server Mini Card", "The media server on two lines: what plays and what comes next, with a zoom to the full card");

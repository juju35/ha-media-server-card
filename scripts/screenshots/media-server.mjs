// Renders the media server cards with a mock server and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/media-server.mjs
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false stops the television's picture, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
const ws = pageScript();
const ACTIONS = {
  requests_actions: true,
  approve_action: { action: "perform-action", perform_action: "rest_command.seerr_approve" },
  decline_action: { action: "perform-action", perform_action: "rest_command.seerr_decline" },
};
await shoot({
  prefix: "ms",
  tag: "media-server-card",
  shots: [
    ...still("playing", { scene: "playing" }),
    ...still("coming", { scene: "playing", open: ".cn.c-coming" }),
    ...still("queue", { scene: "downloading", open: ".cn.c-queue" }),
    ...still("requests", { scene: "playing", open: ".cn.c-requests" }),
    // requests_actions: the Approve / Decline buttons (ms-requests-actions), and the confirmation before declining
    // (ms-requests-confirm).
    ...still("requests-actions", { scene: "playing", open: ".cn.c-requests", config: ACTIONS }),
    ...still("requests-confirm", { scene: "playing", open: [".cn.c-requests", ".ra.decline"], config: ACTIONS }),
    ...still("downloading", { scene: "downloading" }),
    ...still("idle", { scene: "idle" }),
    ...still("narrow", { scene: "playing", width: 300 }),
  ],
  setup,
  ws,
});
await shoot({ prefix: "ms-mini", tag: "media-server-mini-card", shots: [...still("playing", { scene: "playing" }), ...still("zoom", { scene: "playing", open: ".zoom" })], setup, ws });

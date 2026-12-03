import { buttondownUsername } from "./waitlist-config.js";

export function setupWaitlist(root, username) {
  const slug = username.trim();
  if (!slug) return;

  const form = root.querySelector("#waitlist-form");
  form.action = `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(slug)}`;
  form.hidden = false;
  root.querySelector("#waitlist-unavailable").hidden = true;
}

if (typeof document !== "undefined") setupWaitlist(document, buttondownUsername);

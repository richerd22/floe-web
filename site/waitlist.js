import { waitlist } from "./waitlist-config.js";

export function setupWaitlist(root, config, send = fetch) {
  const form = root.querySelector("#waitlist-form");
  const email = form.elements.namedItem("email");
  const button = form.querySelector("button");
  const fallback = root.querySelector("#email-fallback");
  const note = root.querySelector("#waitlist-note");
  const status = root.querySelector("#waitlist-status");

  if (config.enabled === false) return;

  if (config.email) {
    fallback.href = `mailto:${config.email}?subject=Floe%20updates&body=Please%20send%20me%20Floe%20release%20updates.`;
  }

  if (!config.endpoint) {
    if (config.email) {
      fallback.hidden = false;
      note.textContent = "This opens your email app. Send the draft to sign up.";
    }
    return;
  }

  form.hidden = false;
  note.textContent = "Optional: the download doesn’t need it. We’ll only email you about Floe releases.";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;

    button.disabled = true;
    status.textContent = "Signing up…";
    try {
      const response = await send(config.endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new URLSearchParams({
          project: config.project,
          email: email.value.trim(),
          website: form.elements.namedItem("website").value,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error("Signup failed");
      form.reset();
      fallback.hidden = true;
      status.textContent = "You’re signed up for Floe release updates. Thanks!";
    } catch {
      status.textContent = "We couldn’t add your email. Please try again.";
      if (config.email) fallback.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
}

if (typeof document !== "undefined") setupWaitlist(document, waitlist);

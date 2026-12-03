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
    fallback.href = `mailto:${config.email}?subject=Floe%20waitlist&body=Please%20add%20me%20to%20the%20Floe%20waitlist.`;
  }

  if (!config.endpoint) {
    if (config.email) {
      fallback.hidden = false;
      note.textContent = "This opens your email app. Send the draft to request a spot.";
    }
    return;
  }

  form.hidden = false;
  note.textContent = "We’ll use your email to send Floe launch updates.";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;

    button.disabled = true;
    status.textContent = "Joining…";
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
      if (!response.ok) throw new Error("Waitlist signup failed");
      form.reset();
      fallback.hidden = true;
      status.textContent = "You’re on the waitlist. Thanks!";
    } catch {
      status.textContent = "We couldn’t add your email. Please try again.";
      if (config.email) fallback.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
}

if (typeof document !== "undefined") setupWaitlist(document, waitlist);

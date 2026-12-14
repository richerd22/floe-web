import assert from "node:assert/strict";
import test from "node:test";
import { waitlist } from "../site/waitlist-config.js";
import { setupWaitlist } from "../site/waitlist.js";

const endpoint = "https://example.org/waitlist";
const address = "waitlist@example.org";

function preview(config, send, valid = true) {
  const email = { value: "hello@example.org" };
  const button = { disabled: false };
  const fallback = { hidden: true };
  const note = { textContent: "Signups not open yet." };
  const status = { textContent: "" };
  const form = {
    hidden: true,
    elements: { namedItem: (name) => ({ email, website: { value: "" } })[name] },
    querySelector: () => button,
    addEventListener: (type, handler) => { form[type] = handler; },
    reportValidity: () => valid,
    reset: () => { email.value = ""; },
  };
  const root = {
    querySelector: (id) => ({
      "#waitlist-form": form,
      "#email-fallback": fallback,
      "#waitlist-note": note,
      "#waitlist-status": status,
    })[id],
  };

  setupWaitlist(root, config, send);
  const submit = () => form.submit({ preventDefault() {} });
  return { form, button, email, fallback, note, status, submit };
}

test("the live Floe endpoint is configured and can be disabled", () => {
  const { form } = preview(waitlist);
  assert.equal(waitlist.endpoint, "https://signups.thirdpolararch.workers.dev/v1/signup");
  assert.equal(waitlist.project, "floe");
  assert.equal(form.hidden, false);

  const closed = preview({ ...waitlist, enabled: false });
  assert.equal(closed.form.hidden, true);
  assert.equal(closed.fallback.hidden, true);
  assert.equal(closed.note.textContent, "Signups not open yet.");
});

test("signups stay unavailable when neither destination is configured", () => {
  const { form, fallback, note } = preview({});
  assert.equal(form.hidden, true);
  assert.equal(fallback.hidden, true);
  assert.equal(note.textContent, "Signups not open yet.");
});

test("a configured address enables the email fallback when there is no endpoint", () => {
  const { form, fallback, note } = preview({ email: address });
  assert.equal(form.hidden, true);
  assert.equal(fallback.hidden, false);
  assert.equal(fallback.href, "mailto:waitlist@example.org?subject=Floe%20updates&body=Please%20send%20me%20Floe%20release%20updates.");
  assert.match(note.textContent, /Send the draft/);
});

test("a valid signup posts the email once and confirms success", async () => {
  let request;
  let count = 0;
  const { form, email, button, status, submit } = preview({ endpoint, project: "floe" }, (...args) => {
    request = args;
    count += 1;
    return Promise.resolve({ ok: true });
  });
  assert.equal(form.hidden, false);
  const pending = submit();
  assert.equal(button.disabled, true);
  assert.equal(status.textContent, "Signing up…");
  await submit();
  await pending;
  assert.equal(count, 1);
  assert.equal(request[0], endpoint);
  assert.equal(request[1].method, "POST");
  assert.equal(request[1].body.get("email"), "hello@example.org");
  assert.equal(request[1].body.get("project"), "floe");
  assert.equal(request[1].body.get("website"), "");
  assert.equal(email.value, "");
  assert.equal(button.disabled, false);
  assert.match(status.textContent, /You’re signed up for Floe release updates/);
});

test("invalid email does not start a request", async () => {
  let started = false;
  const { status, submit } = preview({ endpoint }, () => { started = true; }, false);
  await submit();
  assert.equal(started, false);
  assert.equal(status.textContent, "");
});

test("an unsuccessful response preserves the input and offers the email fallback", async () => {
  const { fallback, email, button, status, submit } = preview({ endpoint, email: address }, async () => ({ ok: false }));
  assert.equal(fallback.hidden, true);
  await submit();
  assert.equal(fallback.hidden, false);
  assert.equal(email.value, "hello@example.org");
  assert.equal(button.disabled, false);
  assert.match(status.textContent, /Please try again/);
});

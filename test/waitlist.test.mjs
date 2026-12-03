import assert from "node:assert/strict";
import test from "node:test";
import { buttondownUsername } from "../site/waitlist-config.js";
import { setupWaitlist } from "../site/waitlist.js";

function preview(username) {
  const form = { hidden: true };
  const unavailable = { hidden: false };
  const root = {
    querySelector: (id) => ({
      "#waitlist-form": form,
      "#waitlist-unavailable": unavailable,
    })[id],
  };

  setupWaitlist(root, username);
  return { form, unavailable };
}

test("the default configuration enables the Floe Buttondown form", () => {
  const { form, unavailable } = preview(buttondownUsername);
  assert.equal(form.action, "https://buttondown.com/api/emails/embed-subscribe/floe");
  assert.equal(form.hidden, false);
  assert.equal(unavailable.hidden, true);
});

test("signups stay unavailable when no newsletter username is configured", () => {
  const { form, unavailable } = preview("  ");
  assert.equal(form.action, undefined);
  assert.equal(form.hidden, true);
  assert.equal(unavailable.hidden, false);
});

test("a configured username is trimmed and encoded as a path segment", () => {
  const { form } = preview(" floe&updates ");
  assert.equal(form.action, "https://buttondown.com/api/emails/embed-subscribe/floe%26updates");
});

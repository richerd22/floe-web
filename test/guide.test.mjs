import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { test } from "node:test";

const site = new URL("../site/", import.meta.url);
const docs = ["index.html", ...readdirSync(new URL("guide/", site))
  .filter((file) => file.endsWith(".html"))
  .map((file) => `guide/${file}`)];
const read = (file) => readFileSync(new URL(file, site), "utf8");

test("landing page links to the guide and every guide page is in its navigation", () => {
  assert.match(read("index.html"), /href="\.\/guide\/">Guide<\/a>/);
  for (const file of docs.slice(1)) {
    const nav = read(file).match(/<nav[^>]+aria-label="Guide">([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav, file);
    for (const page of docs.slice(1)) {
      const path = page === "guide/index.html" ? "./" : `./${page.split("/")[1]}`;
      const link = `href="${path}"`;
      assert.ok(nav.includes(page === file ? `${link} aria-current="page"` : link), `${file}: ${link}`);
    }
    assert.equal([...nav.matchAll(/aria-current="page"/g)].length, 1, file);
  }
});

test("landing and guide pages reference existing local pages, assets and sections", () => {
  for (const file of docs) {
    for (const [, reference] of read(file).matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(reference, new URL(file, site));
      if (url.protocol !== "file:") continue;
      const hash = url.hash.slice(1);
      url.hash = "";
      const target = reference.startsWith("/") ? new URL(reference.split("#")[0].slice(1), site) : url;
      assert.ok(statSync(target, { throwIfNoEntry: false }), `${file}: ${reference}`);
      if (hash) {
        const document = statSync(target).isDirectory() ? new URL("index.html", target) : target;
        assert.ok(readFileSync(document, "utf8").includes(`id="${hash}"`), `${file}: ${reference}`);
      }
    }
  }
});

test("guide pages use the same footer as the landing page", () => {
  const footer = (file) => read(file).match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0];
  const landing = footer("index.html");
  assert.ok(landing);
  for (const file of docs.slice(1)) {
    assert.equal(footer(file)?.replace('src="../floe.svg"', 'src="./floe.svg"'), landing, file);
  }
});

test("public copy describes the Drift Bar, not the retired wheel", () => {
  for (const file of docs) {
    assert.doesNotMatch(read(file), /\bwheel\b|Convert File…/i, file);
  }
  assert.match(read("guide/start.html"), /Drag <strong>Floe<\/strong> onto <strong>Applications<\/strong>/);
});

test("every page offers the direct download, and email signup is optional", () => {
  const download = "https://floe-updates.thirdpolararch.workers.dev/download";
  for (const file of docs) {
    const html = read(file);
    assert.ok(html.includes(`href="${download}"`), file);
    for (const [, href] of html.matchAll(/href="([^"]*(?:\/download|\.dmg)[^"]*)"/g)) assert.equal(href, download, file);
  }
  const landing = read("index.html");
  const form = landing.slice(landing.indexOf("<form"), landing.indexOf("</form>"));
  assert.ok(!form.includes(download), "download must not sit behind the email form");
  assert.match(landing, /id="updates"[\s\S]*\(optional\)/);
});

test("App Store listing pages exist: privacy policy and support contact", () => {
  assert.match(read("guide/privacy.html"), /doesn’t collect your data/);
  assert.match(read("guide/privacy.html"), /mailto:hello@thirdpolararch\.com/);
  for (const file of ["guide/privacy.html", "guide/help.html", "index.html"]) {
    assert.match(read(file), /thirdpolararch\.com\/terms">Terms of Service[\s\S]*thirdpolararch\.com\/privacy">Privacy Policy/, file);
  }
  assert.match(read("guide/help.html"), /id="contact"[\s\S]*mailto:hello@thirdpolararch\.com/);
});

test("the modules guide covers every shipped module", () => {
  const modules = read("guide/modules.html");
  for (const id of ["drift", "jobs", "workflows", "archives", "formats", "external-tools", "shelf", "snap", "pick",
    "mirror", "capture-core", "tiles", "spaces", "tuck", "clock", "glance", "command-palette", "clipboard-history",
    "jot", "switchboard", "system-info", "maintenance", "mcp", "pdf-studio", "sound", "image-tools", "media-studio", "file-workshop",
    "screen-recorder", "voice-notes", "call-recorder", "qr-studio", "text-desk", "creative-desk", "calculators",
    "mouse-scrolling", "workbench", "integrations", "clean-up", "prompter", "presenter", "breather", "dim", "chatter",
    "heads-up", "heads-down", "quick-type", "hop", "perch", "ambience", "thock"]) {
    assert.ok(modules.includes(`<h3 id="${id}">`), id);
  }
});

test("Help separates the App Store edition from the direct download", () => {
  const help = read("guide/help.html");
  assert.match(help, /id="app-store"[\s\S]*update through the App Store/);
  assert.match(help, /id="updates">Direct download/);
  for (const file of docs) {
    for (const m of read(file).matchAll(/[^.]*~\/Library\/Application Support\/Floe[^.]*/g)) {
      assert.match(m[0], /direct download/, `${file}: ${m[0]}`);
    }
  }
});

test("the landing page marks tools that are not in the current download", () => {
  const page = read("index.html"), version = read("guide/modules.html").match(/<p id="version">.*<\/p>/)[0];
  const swaps = [...page.matchAll(/<li><a href="\.\/guide\/modules\.html#[\w-]+"><span>[^<]*<\/span><strong>([^<]+)(<span class="soon">)?/g)];
  assert.ok(swaps.length > 12);
  for (const [, label, soon] of swaps) {
    const name = label.trim();
    if (name === "Drift Bar" || name === "Tiles") continue;
    assert.equal(Boolean(soon), version.includes(name), `${name}: Soon tag and version note disagree`);
  }
});

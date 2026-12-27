# Floe website

The public website for Floe, a free drawer of small Mac tools from Third Polar Arch. The site is static and has no build dependencies.

Read the [Floe guide](https://floe.cold.fyi/guide/) or edit the pages in [`site/guide/`](site/guide/).

| Page | Covers |
| --- | --- |
| `start.html` | Requirements, DMG install, first launch, Drift Bar, picker |
| `modules.html` | Every module: what it does, how to open it, the permission it asks for |
| `customize.html` | General settings, Drift Bar, placement, shortcuts, backups, uninstall |
| `formats.html` | Actions, presets, Social Studio, Workflows, batches and undo |
| `help.html` | FAQ, troubleshooting and the support contact (`#contact`) |
| `privacy.html` | The app's privacy policy |
| `roadmap.html` | Available today, in progress, later |

Third Polar Arch’s [Terms](https://thirdpolararch.com/terms) and [Privacy Policy](https://thirdpolararch.com/privacy) apply to Floe, the app, this site and release-update signups; Floe pages only add specifics and must not contradict them. For the Mac App Store listing, use `https://floe.cold.fyi/guide/privacy.html` as the privacy policy URL and `https://floe.cold.fyi/guide/help.html#contact` as the support URL. Keep module pages in step with the app's handbook when a module ships or changes.

## The landing page

`site/index.html` uses `home.css` and `home.js` on top of the shared `styles.css`. The 14 themes and four key sounds in `home.js` mirror `FloeLook.all` and `KeySound` in the app. Pictures in `site/shots/` are drawn by the app itself and hold no personal data.

Anything not in the current public download carries a **Soon** tag. When a new version is live, update the `#instead` note, the "What’s in the download today?" answer, the tags, and `#version` in `modules.html` together.

## Preview

From the repository root, run:

```sh
python3 -m http.server 8000 --directory site
```

Open <http://localhost:8000>. To run the tests, use Node.js 22 or later:

```sh
node --test
```

## Download and release-update emails

Every page links the direct download, `https://floe-updates.thirdpolararch.workers.dev/download` (a signed, notarized DMG served by the update Worker). The email box beside it is optional and never gates the download; a test enforces both.

Edit [`site/waitlist-config.js`](site/waitlist-config.js):

- **`enabled`**: Set to `false` to pause email signups without removing its service configuration.
- **`endpoint`** and **`project`**: Floe uses `https://signups.thirdpolararch.workers.dev/v1/signup` with project `floe`. The site sends a URL-encoded `POST` with `project`, `email`, and the `website` honeypot and requests a JSON response. For local testing, set the endpoint to your local Worker and allow `http://localhost:8000` in its Floe project config.
- **`email`**: A public, monitored email address that can receive signup requests. With no endpoint, the signup opens a draft in the visitor’s email app; it does not register them until they send the email and you add them. If both are set, the address also appears as a fallback after a submission error.

With signups disabled, the site shows that they are unavailable and does not collect emails. Everything under `site/` is public; never put a secret or private API token in this configuration.

## Publish on GitHub Pages

1. In **Settings → Pages**, select **GitHub Actions** as the source. The deployment workflow uploads `site/` after a push to `main`; it can also be run manually.
2. Set **Custom domain** to `floe.cold.fyi` in Pages settings. The checked-in `site/CNAME` records the domain; this setting still needs to be set in GitHub for an Actions deployment.
3. Following GitHub Pages’ domain verification guidance, point a DNS CNAME for `floe` to `richerd22.github.io`. Enable **Enforce HTTPS** once the certificate is ready.

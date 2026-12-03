# Floe website

The public website for Floe, a macOS file conversion utility from Third Polar Arch. The site is static and has no build dependencies.

## Preview

From the repository root, run:

```sh
python3 -m http.server 8000 --directory site
```

Open <http://localhost:8000>. To run the waitlist tests, use Node.js 22 or later:

```sh
node --test
```

## Waitlist

Edit [`site/waitlist-config.js`](site/waitlist-config.js):

- **`endpoint`**: A public HTTPS form endpoint, such as a Formspree form URL. It must allow requests from `https://floe.cold.fyi` (and your local origin if testing against it), accept a URL-encoded `POST` with an `email` field, and return a 2xx only when the signup is accepted.
- **`email`**: A public, monitored email address that can receive waitlist requests. With no endpoint, the signup opens a draft in the visitor’s email app; it does not register them until they send the email and you add them. If both are set, the address also appears as a fallback after a submission error.

Set at least one option before launch. Without either option the site shows that signups are unavailable and does not collect emails. Everything under `site/` is public; never put a secret or private API token in this configuration.

## Publish on GitHub Pages

1. In **Settings → Pages**, select **GitHub Actions** as the source. The deployment workflow uploads `site/` after a push to `main`; it can also be run manually.
2. Set **Custom domain** to `floe.cold.fyi` in Pages settings. The checked-in `site/CNAME` records the domain; this setting still needs to be set in GitHub for an Actions deployment.
3. Following GitHub Pages’ domain verification guidance, point a DNS CNAME for `floe` to `richerd22.github.io`. Enable **Enforce HTTPS** once the certificate is ready.

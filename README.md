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

Set the public Buttondown newsletter username in [`site/waitlist-config.js`](site/waitlist-config.js) (default: `floe`). The form [posts directly to Buttondown](https://docs.buttondown.com/building-your-subscriber-base#embedding-an-html-form), which handles errors and sends the confirmation email. No API key or Buttondown DNS records are needed for the form. Set the username to an empty string to hide the form.

## Publish on GitHub Pages

1. In **Settings → Pages**, select **GitHub Actions** as the source. The deployment workflow uploads `site/` after a push to `main`; it can also be run manually.
2. Set **Custom domain** to `floe.cold.fyi` in Pages settings. The checked-in `site/CNAME` records the domain; this setting still needs to be set in GitHub for an Actions deployment.
3. Following GitHub Pages’ domain verification guidance, point a DNS CNAME for `floe` to `richerd22.github.io`. Enable **Enforce HTTPS** once the certificate is ready.

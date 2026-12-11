# cPanel deployment notes

Build the production site with `npm run build`. Upload the **contents** of `dist` to the document root configured for jsonformatterhere.com (often `public_html`), not the `dist` folder itself. Never upload `dist-assessment`.

The production build contains a hidden `.htaccess` file for Apache-compatible hosting with `mod_rewrite`. It serves existing files directly and routes other paths to the application. Before uploading, inspect any existing server `.htaccess` and merge rules carefully rather than overwriting them. If the host does not support these Apache rules, ask the hosting provider for an equivalent SPA fallback.

After deployment, test `/`, `/json-repair`, `/blog`, an article, and `/privacy-policy` by opening and refreshing each URL directly. Check that `/google72013dbe9aafc2b3.html` returns the verification text, then verify ownership in Search Console. Unknown application paths display the app's not-found page but the SPA fallback may return HTTP 200; hosting-level 404 handling and SEO should be reviewed separately.

The build includes the Google tag. Review its configured tags, consent requirements, and the draft policy pages before public launch. Upload and launch require the site owner's approval.

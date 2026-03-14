# Warner Landscapes extraction pack

Files included:
- `warnerlandscapes_links.csv` — navigation, button, and page links
- `warnerlandscapes_images.csv` — image asset URLs found in the browser session
- `warnerlandscapes_pages.csv` — page inventory with page titles and summary
- `warnerlandscapes_contact.csv` — contact and business details

Notes:
- The current site appears to have a few routing/content issues:
  - The nav item labeled **Pricing** points to `/services.html`, which is really a quote-process page.
  - The homepage/service link for **Property Cleanups** points to the homepage instead of a dedicated cleanup page.
  - The blog post contains an internal link that resolves to a 404.
- I could preserve URLs that were directly discoverable in the browser session.
- I could not export the full rendered HTML/CSS/JS bundle from this environment.

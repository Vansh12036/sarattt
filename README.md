# Sarat Gold Tea: plain HTML / CSS / JavaScript

No install or build. Open `index.html` in a browser (or run `python3 -m http.server` in this folder).

- Products and prices: `js/products.js` (`price: null` shows "Price coming soon")
- Logo, address, WhatsApp/Instagram links: `SITE` in `js/products.js`
- Supplied product photos and remaining photo requirements: `assets/README.md`
- Cart persists in localStorage. The shop page requires a verified Supabase email and completed customer profile.
- Supabase email sign-in uses a magic link. The verified user's name, contact number, and PIN code are saved to Supabase Auth user metadata.

## Supabase setup

The browser client uses the project's Supabase URL and publishable key in `js/app.js`. A publishable key is intended for browser use; never put a Supabase secret or service-role key in this site.

In Supabase **Authentication → URL Configuration**, add the site's exact login page URL to the allowed redirect URLs (for local development, for example `http://localhost:8000/login.html`; also add the production `https://.../login.html` URL when deployed). Serve the site over HTTP or HTTPS rather than opening the files directly. Email sign-in depends on Supabase Auth email settings and delivery configuration.

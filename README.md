# Sarat Gold Tea: plain HTML / CSS / JavaScript

No install or build. Open `index.html` in a browser (or run `python3 -m http.server` in this folder).

- Products and prices: `js/products.js` (`price: null` shows "Price coming soon")
- Logo, address, WhatsApp/Instagram links: `SITE` in `js/products.js`
- Supplied product photos and remaining photo requirements: `assets/README.md`
- Cart persists in localStorage. The shop page requires Google sign-in and a completed customer profile.
- Google OAuth verifies the user's email. Checkout collects their name, contact number, PIN code, and either a manually entered delivery address or current device location with a Google Maps link.
- Checkout saves these details to Supabase Auth user metadata and upserts them into `public.profiles`. Run `supabase-profiles.sql` in the project's SQL Editor to create or upgrade the profile table. Row Level Security limits each customer to their own profile row.
- After a customer pays by UPI, checkout accepts their UPI transaction reference and creates an order with pending payment status. Run `supabase-orders.sql` in the project's SQL Editor to create the orders table. Verify each UPI payment in your bank/UPI account before changing its status to paid and confirming the order; a submitted reference is not proof of payment.
- Cash-on-delivery orders are inserted into the same table as confirmed orders with payment still pending. If the orders SQL was already run, rerun the updated `supabase-orders.sql` so the insert policy permits COD orders.

## Supabase setup

The browser client uses the project's Supabase URL and publishable key in `js/app.js`. A publishable key is intended for browser use; never put a Supabase secret or service-role key in this site. Configure the Google OAuth client ID and secret in Supabase under **Authentication → Sign In / Providers → Google**. Keep Google's client secret in Supabase only; never add it to this repository.

In Supabase **Authentication → URL Configuration**, set the production Site URL and allow the site's login page URL (for example `https://saratgoldtea.in/login.html`). Google OAuth also requires the website domains as authorized JavaScript origins in Google Cloud, and the Supabase callback URL as an authorized redirect URI.

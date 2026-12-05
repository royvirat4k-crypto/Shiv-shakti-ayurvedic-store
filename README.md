# Shiv Shakti Ayurvedic Davakhana — Cloudflare Store

This is a Cloudflare Workers + D1 starter project (not a data-only ZIP). It includes a bilingual storefront, product categories/search, cart, WhatsApp ordering, website order creation, order lookup, and a basic password-protected admin API.

## Important before publishing
- The catalogue currently contains only five products whose details were supplied earlier. More products must be added from your real stock list; no medicines, prices, compositions, or stock quantities are invented.
- The previous item named "Multani Diabetex" is intentionally not included because you asked not to show the Multani name anywhere.
- Product images have not been inserted in this starter. Add actual product image URLs through the admin API or update the product records.
- PhonePe is NOT live yet. PhonePe requires your merchant account and official gateway credentials; do not paste secret keys into chat. Configure a secure server-side integration before accepting online payments.
- Delivery below ₹2,500 is left for manual courier-charge confirmation. The site states this clearly; it does not pretend to have live courier rates.
- The admin API is provided, but a polished admin dashboard UI is not yet included. Protect ADMIN_PASSWORD as a Worker secret and use the API only over HTTPS.
- Review section is not populated with invented reviews. Add verified Google/customer review links and content once provided.

## Deploy on Cloudflare
1. In Cloudflare Dashboard, create a **D1 database** named `shiv-shakti-store`.
2. Copy its database ID into `wrangler.toml` replacing `REPLACE_WITH_YOUR_D1_DATABASE_ID`.
3. From a local terminal with Wrangler installed, run:
   `npx wrangler d1 execute shiv-shakti-store --remote --file=./schema.sql`
4. Set the admin password as a secret:
   `npx wrangler secret put ADMIN_PASSWORD`
5. Deploy this project using Wrangler:
   `npx wrangler deploy`
6. Set up a custom domain in Workers & Pages if desired.

Do not upload this ZIP as a single Worker source file in the dashboard. It is a project folder: `src/index.js`, `public/`, `schema.sql`, and `wrangler.toml` work together.

## Product admin API
POST `/api/admin/login` with `{"password":"YOUR_ADMIN_PASSWORD"}` returns a token.
Use `Authorization: Bearer YOUR_ADMIN_PASSWORD` for:
- GET `/api/admin/orders`
- POST `/api/admin/product` with fields: name, mrp, price, pack_size, composition, description, category, image_url, stock
- PATCH `/api/admin/order/{database_id}` with `{"status":"Processing"}` (also Confirmed, Shipped, Delivered, Cancelled)

For a production store, replace the simple token check with signed, expiring sessions and add rate limiting, validation, audit logs, and a full admin UI before public launch.

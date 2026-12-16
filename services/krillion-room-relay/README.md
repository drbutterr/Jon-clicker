# Krillion room relay

Production: https://jon-arcade-room-relay.tartchair16384.chatgpt.site
Sites project: appgprj_6b22c4191ef881918ba2c3332dbf711a
Published source commit: 71d360847bc96e86797a7d94c20dde4405da3b1a

The owning Sites source checkout is maintained separately. This folder preserves the corresponding service source for review/restoration. It is excluded from the GitHub Pages artifact. The Cloudflare Worker uses its provisioned D1 DB binding and ordered SQLite migration. No external account, API key or third-party public broker is used by players. CORS accepts the Jon Arcade origin and the localhost preview.

Transport is HTTPS polling every 350ms, with authenticated POST delivery, server-assigned per-player tokens (stored hashed), per-room queues, host-only broadcasts, bounded payloads and rate limits. Guests can send only to their host. Names, live typing, answers and scores are visible to joined room participants. Messages expire after two minutes, rooms after two hours; expired rows are cleaned on room creation. Keep the host tab open. Host loss closes the room. Hosting/network outages and networks blocking the site can still prevent play; no claim of universal network availability.

Local tests: node --test tests/relay.test.mjs
Local service: node tests/local-server.mjs (127.0.0.1:4174, in-memory SQLite adapter). Production storage is the private D1 database, not the preview adapter.

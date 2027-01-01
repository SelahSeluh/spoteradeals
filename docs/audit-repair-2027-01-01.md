# Spotera Deals audit repair verification

Branch `fix/spotera-audit-recovery` • 1 January 2027 • Local only • AED 0

## Local results

| Check | Verified outcome |
| --- | --- |
| TypeScript and production build | Passed. Local build only. |
| Automated regression | 213 passed, 0 failed, 0 skipped. Includes synthetic Stripe and Supabase Auth responses. |
| Headless Edge | 24 guest routes at 320, 360, 768 and 1440 CSS pixels, 96 combinations. No document overflow or uncaught page exceptions detected. |
| Browser actions | Intro dismissal, Profile count, password visibility, registration form, recovery form, offline map fallback, location button bounds and zoom followed by immediate navigation passed. |
| PostgreSQL 19 on loopback | 10,000 synthetic accounts, 20,000 initial bookings, 10,000 authenticated HTTP reads at concurrency 100. Zero errors in all four runs. |
| Contention | 50 attempts, 10 available places, 10 confirmed, 40 rejected. 20 redemption attempts yielded one success. 20 cancellations yielded one refund credit. |
| Security | Shared rate quota accepted 5 of 100 attempts. Registration, duplicate email, login, role assignment, cross-origin rejection, cookie attributes, tampering, logout cookie clearing, cross-account cancellation, unauthorized verification, disabled payments, customer redemption denial and merchant isolation passed. |

| Local run | Requests/s | p50 ms | p95 ms | p99 ms |
| --- | ---: | ---: | ---: | ---: |
| Baseline | 417.4 | 210.8 | 382.4 | 667.2 |
| Authentication checks added | 310.3 | 333.2 | 577.6 | 903.6 |
| Final, alongside local verification | 213.8 | 383.5 | 1186.3 | 1366.1 |
| Final repeat, no concurrent verification tasks | 437.7 | 199.6 | 347.4 | 445.6 |

Load mixed /api/auth/me and /api/bookings requests. Results varied with concurrent work on the same machine. The standalone repeat recovered baseline performance. Repeat under controlled conditions before setting production throughput or latency expectations. No benchmark for external provider latency was attempted.

## Scope and controls

No deployment, production data operations, provider configuration changes, paid services or external payment requests. The database runs used new local PostgreSQL 19 clusters with synthetic fixtures. The load script deliberately sets the production namespace inside an isolated database to exercise its row-level policies. It rejects remote URLs and databases other than spotera_load_test. Never point it at an existing service.

The Picnic theme, intro assets, logo and launch behavior were retained. The startup assertion compares SVG content after converting Windows line endings. Browser navigation tests now discover Edge and Chrome on Windows.

## Booking and database behavior

- Signed-in availability checks review up to four older bound reservations for the selected offer and date. Batches rotate. A payment provider response must match the session, booking, currency, amount and environment. A verified expired unpaid session releases the hold only after a transaction rechecks its current state. Open, processing or unverifiable sessions stay reserved. Completed payments still require a successful PaymentIntent with the expected amount. Customers can use Check payment on a bound pending pass. A failed or late setup cannot attach a session after its five-minute hold.
- Recovery is request-driven. There is no scheduled job. If delivery fails and nobody requests a review, capacity can remain reserved. Public GET requests never write data. Signed webhooks remain the primary fulfillment path.
- Remote database URLs retain certificate verification even when URL SSL settings would override the driver's explicit options. Only explicit loopback test connections accept sslmode=disable. The configured Supabase pooler CA is still required. Administrative quote reads now select quotes associated with the 200 displayed requests. The legacy Blob backend still reads its whole document. It is unsuitable for assuming PostgreSQL performance.
- Customer authentication uses the configured account store and session secret independently of owner credentials. Administrator access still requires its own configuration. Business links accept #business-detail/<id> or #business-detail?businessId=<id>. Only approved venues render. Missing venues show a recovery action. Guest history navigation follows the same page guards as initial entry.
- Leaflet zoom and tile fade transitions are disabled and map movement is stopped on unmount. Location and fit controls are 44 pixels. Individual route checks do not certify every nested dialog or translation.

## Repeatable verification

Use Node 24 with the lockfile. Run `npm ci --ignore-scripts`, `npm run lint`, `npm run build` and `npm test`. The browser test needs a local Edge installation and playwright-core on NODE_PATH, installed in a separate temporary directory. Run `node scripts/browser-audit.cjs` after building. The browser harness blocks off-origin requests and service workers, simulates unavailable APIs and checks routes and selected actions. It does not submit live forms.

For database checks, create a fresh, disposable loopback PostgreSQL cluster, create an empty spotera_load_test database, set SPOTERA_LOAD_TEST_ADMIN_URL for that database in the test process only and run `node --import tsx scripts/scale-load-test.ts`. It creates a test role, schema and fixture rows. Stop and discard the test cluster after use. The harness creates no Stripe sessions. Load numbers reflect a local machine, not hosted throughput or a production capacity guarantee.

## External verification before release

1. Use an isolated Supabase project or branch with no customer data. Configure server-only SPOTERA_DATABASE_URL, SPOTERA_COMMERCE_BACKEND=postgres and ADMIN_SESSION_SECRET. Verify schema, grants, RLS policies, the sandbox migration marker, TLS chain, pool limits and /api/health. Confirm databaseReachable, databaseReady and accountsConfigured. Blob, owner credentials and the email delivery service require separate checks. Test recovery delivery, reset expiry, replay and old-session invalidation.
2. For optional Google and Apple access, configure SUPABASE_AUTH_URL as the project origin, SUPABASE_PUBLISHABLE_KEY and SPOTERA_SOCIAL_PROVIDERS=google,apple only after configuring provider credentials and the exact HTTPS /api/auth/social/callback redirect on the allowed preview host. The application exchanges a PKCE code on the server and uses an HttpOnly cookie. Existing local email accounts are never linked implicitly. New users must choose registration and consent. Test both providers, cancellations and account conflicts with test identities. No developer program enrollment or fees were authorized.
3. Use a Stripe sandbox only. Test checkout needs the matching configured account, a test key, webhook signing secret and explicit activation. Validate successful, declined, delayed, duplicate, expired, refunded and disputed events and real browser returns using sandbox data. The optional VIP preview requires VERCEL_ENV=preview, the exact VERCEL_URL hostname and SPOTERA_VIP_TEST_PRICE for an annual AED 199 test price. It verifies the expanded subscription and latest paid invoice on the membership page. Production VIP access is disabled. Recurring production fulfillment, cancellation, refunds, benefits and operational approval remain separate release work.
4. Check populated venue links, online map tiles, real location permission prompts, touch scrolling, Arabic and other translations, physical iOS/Android devices, camera QR redemption and authenticated merchant and administrator workflows in staging. The local browser harness uses guest fixtures. Run a hosted load test only with separate authorization and a cost ceiling.

References: [Supabase PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow), [node-postgres SSL](https://node-postgres.com/features/ssl), [Stripe webhooks](https://docs.stripe.com/webhooks) and [Stripe subscription events](https://docs.stripe.com/billing/subscriptions/webhooks).

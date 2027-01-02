# SpoteraDeals: native release and device testing

## Evidence as of 2 January 2027
- [Previous revision d4f3bf3](https://github.com/SelahSeluh/spoteradeals/actions/runs/53251472283): all five jobs passed. Android API 36 APK and unsigned AAB built. Native iPhone SE (3rd generation)/iOS 18.5, iPhone 17 Pro Max/iOS 26.5 and iPad Pro 13-inch (M5)/iPadOS 26.5 launched successfully, with screenshot and process evidence. The mobile branch remains separate from production. The new revision adds actual native guest interaction tests on a representative Android emulator and two iPhone simulators; check their separate results rather than assuming a launch pass proves all controls work.
- [Firebase Android matrix](https://console.firebase.google.com/project/spoteradeals/testlab/histories/bh.518ca4f1ede7ab4/matrices/8312122930720405020): API 33 162 actions/73 screens; API 35 landscape tablet 144/78; API 36 16K 141/65; API 37 16K 161/91. All marked Passed. API 27 factory WebView 61 showed syntax errors despite the Passed badge. The subsequent native build includes an offline update/recovery screen; an unsupported system engine cannot be certified as full app support.
- Previous revision: 264 software tests passed, zero failed; the one skipped isolated PostgreSQL race test passed separately. All 48 responsive/30 QR browser checks passed. Native logout/checkout/QR sharing regressions are added in this revision. Actual camera input in browser tests is simulated.
- Supabase active healthy, 12/12 Spotera tables have RLS, no security advisor findings. Production had two nonempty booking references and two distinct values. Unique booking/reference/payment indexes are present. 18 informational unused-index findings are not a reason to remove indexes before representative traffic.
- Vercel production ready. Recent log shows AI Gateway credit error; Help mode falls back without promising AI service. Payments are not configured. Do not enable paid services without approval.

## QR contract
New paid references use 144 random bits and retain the exact case-sensitive token. The new QR payload is a first-party HTTPS link with the reference in a fragment, which ordinary device cameras can open. The landing page locally displays/copies a reference; it never redeems, requests account information, or asserts payment. The merchant scanner accepts both legacy raw codes and first-party links, verifies the exact token server-side, requires assigned merchant/admin, and stops camera after one result. Database-backed serializable transactions and unique indexes enforce concurrency and uniqueness.
**Coordinated release required:** deploy the web voucher landing page and updated merchant scanner before distributing a native build with link-format QR codes. Until then use the previous raw-code build for live interoperability. No store submission before both ends are verified.
The automated 100,000 reference sample is a uniqueness test, not concurrent production traffic. The isolated Postgres 17 service test races 32 scans of one ticket and 64 distinct tickets without production data. Treat execution results, not test definitions, as evidence.

## Native fixes and test scope
- Logout now sends valid JSON through the native API bridge. Offline/failed logout intent persists and blocks stale session restoration until the server cookie can be cleared. New sign-in waits for pending sign-out.
- External-browser checkout is remembered per account and verified by the server when the native app resumes. Never infer payment success from a link or local storage. No live charge is made by QA.
- All active ticket renderers share the same high-contrast QR symbol; legacy ticket routes must verify paid status. Offer and voucher sharing use official HTTPS links instead of localhost. Clipboard errors do not report false success.
- Android native interaction workflow tests guest navigation and production API responses, then attempts a strictly disposable synthetic customer login/sign-out/relaunch and deletes that test account. It does not use real customer credentials or create bookings/payments. Native authentication evidence is limited to tests that actually pass. iOS interaction flow uses guest access only; physical optical camera and signed iOS real-device tests remain required.

## Setup
Use Node.js 22+ and run `npm ci`.
- Android: `npm run mobile:init:android`, then `npm run mobile:build`, `npm run mobile:android`.
- iOS: `npm run mobile:init:ios`, then `npm run mobile:build`, `npm run mobile:ios`.
- Review native signing, project identifiers, requested permissions and store disclosures. Unsigned simulator / AAB archives are not store-ready uploads.

## Device and release gates
- Test newest and oldest supported iPhone/iPad OS and representative compact/large devices; Android physical Pixel, Samsung, foldable, low-memory tablet, Huawei/Xiaomi/Oppo/Vivo and other market devices. Device-brand coverage requires actual access. Android-compatible Huawei builds require a modern WebView; native HarmonyOS is a separate app target, and compatible modern browser access is the fallback. Desktop uses modern web browser, camera/photo/manual verification.
- Firebase Robo is useful for crashes and navigation, not payment or physical optical QR validation. Use physical devices across front/rear cameras, displays, glare/dim conditions, camera permissions, no-GMS and low-memory environments. Re-test the final APK within free quota after reset.
- Verify actual native production login, booking API, test-mode payment/webhook, cancellation, refunds, replay and no unpaid booking issuance. Do not create real paid bookings for QA.
- Test consent, privacy, account deletion, checkout handoff/deep links and store-specific requirements. Complete company/developer verification, signing and submit review only after mandatory gates pass.
- Load testing must be staged on representative infrastructure with an approved budget. Free tiers are not certified for 100,000 concurrent users. Avoid stressing live customers or production database.

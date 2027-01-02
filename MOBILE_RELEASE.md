# SpoteraDeals: native release and device testing

## Evidence as of 2 January 2027
- Mobile branch is separate from production. Android API 36 debug APK and unsigned AAB built; iOS simulator app compiled and launched on iPhone 17 Pro. The image and process evidence is in [GitHub Actions](https://github.com/SelahSeluh/spoteradeals/actions/runs/53248624069/artifacts/18446666808). iPad simulator boot exceeded the original shared 15-minute timeout, not a demonstrated application crash. Independent simulator jobs now cover the oldest available compact iPhone, large iPhone and iPad, with individual 25-minute launch limits. Actual models/runtimes are recorded in each artifact.
- [Firebase Android matrix](https://console.firebase.google.com/project/spoteradeals/testlab/histories/bh.518ca4f1ede7ab4/matrices/8312122930720405020): API 33 162 actions/73 screens; API 35 landscape tablet 144/78; API 36 16K 141/65; API 37 16K 161/91. All marked Passed. API 27 factory WebView 61 showed syntax errors despite the Passed badge. The subsequent native build includes an offline update/recovery screen; an unsupported system engine cannot be certified as full app support.
- 262 software tests and 48 responsive/30 QR layout tests on the preceding revision; check the latest workflow for updated numbers. Actual camera input in browser tests is simulated.
- Supabase active healthy, 12/12 Spotera tables have RLS, no security advisor findings. Production had two nonempty booking references and two distinct values. Unique booking/reference/payment indexes are present. 18 informational unused-index findings are not a reason to remove indexes before representative traffic.
- Vercel production ready. Recent log shows AI Gateway credit error; Help mode falls back without promising AI service. Payments are not configured. Do not enable paid services without approval.

## QR contract
New paid references use 144 random bits and retain the exact case-sensitive token. The new QR payload is a first-party HTTPS link with the reference in a fragment, which ordinary device cameras can open. The landing page locally displays/copies a reference; it never redeems, requests account information, or asserts payment. The merchant scanner accepts both legacy raw codes and first-party links, verifies the exact token server-side, requires assigned merchant/admin, and stops camera after one result. Database-backed serializable transactions and unique indexes enforce concurrency and uniqueness.
**Coordinated release required:** deploy the web voucher landing page and updated merchant scanner before distributing a native build with link-format QR codes. Until then use the previous raw-code build for live interoperability. No store submission before both ends are verified.
The automated 100,000 reference sample is a uniqueness test, not concurrent production traffic. The isolated Postgres 17 service test races 32 scans of one ticket and 64 distinct tickets without production data. Treat execution results, not test definitions, as evidence.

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

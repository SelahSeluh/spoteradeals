# SpoteraDeals: Android, iOS and Firebase device testing

## Current status
Native app tooling is configured on this branch. **No native app has been compiled, installed, signed, tested in Firebase, or submitted to stores.** The existing Vercel website is not modified by this branch.

## Setup
Use Node.js 22+ and run `npm install`.
- Android (Android Studio): `npm run mobile:init:android` (first time), then `npm run mobile:build`, `npm run mobile:android`.
- iOS (macOS, Xcode and CocoaPods): `npm run mobile:init:ios` (first time), then `npm run mobile:build`, `npm run mobile:ios`.
- Commit generated native project directories after reviewing build settings, identifiers, signing and permissions.

## Firebase Test Lab: real/virtual device testing
Firebase Test Lab is **not** a built-in Capacitor test. It is a separate Google service and needs a Firebase project with billing/quotas configured as applicable.
1. Create or select a Firebase project and enable Test Lab; install Google Cloud CLI and authenticate securely.
2. Build a debug Android APK using Android Studio or `cd android && ./gradlew assembleDebug` (after native initialization).
3. Run a smoke test on a selected Android device:
   ```bash
   gcloud firebase test android run --type robo --app android/app/build/outputs/apk/debug/app-debug.apk --device model=MediumPhone.arm,version=34,locale=en,orientation=portrait
   ```
   Device models/versions must be checked against current Test Lab availability; use `gcloud firebase test android models list`.
4. Review video, screenshots, crashes, logs and test results in Firebase Console. Robo tests do not verify payments, refunds, merchant settlement or QR redemption end-to-end.
5. For iOS, build a signed test app with Xcode and use Firebase Test Lab XCTest with a test bundle; it is not equivalent to an Android Robo test.

## Required manual QA before store submission
- Intro/skip, guest/sign-in/sign-up, logout, password reset, Arabic RTL and English, mobile safe areas, keyboard, navigation/back.
- Search/explore/map, permissions, business detail, photos, filters, wallet, loyalty, merchant tools and QR scan.
- Test payment only in sandbox; verify webhook confirmation, failure, cancellations, refunds, replay protection and no unpaid booking issuance.
- Validate deep links, browser-based checkout and return-to-app behavior. Native WebViews can block some OAuth/payment flows.
- Verify server-side production database, authorization policies, privacy/account deletion and accessibility.
- Run release builds on real iPhone and Android devices; verify performance and offline/error handling.
- Provide screenshots, store privacy disclosures, content ratings, support and privacy URLs, review credentials, and compliant native value beyond a website wrapper.
- Use an organization-owned developer account when incorporation and verification are complete.

## Budget
Keep Firebase device testing opt-in: Firebase Test Lab may incur charges and should not be enabled or run without budget approval. No Firebase project or billing has been created by these changes.

# Store release checklist

Last reviewed against the official Apple, Google Play, and Expo requirements on August 20, 2026.

RepDay is a local-first health-and-fitness app. It has no online account, backend, advertising, analytics, tracking, or automatic cloud sync. Store declarations must be rechecked if the shipping build changes.

## Build facts already configured

- App version: `1.0.0`
- iOS bundle ID: `com.fazelistudio.repday`
- Android application ID: `com.fazelistudio.repday`
- Initial iOS build number: `1`
- Initial Android version code: `1`
- EAS production builds use remote automatic build-number increments.
- Expo SDK 57 targets Android 16 / API 36, uses React Native 0.86, and supports iOS 16.4 or newer.
- iOS supports iPhone only for the first release. Enable iPad only after full iPad testing and screenshots.
- Android automatic app-data backup is disabled because RepDay stores body and fitness information locally.
- Broad storage and overlay permissions are explicitly removed from the Android manifest. Backup import/export uses the system document picker and share sheet.
- Apple non-exempt encryption is set to `false`; RepDay uses only operating-system HTTPS handling for its public links.
- Apple privacy-manifest reasons used by React Native and Expo modules are declared. Tracking is `false` and collected data types are empty.
- Optional workout reminders use scheduled local notifications only. RepDay does not register a push token or use an Expo, Apple, or Google push server. Permission is requested after an in-app explanation and reminders can be disabled in Settings.
- The native launch screen is a short, theme-aware loading surface. It does not force a delay, advertise, or display third-party photography.
- Google Play listing assets are prepared at `assets/store/play-icon-512.png` and `assets/store/feature-graphic-1024x500.png`.

Do not change either application identifier after the first store record or uploaded build. Every later upload must have a higher build number/version code.

## Public URLs

- Privacy policy: <https://siavash-fazeli.github.io/repday-site/privacy/?lang=en>
- Support and local-data deletion instructions: <https://siavash-fazeli.github.io/repday-site/support/?lang=en>

Verify both URLs over HTTPS immediately before submission. They must stay public and must match the shipping app.

## Google Play Console

1. Create a new app in Play Console as an app, not a game. Choose free unless a paid launch is deliberately planned.
2. Use `RepDay` as the app name and the copy in `docs/STORE_METADATA.md`. Upload real screenshots from the final release build and the prepared Play icon and feature graphic from `assets/store/`. Store-listing imagery must be suitable for a general audience.
3. Add the privacy-policy URL above. Use the support page and support email for contact details.
4. App access: select that all functionality is available without special access or sign-in.
5. Ads: select **No, the app does not contain ads**.
6. Target audience: select **18 and over**. RepDay is not designed for children; do not opt into the Families program.
7. Content rating: answer from the final build. RepDay has no violence, gambling, sexual content, user-generated content, or controlled-substance content.
8. Data safety: select **No data collected** and **No data shared**. Data processed only on the device is not collected for this form. User-initiated backup sharing is not automatic developer collection. Reassess this answer before adding analytics, crash reporting, a backend, cloud sync, authentication, or ads.
9. Health apps declaration: select **Health and fitness > Activity and Fitness** because RepDay records workouts, body measurements, weight, and estimated body composition. Do not select Medical Device Apps; RepDay is not a medical device and makes no diagnosis or treatment claim.
10. Add the public privacy policy to the Health apps declaration and keep the in-app health disclaimer visible.
11. Upload a signed Android App Bundle (`.aab`) to internal testing first. The EAS submit profile deliberately creates a draft instead of publishing automatically.
12. If the Google developer account is a personal account created after November 13, 2023, run a closed test with at least 12 opted-in testers for 14 continuous days, then apply for production access. Internal testing does not replace this requirement.
13. Review the pre-launch report, Android vitals, device compatibility, and policy status before promoting the release.

## App Store Connect

1. After Apple Developer enrollment becomes active, register the bundle ID and create the App Store Connect app using `com.fazelistudio.repday`.
2. Primary category: **Health & Fitness**. Do not mark the app as Made for Kids.
3. Add the privacy-policy and support URLs above and the listing copy in `docs/STORE_METADATA.md`.
4. App Privacy: select **No, we do not collect data from this app**. Information processed only on the device is not Apple “collected” data. Reassess this answer if any SDK or service later transmits user or device data.
5. Regulated Medical Device declaration: select **No**. RepDay only provides a general-fitness estimate and clearly states that it is not medical advice, diagnosis, or treatment.
6. Export compliance: the build declares that it uses no non-exempt encryption. If encryption behavior changes, reassess before upload.
7. Age rating: answer from the final build. Current app content has none of the listed violence, sexual, gambling, drug, or unrestricted-web-access characteristics and should receive Apple’s resulting general rating.
8. Content rights: confirm that all icons, screenshots, text, and other assets are owned or properly licensed. Do not use the removed fitness photograph in the binary or store listing unless documented commercial rights are available.
9. Digital Services Act: complete the trader/non-trader self-assessment before EU distribution. If acting as a trader, Apple requires verifiable address, phone, and email details and displays the required contact information in the EU. This is an account/legal decision, not an app setting.
10. Upload the first build to TestFlight, complete internal testing, then use the review notes in `docs/STORE_METADATA.md`.
11. Supply one to ten real iPhone screenshots with no transparency. The current release does not claim iPad support, so iPad screenshots are not required.
12. Confirm agreements, tax/banking status if applicable, availability, price, copyright, review contact, and release method before submitting for review.

## Account and data deletion

RepDay does not create an online account. Local RepDay profiles are not login accounts, so the store rules for deleting server-side accounts do not apply. Users can delete a profile and its complete local history in the app, reset workout/body history separately, clear app storage, or uninstall. The public support page explains these options.

If authentication or server-side accounts are added later, implement in-app account deletion and the required public web deletion route before shipping that update.

## Final release gate

- Test a production/preview build on at least one recent and one older supported Android device and on a physical iPhone.
- Test first launch, onboarding, every tab, native date pickers, settings, the 22:00 local reminder opt-in/out flow, reminder suppression after logging a workout, all destructive confirmations, backup export/import, language switching, light/dark mode, offline operation, and external privacy/support links.
- Capture store screenshots only from the final release candidate with realistic non-sensitive sample data.
- Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `npx expo install --check`, and a production export/build.
- Recheck the public policy, SDK data practices, permissions, store declarations, target API, and current review rules on the submission date.

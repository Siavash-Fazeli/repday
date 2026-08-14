# Store release checklist

RepDay currently has no online account, backend, advertising, analytics, or automatic cloud sync. Confirm these statements again before every release; store declarations must match the exact shipping build.

## Required before publishing

- Developer contact information has been added to `docs/PRIVACY_POLICY.md`.
- Enable GitHub Pages for `Siavash-Fazeli/repday-site` from the `main` branch and `/(root)`, then verify the public privacy and support URLs return successfully over HTTPS.
- Add that URL to App Store Connect and Google Play Console, and keep the in-app Privacy & Data screen available.
- Complete App Store Connect's App Privacy questions based on the final build.
- Complete Google Play's Data safety form, including the declaration even when no data is collected or shared.
- Complete Google Play's Health apps declaration because RepDay tracks workout and body measurements.
- Describe the body-fat result as an estimate for general fitness tracking, not medical advice.

## Account deletion

No store account-deletion flow is needed while RepDay does not let users create an online account. Local RepDay profiles are not login accounts. If authentication or server-side accounts are added later, implement in-app account deletion and the store-required web deletion path before release.

## Re-check if the app changes

Review the policy and store disclosures before adding crash reporting, analytics, advertising, cloud backup, authentication, subscriptions, remote APIs, or any SDK that sends device or user data off-device.

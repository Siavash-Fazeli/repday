# RepDay iPhone Testing and TestFlight

RepDay uses Expo SDK 57 and requires iOS 16.4 or newer. The simplest realistic iPhone test is a production-signed TestFlight build. TestFlight does not publish the app on the App Store; only invited testers can install it.

## Before starting

1. On the iPhone, open **Settings > General > About > iOS Version** and confirm iOS 16.4 or newer.
2. Confirm the Apple Developer Program membership is active.
3. Create a free Expo account at <https://expo.dev/signup> if needed.
4. Open PowerShell in `C:\Users\siafa\workspace\repday`.
5. Never send an Apple or Expo password, two-factor code, recovery key, certificate, or API key to another person.

## Sign in to Expo

Run:

```powershell
npx eas-cli@latest login
```

Enter the Expo username or email and password in the terminal. Verify the session:

```powershell
npx eas-cli@latest whoami
```

If Windows says `npx` is not recognized, close and reopen VS Code after installing Node.js. As a fallback, use `pnpm dlx eas-cli@latest login` and `pnpm dlx eas-cli@latest whoami`.

## Build and send RepDay to TestFlight

From the project folder, run:

```powershell
npx eas-cli@latest build --platform ios --profile production --auto-submit
```

The wizard performs the EAS project setup, iOS signing, production build, and TestFlight upload. Use these answers when prompted:

- Expo project: create or link the project named `repday`.
- Bundle identifier: keep `com.fazelistudio.repday` exactly.
- Apple team: select the active Apple Developer team for Siavash Fazeli.
- Encryption: RepDay does not use proprietary or non-exempt encryption; it only uses standard operating-system networking.
- Distribution certificate and provisioning profile: allow EAS to create or reuse them.
- App Store Connect API key: allow EAS to create or reuse it.
- Apple sign-in: use the Apple ID that owns the developer membership and enter the two-factor code only in the official prompt.

Do not close the terminal while the build or upload is running. The command prints links to the EAS build and App Store Connect status pages.

Do not use the separate `npx testflight` wrapper on Windows. Version 1.0.4 can fail with `spawn npx ENOENT` even when `npx` itself is installed correctly. If the one-step command above cannot submit after a successful build, run these two commands instead:

```powershell
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios --latest
```

## Install on the iPhone

1. Install Apple's **TestFlight** app from the App Store.
2. Sign in with the Apple ID that belongs to the App Store Connect team.
3. Wait for Apple to process the uploaded build, normally about 10 to 15 minutes.
4. Open TestFlight, select **RepDay**, and tap **Install**.
5. Test first launch, profile creation, workout marking, progress, measurements, backup export/import, all languages, light/dark mode, Privacy, and Support.

## Important distinctions

- A TestFlight upload is private testing, not a public App Store release.
- The build includes the code present when the EAS build starts. Later code changes require another TestFlight build.
- The build number is automatically incremented by the production EAS profile.
- Public release still requires App Store metadata, screenshots, privacy answers, age rating, review notes, and an explicit App Review submission in App Store Connect.

# RepDay

RepDay is a local-first iOS and Android app for workout consistency and body-measurement tracking. It deliberately does not log exercises, sets, repetitions, or lifted weight. Marking a workout is designed to take seconds: open the calendar, choose a day, and select Strength, Cardio, or Strength + Cardio.

All data is stored on the device. RepDay has no backend, remote database, account system, advertising, or analytics service.

## Tech stack

- React Native and Expo SDK 54 (physical-device Expo Go compatible)
- TypeScript in strict mode
- Expo Router for file-based navigation
- `expo-sqlite` for persistent local data
- React Context for the selected local profile
- `react-native-svg` for lightweight trend charts
- Vitest for pure business-logic tests

## Features

- Up to five separate local profiles, with remembered profile selection
- Monday-first monthly calendar with past-date editing and future-date protection
- Strength, Cardio, and Strength + Cardio workout days
- Weekly, monthly, and yearly statistics with goal overachievement
- Scrollable yearly consistency heatmap
- Historical weight, waist, neck, hip, and estimated body-fat measurements
- U.S. Navy circumference estimate for male and female profiles
- Weight, waist, body-fat, and optional hip trends
- Transactional, versioned JSON backup and restore
- Workout-only, body-only, and full-history resets that keep the profile
- Profile deletion with foreign-key cascading
- System light/dark appearance, safe-area-aware navigation, haptics, labels, and touch targets
- Device-language detection and an in-app language selector for 16 left-to-right languages
- Gregorian date display in every supported language
- In-app privacy, local-data deletion, and health-disclaimer information

## Project architecture

```text
app/                         Expo Router routes and navigation layouts
src/components/              Reusable presentation components
src/database/                Migrations and repository/data-access layer
src/features/body/           Body-fat math, validation, charts
src/features/calendar/       Calendar interaction UI
src/features/profiles/       Profile context, form, validation
src/features/progress/       Statistics, goals, yearly heatmap
src/features/settings/       Backup schema, validation, device I/O
src/features/workouts/       Shared workout presentation
src/i18n/                    Language detection, catalogs, and preferences
src/theme/                   Light/dark tokens
src/types/                   Domain models
src/utils/                   Local calendar-date and ID utilities
```

Routes contain screen composition and interaction state. SQL lives in repositories, schema changes live in migrations, and calculations live in pure feature modules.

## Install and run

Node.js 20.19 or newer is required by Expo SDK 54. Install a current Node.js LTS release for normal local development.

```bash
pnpm install
pnpm start
```

From the Expo terminal, scan the QR code with Expo Go or press the platform shortcut. Direct commands are also available:

```bash
pnpm android
pnpm ios
```

Keep the Android phone and laptop on the same Wi-Fi network, install Expo Go from Google Play, and scan the displayed QR code from Expo Go. If the local network blocks device-to-laptop traffic, use:

```bash
pnpm start --tunnel
```

The iOS simulator command requires macOS with Xcode. Android requires an Android emulator/SDK or a connected device. A development build can be created later if store distribution is needed; every dependency used by this MVP is supported by Expo Go.

## Local database

`SQLiteProvider` opens `repday.db` and runs incremental initialization from `src/database/migrations.ts`. Foreign keys are enabled before use.

Main entities:

- `profiles`: name, sex, metric height, weekly goal, timestamps
- `workout_entries`: profile, local `YYYY-MM-DD` date, workout type, timestamps; unique on `(profile_id, date)`
- `body_measurements`: profile, local date, optional weight, waist, neck, optional hips, stored estimate, timestamps
- `application_settings`: key/value metadata, currently used for the last selected profile

Profile deletion cascades to related workout and measurement rows. Data reset operations delete only the selected historical rows and keep the profile. Workout dates are plain local calendar keys rather than UTC timestamps, preventing timezone conversion from moving a workout to another day.

## Backup and restore

Export builds a JSON document with `version: 1`, an export timestamp, every profile, all related workouts and measurements, and the selected-profile setting. The native share sheet can save it to Files, iCloud Drive, Google Drive, or another installed provider.

Import uses the native document picker, parses and validates the backup version and records, verifies profile relationships, asks for destructive confirmation, then replaces the database inside one SQLite transaction. A parse, validation, constraint, or insertion failure rolls back the restore instead of leaving partial data.

## Quality commands

```bash
pnpm typecheck
pnpm lint
pnpm test
```

Tests cover the male/female body-fat formula, invalid circumference inputs, workout/category counting, combined workout behavior, weekly-goal percentages above 100%, Monday week boundaries, leap dates, monthly/yearly calculations, the five-profile maximum, and backup validation.

## Body-fat estimate

The calculation uses the U.S. Navy circumference method and converts the metric UI values to inches for the published equations. Male profiles use height, waist/abdomen, and neck. Female profiles also require hips. The result is clearly presented as an estimate, not a diagnosis.

## Store release preparation

The app includes an in-app Privacy & Data screen and links to the public [privacy policy](https://siavash-fazeli.github.io/repday-site/privacy/) and [support page](https://siavash-fazeli.github.io/repday-site/support/). GitHub Pages must be enabled for those URLs before a store build is submitted. Complete the App Store privacy, Google Play Data safety, and Google Play Health apps declarations listed in `docs/STORE_RELEASE_CHECKLIST.md`.

# RepDay

RepDay is a local-first iOS and Android app for workout consistency and body-measurement tracking. It deliberately does not log exercises, sets, repetitions, or lifted weight. Marking a workout is designed to take seconds: open the calendar, choose a day, and select Strength, Cardio, or Strength + Cardio.

All data is stored on the device. RepDay has no backend, remote database, account system, advertising, or analytics service.

## Tech stack

- React Native 0.86 and Expo SDK 57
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

Node.js 22.13 or newer is required by Expo SDK 57. Install a current Node.js LTS release for normal local development.

```bash
pnpm install
pnpm start
```

From the Expo terminal, press the platform shortcut or use the direct commands below:

```bash
pnpm android
pnpm ios
```

For Android development, keep the phone and laptop on the same Wi-Fi network and use a compatible Expo Go or development build. If the local network blocks device-to-laptop traffic, use:

```bash
pnpm start --tunnel
```

The iOS simulator command requires macOS with Xcode. For a physical iPhone, use the TestFlight workflow in `docs/IOS_TESTING.md`; the public Expo Go app can lag behind a newly released SDK and is not the production testing environment for this project.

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

The app includes an in-app Privacy & Data screen and links to the English versions of the live public [privacy policy](https://siavash-fazeli.github.io/repday-site/privacy/?lang=en) and [support page](https://siavash-fazeli.github.io/repday-site/support/?lang=en). Store-safe identifiers, build versioning, Android permission exclusions, Android backup protection, Apple export-compliance metadata, Apple privacy-manifest reasons, and EAS preview/production profiles are configured.

Before submitting a binary, follow the portal steps and declaration answers in `docs/STORE_RELEASE_CHECKLIST.md`. Prepared English and Turkish listing copy and review notes are in `docs/STORE_METADATA.md`. Beginner-friendly iPhone and TestFlight steps are in `docs/IOS_TESTING.md`.

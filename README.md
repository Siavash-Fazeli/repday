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
- `expo-notifications` for on-device workout reminders; no push service or token registration
- `@expo/ui` for native date pickers
- Vitest for pure business-logic tests

## Features

- Up to five separate local profiles, with remembered profile selection
- Monday-first monthly calendar with past-date editing and future-date protection
- Strength, Cardio, and Strength + Cardio workout days
- Previous/current week, month, and year navigation with full-period goals and current pace kept separate
- Activity charts, goal dials, and a category-coloured yearly consistency heatmap with visible navigation
- Historical weight, waist, neck, hip, and estimated body-fat measurements
- U.S. Navy circumference estimate for male and female profiles
- Weight, waist, body-fat, and optional hip trends
- Native calendar pickers for measurement dates
- Optional local 22:00 workout reminders, skipped when the selected profile already has a workout for that day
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
pnpm dev
```

Open the installed **RepDay Dev** client on the phone and connect to the development server. JavaScript, TypeScript, styles, translations, and business-logic changes then use Fast Refresh without a new native build. Rebuild the development client only after changing the Expo SDK, native packages, config plugins, icons, or other native configuration. See `docs/IOS_TESTING.md` for the one-time iPhone setup.

The standard Expo entry point and platform shortcuts remain available when a compatible runtime is installed:

```bash
pnpm start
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

- `profiles`: name, sex, metric height, current weekly goal, tracking start date, timestamps
- `weekly_goal_history`: dated goal changes used to calculate historical periods without rewriting the past
- `workout_entries`: profile, local `YYYY-MM-DD` date, workout type, timestamps; unique on `(profile_id, date)`
- `body_measurements`: profile, local date, optional weight, waist, neck, optional hips, stored estimate, timestamps
- `application_settings`: key/value metadata for the selected profile, language preference, and local-reminder choices

Profile deletion cascades to related workout and measurement rows. Data reset operations delete only the selected historical rows and keep the profile. Workout dates are plain local calendar keys rather than UTC timestamps, preventing timezone conversion from moving a workout to another day.

## Backup and restore

Export builds a JSON document with `version: 2`, an export timestamp, every profile, goal history, all related workouts and measurements, and the selected-profile setting. Version 1 backups remain importable. The native share sheet can save the file to Files, iCloud Drive, Google Drive, or another installed provider.

Import uses the native document picker, parses and validates the backup version and records, verifies profile relationships and goal-history invariants, asks for destructive confirmation, then replaces profile data inside one SQLite transaction. A parse, validation, constraint, or insertion failure rolls back the restore instead of leaving partial data. Device-level language and reminder preferences are deliberately preserved.

## Quality commands

```bash
pnpm typecheck
pnpm lint
pnpm test
```

Tests cover body-fat calculations and validation, workout/category counting, historical goal changes, partial and completed periods, Monday week boundaries, leap dates, activity-chart and yearly-heatmap models, reminder scheduling, the five-profile maximum, database migration/repository behavior, legal links, store configuration, and backup validation/restore behavior.

## Body-fat estimate

The calculation uses the U.S. Navy circumference method and converts the metric UI values to inches for the published equations. Male profiles use height, waist/abdomen, and neck. Female profiles also require hips. The result is clearly presented as an estimate, not a diagnosis.

## Store release preparation

The app includes an in-app Privacy & Data screen and links to the English versions of the live public [privacy policy](https://siavash-fazeli.github.io/repday-site/privacy/?lang=en) and [support page](https://siavash-fazeli.github.io/repday-site/support/?lang=en). Store-safe identifiers, build versioning, Android permission exclusions, Android backup protection, Apple export-compliance metadata, Apple privacy-manifest reasons, and EAS preview/production profiles are configured.

Before submitting a binary, follow the portal steps and declaration answers in `docs/STORE_RELEASE_CHECKLIST.md`. Prepared English and Turkish listing copy and review notes are in `docs/STORE_METADATA.md`. Beginner-friendly iPhone and TestFlight steps are in `docs/IOS_TESTING.md`.

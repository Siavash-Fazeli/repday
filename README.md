# RepDay

RepDay is a local-first iOS and Android app for strength training, cardio, workout consistency and body-measurement tracking. Quickly mark a day on the calendar or record detailed sets, repetitions, weights, cardio duration and distance in the Training tab.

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

- Searchable library of 96 bundled exercises plus profile-specific custom exercises
- Combined muscle group, equipment, strength/cardio and favorite filters in the library and exercise picker
- Profile-specific favorites and optional muscle/equipment tags for custom exercises
- Edit custom exercise names, technique notes and tags from their detail pages while retaining performance history
- Offline exercise detail pages with technique steps, equipment, cues, latest performance and highest recorded weight
- Offline two-angle 3D animations for all 96 built-in exercises
- An external technique video for every built-in exercise
- Per-exercise progress charts for weight, volume, repetitions, cardio duration and distance, with 30/90-day and all-time views
- Offline cardio pace/speed previews, saved summaries and progress charts, including 500 m rowing and 100 m swimming pace
- Reusable, editable programs with ordered strength and cardio exercises and per-set targets
- Duplicate strength, cardio or mixed programs into independent routines with a chosen name
- Create a reusable program from a saved workout, previewing its targets and leaving historical effort, notes and unfinished edits out of the new routine
- Repeat a past workout today as unchecked local targets, preserving an existing draft or saved workout for the destination date
- Recurring weekly plans with a program, rest or open day, and a Today’s plan card that resumes existing work safely
- Daily training logs with completed-set checkboxes, previous-workout values, notes, editing and deletion
- Live workout completion, an expandable exercise checklist and a save preview of valid checked sets, volume and cardio totals
- Select from five previous performances and copy individual or unfinished sets with immediate undo, preserving completed work and the current set count
- Optional strength-set RPE scores, offline rating help and an average RPE chart alongside weight and repetitions
- Automatic local workout drafts, resume cards and safe discard without changing completed history
- Offline rest timer with presets, pause/resume, extensions and optional automatic start after a set
- Program targets remain separate from completed work; only checked sets/cardio enter history
- Strength volume and cardio totals, with automatic calendar categories and one workout day per date
- Searchable workout history with 7/30/90-day period navigation, exact workout-type filters and complete period totals; missing cardio distance stays distinct from zero
- New training screens and guides in Turkish and English; other app languages currently use English for new training copy

- Up to five separate local profiles, with remembered profile selection
- Monday-first monthly calendar with past-date editing and future-date protection
- Strength, Cardio, and Strength + Cardio workout days
- Previous/current week, month, and year navigation with full-period goals and current pace kept separate
- Up to 30 vacation days per profile per calendar year, with editable date ranges and adjusted workout goals and progress
- Activity charts, goal dials, and a category-coloured yearly consistency heatmap with visible navigation
- Historical weight, waist, neck, hip, and estimated body-fat measurements
- U.S. Navy circumference estimate for male and female profiles
- Weight, waist, body-fat, and optional hip trends
- Native calendar pickers for measurement dates
- Optional local 22:00 workout reminders, skipped on the selected profile's vacation days and days with a workout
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
src/features/training/       Exercise guides, programs, workout editing, history and validation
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

Open the installed **RepDay Dev** client on the phone and connect to the development server. JavaScript, TypeScript, styles, translations, and business-logic changes then use Fast Refresh without a new native build. Rebuild the development client only after changing the Expo SDK, native packages, config plugins, icons, or other native configuration. See [docs/IOS_TESTING.md](https://github.com/Siavash-Fazeli/repday/blob/main/docs/IOS_TESTING.md) for the one-time iPhone setup.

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

The iOS simulator command requires macOS with Xcode. For a physical iPhone, use the TestFlight workflow in [docs/IOS_TESTING.md](https://github.com/Siavash-Fazeli/repday/blob/main/docs/IOS_TESTING.md); the public Expo Go app can lag behind a newly released SDK and is not the production testing environment for this project.

The local web preview config includes SQLite WASM assets and cross-origin isolation headers. This is a development preview; the offline product remains the installed iOS/Android app. See [docs/TRAINING.md](https://github.com/Siavash-Fazeli/repday/blob/main/docs/TRAINING.md) for the new flows and device acceptance checks.

## Local database

`SQLiteProvider` opens `repday.db` and runs incremental initialization from `src/database/migrations.ts`. Foreign keys are enabled before use.

Main entities:

- `profiles`: name, sex, metric height, current weekly goal, tracking start date, timestamps
- `weekly_goal_history`: dated goal changes used to calculate historical periods without rewriting the past
- `workout_entries`: profile, local `YYYY-MM-DD` date, workout type, timestamps; unique on `(profile_id, date)`
- `body_measurements`: profile, local date, optional weight, waist, neck, optional hips, stored estimate, timestamps
- `application_settings`: key/value metadata for the selected profile, language preference, and local-reminder choices
- `training_exercises`: profile-owned custom exercises and optional technique notes
- `training_programs`: profile-owned reusable routines with ordered target items stored as validated JSON
- `training_sessions`: one detailed log per workout entry, with snapshots of exercises and actual sets/cardio
- `workout_drafts`: unfinished input and rest state, unique per profile/date, separate from completed history

Database version 3 adds training tables without changing existing history; version 4 adds profile/date-scoped workout drafts; version 5 adds optional custom exercise tags and profile-specific favorites; version 6 adds recurring weekly plans. Detailed logs cascade when a calendar entry is deleted. Workout resets clear logs and drafts but keep exercise definitions, favorites, programs and weekly plans; deleting the profile removes all of them. Program edits do not rewrite historical logs. Exercise IDs and kinds are validated against the profile library on write and import. Exercise guides bundle text and illustrations, and technique videos open on their providers’ sites.

Workout drafts save automatically and can be resumed from Training. Finalizing a workout removes its draft atomically; discarding a draft preserves previously saved history. Drafts and rest timers are local working data excluded from exported backups. The rest timer supports presets, pause/resume, extensions and optional automatic start after a strength set. It stores a deadline to remain accurate across backgrounding; it does not send a background alarm.

Exercise charts use completed, saved sessions only. Weight means the heaviest recorded set in that session; volume is the sum of entered kg × reps; total reps supports bodyweight exercises. Optional RPE scores accept 1–10 in half-point steps. The average RPE chart includes only rated sets and uses a fixed 0–10 axis; unrated workouts are omitted. RPE is never copied to a new set or program target. Cardio charts show duration or recorded distance, excluding missing distances. Charts use actual calendar spacing, show up to the latest 40 points in the selected period, and provide accessible previous/next controls with exact values.

Weekly plans assign a program or an explicit rest day to each weekday, with unassigned days left open. Each choice is saved after confirmation and repeats until changed. The Today’s plan card opens an existing draft or completed session before considering a program template. Plans do not record completed workouts, alter goals or measure adherence. Deleting a program clears only its assignments, preserving logs and drafts. The plan uses the device’s local weekday and refreshes on focus/foreground and while the screen stays open.

Profile deletion cascades to related workout and measurement rows. Data reset operations delete only the selected historical rows and keep the profile. Workout dates are plain local calendar keys rather than UTC timestamps, preventing timezone conversion from moving a workout to another day.

## Backup and restore

Export builds a JSON document with `version: 7`, an export timestamp, every profile, goal history, workouts, measurements, custom exercises with tags, favorites, programs, weekly plans, detailed logs (including optional RPE), vacation dates, and the selected-profile setting. Versions 1–6 remain importable. Each older format receives empty collections for features it did not store. Sets without an RPE score stay unrated. The native share sheet can save the file to Files, iCloud Drive, Google Drive, or another installed provider.

Import uses the native document picker, parses and validates the backup version and records, verifies profile relationships and goal-history invariants, asks for destructive confirmation, then replaces profile data inside one SQLite transaction. A parse, validation, constraint, or insertion failure rolls back the restore instead of leaving partial data. Device-level language and reminder preferences are deliberately preserved.

Use **Manage vacation days** in Calendar or Progress to add, edit, or delete inclusive date ranges. Tap a day to select it in the date field, then save the vacation. Days spanning New Year draw from each calendar year's 30-day allowance. Vacation dates are marked in Calendar and excluded from workout day counts, progress goals, pace, and consistency charts. RepDay pauses workout reminders, workout entry, and measurement entry on those dates. Saved workouts remain available in workout history. Database and backup version 7 add vacation dates. Backups from versions 1–6 restore with an empty vacation list.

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

Before submitting a binary, follow the portal steps and declaration answers in [docs/STORE_RELEASE_CHECKLIST.md](https://github.com/Siavash-Fazeli/repday/blob/main/docs/STORE_RELEASE_CHECKLIST.md). Prepared English and Turkish listing copy and review notes are in [docs/STORE_METADATA.md](https://github.com/Siavash-Fazeli/repday/blob/main/docs/STORE_METADATA.md). Beginner-friendly iPhone and TestFlight steps are in [docs/IOS_TESTING.md](https://github.com/Siavash-Fazeli/repday/blob/main/docs/IOS_TESTING.md).

## Licenses

The RepDay source code is available under the [MIT License](LICENSE). The bundled exercise illustrations are available under [CC0 1.0 Universal](assets/exercises/CC0-1.0.txt). The [asset notice](assets/exercises/NOTICE.md) records the source revision and how the images were adapted.

# Changelog

All notable changes to **Varzin** (Android + PWA) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.1] - 2026-12-19

### Added
- **Smart PWA Update Lifecycle (`varzin-pwa-v5`)**:
  - Network-first caching for HTML, JS, CSS, and manifest so returning users always receive new GitHub Pages releases promptly while keeping offline launch and cache-first loading for heavy artwork, fonts, badges, and audio.
  - Non-intrusive in-app update banner with `Refresh` action wired to Service Worker `SKIP_WAITING` and `controllerchange`.
- **Searchable 473-Exercise Modal Pickers & Multi-Day Coach Program Builder**:
  - Replaced truncated `<select multiple>` lists with live searchable pickers across all 473 exercises when adding exercises to a live session, building routines, or creating Coach programs.
  - Added multi-day split creation (`+ Day` / `− Day`) to Coach Program Builder.

### Fixed
- Weekly Today strip now matches workouts by local calendar date instead of UTC (`localDateStr`).
- Progress photo grids on Athlete Profile and Coach Client Detail now display all uploaded photos instead of stopping at four.
- Finishing a coached/scheduled workout returns Coaches to the Coach Dashboard and marks the linked scheduled session as `COMPLETED`.
- Deleting a client or program now asks for confirmation and cleans up orphaned assignments, notes, scheduled sessions, and avatar media; Coach profile edits sync account display name.
- JSON/CSV exports now properly revoke temporary object URLs and escape quotes in CSV fields; localized Settings labels for Persian (FA RTL).

## [1.1.0] - 2026-12-16

### Added
- **Offline Dual-Role Authentication (Coach & Athlete)**:
  - On-device **Register** and **Login** screen on both Android (`AuthScreen`) and PWA with selectable **Coach** and **Athlete** roles.
  - Local credential verification using salted SHA-256 hashing—no remote server or cloud account required.
- **Coach Studio & Client Management**:
  - Dedicated Coach Workspace (`CoachDashboardScreen`, `CoachClientsScreen`, `VarzinCoachUI`) for managing clients, creating multi-day workout programs, assigning routines, recording body measurements, scheduling training sessions, and saving coach notes.
- **Cross-Platform Local Media Storage**:
  - Private device photo & media management on Android (`files/media/clients`, `files/media/exercises`, `files/media/progress`) and PWA (`IndexedDB` `mediaBlobs`).
  - Support for client profile avatars, progress photo thumbnail grids, custom exercise media attachments, and in-place replacement or deletion.
- **Cross-Platform ZIP Backup & Restore**:
  - Full offline ZIP archive export and import on both Android (`files/backups/*.zip`) and PWA (`VarzinZip` pure-JS PKZIP writer and parser).
  - Includes backup manifest metadata, app/schema version checks, pre-restore validation, replacement confirmation warnings, storage usage diagnostics, and guarded clear-all-data controls.
- **Documentation & Licensing**:
  - Added `CHANGELOG.md`.
  - Adopted **European Union Public Licence v1.2 (EUPL-1.2)** in `LICENSE`, preserving upstream GPL-3.0 compatibility in `LICENSE-GPL-3.0.txt`.

### Changed
- **Pure Local Storage Architecture (Zero Database / Zero Backend)**:
  - **Android**: Replaced Room/SQLite (`GymDatabase`, DAOs, KSP) with an atomic JSON persistence engine (`AtomicJsonStore`) using `.tmp` staging, JSON validation, `fd.sync()`, and `.bak` recovery alongside DataStore preferences.
  - **PWA**: Migrated application records to structured **IndexedDB** (`VarzinRepo` / `varzin_local_db`) with `navigator.storage.persist()` support, storage quota error handling, and updated Service Worker cache (`varzin-pwa-v4`).
  - **Shared Data Model**: Unified entity schemas (`CoachProfile`, `Client`, `Exercise`, `WorkoutProgram`, `WorkoutDay`, `WorkoutExercise`, `ExerciseSet`, `ProgramAssignment`, `TrainingSession`, `BodyMeasurement`, `ProgressPhoto`, `CoachNote`, `UserPreference`) across Android and PWA with unique IDs and schema versioning.

## [1.0.0] - 2026-12-15

### Added
- **Varzin Rebrand & Native Android App**:
  - Rebranded from GymMane to **Varzin** across Android (Kotlin, Jetpack Compose, Material 3) and documentation.
  - Today Dashboard with streak tracking, rest-day protection, weekly goals, Place selector, quick bodyweight/hydration logging, and seasonal canvas visuals.
  - Interactive Front/Back anatomical Body Map, weekly routine builder with 70% Deload option, live workout timer, automatic rest timer with audio/vibration cues, set type tags, and barbell plate calculator.
- **473 Animated Exercise Illustrations**:
  - Enhanced and animated monochrome-contrast SVG exercise frames for crisp dark/light rendering across all library exercises.
- **Smart Science Coach Engine (Bilingual EN LTR / فارسی RTL)**:
  - 11 static and dynamic fitness assessments with movement limitation and volume/intensity adaptation.
  - Energy & macro engine (Mifflin-St Jeor / Katch-McArdle BMR, TDEE, dynamic calorie targets, fiber, and 21 DRI micronutrients).
  - Dietary protocol screening & safety warnings (Intermittent Fasting, Ketogenic, Mediterranean, Atkins, Carb Cycling, Balanced Performance).
  - Iranian & international food database, Live Recipe Nutrition Calculator, and transparent Decision Audit Trail.
  - 16-week activity heatmap, muscle volume charts, bodyweight sparkline, and 21 unlockable medals.
- **Installable PWA & GitHub Pages Deployment**:
  - Zero-build static `pwa/` web app with `manifest.webmanifest`, `sw.js` offline caching, iOS `Add to Home Screen` support, Docker/Nginx configuration, and GitHub Actions Pages deployment.

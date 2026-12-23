# Changelog

All notable changes to **Varzin** (Android + PWA) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.7] - 2026-12-23

### Added
- **Electric Phosphor Green App Logo (`#A8EE2D`)**: Regenerated custom adaptive and raster launcher icons across all Android mipmap densities (`mdpi`–`xxxhdpi`) plus matching PWA icons (`192`, `512`, `apple-touch-icon`).
- **Dark Theme & Persian Defaults**: Set default theme to Dark and default language to Persian (`FA`) on both Android (`UserPrefsRepository`) and PWA (`db-repository.js` & `index.html`).

### Fixed
- **Register Role Labels Font (`ورزشکار` / `مربی`)**: Added missing `titleSmall`, `bodySmall`, `displayLarge`, `displayMedium`, and `headlineLarge` roles to Android `PersianGymTypography` (and `GymTypography`) so every text slot renders with Vazirmatn / Nunito.
- **Post-Registration Welcome Message**: Localized welcome/login/logout banners in Android `GymViewModel` and registration toast in PWA `app.js` across EN, FA, AR, and DE.
- **Full Localization of Today, Date, Focus, Week Strip, Activity, Recommended, Routines, Tools & Journal**:
  - Localized Today date header using Android ICU Persian Solar Hijri calendar (`fa_IR@calendar=persian`) and active locale on PWA.
  - Localized `Today's Focus`, 7-day strip, Activity heatmap months/days, `See all` / `See all (N)` buttons, `Routines`, `Tools` (all 12 calculators), and `Journal` screens across all 4 languages on both Android and PWA.
  - Fixed `renderGymHubScreen` Arabic mode displaying Persian text.
  - Bumped PWA cache-busting to `?v=1.2.7` and Service Worker cache to `varzin-pwa-v13`.

## [1.2.6] - 2026-12-22

### Added
- **Full 4-Language Localization (EN, FA, AR, DE) Across Android & PWA**:
  - Added `pwa/js/i18n-dict.js` (`window.VarzinI18N`) translating all static headings, tabs, buttons, placeholders, aria labels, modals, badges, toasts, dynamic counters, and composite labels across English, Persian, Arabic, and German with reversible original caching.
  - Added `AppStrings.kt` on Android covering 310+ screen labels, navigation tabs, FAB descriptions, workout completion dialogs, and `StartWorkoutModalSheet` across all 4 languages.
  - Upgraded Android's `tr(en, fa)` helper to route Arabic and German lookups through `AppStrings` so Nutrition and Smart Coach screens translate completely in every language.

### Fixed
- **Arabic Mode Showing Persian Text (PWA)**: Fixed `isFa()` returning `true` for RTL Arabic in `pwa/js/app.js`, updated date formatting locales to match all 4 languages, and protected native language names in the language picker modal via `data-no-i18n`.
- **Reverse-Lookup Case Collision (PWA)**: Preserved first-key priority in `LOW` reverse mapping so navigation `Back` (`بازگشت`/`رجوع`/`Zurück`) never collides with body-map `BACK` (`عقب`/`الخلف`/`HINTEN`).
- Bumped PWA cache-busting to `?v=1.2.6` and Service Worker cache to `varzin-pwa-v12`.

## [1.2.5] - 2026-12-22

### Changed
- **openGym Electric Lime & Obsidian Black Theme (Android + PWA)**:
  - Replaced the warm brown/peach palette with high-contrast electric lime (`#A8EE2D`) and deep obsidian black (`#050505` / `#141514`) surfaces in dark mode, paired with crisp neutral light surfaces and athletic green (`#3B7A00`) accents in light mode.
  - Updated folder headers, nutrition art, shaker, hero gradients, heatmaps, active pills, bottom nav FAB, and PWA manifest/meta theme color.
- **Auth Screen Polish Across All 4 Languages (EN, FA, AR, DE)**:
  - Fixed dark-mode theme toggle icon visibility using a bordered circular sun/moon icon button tinted with the primary green accent.
  - Redesigned the Login/Register switcher and submit button as true oval pills (`CircleShape` / `border-radius: 999px`) instead of rectangular segments.
  - Removed the subtitle description under the **VARZIN** logo.
  - Simplified the Athlete role label by removing "User / کاربر" (*Athlete*, *ورزشکار*, *رياضي*, *Athlet*).
  - Replaced the Athlete training goal text input on Register with a **multi-select combobox** (8 goals, pill chips, draft-preserving selection) accurately localized across all 4 languages.
  - Bumped PWA cache-busting to `?v=1.2.5` and Service Worker cache to `varzin-pwa-v11`.

## [1.2.4] - 2026-12-22

### Fixed
- **Dark-Mode Icon & Text Contrast (Android + PWA)**:
  - Fixed PWA `<button>` elements inheriting black `#000000` UA text/icon colors on dark cards (such as `.streak-pill`), added explicit `color: var(--art-ink)` on `.ex-art-box` and `.ex-detail-hero` for all 473 animated exercise SVGs, and brightened dark `--muted`, `--border`, and `--art-ink` tokens.
  - Synced Android system status & navigation bar icon brightness dynamically with `darkTheme` via `SystemBarStyle` so top/bottom system icons stay crisp in dark mode.
  - Lifted dark-on-dark fills across Body Map silhouettes/outlines, Tools folder tabs, Nutrition banner icons, Water Bottle, and Protein Shaker on both Android and PWA.
- **Snow / Christmas Mode Turned Off by Default**:
  - Defaulted `christmasMode` (Android) and `snow` (PWA) to `false` with a one-time migration so existing installations also turn snow off automatically (still toggleable in Settings if desired).
  - Bumped PWA cache-busting to `?v=1.2.4` and Service Worker cache to `varzin-pwa-v10`.

## [1.2.3] - 2026-12-21

### Improved
- **Globe Language Picker Menu (Android + PWA)**:
  - Replaced text toggle pills and segmented language bars with a universal **globe icon button** across Auth, Smart Coach, and Settings.
  - Tapping the icon opens a selectable list of all 4 languages (*English*, *فارسی*, *العربية*, *Deutsch*) with native script labels and a checkmark on the active language.
  - Bumped PWA cache-busting to `?v=1.2.3` and Service Worker cache to `varzin-pwa-v9`.

## [1.2.2] - 2026-12-21

### Fixed
- **Reliable PWA Cache Refresh on GitHub Pages (`varzin-pwa-v8`)**:
  - Added `?v=1.2.2` cache-busting query strings to `styles.css`, font preloads, `Vazirmatn` `@font-face` URLs, and JS scripts in `index.html`.
  - Updated `sw.js` to bypass HTTP disk cache on install (`cache: 'reload'`) and match offline assets with `{ ignoreSearch: true }`.
  - Triggered immediate `reg.update()` on app load, enforced global `font-family: inherit` across buttons/inputs/selects/textareas/placeholders, and added a visible `Varzin v1.2.2` badge with one-tap **Force Refresh** on the Login/Register screen (preserving all IndexedDB data).

## [1.2.1] - 2026-12-20

### Improved
- **Upgraded Persian & Arabic Typography (`Vazirmatn`)**:
  - Bundled all 5 static weights (`400` Regular, `500` Medium, `600` SemiBold, `700` Bold, `800` ExtraBold) of **Vazirmatn** with full Persian, Arabic, extended glyph (`پ چ ژ گ ک ی`), Persian numeral, and ZWNJ support—offline on both Android (`res/font/vazirmatn*.ttf`) and PWA (`pwa/fonts/vazirmatn*.woff2`).
  - Added tailored `PersianGymTypography` on Android (`VarzinTheme`) with airy line heights and `0.sp` letter spacing so cursive glyphs never break, activated automatically for Persian (`FA`) and Arabic (`AR`).
  - Updated PWA CSS (`styles.css`) to prioritize `Vazirmatn` in RTL (`FA`/`AR`), keep `Vazirmatn` as the fallback for embedded Persian text in LTR (`EN`/`DE`), disable positive `letter-spacing` on RTL headings/eyebrows, and preload regular/bold weights.
  - Removed positive `letterSpacing` on Persian/Arabic eyebrow labels across Coach Dashboard, Coach Clients, Gym Hub, Nutrition, and Progress screens.
  - Bumped PWA Service Worker cache to `varzin-pwa-v7`.

## [1.2.0] - 2026-12-19

### Added
- **Gym Hub (Group Classes & Studio Sessions)** (Android `GymHubScreen` + PWA):
  - Coaches can create, start, complete, reopen, and delete group classes with capacity limits.
  - Athletes can browse scheduled studio classes with live capacity progress bars and one-tap enroll/leave.
- **Coach Invite Code & Link/Unlink Coach** (Offline Local Linking):
  - Each `CoachProfile` receives a local invite code (`VRZ-XXXX`, demo `VRZ-4821`) with one-tap copy.
  - Athletes can enter a coach code locally to link or unlink their coach from the Today dashboard.
- **Extended Body Measurements & Big-3 Strength 1RM Tracker**:
  - Added Chest (`chestCm`) and Arm (`armCm`) measurements alongside weight, waist, and body fat in both Athlete and Coach measurement forms.
  - Added estimated Epley 1RM tracking for Squat, Bench Press, and Deadlift with a live Big-3 Total card on the Progress screen.
- **Custom Foods, 5 New Staple Foods & 7 Curated Recipes**:
  - Expanded the food catalog to **42 foods** by adding `red_kidney_beans`, `kashk_liquid`, `dates_mazafati`, `eggplant_roasted`, and `sabzi_herbs_fresh`.
  - Added 7 curated Persian & Mediterranean recipes (*Chelow Joojeh Kabab*, *Ghormeh Sabzi Bowl*, *Adasi Spiced Lentil Stew*, *Light Kashke Bademjan*, *Kookoo Sabzi with Walnuts*, *Mediterranean Salmon & Quinoa*, and *Protein Oats with Dates & Walnuts*) with one-tap logging.
  - Added reusable Custom Food CRUD (create, log, delete) on the Nutrition screen.
- **Nutrition Protocol Tuning Controls**:
  - Configurable parameters for Intermittent Fasting window (`fastingWindowStartHour`/`fastingWindowEndHour`), Keto max carbs, Atkins phase net-carb cap, Carb Cycling high/low carbs and training-day alignment, and protein-per-kg target.
- **4-Language Support (`EN`, `FA` RTL, `AR` RTL, `DE` LTR)**:
  - Expanded localization and direction handling across Auth, Today, Smart Coach, and Settings to support English, Persian (RTL), Arabic (RTL), and German (LTR).
- **Weekly Plan Day Status Tracking**:
  - Added per-day status toggle chips (`PLANNED`, `COMPLETED`, `SKIPPED`, `REST`) in the Smart Coach Weekly Plan.
- **PWA Cache Update (`varzin-pwa-v6`)**:
  - Bumped Service Worker cache version to `varzin-pwa-v6` so returning users automatically receive the v1.2.0 release.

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

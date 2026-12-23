# Varzin (Android + iOS / Web PWA)

A free, offline-first strength tracker, workout logger, and science-based personalized fitness & nutrition platform — available as a native **Android (Kotlin + Jetpack Compose)** app and a **Progressive Web App (PWA)** built for **iOS Safari** and any web server.

## Download & Install

- **Android APK (`v1.2.9`)**: [Download varzin-v1.2.9.apk](https://github.com/MelikaBahmanabadi/varzin/releases/download/v1.2.9/varzin-v1.2.9.apk) · [Source Copy](releases/varzin-v1.2.9.apk) · [Release Notes](https://github.com/MelikaBahmanabadi/varzin/releases/tag/v1.2.9)
- **Live Web / iOS PWA**: [https://melikabahmanabadi.github.io/varzin/](https://melikabahmanabadi.github.io/varzin/)

## Project Structure

- `app/` — Native Android application (Kotlin, Jetpack Compose, Material 3, Atomic JSON Local Storage, DataStore)
- `pwa/` — Zero-build, offline-first Progressive Web App for iOS (`Add to Home Screen`), desktop, and server deployment

## Features

- **Today Dashboard**: Daily workout focus, streak counter with rest-day protection, weekly goal progress, active gym Place selector, quick bodyweight & hydration logging, snowfall & dot-matrix canvas, and recent medals.
- **Interactive Body Map & Routines**: Tap muscles on the Front/Back anatomical body map to generate a targeted workout filtered by equipment, or build and schedule custom weekly routines with a 70% Deload option.
- **Live Workout Session**: Elapsed timer, automatic rest timer with audio & vibration cues, set type tags (`Normal`, `Warm-up`, `Drop`, `Failure`, `Rest-Pause`, `Cluster`), estimated 1RM hints, and barbell plates-per-side breakdown.
- **470+ Animated Exercise Library**: Search and filter 473 animated exercise illustrations, inspect form cues & personal records, and use built-in 1RM, Barbell Plate, and TDEE calculators.
- **Science Coach Engine (4 Languages: EN / فارسی / العربية / Deutsch)**:
  - Static & dynamic fitness assessments with automatic movement limitation and volume/intensity adaptation.
  - Energy & macro engine (Mifflin-St Jeor / Katch-McArdle BMR, TDEE, dynamic calorie targets, saturated/unsaturated fats, fiber, and full vitamin/mineral micronutrient targets).
  - Dietary protocol screening & contraindications (Intermittent Fasting, Ketogenic, Mediterranean, Atkins, Carb Cycling, Balanced Performance, plus Yo-Yo Dieting risk warnings).
  - Iranian & International Food Database + Live Recipe Nutrition Calculator & Substitutions.
  - Transparent Decision Audit Trail explaining every formula, target, and safety guardrail.
- **Dual-Role Local Studio (Coach & Athlete)**: Offline on-device Register & Login with selectable **Coach** and **Athlete** roles, client & program management, progress photos, and private device media storage.
- **100% Offline Pure Local Storage & ZIP Backups**: Atomic JSON storage on Android and IndexedDB + Blob media storage on PWA, 16-week activity heatmap, muscle volume distribution, unlockable medals, and cross-platform ZIP archive backup export & restore.

## Deploying the PWA (for iOS & Web Server)

The `pwa/` directory is pure static HTML/CSS/JS with a Service Worker (`sw.js`) and Web App Manifest (`manifest.webmanifest`) — no build step required.

### Option 1: Docker / Nginx (Recommended for VPS)
```bash
cd pwa
docker build -t varzin-pwa .
docker run -d -p 8080:80 --name varzin-pwa varzin-pwa
```
Or serve `pwa/` directly behind Nginx/Caddy over **HTTPS** (required by iOS Safari for Service Worker offline caching and `Add to Home Screen`).

### Option 2: Node / Static Server
```bash
npx serve pwa -l 8080
```

### Installing on iOS (iPhone / iPad)
1. Open the hosted HTTPS URL in **Safari** on iOS.
2. Tap the **Share** button (`⬆︎`) and choose **Add to Home Screen**.
3. Launch **Varzin** from the Home Screen for full-screen standalone mode and offline support.

## Credits & License

- **Varzin** original additions and modifications are licensed under the **European Union Public Licence v. 1.2 (`EUPL-1.2`)** — see [LICENSE](LICENSE) (`Licensed under the EUPL`).
- Based on **GymMane** by InlitX (licensed under GNU GPL-3.0 with [ADDITIONAL_TERMS.md](ADDITIONAL_TERMS.md); full GPL-3.0 text preserved in [LICENSE-GPL-3.0.txt](LICENSE-GPL-3.0.txt) per EUPL Article 5 Compatibility Clause).
- Exercise illustrations from Workout Guide (Bryl Lim) and Everkinetic under CC BY-SA 4.0 ([CREDITS.md](CREDITS.md)).
- Typography: Nunito & Vazirmatn (SIL Open Font License).
- Release history: see [CHANGELOG.md](CHANGELOG.md).


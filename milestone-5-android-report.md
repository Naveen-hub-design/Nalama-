# Nalam AI — Milestone 5: Android APK Packaging Report

**Date:** `2026-12-25`  
**Branch:** `main` (single-branch workflow preserved; no new branch created)  
**Starting Commit:** `afc3618` (`add PDF export, WhatsApp sharing, and checklist progress tools to scheme modal`)  
**Git Actions:** **NOT committed, NOT pushed, NOT deployed** (awaiting review).

---

## 1. Objective
Package the existing **Nalam AI** bilingual React 19 + Vite 6 + Tailwind CSS v4 + PWA application as a native-installable Android debug APK using **Capacitor** without rebuilding or redesigning the UI or breaking M1–M4 functionality.

---

## 2. Initial Project Audit
- Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`) and `android/` already existed from the initial setup (`in.nalam.ai`, `versionName "1.0"`).
- Java `21.0.11` LTS and Android SDK (`C:\Users\Acer\AppData\Local\Android\Sdk`) were present.
- `android/local.properties` was missing and `ANDROID_HOME` was unset in the shell.
- `adb devices` returned **no connected devices or emulators**.
- Existing Android permissions were minimal (`android.permission.INTERNET` only).

---

## 3. Capacitor Configuration (`capacitor.config.json`)
- Updated `appId` from `in.nalam.ai` → **`com.nalamai.app`**.
- `appName`: **`Nalam AI`**
- `webDir`: **`dist`** (loads locally bundled web assets; does **not** depend on Vercel URL).
- `server.androidScheme`: `https`
- `plugins.StatusBar`: `style: "LIGHT"`, `backgroundColor: "#0F5C5C"`
- `plugins.SplashScreen`: `launchAutoHide: true`, `backgroundColor: "#0F5C5C"`, `showSpinner: false`
- No duplicate Capacitor configs exist.

---

## 4. Android Project Structure
- `android/app/build.gradle` — `namespace = "com.nalamai.app"`, `applicationId "com.nalamai.app"`, `versionCode 1`, `versionName "1.0.0"`.
- `android/app/src/main/java/com/nalamai/app/MainActivity.java` — Moved from `in/nalam/ai/` and kept `EdgeToEdge.enable(this)`.
- `android/app/src/main/res/values/strings.xml` — Updated `package_name` and `custom_url_scheme` to `com.nalamai.app`.
- `android/app/src/main/AndroidManifest.xml` — Locked `android:screenOrientation="portrait"`, set `android:windowSoftInputMode="adjustResize"`, and kept only `android.permission.INTERNET`.
- `android/local.properties` — Local SDK path (ignored by `.gitignore`).

---

## 5. App Branding & Icons
- Brand colors: **Temple Teal (`#0F5C5C`)**, **Turmeric Gold (`#C88A1E`)**, **Warm Ivory (`#FAF9F6`)**.
- Generated original shield-and-check PNG icons for all Android densities (`mdpi`, `hdpi`, `xhdpi`, `xxhdpi`, `xxxhdpi`): `ic_launcher.png`, `ic_launcher_round.png`, and transparent adaptive `ic_launcher_foreground.png`.
- Updated `ic_launcher_background.xml` to `#0F5C5C`.
- Generated matching splash screens across all portrait and landscape `drawable*/splash.png` folders.
- Existing PWA icons (`public/icons/`) and manifest remain intact.

---

## 6. Native Behaviour Implementation
- **Android Back Button (`src/App.jsx`):** Added `history.pushState` / `popstate` handling so the hardware back button closes an open modal first, then returns from Results → Wizard, then steps back inside the Wizard (`step > 0`) — preventing accidental app exit while inside a modal. Zero extra plugins needed.
- **Keyboard handling:** `android:windowSoftInputMode="adjustResize"` ensures the on-screen keyboard does not hide form inputs.
- **Orientation:** Locked to `portrait`.
- **Safe areas / Edge-to-Edge:** Preserved `EdgeToEdge.enable(this)` and CSS `env(safe-area-inset-*)`.
- **Minimal permissions:** Only `android.permission.INTERNET`.

---

## 7. Files Created & Modified
- **Created:**
  - `android/app/src/main/java/com/nalamai/app/MainActivity.java`
  - `android/local.properties` (git-ignored)
  - `milestone-5-android-report.md`
- **Removed:**
  - `android/app/src/main/java/in/nalam/ai/MainActivity.java` (replaced by `com.nalamai.app`)
- **Modified:**
  - `capacitor.config.json`
  - `android/app/build.gradle`
  - `android/app/src/main/AndroidManifest.xml`
  - `android/app/src/main/res/values/strings.xml`
  - `android/app/src/main/res/values/ic_launcher_background.xml`
  - All `android/app/src/main/res/mipmap-*/ic_launcher*.png` (15 files)
  - All `android/app/src/main/res/drawable*/splash.png` (11 files)
  - `src/App.jsx` (back-button navigation handler)

---

## 8. Dependencies Added
**None.** Reused existing Capacitor setup and standard browser/WebView History API for back-button handling.

---

## 9. Web Build Results
- `npm run build` (`vite v6.4.6` + `PWA v2.0.0`): **PASS** in `10.73s`
  - `dist/manifest.webmanifest` — `0.59 kB`
  - `dist/index.html` — `1.52 kB` (`gzip: 0.72 kB`)
  - `dist/assets/index-B3DcIs-v.css` — `32.35 kB` (`gzip: 6.84 kB`)
  - `dist/assets/index-C9g9eW49.js` — `397.35 kB` (`gzip: 110.26 kB`)
  - `dist/sw.js` & `dist/workbox-cc9187f6.js` — `14 entries (437.79 KiB)` precached
- `npx cap sync android`: **PASS** (`0.583s`)

---

## 10. Android Build Results
- Command: `.\gradlew.bat assembleDebug --no-daemon` (with `ANDROID_HOME=C:\Users\Acer\AppData\Local\Android\Sdk`)
- Result: **`BUILD SUCCESSFUL in 5m 6s`** (`62 actionable tasks: 62 executed`)
- Versions:
  - Gradle: **`9.8.2`**
  - Java: **`21.0.11`**
  - `compileSdk` / `targetSdk`: **`37`** (`android-37.0`)
  - `minSdk`: **`26`**
  - Android SDK Build-Tools: **`36.0.0`**

---

## 11. APK Output Details
- **Path:** `D:\projects\Nalam ai\android\app\build\outputs\apk\debug\app-debug.apk`
- **Exists:** **YES** (verified)
- **File Size:** **`4,801,369 bytes` (`4.58 MB`)**
- **Application ID:** **`com.nalamai.app`**
- **Version Name / Code:** **`1.0.0` / `1`**
- **Build Type:** **`debug`** (signed with Android Studio debug keystore; not a release APK)
- **Installed / Tested on Device:** **NO** (`adb devices` showed 0 attached devices/emulators)

---

## 12. Automated Verification Results (PASS)
- `[PASS]` Synced `android/app/src/main/assets/public/index.html` exists
- `[PASS]` Synced `android/app/src/main/assets/capacitor.config.json` has `appId: "com.nalamai.app"`
- `[PASS]` M1–M4 regressions: 3-state matching guard, CMCHIS conflict guard, Vetri Laptop Class 12 guard, MUDRA Tarun Plus guard, WhatsApp URL encoding, Checklist requirement types, Tamil PDF HTML (`Noto Sans Tamil`)
- `[PASS]` PWA `dist/sw.js` and `dist/manifest.webmanifest` intact
- `[PASS]` `git diff --check` clean

---

## 13. Features Not Tested (Device / Emulator Unavailable)
Because no Android emulator or physical device was connected, these runtime checks are **NOT TESTED**:
- First launch & splash screen rendering on Android
- English / Tamil font rendering inside Android WebView
- Keyboard overlap behavior during Step 1 Age input
- Android hardware back-button behavior inside modal / Results / Wizard
- WhatsApp intent handoff & fallback when WhatsApp is not installed
- PDF print/Save-as-PDF flow inside Android WebView
- External government URL opening in system browser
- Offline launch without Wi-Fi/mobile data
- Checklist `localStorage` persistence after force-closing & reopening APK

---

## 14. Known Limitations
1. Debug APK is for **testing/sideloading only** (not Google Play Store submission).
2. `window.print()` inside Android WebView depends on Android OS version and WebView Print Service; test on your target phone.
3. No real-device/emulator verification performed yet in this environment.
4. `android/app/build/outputs/apk/debug/app-debug.apk` is ignored by `.gitignore` (will not be committed to Git).

---

## 15. How to Open in Android Studio
```powershell
cd "D:\projects\Nalam ai"
npm run cap:android
```
Wait for Gradle Sync to finish, then select your phone/emulator and click **Run (▶)**.

---

## 16. How to Install the Debug APK on an Android Phone
1. Copy `D:\projects\Nalam ai\android\app\build\outputs\apk\debug\app-debug.apk` to your phone (USB cable or file transfer).
2. Tap the APK file on your phone.
3. If prompted, allow **Install from unknown sources** for your file manager.
4. Tap **Install**, then open **Nalam AI**.

---

## 17. Requirements for a Future Signed Release APK / AAB (Play Store)
1. Generate a secure release keystore (`keytool -genkey -v -keystore nalam-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias nalam`). **Store passwords outside Git.**
2. Configure `signingConfigs.release` in `android/app/build.gradle` reading credentials from environment variables or an untracked `keystore.properties`.
3. Run `.\gradlew.bat bundleRelease` (`.aab` for Play Store) or `.\gradlew.bat assembleRelease` (`.apk`).
4. Complete real-device QA on both English & Tamil flows before publishing.

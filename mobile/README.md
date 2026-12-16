# نور القبلة – Noor Al Qibla · Android

Capacitor 7 build of web release fa1a399. Package com.loam2003.nooralqibla, version 1.0.0 (1), minimum API 29, target API 35. Keep Android work on android/noor-capacitor. Do not merge this tree to the web deployment. Use a current Android System WebView for modern JS, Web Crypto and Cache Storage.

## Build

From mobile/ use Node 22+, JDK 21, Android SDK 35 with Build Tools 34.0.0 and 35.0.0. Set ANDROID_HOME and add Build Tools 35.0.0 to PATH. Gradle 8.11.1 is pinned by the wrapper.

```sh
npm ci
npm run sync
(cd android && ./gradlew clean :app:assembleRelease :app:bundleRelease)
# Set NOOR_KEYSTORE and NOOR_PASSWORD_FILE to private files outside the repository.
./sign.sh /path/to/empty/distribution-directory
python3 test-package.py /path/to/empty/distribution-directory
```

Tests require Python Playwright and Chromium. For Play release validate with Google bundletool, increase versionCode for subsequent builds, review current Play target SDK requirements, complete privacy disclosures and test physical devices first. Keep the PKCS12 key (alias noor) and password in separate secure backups. Never commit or publish either. Certificate SHA-256 78fd526e8efcda8e5acc46820c125de177f6a998ead9b35c363e1c28df9dec97. Retain signing identity when configuring Play App Signing for sideload upgrades.

## Operation

The packaged site uses local HTTPS WebView assets. No hosted PWA or service worker is needed. The Quran, readings and seven recordings ship in the APK. Download controls store an additional local copy. See ../SOURCES.md and ../DEVELOPMENT_STATUS.md for sources and edition limits. Live prayer times require a connection and send coordinates to AlAdhan. Location and camera permissions are requested on use. Compass uses magnetic rotation vector or browser orientation. Check calibration, magnetic interference and local prayer authority before relying on results.

Android app storage is separate from Safari and Chrome. Use الأدوات → النسخ الاحتياطي والاستعادة and a password-protected .noor export to transfer records. Back up before uninstalling. Android exports through the system file picker. The optional notification switch under settings schedules up to seven days, renewed on opening the app with connectivity. Alerts are approximate and can be delayed by Android. Refresh after travel or changing Maghrib adjustment. No mandatory account, ads or subscription.

## Test status

Release build, signing, APK alignment, bundle validation and extraction comparison passed. Packaged pages tested in mobile Chromium against a local server including Quran resume, favorites, bookmarks, Qada and audio storage. No physical device or hardware-accelerated emulator available. Verify installation, Android lifecycle, rotation sensor, GPS, rear camera, notifications across reboot, native document picker and private imports on real devices.

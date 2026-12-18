# نور القبلة · Noor Al Qibla

Arabic-first static PWA. Serve the project root with `python3 -m http.server 4174 --bind 127.0.0.1` and visit http://localhost:4174. Use HTTPS on iPhone. No build or runtime package dependencies.

Allow the first online load to finish. Close all tabs and reopen for service worker upgrades. Bump the cache version for every asset change. Live prayer times send coordinates to AlAdhan (method 0) and require connectivity. Verify local timings and moon sighting with your authority. Personal records stay in browser storage, accessible to this origin and device users. Clearing site data removes them.

See DEVELOPMENT_STATUS.md for coverage and sources.

## Development checks

With the server above running, install Python Playwright and Chromium in your development environment and run `python3 tests/mobile.py` from this directory. The script uses an isolated browser profile, simulated mobile viewport and mocked AlAdhan responses. Check each JS file with Node 24 `node --check`. No test credentials required.

## Content

The Quran is distributed verbatim from [Tanzil Project](https://tanzil.net), Uthmani 1.1, © 2007–2026, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) subject to the [full notice and no-change terms](data/quran.txt). Consult [updates](https://tanzil.net/updates/). See [development status](DEVELOPMENT_STATUS.md) for metadata credits, audio licensing, guide references and outstanding verification. No official affiliation is implied.

## Library and backups

See [SOURCES.md](SOURCES.md) for the CC BY-SA 4.0 Arabic selections, exact revisions, changes, independent comparison method and limitations.

In مكتبة العبادات choose القرآن الكريم and تصفّح المصحف, or open البحث and enter a reference such as ٢:٢٥٥. Opening a verse saves it immediately. متابعة القرآن returns to that verse even if a different book was read later. Opening a verse does not count it as completed.

For a portable copy choose الأدوات → النسخ الاحتياطي والاستعادة. Use a long unique passphrase (minimum 10 characters), save the .noor download to Files and keep your password separately. There is no recovery service. Use the same panel to choose the file, enter its password, then confirm replacement. Make a fresh backup first and close other tabs. Restore replaces the supported records, reloads the app and discards unsaved drafts. It does not combine two histories. Location and audio files are excluded. On-device storage remains unencrypted. A test preview has separate storage from production.

Run the following scripts sequentially with the server above running.

```sh
python3 tests/mobile.py && python3 tests/readings.py && python3 tests/reopen.py && python3 tests/backup.py
python3 tests/dashboard.py && python3 tests/upgrade.py
```

## Isolated iPhone QA

Open the authenticated Cloud preview in Safari as the environment owner while the server is running. Use test data. Load once online, open the library and choose 2:255. Open a weekday reading, quit, switch to airplane mode and reopen the same saved app. Verify متابعة القرآن, saved marks, reading size and audio. Reconnect before testing export to Files and restore. If the authentication gateway prevents standalone launch, repeat on an isolated branch origin.

An optional persistent draft URL can be created locally with Netlify CLI after Netlify authorization. Use a separate empty test project and a clean scratch directory. Do not link the production project. Authorize the CLI in your own browser with `npx netlify-cli login`, then copy the test project ID from its Project configuration → General. From a checkout of this development branch, run the following with a new temporary directory and replace TEST_PROJECT_ID with that test project's ID.

```sh
preview_dir=$(mktemp -d)
git archive HEAD -- '*.js' '*.html' '*.webmanifest' '*.png' '*.css' data | tar -xf - -C "$preview_dir"
(cd "$preview_dir" && npx netlify-cli deploy --no-build --dir . --site TEST_PROJECT_ID)
```

Use only the draft deploy URL. Do not add --prod. Treat a Netlify draft link as accessible to anyone with the URL unless project access controls are enabled.


## Dashboard and reader

The home grid links to books, selected prayers, monthly acts and private tools. The green card opens the last Quran verse. Scroll to move the active verse or tap a verse to position it at the top. Bookmark, favorite, completion and sharing act on the active verse. Use تصفّح السور والأجزاء to change location and البحث → العلامات for saved verses. Files imported from your device remain local.

The licensed selections and new audio credits are in SOURCES.md. The calendar distinguishes sourced acts from thematic readings. The app cannot determine the actual start of the Hijri month.

The upgrade test needs commit d9c46cd in local Git history. With Playwright WebKit installed run `python3 tests/dashboard.py webkit` for a second engine. Physical Safari testing is still needed.

## V13.1 provider checks

Run the existing tests, then run these from the checkout root. The providers test starts and shuts down a disposable HTTP server to check offline reading. The live player check requires localhost port 4174 serving this build, network access and the provider's player. It plays a public recording through the site's own controls. It never downloads a copy for offline use.

    node tests/rights.mjs
    python3 tests/providers.py
    python3 tests/providers.py webkit
    python3 tests/live_player.py chromium
    python3 tests/live_player.py webkit

Read admin/README.md for owner-only review, and SOURCES.md for permission boundaries. Keep data/editions.js and data/references.js with the other data files in Android sync and offline packages.

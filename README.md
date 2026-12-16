# نور القبلة · Noor Al Qibla

Arabic-first static PWA. Serve the project root with `python3 -m http.server 4174 --bind 127.0.0.1` and visit http://localhost:4174. Use HTTPS on iPhone. No build or runtime package dependencies.

Allow the first online load to finish. Close all tabs and reopen for service worker upgrades. Bump the cache version for every asset change. Live prayer times send coordinates to AlAdhan (method 0) and require connectivity. Verify local timings and moon sighting with your authority. Personal records stay in browser storage, accessible to this origin and device users. Clearing site data removes them.

See DEVELOPMENT_STATUS.md for coverage and sources.

## Development checks

With the server above running, install Python Playwright and Chromium in your development environment and run `python3 tests/mobile.py` from this directory. The script uses an isolated browser profile, simulated mobile viewport and mocked AlAdhan responses. Check each JS file with Node 24 `node --check`. No test credentials required.

## Content

The Quran is distributed verbatim from [Tanzil Project](https://tanzil.net), Uthmani 1.1, © 2007–2026, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) subject to the [full notice and no-change terms](data/quran.txt). Consult [updates](https://tanzil.net/updates/). See [development status](DEVELOPMENT_STATUS.md) for metadata credits, audio licensing, guide references and outstanding verification. No official affiliation is implied.

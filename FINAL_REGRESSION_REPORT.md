# Frozen RC3 validation · NO-GO

## Scope and outcomes

Production remained at 14063bf, worker 19.2. The final web freeze is **f1bc7d3928b86ea6bfa50ddfba09db0e84f63482** on v15-rc3. Its sole change from 894a024 is tests/readings.py. Only the final run is counted below. Android f279be5 is a separate native build with the same application files. The reports, worksheets, generated measurements and supplemental verse harness were added after the freeze.

| Check | Final evidence | Outcome |
|---|---|---|
| [48 Python jobs](evidence/rc3/freeze.txt) | Chromium and WebKit, local fixtures, live embed, 15 upgrades, administration and inventory | 46 passed on first run, two failures |
| Rapid touchscreen WebKit | Initial navigation stability timed out before the first counter tap. [Same-commit retry](evidence/rc3/tap-retry) | Passed on retry. Physical acceptance outstanding |
| ShiaVoice live Chromium | ERR_CERT_AUTHORITY_INVALID when loading embed-lk6MW | Failed. WebKit advanced. No certificate bypass for this test |
| [Node suites](evidence/rc3/node) | API gates, rights, previous encrypted file, schedule, flags, checksums | All five scripts passed |
| [Seasonal observations](evidence/seasonal.csv) | 90/90 provider metadata matches, ten bearings, [solar comparison](evidence/seasonal-deltas.csv) | Technical checks passed, high-latitude reliance blocked |
| [Content](evidence/rc3/compare) | 106 comparisons reproduced, 105 matches under declared extraction and one raw discrepancy. [Offset report](evidence/rc3/check) | No scholarly approval. 88 calendar references matched |
| [Chromium verse traversal](evidence/rc3/verses-chromium) | 6,236 offline navigation actions, exact displayed verse text and stored IDs. Both baseline reader tests also visited 114 surah ends and 30 juz starts | Passed on Chromium and [WebKit](evidence/rc3/verses-webkit) on the frozen application |
| Quran | cmp against retained approved Tanzil source, SHA-256 bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8 | Byte-identical |
| [Light](evidence/accessibility.json) and [dark](evidence/accessibility-dark.json) | Seven states per theme, Chromium at 375px and scaled layout at 320px | No axe violations or horizontal overflow in sample. 72 sub-44px observations in light mode, including repeated controls |
| Performance sample | Light cold/offline 1924/496 ms, dark 1821/597 ms | Single local observations under parallel load. See [light](evidence/rc3/light) and [dark](evidence/rc3/dark) heap data |
| [Android](evidence/rc3/android.txt) | SDK build, original signer, bundletool, archive and packaged Chromium checks, mock scheduler | Passed within those boundaries. No hardware WebView run |
| [Production](evidence/rc3/production) and [preview](evidence/rc3/preview-nav) | 72 baseline assets after hosting injection removal, 39 preview worker requests byte-compared, production Chromium badge clearance | Passed sample, no deployment |
| [Runtime controls](evidence/route-inventory.csv) | Rendered DOM inventory only | Not exhaustive activation, screen reader or device coverage |

## Repeated or interrupted work

The [earlier run](evidence/rc3/first.txt) on 894a024 also had 46/48. Chromium live playback failed. The reader test expected exactly two anchors and failed after the additional provenance link. The updated harness checks both attribution links and the record URL separately. A standalone retry and the complete f1bc7d3 rerun passed that reader check. Development WebKit initially exposed only the prefixed selection property. The touch harness was corrected before freezing. A preliminary axe invocation used a nonexistent path and did not run. Both themes ran with the installed axe-core 4.10.3 file on the final freeze.

No test silently substitutes for physical iPhone PWA installation, Android background events, local religious decisions, owner custody or every supported workflow. A single successful retry does not close D20.

## Reproduction

1. Use a disposable checkout at f1bc7d3, Node with ESM support, Python with Playwright, Chromium on PATH, Playwright WebKit and axe-core 4.10.3 outside the web root. Serve with `python3 -m http.server 4174 --bind 127.0.0.1`. Use disposable browser profiles only.
2. Each line ending in `exit N` in freeze.txt gives a script stem and optional arguments. For example run `python3 tests/taps15.py webkit`, `python3 tests/upgrade.py 14063bf` and `python3 tests/live_player.py chromium`. Four concurrent workers and a 225-second job timeout were used. Public-player tests contact the provider. Never disable trust validation for playback.
3. Run each tests/*.mjs with Node. Run tests/locations15.py then tests/solar15.py. Run tests/access15.py with the path to axe.min.js and repeat with a second argument of dark. Run admin/compare141.py and admin/recheck15.py for source checks. The supplemental tests/verses15.py from the evidence commit accepts chromium or webkit and targets the unchanged frozen server.
4. See the [signing guide](ANDROID_SIGNING_RECOVERY.md) for separate Android verification and the [Arabic hardware sheet](OWNER_DEVICE_TEST_AR.md) for the owner.

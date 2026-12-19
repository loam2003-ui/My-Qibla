# Noor Al Qibla · RC3 build 1503 · NO-GO

**Do not publish.** No P0 was identified in sampled coverage. D02, D03, D04 and D20 remain open P1 findings and D05 is blocked at P1. Live Chromium embed playback failed. No owner, specialist or hardware approval. The signed Android package and authenticated cloud preview are for owner testing only.

| Matrix | Total | Passed | Partial | Failed | Not implemented | Blocked | Not independently verified |
|---|---:|---:|---:|---:|---:|---:|---:|
| RC2 | 233 | 75 | 111 | 4 | 4 | 22 | 17 |
| RC3 | 234 | 77 | 113 | 4 | 4 | 22 | 14 |

V11-022 was verified against the project README and actual startup. V12-033 now has individual offline route evidence for all 6,236 verses in Chromium and WebKit. Preview and rollback requirements 023 and 024 have technical evidence but still require owner acceptance. V15-234 adds the mandatory rapid-tap gate. Other prior assessments retain their limits. No risk level was reduced. No assertion that all remaining requirements were independently verified.

[Corrective actions](CORRECTIVE_ACTIONS_RC3.md) · [Frozen validation](FINAL_REGRESSION_REPORT.md) · [Matrix](REQUIREMENTS_TRACEABILITY.csv) · [Defects](DEFECT_REGISTER.csv) · [Owner tests](OWNER_DEVICE_TEST_AR.md) · [Religious review](RELIGIOUS_REVIEW_PACKAGE_AR.md) · [Prayer evidence](PRAYER_TIME_VALIDATION.md) · [Signing recovery](ANDROID_SIGNING_RECOVERY.md)

### Earlier assessment retained for history

## Noor Al Qibla · V15 RC2 · build 1502

**NO-GO for public release.** The unchanged public baseline is V14.1 build 1410 at [the existing URL](https://joyful-mermaid-7e4910.netlify.app/), Git 14063bf. The RC is review-only. No production merge, Netlify promotion, signed V15 distribution, key rotation or store upload. This is a fresh technical assessment by the development assistant, without independent human, scholarly, legal or owner approval.

## 2026-12-19 · corrective review of 53eef18

[Netlify evidence](evidence/production-rc2.txt) confirms deploy 6b2515011335c2293216d810, V14.1 build 1410, worker 19.2. All 72 runtime files compared matched after excluding Netlify injection. The 1401 heading in main is stale. The documentation correction is isolated from candidate code. RC2 worker 20.1 remains unpublished.

[Regression log](evidence/rc2-tests.txt) covers 36 successful parallel jobs including 14 Chromium upgrades. The WebKit digital job stalled and was stopped, then passed in isolation. The corrected fasting fixture passed on both engines. The suite began before the final eligibility wording change. Production and RC1 upgrades, both navigation runs, backup, fasting and Node checks were repeated or run after that change. No clean single frozen full run. Light and dark Chromium scans each covered seven states with zero axe findings and no 320px horizontal overflow in those states. No hardware or screen reader certification. The Android npm audit at 8422556 reported zero known findings in its scope. That branch does not contain RC2.

[Source recheck](evidence/reference-recheck.txt) covers five supplemental excerpts, sermon differences and 88 dated records. Read [the specialist addendum](RELIGIOUS_CONTENT_AUDIT.md) and [fasting review](SCHEDULING.md). Three open P1s and one blocked P1 remain. The evidence and measurements below are from RC1 unless explicitly refreshed above.

## Decision

No P0 identified in tested scope. Three open P1 findings and one blocked P1 custody gate prevent acceptance. The main risks are regional prayer interpretation, sermon boundaries awaiting review, incomplete religious evidence and lack of an independently demonstrated owner signing recovery. Physical acceptance, exhaustive workflows, policy approval and owner signoff are also outstanding. Tests found no record loss in sampled migrations. They cannot establish absence of loss across all devices.

[Defect register](DEFECT_REGISTER.csv) · [Release gates](RELEASE_CHECKLIST.md) · [Requirements](REQUIREMENTS_TRACEABILITY.csv) · [Specialist package](RELIGIOUS_CONTENT_AUDIT.md) · [Security and privacy](SECURITY_PRIVACY_REVIEW.md) · [Device protocol](DEVICE_TEST_PLAN.md) · [Arabic guide](USER_GUIDE_AR.md) · [Privacy, terms, installation and release assets](PUBLIC_INFORMATION.md)

## Scope and evidence

The 233 rows contain 75 passed, 111 partially implemented, 4 failed, 4 not implemented, 22 blocked and 17 not independently verified. The matrix consolidates repeated V11–V14.1 requirements by intent, with additional V15 gates. It is a working register, not a literal transcript or a proof that every prior instruction has been tested. Risk is potential impact. Passed applies only to the cited operation. [Route inventory](evidence/route-inventory.csv) is a rendered sample across 12 states, not a claim of every button, upload, provider or native workflow.

| Area | Observed | Limit |
|---|---|---|
| Browser and migration | Initial run caught a home-order regression. After correction [34 runs](evidence/final-browser.txt) returned success including 13 upgrade baselines. [Eight affected checks](evidence/patch-recheck.txt) repeated on the later revision. | Localhost Chromium/WebKit, staged during development. No physical devices. |
| Reading | [Both browsers](evidence/extra-runs.txt) traversed all 47 licensed reader records and source anchors, final verse of each of 114 surahs and all 30 juz starts. Reopening restored 2:255. Quran byte-identical to Tanzil. | DOM actions do not prove physical focus or every verse tap. No scholarly approval. |
| Daily and calendar | 2,520 weekday/date combinations, 88 source title/date references, local month, time-zone rollover, counters, reading confirmations, undo, overlapping night activities and history. | Some monthly rights, history and classifications unresolved. Independent counters outside linked sessions do not universally synchronize. |
| Personal records | Offline encrypted round trip, wrong password and tamper rejection, legacy backup, cancellation, historical snapshots, Qada, Khatma, will preview and synthetic print. | Browser profile fixtures, no actual phone restore, forced termination or legal validation. |
| Prayer and Qibla | Ten locations and 20 seasonal fixtures. All 10 spherical bearings matched the independent vector method. Corrected overnight DST error. [Solar comparison](evidence/solar-deltas.csv) identifies three large summer differences and four missing crossings. | No calibrated compass, surveyed position, independent local prayer calendar or religious validation. |
| Audio and imports | EPUB, books, marks, downloaded audio removal, playlist state, external player initiation, Ali Hjeij and Yahya Afara samples played. | No universal link, copyright, background playback, lock-screen or hardware assurance. |
| Accessibility | 14 repeated contrast findings before correction. Zero automated findings for the selected rules on seven landing screens after correction in light and dark. No horizontal overflow at simulated 320px root-font scaling. Live V14.1 badge clearance repeated in both engines. | 84 below-44px control observations per mode including inline and repeated elements. No VoiceOver or TalkBack. V15 not on Netlify. |
| Performance | Local light-mode sample reported 902 ms load and 235 ms offline reload, roughly 11.1 and 13.9 MB used JS heap. Audio assets alone total 47,674,405 bytes. | Single emulated samples with external requests blocked, no mobile-network or peak memory benchmark. |
| Security | Owner session rejection tests passed. Corrected tar in Android build dependency tree and fflate browser parser. Zero reported npm vulnerabilities in both rechecked scopes. Current-tree limited pattern scan found no private-key headers or matched token formats in 83 web and 132 Android text candidates. | No comprehensive secret history, native dependency or adversarial assessment. Backup custody blocked. |
| Android | Separate branch 8422556. Native schedule fixture, clean dependency install, Capacitor sync, offline Gradle assemble and bundle, bundletool validation, and matching web assets in unsigned APK/AAB succeeded. | Native metadata still 1.3.2 code 6. No signed V15 update or phone testing. |

## Corrections and operational priority

- 03b9582 uses the next date's adjusted Fajr and actual Date difference, avoids recycling yesterday's clock, suppresses unsupported countdowns and adds authoritative guidance links. e537066 keeps the location disclosure inside the existing card. Affected prior builds should be treated cautiously after Isha and during seasonal changes.
- 3033919 surfaces high-latitude cautions including Maghrib. On 21 June 2026 the API was approximately 50 and 60 minutes earlier than direct-angle Isha at Calgary and London, respectively. Stockholm Maghrib was about 26 minutes earlier. The differences track angle-based night caps. No change to the religious method was inferred from these comparisons.
- efdd4c2 patches the EPUB archive library. Android 3dcf08d updates the CLI archive dependency. Keep untrusted EPUBs out of the existing production version until an approved patch ships.
- Before promotion require a qualified reviewer to sign off the limited corpus or withhold unsupported material, resolve city-specific guidance, demonstrate signing recovery and run actual device scripts. Re-run the complete suite once on the final frozen artifact. Owner approval remains mandatory.

[Evidence methods and reproduction](evidence/README.md) · [Android RC branch](https://github.com/loam2003-ui/My-Qibla/tree/v15-android-rc) · [Versioning and rollback](RELEASE_CHECKLIST.md)

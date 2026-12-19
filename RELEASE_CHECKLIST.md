# Release gate · V15 RC1

An unchecked gate blocks public release unless explicitly scoped out and documented before owner review.

- [x] Separate RC branches. Main, production site, live signer and existing Android releases unchanged.
- [x] Tanzil byte comparison, non-destructive synthetic backup restoration and migration rehearsal.
- [x] Chromium and WebKit smoke checks, with scope limits in evidence/README.md.
- [x] No known unresolved P0 identified in tested scope. This does not establish absence of defects.
- [ ] Close P1 findings and retest against the final frozen build. Retain evidence of mitigation, no open major harms and no known record loss.
- [ ] Obtain qualified review and independently cleared rights or withhold unresolved works. Confirm activity timing, high-latitude messaging and regional prayer references.
- [ ] Finish conditional controls, backup interruption, screen-reader and physical-device checks. Complete DEVICE_TEST_PLAN.md with redacted evidence.
- [ ] Owner verifies independent signing recovery and same-signer upgrade without uninstall.
- [ ] Owner approves operator identity, private support route, privacy, terms, store disclosures and release assets.
- [ ] Owner reviews the final commit IDs, test artifacts, unresolved exceptions and rollback rehearsal and explicitly authorizes publication.

## Channels

- Web PWA. Staging must use an isolated origin with synthetic data. Validate an in-place update on the same staging origin, assets and service worker before promotion. Prior production commit 14063bf and Netlify deploy 6b2515011335c2293216d810 remain the fallback. The service worker cache changes from 19.2 to 20.0. Verify the Settings build before and after, no clearing storage. If a future promotion fails, republish the prior deployment, reconcile main, check cache activation and data schema compatibility, and verify backups. Avoid rollback to a build with a known unfixed issue unless the owner evaluates the trade-off.
- Android APK. Current distributed code 6 is 1.3.2. Unsigned test packaging retains that native metadata and is not an upgrade artifact. Select a higher code and final version, verify package com.loam2003.nooralqibla, same certificate and source, test over the current signed app. A rollback also needs a higher code signed with the original key.
- Google Play. Confirm account ownership, Play App Signing and upload key distinction. Verify current target API, permissions and alarm policy, privacy URL, Data safety, content rating, store localization, attribution, graphical assets, required testing tracks and pre-launch results. Do not upload this RC.
- Apple. Existing product is a PWA. Native distribution needs an iOS project, Apple team and signing, bundle identity, privacy disclosures and required-reason API assessment, permission strings, accessibility and real-device review, minimum functionality and store screenshots. Do not assume PWA storage migrates to a native sandbox.
- [Public information drafts](PUBLIC_INFORMATION.md) and [Arabic help](USER_GUIDE_AR.md) require approval. No public submission authorized.

Owner decision, reviewed commits, date and evidence reference remain blank.

## RC3 hold

- [ ] Resolve D02–D05, D20 and any further P0/P1 findings.
- [ ] Obtain specialist decisions, rights clearance, owner custody evidence and real device results.
- [ ] Repeat the entire suite on the final approved bits including provider playback.
- [ ] Owner approves separate 1411 security patch or subsequent release. No automatic promotion.
- [ ] Keep Netlify deploy 6b2515011335c2293216d810 and 14063bf. For approved emergency rollback, restore this deploy in the existing site's Deploys page, verify build 1410 and worker 19.2, then verify stored data through an in-place update. This returns to the older parser. Do not clear storage. Android requires a higher-code forward fix with the same certificate.

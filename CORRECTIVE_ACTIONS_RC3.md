# RC3 corrective action record

**NO-GO.** Baseline b4d2a37, app 894a024, final web test freeze f1bc7d3. Android f279be5 has the same runtime and the earlier reader test. See [each requirement](REQUIREMENTS_TRACEABILITY.csv), [defect register](DEFECT_REGISTER.csv) and [test evidence](FINAL_REGRESSION_REPORT.md). An unresolved test or missing review remains a gap. Existing severities are retained.

## Counter finding D20 · P1 open for device validation

The owner observed zoom interrupting rapid counting. Inspection found a zoom-capable viewport, default double-tap handling on the native buttons, selectable labels and a linked counter calling the entire hidden dashboard renderer on each tap. The standalone and Rakaat paths are click handlers. The linked handler runs in capture and stops propagation before the standalone handler. No second touch-based increment handler was found. The gesture default is a plausible cause. No physical iPhone trace establishes causality or loss of counts.

amaal.css confines manipulation and selection rules to counter, action and return buttons. No document-level cancellation, delay, debounce or viewport restriction. Pinch and keyboard activation remain available. app.js now updates only the value and stage on each standalone tap. amaal.js saves each linked count immediately, updates the existing status and refreshes the dashboard at completion or navigation. Vibration calls are unchanged. Rakaat uses its existing bounded steps. No new feedback channel was added.

tests/taps15.py uses touchscreen input at fixed coordinates. It samples viewport scale and selection, totals 1/2/10/33/34/67/100/500, persists through reload, checks Enter and Space, resets, checks two Rakaat taps, then linked stages and single completion, Salawat, fourfold dhikr and Istighfar. tests/amaal.py separately checks phase text, undo and recovery. Linux WebKit cannot certify iOS gesture handling. Verify real double taps, extended bursts, rotation, interruptions, pinch, VoiceOver and TalkBack using the Arabic guide.

## Other actions

| ID | Cause and affected files | Effect and limit |
|---|---|---|
| D01, D02 | Night-fraction adjustment and missing crossings. app.js, settings.js and Android android-entry.js | DST fixtures, 90 provider samples, warning and countdown controls. No authoritative local method established. |
| D03, D04, D12, D17 | Markup, edition and permission gaps. library.js, shelf.js, data/provenance.js, sw.js | 123 source records checked. Arabic disclosure panels and review links. No new completeness claims. |
| D05 | Original key accessible in one environment only | Same-certificate signing demonstrated. Owner transfer unverified. |
| D06, D07 | Upstream archive dependencies | Android and parser audit repeated. Separate 95bdf38 for production review. |
| D08–D10 | Contrast, order and small controls | Scoped target sizing, two-theme scans and settings checks. Other small controls remain. |
| D11, D13, D18 | Provider availability, consent and playback | Mocked and live tests tracked separately. Third-party behavior and hardware remain outside assurance. |
| D14, D15 | Hardware and interrupted storage writes | Upgrade, offline and encrypted fixture checks. No power interruption or low-space guarantee. |
| D16, D19 | Build references diverged | 1503 and worker 20.2 on RC. Existing production documentation correction 0b85fc2 remains separate. |

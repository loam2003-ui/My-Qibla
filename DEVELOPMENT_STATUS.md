# Noor Al Qibla development
Branch v11-worship-library only, baseline 6128975. No production release.

V11 modular reader retains mq-lib-fav and mq-lib-last. Explicit completion counts unique readings per local day. History retains last 100 distinct entries. Weekday rotation and morning/evening filters are reading suggestions, not transmitted schedules. Three inherited short dhikr formulas are traditional expressions, pending editorial review. No authenticated weekday collection yet.

V12 Quran source https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true (Uthmani 1.1, © 2007–2026 Tanzil Project, CC BY 3.0 with verbatim-only terms in data/quran.txt). Preserve bytes, notice and attribution link. data/index.json selects sura names/counts and juz boundaries from https://tanzil.net/res/text/metadata/quran-data.xml (CC BY). Runtime checks SHA-256 and sequence. Search normalization only, never rewrite displayed verses. Nine legacy readings now use full source verses.

Unverified for edition and redistribution: Mafatih including Baqiyat, all requested long duas and ziyarat, Kisa, Sahifa and munajat, translations. GitHub candidates immrdoosti/mafatih-al-jinan and OpenShiaLib/mafatih-al-jinan lacked a detected repository license. Do not import without evidence.

V13 tools.js contains original short summaries linked to official Sistani pages (Arabic book 13 sections 565, 688, book 23720 section 4709, QA 0310). No reproduced fatwa collection. Review before publication. Calendar uses existing estimated offset. Partial monthly guides only, Ramadan planner without liturgical collection. Istikhara guidance only. Local group coordinator, no sync. Will drafts in memory, browser print dialog for PDF. Reminders foreground only.

V14 local player, category and favorites playlists, elapsed listening estimate, optional Cache Storage downloads and user imports. Three unmodified Murattal MP3s, Wikimedia Commons API extmetadata CC0 (https://creativecommons.org/publicdomain/zero/1.0/), Atcovi, reciter Aaqib Azeez. Metadata and decoding checked, independent recitation review pending. No licensed dua or ziyara recording verified. Files (chapter number maps to filename):
- https://upload.wikimedia.org/wikipedia/commons/5/5f/Chapter_1%2C_Al-Fatiha_%28Murattal%29_-_Recitation_of_the_Holy_Qur%27an.mp3
- https://upload.wikimedia.org/wikipedia/commons/2/20/Chapter_112%2C_Al-Ikhlas_%28Murattal%29_-_Recitation_of_the_Holy_Qur%27an.mp3
- https://upload.wikimedia.org/wikipedia/commons/a/a4/Chapter_114%2C_Al-Nas_%28Murattal%29_-_Recitation_of_the_Holy_Qur%27an.mp3

## Resume here

- d6266ef V11, c843959 V12, ca63158 V13, c51dcb4 V14. Use git log for subsequent fixes. Push only HEAD:refs/heads/v11-worship-library. No deployment.
- Final regression pass via python3 tests/mobile.py (README). Validated ordered 6,236 verses and 30 distinct juz starts, runtime hash, RTL Chromium 375px, search, inherited favorites, verse navigation, history, bookmarks, reader, group and debt controls, print isolation, offline reload, audio and deletion. Existing compass math, mock AlAdhan times, calendar navigation, prayer counter and persisted Tasbih passed. Missing offline favicon resolved. All JS syntax checks passed.
- Next obtain edition-specific rights and source comparisons for the missing books, weekday and post-prayer texts and recordings. Have a qualified reviewer check the summaries, short dhikr, inherited calendar occasions and prayer-time assumptions. No independent scholarly certification.
- Test on iPhone Safari and installed PWA, hardware compass/camera/location, VoiceOver, live prayer API, actual PDF sharing, quota pressure and upgrades from an installed prior version. No server, push notifications or multi-device synchronization. Storage is browser-local, unencrypted, subject to eviction. Live times need network. Aim to add export/restore and improve long-library browsing. Preserve legacy keys and bump sw.js cache version after edits.

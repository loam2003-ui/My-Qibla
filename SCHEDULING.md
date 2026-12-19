# Daily A’maal · build 1402

Reviewed 2026-12-18. The scheduler uses a limited set of documented associations. A calendar anniversary alone does not create a religious practice. Personal activities, edited targets and reading checks have no implied religious count. The app does not determine eligibility to fast.

| When | What opens | Evidence and counts |
|---|---|---|
| After prayer | Tasbih, Al-Fatiha and 2:255 | [Minhaj al-Salihin, ta‘qib](https://www.sistani.org/arabic/book/23720/4655/). Tasbih uses 34, 33, 33. One personal daily check per item across the five prayers. A clock time cannot establish that someone prayed. |
| Daytime, Sunday through Saturday | Weekday supplication and corresponding visits | [Mafatih, chapter 3](https://fa.wikisource.org/w/index.php?oldid=142637) and [chapter 5](https://fa.wikisource.org/w/index.php?oldid=142639). Visit IDs by weekday are 31 and 38, 52 and 59, 67, 75, 83, 91, 22. The alternative 44 remains separate. Follow the selected text for internal repetitions. |
| Friday night | Kumayl | [Mafatih, chapter 4](https://fa.wikisource.org/w/index.php?oldid=142936). Uses the existing library edition. |
| Ramadan entry, Arafah, Adha and Friday | Sahifa chapters 44, 47 and 48 | [Arabic Wikisource edition](https://ar.wikisource.org/w/index.php?oldid=591900). Chapter 48 has one card if both reasons apply. |
| Rajab and Sha‘ban, Muharram 1, 3 and 7, Dhu al-Qa‘da 25, Dhu al-Hijja 9 and 24 | Review the existing monthly fasting guidance | [Minhaj 1064–1065](https://www.sistani.org/arabic/book/23720/4709/). Checking this reading never records a fast. |
| Ramadan nights | [Nightly collection](https://www.duas.org/ramadan-every-night-dua.html), external only | [Duas.org listing](https://www.duas.org/data_v2/ramadan-every-night-dua.json). The [first night](https://www.duas.org/ramadan-amaal-dua-first-night.html) also suggests Quran reading in the opening hours. |
| Possible Qadr nights 19, 21, 23 | Kumayl and Al-Waqi‘a, plus Al-Ankabut, Al-Rum and Al-Dukhan on 23 | Duas.org [additional readings](https://www.duas.org/data_v2/ramadan-laylat-ul-qadr-amaal-dua-common.json) and [night 23](https://www.duas.org/data_v2/ramadan-laylat-ul-qadr-amaal-dua-23.json). These are selected associations from a secondary source. No external texts copied. |

All readings use one manual confirmation by default. No additional recitation counts inferred. The Fajr and Maghrib boundaries are local scheduling conventions. Adjusted prayer data takes precedence over device wall-clock guesses. After Maghrib the schedule uses tomorrow’s adjusted or locally entered lunar date. Before Fajr it uses the current date for the same night. With missing or incompatible times a labelled daytime timetable remains available and night rules are suspended. Tomorrow's times are cached when the existing prayer service retrieves them. Refresh location after travel.

Civil-day snapshots include saved labels, source keys, counters and elapsed periods. Older records without a saved Hijri label retain their original activities and use a calculated label. Opening an unrecorded historical date returns an empty list. A night reading confirmed before midnight is suppressed after midnight for that same night. An unfinished reading can appear on both civil days. No unattended backfill. See AUDIT.md for edition limits.

## Build 1410

Each adjusted prayer entry enables a separate post-0 through post-4 Arabic selection once its time has arrived. Read after performing the relevant prayer. Confirmation records a reading only. No counter or obligation inferred. See the chapter 2 reference and directions in AUDIT.md. After midnight before Fajr, Ramadan cards surface Baha and Abu Hamza for sahar. This is an advance display window for the pre-dawn period, not a ruling on the precise beginning of sahar. The Ashura route opens the separate Arabic Wikisource body with both hundredfold directions preserved in the text.

The eligibility guide includes Thursday, Friday, first Thursday, first Wednesday of the middle ten, and Ghadir according to Minhaj 1064. No voluntary fasting card for Ramadan or the two Eids. The last Thursday is not separately predicted from uncertain month length. Personal check-ins and custom repetitions do not constitute religious prescriptions. No automatic classification of disputed acts as recommended or obligatory.

## RC2 · build 1502 · supersedes the earlier last-Thursday limitation

Review against [Minhaj al-Salihin 1064–1067](https://www.sistani.org/arabic/book/23720/4709/) and [conditions, including 1035](https://www.sistani.org/arabic/book/23720/4704/). The activity is reading a guide. No fast is recorded or eligibility inferred from Qada records. The app does not decide the start of a fast.

* 1064 gives a preferred pattern for three days per month. First Thursday falls on days 1–7, first Wednesday of the middle ten on 11–17 and last Thursday on 24–30 or day 23 in a 29-day month. Day 23 uses the entered month length or the estimated date one week later. Thursday and Friday remain independent reasons. One guide combines all reasons.
* The Prophet’s birth and Mab‘ath are named in 1064. Dates 3/17 and 7/27 use the separate Duas.org calendar records. Rajab and Sha‘ban, Muharram 1/3/7, Dahw, Arafah, Ghadir and Mubahala remain covered. Nowruz is named but lacks an approved regional date rule. It is withheld.
* 1064–65 qualify Arafah by lunar uncertainty and strength for supplication. 1065 also covers guest and child permission. 1066 prohibits both Eids and Tashriq for those in Mina. The app suppresses the guide for everyone on 12/11–13 to avoid assuming location. It also suppresses it in Ramadan and on both Eids. See the guide for doubt-day intention, continuous fasting and vows. 1067 separates spousal permission, rights and objection.
* Travel, harm and outstanding Ramadan fasts require separate consideration. Rule 1035 distinguishes learning or remembering after finishing. No blanket inference from other debts. Check the Arabic original for exceptions.

Reviewer tasks include confirming the Arabic summaries and their level of precaution, checking month-end uncertainty and evaluating overlaps with other restrictions. The current weekday and night subset above remains limited. No full Mafatih schedule or scholarly clearance.

## RC3

The inventory and conditional classifications from RC2 remain in effect. The code path for linked counters now avoids rebuilding the hidden dashboard per tap. Dates, goals and history keys are unchanged. High-latitude estimated times still influence prayer and night selection. This is an unresolved limitation. No additional monthly practice has been inferred from a historical date. Review items 198–213 in the matrix before expanding automatic suggestions.

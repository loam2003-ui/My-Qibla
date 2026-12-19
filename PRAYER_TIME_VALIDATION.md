# RC3 · prayer estimates and local validation

**Unresolved for religious reliance.** The [90 observations](evidence/seasonal.csv) use method 0, school 0 and provider ANGLE_BASED handling at ten city centres. Nine 2026 dates include both solstices, March 1 in the expected Ramadan period and regional clock-change dates. All metadata matched the requested coordinates and IANA zones. Offsets in the CSV are at local midnight. A transition day can change offset after that point. [Independent deltas](evidence/seasonal-deltas.csv) use the approximate NOAA fractional-year declination and equation of time, local noon offset and direct altitude crossings. Positive means provider later. These calculations omit elevation, terrain and local observation.

| June 21 | Provider | Approximate direct crossing | RC3 treatment |
|---|---|---|---|
| Calgary Isha | 23:39 | 00:29 next date, difference −50.4 min | Retain estimate, withhold countdown |
| London Isha | 23:05 | 00:05 next date, difference −59.8 min | Same |
| Stockholm Maghrib | 22:30 | 22:56, difference −25.9 min | Same |

The estimates are before user adjustments. June Fajr at 16° has no direct crossing at these three locations. Stockholm also lacks a 14° Isha crossing. Angle-based night fractions can shorten twilight even where a crossing exists. The observed gaps are consistent with that limitation. No angle or offset was fitted to erase them. Sunrise and sunset checks use 0.833°, Maghrib 4°, Isha 14°. Solar noon is a comparison for Dhuhr. Asr is recorded as returned and has no independent legal determination here. See [NOAA equations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF).

[Islamic Centre of England, London, June 2026](https://ic-el.uk/wp-content/icel/praying_timetable/prayer_times_en.php?city=London&month=6) gives June 21 dawn 02:21, sunrise 04:43, noon 13:02, Maghrib 21:37, midnight 23:51. The app provider gives 02:45, 04:43, 13:02 and 21:50 respectively. The local table supplies no separate Isha. Its method and applicability to an individual require confirmation. No validated local comparison obtained for Calgary or Stockholm.

[Minhaj 501–502 and surrounding guidance](https://www.sistani.org/arabic/book/23720/4623/) address true dawn, noon, sunset, eastern redness and night midpoint. A provider name cannot certify these signs. RC3 retains the sunset to following dawn elapsed midpoint estimate where available, suppressing it at the existing high-latitude warning boundary. Imsak is a precautionary display. Seek local qualified advice before fasting. The existing 48° threshold is a software precaution, never a religious boundary. RC3 also withholds the entire next-prayer countdown and newly scheduled page prayer alerts there. On Android refresh, high-latitude prayer entries are excluded from the seven-day schedule and widget. Previously scheduled OS alerts may remain until successful refresh. Estimated times can still affect Daily A’maal. Manual adjustments remain available. The separate clock test uses Toronto spring and autumn overnight changes.

## Local comparison file

Settings → مقارنة جدول محلي accepts a JSON file up to 150000 bytes. Supply source, zone, lat, lon and days. The date must be today on the device, the location an exact match and the zone the browser's IANA name. A day maps Fajr, Sunrise, Dhuhr, Asr, Sunset, Maghrib and Isha to 24-hour HH:MM strings. Use only a local authority's complete table. Missing fields must not be guessed. This transient display does not authenticate a publisher, override prayer times, alter alerts or write a backup. Signed provider integration remains open.

// One personal check-in per reading, never a prescribed repetition count.
export const sources = {
  fasting: "https://www.sistani.org/arabic/book/23720/4709/",
  baha: "https://ar.wikisource.org/w/index.php?oldid=493622",
  hamza: "https://ar.wikisource.org/w/index.php?oldid=496856",
  ashura: "https://ar.wikisource.org/w/index.php?oldid=254488",
  post: "https://fa.wikisource.org/w/index.php?oldid=102189",
  daily: "https://www.sistani.org/arabic/book/23720/4655/",
  weekday: "https://fa.wikisource.org/w/index.php?oldid=142637",
  visit: "https://fa.wikisource.org/w/index.php?oldid=142639",
  friday: "https://fa.wikisource.org/w/index.php?oldid=142936",
  sahifa: "https://ar.wikisource.org/w/index.php?oldid=591900",
  qadr: "https://www.duas.org/ramadan-laylat-ul-qadr-amaal-dua-common.html",
  special: "https://www.duas.org/ramadan-laylat-ul-qadr-amaal-dua-23.html",
  nightly: "https://www.duas.org/ramadan-every-night-dua.html",
  entry: "https://www.duas.org/ramadan-amaal-dua-first-night.html",
};
const visits = [[31, 38], [52, 59], [67], [75], [83], [91], [22]];
const names = [
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];
export function period(times, minute) {
  if (
    !times ||
    !Number.isInteger(times.Fajr) ||
    !Number.isInteger(times.Maghrib) ||
    times.Fajr < 0 ||
    times.Maghrib >= 1440 ||
    times.Fajr >= times.Maghrib
  )
    return "unknown";
  return minute < times.Fajr
    ? "dawn"
    : minute < times.Maghrib
      ? "day"
      : "evening";
}
export function schedule(weekday, hijri, tomorrow, phase, monthLength) {
  const rows = new Map();
  function add(type, reason, ref) {
    if (!rows.has(type)) rows.set(type, []);
    rows.get(type).push({ reason, ref });
  }
  const night = phase === "evening" || phase === "dawn";
  const w = (weekday + Number(phase === "evening")) % 7;
  const { month, day } = phase === "evening" ? tomorrow : hijri;
  if (!night) {
    const reason = "أعمال يوم " + names[w];
    add("dua", reason, "weekday");
    if (month===1 && day===10) add("ashura","قراءة زيارة عاشوراء · ١٠ محرم","ashura");
    // Opens the eligibility guide, never records a completed fast.
    const guide = (label) =>
      add("fast-guide", label + " · راجع شروط الصوم وموانعه ١٠٦٤–١٠٦٧", "fasting");
    // Conservative suppression on Tashriq as presence in Mina is unknown.
    const excluded = month === 9 || (month === 10 && day === 1) ||
      (month === 12 && day >= 10 && day <= 13);
    if (!excluded) {
      if (w === 4 || w === 5) guide(reason);
      if (w === 3 && day >= 11 && day <= 17) guide("أول أربعاء في العشر الأواسط");
      if (w === 4 && day <= 7) guide("أول خميس من الشهر");
      if (w === 4 && (day >= 24 || (day === 23 && monthLength === 29)))
        guide("آخر خميس وفق تقويم التطبيق · تحقّق من نهاية الشهر");
      // Dates from calendar records, not specified numerically in 1064.
      if (month === 3 && day === 17) guide("مولد النبي ﷺ وفق تقويم المصدر");
      if (month === 7 && day === 27) guide("المبعث وفق تقويم المصدر");
      if(month===12 && day===18) guide("يوم الغدير");
      if (month === 7) guide("أعمال شهر رجب");
      if (month === 8) guide("أعمال شهر شعبان");
      if (month === 1 && [1, 3, 7].includes(day)) guide("أعمال " + day + " محرم");
      if (month === 11 && day === 25) guide("دحو الأرض");
      if (month === 12 && day === 24) guide("يوم المباهلة");
      if (month === 12 && day === 9)
        guide("عرفة · مع عدم الشك في الهلال وعدم الضعف عن الدعاء");
    }
    for (const n of visits[w]) add("visit-" + n, reason, "visit");
    if (w === 5) add("adha", reason + " · الصحيفة ٤٨", "sahifa");
    if (month === 12 && day === 9)
      add("arafa", "أعمال يوم عرفة · الصحيفة ٤٧", "sahifa");
    if (month === 12 && day === 10)
      add("adha", "أعمال يوم الأضحى · الصحيفة ٤٨", "sahifa");
  } else {
    if (w === 5) add("kumayl", "أعمال ليلة الجمعة", "friday");
    if (month===9 && phase==="dawn") {
      add("ram-baha","أعمال شهر رمضان · للسحر قبل الفجر","baha");
      add("ram-hamza","أعمال شهر رمضان · للسحر قبل الفجر","hamza");
    }
    if (month === 9) add("nightly", "أعمال شهر رمضان · كل ليلة", "nightly");
    if (month === 9 && day === 1) {
      add("ramadan", "دخول شهر رمضان · الصحيفة ٤٤", "sahifa");
      add("resume", "أول ساعات شهر رمضان", "entry");
    }
    if (month === 9 && [19, 21, 23].includes(day)) {
      const reason = "أعمال ليلة القدر المحتملة · " + day + " رمضان";
      add("kumayl", reason, "qadr");
      add("surah-56", reason, "qadr");
      if (day === 23)
        for (const n of [29, 30, 44]) add("surah-" + n, reason, "special");
    }
  }
  return rows;
}

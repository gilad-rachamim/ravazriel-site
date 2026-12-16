/* Hebrew calendar + date rules for kli-luach.html. Calendar = port of hebdate.py (Reingold-Dershowitz).
   Months: Nisan=1 ... Adar=12, Adar II=13; the year starts at Tishrei=7. "fixed" = day number (1 = 1.1.0001).
   Tested by test_luach.py against hebdate.py and against dates the rabbi himself calculated. */
(function (root) {
  'use strict';
  var EPOCH = -1373427, NISAN = 1, IYYAR = 2, SIVAN = 3, TAMMUZ = 4, AV = 5, ELUL = 6,
      TISHREI = 7, HESHVAN = 8, KISLEV = 9, TEVET = 10, SHEVAT = 11, ADAR = 12, ADAR2 = 13;

  function div(a, b) { return Math.floor(a / b); }
  function isLeap(y) { return (7 * y + 1) % 19 < 7; }
  function lastMonth(y) { return isLeap(y) ? ADAR2 : ADAR; }
  function elapsed(y) {
    var months = div(235 * y - 234, 19), parts = 12084 + 13753 * months, day = 29 * months + div(parts, 25920);
    if ((3 * (day + 1)) % 7 < 3) day++;
    return day;
  }
  function newYear(y) {
    var a = elapsed(y - 1), b = elapsed(y), c = elapsed(y + 1);
    return EPOCH + b + (c - b === 356 ? 2 : b - a === 382 ? 1 : 0);
  }
  function yearDays(y) { return newYear(y + 1) - newYear(y); }
  function len(m, y) {
    if (m === IYYAR || m === TAMMUZ || m === ELUL || m === TEVET || m === ADAR2) return 29;
    if (m === ADAR && !isLeap(y)) return 29;
    if (m === HESHVAN && yearDays(y) % 10 !== 5) return 29;
    if (m === KISLEV && yearDays(y) % 10 === 3) return 29;
    return 30;
  }
  function toFixed(h) {
    var y = h[0], m = h[1], d = h[2], f = newYear(y) + d - 1, i;
    if (m < TISHREI) {
      for (i = TISHREI; i <= lastMonth(y); i++) f += len(i, y);
      for (i = NISAN; i < m; i++) f += len(i, y);
    } else {
      for (i = TISHREI; i < m; i++) f += len(i, y);
    }
    return f;
  }
  function fromFixed(f) {
    var y = div((f - EPOCH) * 98496, 35975351), m;
    while (newYear(y + 1) <= f) y++;
    while (newYear(y) > f) y--;
    m = f < toFixed([y, NISAN, 1]) ? TISHREI : NISAN;
    while (f > toFixed([y, m, len(m, y)])) m = m < lastMonth(y) ? m + 1 : NISAN;
    return [y, m, f - toFixed([y, m, 1]) + 1];
  }
  /* civil date <-> fixed (UTC arithmetic only, no time zones) */
  function civilToFixed(y, m, d) {
    var t = new Date(Date.UTC(2000, m - 1, d));
    t.setUTCFullYear(y);
    return Math.round(t.getTime() / 864e5) + 719163;
  }
  function fixedToCivil(f) {
    var t = new Date((f - 719163) * 864e5);
    return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()];
  }
  function weekday(f) { return ((f % 7) + 7) % 7; } /* 0 = Sunday ... 6 = Shabbat */

  /* ---------- text ---------- */
  var NAMES = ['', 'ניסן', 'אייר', 'סיוון', 'תמוז', 'אב', 'אלול', 'תשרי', 'חשוון', 'כסלו', 'טבת', 'שבט', 'אדר', 'אדר ב׳'];
  var DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  function monthName(m, y) { return m === ADAR && isLeap(y) ? 'אדר א׳' : NAMES[m]; }
  function gematria(n) {
    var vals = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'],
      [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']], s = '', i;
    while (n >= 400) { s += 'ת'; n -= 400; }
    for (i = 0; i < vals.length; i++) {
      if (n >= vals[i][0]) {
        if (n === 15 || n === 16) { s += n === 15 ? 'טו' : 'טז'; break; }
        s += vals[i][1]; n -= vals[i][0];
      }
    }
    return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
  }
  function hstr(h) { return gematria(h[2]) + ' ב' + monthName(h[1], h[0]) + ' ' + gematria(h[0] % 1000); }
  function cstr(f) { var c = fixedToCivil(f); return c[2] + '.' + c[1] + '.' + c[0]; }
  function dayName(f) { var w = weekday(f); return w === 6 ? 'שבת' : 'יום ' + DAYS[w]; }

  /* ---------- months arithmetic ---------- */
  function nextMonth(y, m) {
    if (m === ELUL) return [y + 1, TISHREI];
    return [y, m === lastMonth(y) ? NISAN : m + 1];
  }
  /* n Hebrew months later (Adar I and II both count). A missing day 30 = end of that month (record 41601). */
  function addMonths(h, n) {
    var p = [h[0], h[1]], i;
    for (i = 0; i < n; i++) p = nextMonth(p[0], p[1]);
    return { d: [p[0], p[1], Math.min(h[2], len(p[1], p[0]))], short: h[2] > len(p[1], p[0]) };
  }

  /* ---------- holidays, Israel ---------- */
  function isYomTov(h) {
    var m = h[1], d = h[2];
    return (m === TISHREI && (d === 1 || d === 2 || d === 10 || d === 15 || d === 22)) ||
      (m === NISAN && (d === 15 || d === 21)) || (m === SIVAN && d === 6);
  }
  function isCholHamoed(h) { return (h[1] === TISHREI && h[2] >= 16 && h[2] <= 21) || (h[1] === NISAN && h[2] >= 16 && h[2] <= 20); }
  function isFestival(f) { var h = fromFixed(f); return isYomTov(h) || isCholHamoed(h); }
  function hasFestival(from, to) { for (var f = from; f <= to; f++) if (isFestival(f)) return true; return false; }
  function isPurim(h) { return h[2] === 14 && h[1] === lastMonth(h[0]); }
  function isHoly(f) { return weekday(f) === 6 || isYomTov(fromFixed(f)); }

  /* ---------- yahrzeit ---------- */
  /* the date of the day of passing in Hebrew year y; rule = which special rule was used */
  function yahrzeit(death, y) {
    var dy = death[0], m = death[1], d = death[2], rule = '';
    if (m === ADAR && !isLeap(dy)) {
      if (isLeap(y)) { m = ADAR2; rule = 'adarPlain'; }
    } else if (m === ADAR) { /* died in Adar I */
      if (isLeap(y)) rule = 'adarSame';
      else if (d === 30) return { d: [y, ADAR, 29], rule: 'adar30' };
      else rule = 'adarMerged';
    } else if (m === ADAR2) {
      if (isLeap(y)) rule = 'adarSame';
      else { m = ADAR; rule = 'adarMerged'; }
    }
    if (d > len(m, y)) {
      if (m === KISLEV) return { d: [y, TEVET, 1], rule: 'kislev30' };
      if (m === HESHVAN) return { d: [y, HESHVAN, 29], rule: 'heshvan30' };
    }
    return { d: [y, m, Math.min(d, len(m, y))], rule: rule };
  }

  /* which evening the meal is made, and which morning the grave is visited, for a date "f" */
  function azkaraDay(f) {
    var h = fromFixed(f), w = weekday(f), r = { eve: f - 1, visit: f, moved: '', flag: '' };
    if (w === 6 || w === 0) {
      var thu = f - (w === 6 ? 2 : 3);
      r.eve = thu; r.visit = thu + 1; r.moved = 'weekend';
      if (isPurim(fromFixed(thu))) { r.eve = thu - 2; r.visit = thu - 1; r.moved = 'purim'; }
    }
    if (h[1] === TISHREI && h[2] <= 2) r.flag = 'rosh';
    else if (h[1] === TISHREI && h[2] === 9) r.flag = 'erevKippur';
    else if (isCholHamoed(h)) r.flag = 'cholHamoed';
    else if (isYomTov(h)) r.flag = 'yomTov';
    if (r.flag && r.flag !== 'erevKippur') { r.eve = null; r.visit = null; }
    return r;
  }
  /* the last Shabbat before the day of passing; on Shabbat itself - from the start of that week */
  function kaddishResume(f) { return weekday(f) === 6 ? { d: f - 6, week: true } : { d: f - weekday(f) - 1, week: false }; }

  function mourning(death, burial) {
    var fb = toFixed(burial), out = {};
    out.shiva = fb + 6;
    out.shivaFestival = hasFestival(fb, fb + 6);
    out.shloshim = fb + 29;
    out.festival = hasFestival(fb, fb + 29);
    /* the one case the rabbi answered: buried on 14 Nisan -> 16 days after Pesach (record 32940) */
    out.pesachEve = burial[1] === NISAN && burial[2] === 14 ? toFixed([burial[0], IYYAR, 7]) : 0;
    out.eleven = addMonths(death, 11);
    out.elevenBurial = addMonths(burial, 11);
    out.twelveEnd = addMonths(burial, 12);
    out.year1 = yahrzeit(death, death[0] + 1);
    return out;
  }

  /* ---------- bar mitzva ---------- */
  function barMitzvah(birth) {
    var by = birth[0], m = birth[1], d = birth[2], y = by + 13, rule = '';
    if (m === ADAR && !isLeap(by)) {
      if (isLeap(y)) { m = ADAR2; rule = 'adarPlain'; }
    } else if (m === ADAR) { /* born in Adar I */
      if (isLeap(y)) return { d: null, rule: 'adarAsk' };
      rule = 'adarFirst';
    } else if (m === ADAR2) {
      if (!isLeap(y)) { m = ADAR; rule = 'adarSecond'; } else rule = 'adarSame';
    }
    if (d > len(m, y)) { /* no such day: of age once the month ends */
      var p = nextMonth(y, m);
      return { d: [p[0], p[1], 1], rule: m === KISLEV ? 'kislev30' : m === ADAR ? 'adar30' : 'missing30' };
    }
    return { d: [y, m, d], rule: rule };
  }

  /* ---------- pidyon ---------- */
  /* the first evening (civil date) on or after "eve" whose night is neither Shabbat nor Yom Tov */
  function weekdayEvening(eve) {
    var moved = '';
    while (isHoly(eve + 1)) {
      moved = isYomTov(fromFixed(eve + 1)) ? 'yomTov' : moved || 'shabbat';
      eve++;
    }
    return { eve: eve, moved: moved };
  }
  function pidyonDay31(birth) { return toFixed(birth) + 30; }

  var api = {
    isLeap: isLeap, len: len, toFixed: toFixed, fromFixed: fromFixed, civilToFixed: civilToFixed, fixedToCivil: fixedToCivil,
    weekday: weekday, monthName: monthName, gematria: gematria, hstr: hstr, cstr: cstr, dayName: dayName, addMonths: addMonths,
    yahrzeit: yahrzeit, azkaraDay: azkaraDay, kaddishResume: kaddishResume, mourning: mourning, barMitzvah: barMitzvah,
    pidyonDay31: pidyonDay31, weekdayEvening: weekdayEvening, isYomTov: isYomTov, isPurim: isPurim,
    lastMonth: lastMonth
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AZL = api;
})(typeof window !== 'undefined' ? window : this);

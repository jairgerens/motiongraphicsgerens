// Reloj Flip · Solo tarjetas. The hour and the minutes on 2 flip cards of glass, over the sky of the moment as the iOS Weather app
// paints it: blue by day, warm around sunrise and sunset, grey in rain, deep blue at night. At the foot of the cards: the day and the date,
// the weather now with today's high and low. The figures are shapes, far larger than text may be: their outlines are those of
// Inter Display Light by Rasmus Andersson (SIL Open Font License 1.1), each in a cell 1200 units wide, from the top of the figures down.
const FIG = {
  0: "M601 1536C919 1536 1127 1233 1127 771C1127 307 919 4 601 4C282 4 73 307 73 771C73 1233 282 1536 601 1536ZM601 1414C359 1414 202 1164 202 771C202 377 359 126 601 126C842 126 999 377 999 771C999 1164 842 1414 601 1414Z",
  1: "M845 25L708 25L356 260L356 400L712 164L714 164L714 1515L845 1515Z",
  2: "M121 1515L1079 1515L1079 1393L306 1393L306 1391L739 982C965 770 1064 629 1064 444C1064 186 872 2 599 2C315 2 125 201 125 480L253 480C253 267 385 124 599 124C804 124 935 253 935 448C935 603 852 709 649 902L121 1399Z",
  3: "M603 1538C894 1538 1106 1356 1106 1106C1106 926 976 782 775 747L775 745C951 696 1059 567 1059 408C1059 173 861 2 595 2C322 2 128 182 128 438L259 438C259 245 392 123 594 123C793 123 926 239 926 415C926 581 777 688 568 688L481 688L481 811L568 811C806 811 973 929 973 1106C973 1289 822 1417 600 1417C377 1417 231 1287 231 1079L94 1079C94 1349 307 1538 603 1538Z",
  4: "M37 1134L803 1134L803 1515L933 1515L933 1134L1164 1134L1164 1012L933 1012L933 25L766 25L37 1024ZM803 1012L195 1012L195 1011L802 178L803 178Z",
  5: "M596 1535C889 1535 1089 1326 1089 1034C1089 745 898 538 624 538C472 538 353 597 271 689L269 689L312 147L1026 147L1026 25L190 25L133 859L262 859C310 732 445 661 609 661C815 661 958 817 958 1036C958 1253 811 1413 596 1413C397 1413 257 1283 246 1103L111 1103C118 1351 319 1535 596 1535Z",
  6: "M612 1536C898 1536 1096 1326 1096 1048C1096 770 893 564 628 564C452 564 295 658 237 792L235 792C232 377 374 126 640 126C805 126 917 228 945 386L1077 386C1050 157 878 4 633 4C258 4 105 366 105 834C105 1290 300 1536 612 1536ZM612 1414C425 1414 279 1269 260 1057C244 855 407 686 612 686C811 686 965 844 965 1048C965 1250 811 1414 612 1414Z",
  7: "M248 1515L391 1515L1075 154L1075 25L125 25L125 147L937 147L937 148Z",
  8: "M600 1536C883 1536 1093 1361 1093 1123C1093 928 950 767 765 739C931 703 1040 565 1040 395C1040 171 848 4 600 4C350 4 160 171 160 395C160 566 268 703 436 739C249 766 107 927 107 1123C107 1361 317 1536 600 1536ZM600 1414C388 1414 240 1292 240 1117C240 939 394 805 600 805C806 805 959 939 959 1117C959 1293 812 1414 600 1414ZM600 687C421 687 292 568 292 403C292 240 421 124 600 124C780 124 908 240 908 403C908 569 779 687 600 687Z",
  9: "M566 1536C941 1536 1096 1174 1096 706C1096 250 902 4 590 4C303 4 105 211 105 490C105 767 309 971 573 971C749 971 904 882 962 748L964 748C966 1163 824 1414 558 1414C393 1414 279 1312 251 1154L119 1154C146 1383 321 1536 566 1536ZM589 849C391 849 237 693 237 490C237 287 390 126 590 126C776 126 922 268 941 480C958 682 794 849 589 849Z",
};
const GLYPH = {
  sun: { accent: "M14.2 10C14.2 12.3 12.3 14.2 10 14.2C7.7 14.2 5.8 12.3 5.8 10C5.8 7.7 7.7 5.8 10 5.8C12.3 5.8 14.2 7.7 14.2 10ZM16.4 10.7L18.6 10.7L18.6 9.3L16.4 9.3ZM14 15L15.6 16.6L16.6 15.6L15 14ZM9.3 16.4L9.3 18.6L10.7 18.6L10.7 16.4ZM5 14L3.4 15.6L4.4 16.6L6 15ZM3.6 9.3L1.4 9.3L1.4 10.7L3.6 10.7ZM6 5L4.4 3.4L3.4 4.4L5 6ZM10.7 3.6L10.7 1.4L9.3 1.4L9.3 3.6ZM15 6L16.6 4.4L15.6 3.4L14 5Z" },
  moon: { accent: "M7.2 4.4C5.5 5.5 4.4 7.4 4.4 9.6C4.4 13 7.1 15.8 10.6 15.8C12.6 15.8 14.4 14.8 15.6 13.3C15.1 13.4 14.6 13.4 14.1 13.4C10.4 13.4 7.4 10.4 7.4 6.7C7.4 5.9 7.5 5.1 7.2 4.4Z" },
  partly: { body: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", accent: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8ZM18.6 8.6L20 8.6L20 7.4L18.6 7.4ZM7.4 7.4L6 7.4L6 8.6L7.4 8.6ZM9.5 3.6L8.5 2.6L7.6 3.5L8.6 4.5ZM13.6 2.4L13.6 1L12.4 1L12.4 2.4ZM17.4 4.5L18.4 3.5L17.5 2.6L16.5 3.6Z" },
  partlyNight: { body: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", accent: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z" },
  cloud: { body: "M5.6 16.4C3.7 16.4 2.2 14.9 2.2 13C2.2 11.3 3.5 9.8 5.2 9.6C6 7.2 7.9 5.4 10.2 5.4C12.9 5.4 15.1 7.6 15.5 10.4C16.9 10.7 17.8 12 17.8 13.4C17.8 15.1 16.6 16.4 15 16.4Z" },
  fog: { body: "M5.6 14.4C3.7 14.4 2.2 12.9 2.2 11C2.2 9.3 3.5 7.8 5.2 7.6C6 5.2 7.9 3.4 10.2 3.4C12.9 3.4 15.1 5.6 15.5 8.4C16.9 8.7 17.8 10 17.8 11.4C17.8 13.1 16.6 14.4 15 14.4Z", accent: "M4 17.3L16 17.3L16 15.9L4 15.9ZM6 19.7L14 19.7L14 18.3L6 18.3Z" },
  rain: { body: "M5.6 14.4C3.7 14.4 2.2 12.9 2.2 11C2.2 9.3 3.5 7.8 5.2 7.6C6 5.2 7.9 3.4 10.2 3.4C12.9 3.4 15.1 5.6 15.5 8.4C16.9 8.7 17.8 10 17.8 11.4C17.8 13.1 16.6 14.4 15 14.4Z", accent: "M5.9 16.1L5 18.3L6.4 18.9L7.3 16.7ZM9.9 16.1L9 18.3L10.4 18.9L11.3 16.7ZM13.9 16.1L13 18.3L14.4 18.9L15.3 16.7Z" },
  snow: { body: "M5.6 14.4C3.7 14.4 2.2 12.9 2.2 11C2.2 9.3 3.5 7.8 5.2 7.6C6 5.2 7.9 3.4 10.2 3.4C12.9 3.4 15.1 5.6 15.5 8.4C16.9 8.7 17.8 10 17.8 11.4C17.8 13.1 16.6 14.4 15 14.4Z", accent: "M7.2 17.6C7.2 18.2 6.8 18.6 6.2 18.6C5.6 18.6 5.2 18.2 5.2 17.6C5.2 17 5.6 16.6 6.2 16.6C6.8 16.6 7.2 17 7.2 17.6ZM11 18.6C11 19.2 10.6 19.6 10 19.6C9.4 19.6 9 19.2 9 18.6C9 18 9.4 17.6 10 17.6C10.6 17.6 11 18 11 18.6ZM14.8 17.6C14.8 18.2 14.4 18.6 13.8 18.6C13.2 18.6 12.8 18.2 12.8 17.6C12.8 17 13.2 16.6 13.8 16.6C14.4 16.6 14.8 17 14.8 17.6Z" },
  storm: { body: "M5.6 14.4C3.7 14.4 2.2 12.9 2.2 11C2.2 9.3 3.5 7.8 5.2 7.6C6 5.2 7.9 3.4 10.2 3.4C12.9 3.4 15.1 5.6 15.5 8.4C16.9 8.7 17.8 10 17.8 11.4C17.8 13.1 16.6 14.4 15 14.4Z", accent: "M10.9 13.6L8 17.6L10.1 17.6L9.1 20L12.6 15.8L10.4 15.8L11.6 13.6Z" },
};
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const shape = s => [...s.matchAll(/([MLCZ])([^MLCZ]*)/g)].map(m => [m[1], ...m[2].trim().split(" ").filter(Boolean).map(Number)]);
const r4 = v => Math.round(v * 1e4) / 1e4;
const FIGURE = Object.fromEntries(Object.entries(FIG).map(([k, s]) => [k, shape(s)]));
const MARK = Object.fromEntries(Object.entries(GLYPH).map(([k, g]) => [k, { body: g.body && shape(g.body), accent: g.accent && shape(g.accent) }]));

// Weather codes of Open-Meteo
const KIND = c => (c <= 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 67 || (c >= 80 && c <= 82) ? "rain" : c <= 77 || c === 85 || c === 86 ? "snow" : "storm");
const WORD = c => (c === 0 ? "Despejado" : c === 1 ? "Mayormente despejado" : c === 2 ? "Parcialmente nublado" : c === 3 ? "Nublado" : c <= 48 ? "Niebla" : c <= 57 ? "Llovizna" : c <= 67 ? "Lluvia" : c <= 77 ? "Nieve" : c <= 82 ? "Chubascos" : c <= 86 ? "Chubascos de nieve" : "Tormenta");
const ACCENT = { sun: "#FFD60A", moon: "#FFD60A", partly: "#FFD60A", partlyNight: "#FFD60A", storm: "#FFD60A", rain: "#64D2FF", snow: "#FFFFFF", fog: "#D1D1D6" };
// The sky that one feels: high, thin clouds hardly hide the sun, so only the low and middle ones make it cloudy.
// Models paint rain for a trace or a slim chance: it rains here only with 0.3 mm or more in the hour and a chance of 40% or more.
const WET = c => (c >= 51 && c <= 67) || (c >= 71 && c <= 86) || c >= 95;
const felt = (code, low, mid, mm, prob) => {
  if (WET(code) && (typeof mm !== "number" || mm >= 0.3) && (typeof prob !== "number" || prob >= 40)) return code;
  const c = WET(code) ? 3 : code;   // rain that does not fall: keep only its clouds
  return c > 3 || typeof low !== "number" ? c : (x => (x < 25 ? 0 : x < 70 ? 2 : 3))(Math.max(low, mid ?? 0));
};
const markOf = (code, day) => { const k = KIND(code); return k === "clear" ? (day ? "sun" : "moon") : k === "partly" ? (day ? "partly" : "partlyNight") : k; };
const ICON = { sun: "sun", moon: "moon", partly: "cloud-sun", partlyNight: "cloud-moon", cloud: "cloud", fog: "cloud-fog", rain: "cloud-rain", snow: "cloud-snow", storm: "cloud-lightning" };

// The sky of the moment, top to bottom: each stop holds white text.
const SKY = { clear: ["#2A74D6", "#1550B0"], partly: ["#2F6CC0", "#1A4A96"], cloud: ["#56657B", "#364357"], fog: ["#5E6A78", "#3A4450"], rain: ["#465670", "#253247"], snow: ["#4F6F98", "#2E4870"], storm: ["#414663", "#1D2034"] };
const NIGHT = ["#22346A", "#0B1230"], NIGHT_GREY = ["#2E3646", "#12161F"], DUSK = ["#B4502C", "#572A78"];
const dim = hex => "#" + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.78).toString(16).padStart(2, "0")).join("");
const skyOf = (kind, phase) => { const clearish = kind === "clear" || kind === "partly";
  const s = phase === "night" ? (clearish ? NIGHT : NIGHT_GREY) : phase === "dusk" && clearish ? DUSK : SKY[kind];
  return { linear: s.map(c => ({ light: c, dark: dim(c) })), from: "top", to: "bottom" }; };
const INK = "#FFFFFF", SOFT = "#FFFFFFC4";

const deg = v => Math.round(v) + "°";
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const todayOf = (w, now) => w?.days?.find(d => now >= d.at && now < d.at + 864e5) ?? null;
// The weather of this minute. Each hourly entry holds the temperature at its time and the sky of the hour before it:
// the temperature runs between the hour that has begun and the next one, the sky is the next one's, whose hour holds this minute.
const nowOf = (w, now) => { if (!w) return null;
  const i = w.hours.findIndex(x => x.at > now), h = w.hours[i < 0 ? w.hours.length - 1 : i - 1], n = i < 0 ? null : w.hours[i];
  if (h && now - h.at < 36e5) {
    const k = n ? (now - h.at) / (n.at - h.at) : 0, temp = n ? h.temp + (n.temp - h.temp) * k : h.temp;
    return { temp, code: n && n.at - now <= 36e5 ? n.code : h.code, day: h.day };
  }
  return now - w.got < 2 * 36e5 ? { temp: w.temp, code: w.code, day: null } : null; };
// Day, night, or the hour around sunrise and sunset.
const phaseOf = (ctx, w) => { const d = todayOf(w, ctx.now);
  if (d?.rise && d?.set) return Math.abs(ctx.now - d.rise) < 27e5 || Math.abs(ctx.now - d.set) < 27e5 ? "dusk" : ctx.now > d.rise && ctx.now < d.set ? "day" : "night";
  const h = +formatOf("en-US", { hour: "numeric", hourCycle: "h23", timeZone: ctx.timeZone }).format(new Date(ctx.now)); return h >= 6 && h < 18 ? "day" : "night"; };
const timeOf = ctx => {
  const h12 = ctx.units.hours === 12, parts = formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hourCycle: h12 ? "h12" : "h23", timeZone: ctx.timeZone }).formatToParts(new Date(ctx.now));
  const get = type => parts.find(p => p.type === type)?.value ?? "";
  return { hh: get("hour").padStart(2, "0"), mm: get("minute").padStart(2, "0"), ap: h12 ? get("dayPeriod") : "" };   // 2 figures on each card, as a flip clock has them
};
const hourLabel = (ctx, at) => formatOf(ctx.locale, { hour: "numeric", hourCycle: ctx.units.hours === 12 ? "h12" : "h23", timeZone: ctx.timeZone }).formatToParts(new Date(at)).find(p => p.type === "hour")?.value ?? "";

// SHAPES, in 0...1 of the whole widget
// The 2 figures of a card: a cell 1200 units wide for each, 1540 high, at em points per 2048 units.
const figures = (s, x, y, em, W, H) => { const k = em / 2048; return [...s].flatMap((ch, i) => FIGURE[ch].map(([t, ...n]) => [t, ...n.map((v, j) => r4(j % 2 ? (y + v * k) / H : (x + (i * 1200 + v) * k) / W))])); };
const card = (x, y, w, h, r, W, H) => { const X = v => r4(v / W), Y = v => r4(v / H);
  return [["M", X(x + r), Y(y)], ["L", X(x + w - r), Y(y)], ["Q", X(x + w), Y(y), X(x + w), Y(y + r)], ["L", X(x + w), Y(y + h - r)], ["Q", X(x + w), Y(y + h), X(x + w - r), Y(y + h)],
    ["L", X(x + r), Y(y + h)], ["Q", X(x), Y(y + h), X(x), Y(y + h - r)], ["L", X(x), Y(y + r)], ["Q", X(x), Y(y), X(x + r), Y(y)], ["Z"]]; };
// The weather glyph: a white body and an accent of color, on a 20 x 20 grid.
const glyph = (key, size, x, y, label) => { const m = MARK[key], P = (d, fill, o) => d && Path({ d: d.map(([t, ...n]) => [t, ...n.map(v => r4(v / 20))]), fill, width: size, height: size, offset: { x, y }, ...o });
  return [P(m.body, INK, { label }), P(m.accent, ACCENT[key], m.body ? {} : { label })]; };

const LAYOUT = {
  small: { gap: 4, bottom: 92, em: 42, r: 12 },
  medium: { gap: 6, bottom: 146, em: 97, r: 14 },
  large: { gap: 6, bottom: 156, em: 110, r: 14 },
  extraLarge: { gap: 6, bottom: 156, em: 110, r: 14 },
};

widget = {
  layout: 2,
  initialState: { w: null, place: "" },
  refreshMinutes: 15,
  async load(ctx) {
    let here;
    try { here = await location.current({ maxAge: 900, place: true }); } catch (e) { if (!ctx.state.w) throw e; ctx.state.w = null; ctx.state.place = ""; return; }
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,weather_code,is_day,cloud_cover_low,cloud_cover_mid,precipitation"
      + "&hourly=temperature_2m,weather_code,is_day,cloud_cover_low,cloud_cover_mid,precipitation,precipitation_probability&forecast_hours=26"
      + "&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset&forecast_days=7&timezone=auto&timeformat=unixtime&temperature_unit=celsius");   // always °C: the person asked for it
    if (!r.ok) throw new Error("HTTP " + r.status + " for forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), c = d.current ?? {}, hr = d.hourly ?? {}, dl = d.daily ?? {};
    if (typeof c.temperature_2m !== "number") throw new Error("No current temperature in forecast");
    ctx.state.w = {
      got: ctx.now, unit: "C", temp: c.temperature_2m, code: felt(c.weather_code ?? 2, c.cloud_cover_low, c.cloud_cover_mid, typeof c.precipitation === "number" ? c.precipitation * 3600 / (c.interval || 900) : undefined),
      hours: (hr.time ?? []).map((t, i) => ({ at: t * 1000, temp: hr.temperature_2m?.[i], code: felt(hr.weather_code?.[i] ?? 2, hr.cloud_cover_low?.[i], hr.cloud_cover_mid?.[i], hr.precipitation?.[i], hr.precipitation_probability?.[i]), day: hr.is_day?.[i] === 1 })).filter(h => typeof h.temp === "number"),
      days: (dl.time ?? []).map((t, i) => ({ at: t * 1000, hi: dl.temperature_2m_max?.[i], lo: dl.temperature_2m_min?.[i], code: dl.weather_code?.[i] ?? 2, rise: (dl.sunrise?.[i] ?? 0) * 1000, set: (dl.sunset?.[i] ?? 0) * 1000 })),
    };
    ctx.state.place = here.place?.city ?? here.place?.name ?? "";
  },
  // The clock needs a picture for each minute: 60 ahead, made anew at each reload.
  timeline(ctx) { const next = Math.floor(ctx.now / 60000) * 60000 + 60000; return Array.from({ length: 60 }, (_, i) => ({ at: next + i * 60000, state: {} })); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, L = LAYOUT[f] ?? LAYOUT.medium, w = ctx.state.w;
    const phase = phaseOf(ctx, w), now = nowOf(w, ctx.now), today = todayOf(w, ctx.now), t = timeOf(ctx);
    const unit = w?.unit ?? "C", temp = now ? deg(now.temp) + unit : "–°" + unit;
    const key = now ? markOf(now.code, now.day ?? phase !== "night") : null, word = now ? WORD(now.code) : "Clima";
    const T = (s, font, weight, color, x, y, width, o = {}) => Text(String(s), { font, weight, color, lineLimit: 1, minScale: 0.8, width, height: Math.ceil(font * 1.2), offset: { x, y }, frameAlign: "leading", ...o });

    // The 2 cards of glass and the figures on them
    const cw = (W - 32 - L.gap) / 2, x2 = 16 + cw + L.gap, k = L.em / 2048, pw = 2400 * k, ph = 1540 * k;
    // The same air over the figures as under the last line of the cards: 9 pt.
    const fy = f === "small" ? 16 + (L.bottom - 16 - ph) / 2 : 25 - 4 * k, y = Math.round(L.bottom - 21.6) - 20;
    const glass = phase === "night" ? ["#FFFFFF21", "#FFFFFF12"] : ["#FFFFFF29", "#FFFFFF14"];
    const clock = [
      Path({ d: [...card(16, 16, cw, L.bottom - 16, L.r, W, H), ...card(x2, 16, cw, L.bottom - 16, L.r, W, H)], fill: { linear: glass, from: "top", to: "bottom" }, width: W, height: H }),
      Path({ d: [...figures(t.hh, 16 + (cw - pw) / 2, fy, L.em, W, H), ...figures(t.mm, x2 + (cw - pw) / 2, fy, L.em, W, H)], fill: INK, width: W, height: H, accentable: true, label: "Hora" }),
    ];
    const root = kids => ZStack({ align: "topLeading", fullBleed: true, padding: 0, containerBackground: skyOf(now ? KIND(now.code) : "partly", phase), color: INK, tint: INK, maxWidth: "infinity", maxHeight: "infinity" }, ...clock, ...kids);
    const hilo = today ? "Máx. " + deg(today.hi) + "  Mín. " + deg(today.lo) : "Buscando el clima";

    if (f === "small") {
      const date = cap(formatOf(ctx.locale, { weekday: "short", day: "numeric", timeZone: ctx.timeZone }).format(new Date(ctx.now)).replace(".", ""));
      return root([
        ...(key ? glyph(key, 18, 20, L.bottom + 9, word) : []),
        T(temp, 15, "semibold", INK, 42, L.bottom + 8, 60),
        t.ap ? T(t.ap, 13, "semibold", SOFT, W - 60, L.bottom + 9, 40, { frameAlign: "trailing" }) : null,
        T(date + (today ? " · " + deg(today.hi) + "/" + deg(today.lo) : ""), 13, "regular", SOFT, 20, L.bottom + 34, W - 40),
      ]);
    }
    // At the foot of the cards: the day and the date, the weather now and today's high and low.
    const foot = [
      t.ap ? T(t.ap, 13, "semibold", SOFT, x2 + cw - 50, y + 2, 36, { frameAlign: "trailing" }) : null,
      T(cap(formatOf(ctx.locale, { weekday: "long", timeZone: ctx.timeZone }).format(new Date(ctx.now))), 15, "semibold", INK, 30, y, cw - 28),
      T(formatOf(ctx.locale, { day: "numeric", month: "long", timeZone: ctx.timeZone }).format(new Date(ctx.now)), 13, "regular", SOFT, 30, y + 20, cw - 28),
      ...(key ? glyph(key, 20, x2 + 14, y - 1, word) : []),
      T(temp, 15, "semibold", INK, x2 + (key ? 38 : 14), y, cw - 92),
      T(hilo, 13, "regular", SOFT, x2 + 14, y + 20, cw - 28),
    ];
    if (f === "medium") return root(foot);

    // Large adds the next hours, extra large the week too.
    const cond = T(now ? WORD(now.code) + (ctx.state.place ? " · " + ctx.state.place : "") : "El pronóstico llega con tu ubicación", 15, "semibold", INK, 20, L.bottom + 16, W - 40);
    const hours = w ? w.hours.filter(h => h.at > ctx.now - 36e5).filter((_, i) => i % 2 === 0).slice(0, 7) : [];
    const top = L.bottom + 44, chartH = f === "large" ? H - 20 - top : 146;
    const hourly = hours.length > 2 ? Chart({ type: "line", data: hours.map((h, i) => ({ x: i ? hourLabel(ctx, h.at) : "Ahora", y: Math.round(h.temp) })), color: INK, smooth: true, lineWidth: 2.5, fill: { from: 0.3, to: 0 }, yAxis: false, axisColor: SOFT,
      mark: { at: hours.reduce((m, h, i) => (h.temp > hours[m].temp ? i : m), 0), dot: 8, label: deg(Math.max(...hours.map(h => h.temp))) }, width: W - 40, height: chartH, offset: { x: 20, y: top } }) : null;
    if (f === "large") return root([...foot, cond, hourly]);
    const week = w ? w.days.filter(d => d.at + 864e5 > ctx.now && typeof d.hi === "number").slice(0, 7) : [], wy = top + chartH + 20;
    const dayName = d => cap(formatOf(ctx.locale, { weekday: "short", timeZone: "UTC" }).format(new Date(d.at + 432e5)).replace(".", ""));
    const warm = week.reduce((m, d, i) => (d.hi > week[m].hi ? i : m), 0);
    const daily = week.length > 2 ? Chart({ type: "line", data: week.map(d => ({ x: dayName(d), y: Math.round(d.hi) })), color: INK, smooth: true, lineWidth: 2.5, fill: { from: 0.25, to: 0 }, yAxis: false, axisColor: SOFT,
      domain: [Math.floor(Math.min(...week.map(d => d.hi))) - 8, Math.ceil(week[warm].hi) + 2],
      mark: { at: warm, dot: 8, label: deg(week[warm].hi) }, width: W - 40, height: H - 20 - wy, offset: { x: 20, y: wy } }) : null;
    return root([...foot, cond, hourly, daily]);
  },
  lockScreen: {
    circular: ctx => { const n = nowOf(ctx.state.w, ctx.now); return VStack({ spacing: 0 }, Icon(n ? ICON[markOf(n.code, n.day ?? phaseOf(ctx, ctx.state.w) !== "night")] : "thermometer", { font: 20, label: n ? WORD(n.code) : "Clima" }), Text(n ? deg(n.temp) : "–°", { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const w = ctx.state.w, n = nowOf(w, ctx.now), d = todayOf(w, ctx.now);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text((ctx.state.place || "Clima") + " " + (n ? deg(n.temp) + (w.unit ?? "") : "–°"), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(n ? WORD(n.code) : "Buscando el clima", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(d ? "Máx " + deg(d.hi) + " Mín " + deg(d.lo) : "Máx –° Mín –°", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const n = nowOf(ctx.state.w, ctx.now); return Text(n ? (ctx.state.place ? ctx.state.place.slice(0, 16) + " " : "") + deg(n.temp) + (ctx.state.w.unit ?? "") : "Clima –°"); },
  },
};

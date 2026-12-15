// Flip clock in the manner of the HTC One M7 and M8 home screen: the hour and the minutes on 2 flip cards cut by a fold line,
// the place, the date and the weather under them. The cards are light by day and dark after sunset, as on the phone (dark mode keeps them dark).
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const P = (light, dark) => ({ light, dark });
const NIGHT = { ground: "#000000", card: "#2C2C2E", fold: "#000000", ink: "#FFFFFF", gray: "#FFFFFFB3" };
const DAY = { ground: P("#E5E5EA", "#000000"), card: P("#FFFFFF", "#2C2C2E"), fold: P("#C7C7CC", "#000000"), ink: P("#1C1C1E", "#FFFFFF"), gray: P("#1C1C1EB3", "#FFFFFFB3") };
const SUN = "#FFD60A", RAIN = "#64B5FF", CLOUD = "#98989D";

// Weather codes of Open-Meteo
const KIND = c => (c <= 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 67 || (c >= 80 && c <= 82) ? "rain" : c <= 77 || c === 85 || c === 86 ? "snow" : "storm");
const WORD = c => (c === 0 ? "Despejado" : c === 1 ? "Mayormente despejado" : c === 2 ? "Parcialmente nublado" : c === 3 ? "Nublado" : c <= 48 ? "Niebla" : c <= 57 ? "Llovizna" : c <= 67 ? "Lluvia" : c <= 77 ? "Nieve" : c <= 82 ? "Chubascos" : c <= 86 ? "Chubascos de nieve" : "Tormenta");
const GLYPH = { clear: ["sun", "moon"], partly: ["cloud-sun", "cloud-moon"], cloud: ["cloud"], fog: ["cloud-fog"], rain: ["cloud-rain"], snow: ["cloud-snow"], storm: ["cloud-lightning"] };
const TONE = { clear: SUN, partly: SUN, cloud: CLOUD, fog: CLOUD, rain: RAIN, snow: "#BFE0FF", storm: SUN };
const glyph = (code, day) => { const g = GLYPH[KIND(code)]; return day ? g[0] : g[g.length - 1]; };
const sky = (code, day, font, skin, o = {}) => Icon(glyph(code, day), { font, style: "duotone", color: KIND(code) === "clear" && day ? P("#B25000", "#FFB340") : skin.ink, fill: TONE[KIND(code)], label: WORD(code), ...o });
const deg = v => Math.round(v) + "°";
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// The weather of this minute: the hour that has begun, else the last reading while it is fresh.
const todayOf = (w, now) => w?.days?.find(d => now >= d.at && now < d.at + 864e5) ?? null;
const nowOf = (w, now) => { if (!w) return null; const h = w.hours.filter(x => x.at <= now).pop(); return h && now - h.at < 36e5 ? h : now - w.got < 2 * 36e5 ? { temp: w.temp, code: w.code, day: null } : null; };
const isDayAt = (ctx, w) => { const d = todayOf(w, ctx.now); if (d?.rise && d?.set) return ctx.now >= d.rise && ctx.now < d.set; const h = +formatOf("en-US", { hour: "numeric", hourCycle: "h23", timeZone: ctx.timeZone }).format(new Date(ctx.now)); return h >= 6 && h < 18; };
const timeOf = ctx => {
  const h12 = ctx.units.hours === 12, parts = formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hourCycle: h12 ? "h12" : "h23", timeZone: ctx.timeZone }).formatToParts(new Date(ctx.now));
  const get = type => parts.find(p => p.type === type)?.value ?? "";
  return { hh: get("hour").padStart(2, "0"), mm: get("minute").padStart(2, "0"), ap: h12 ? get("dayPeriod") : "" };   // 2 digits on each card, as a flip clock has them
};
const hourLabel = (ctx, at) => formatOf(ctx.locale, { hour: "numeric", hourCycle: ctx.units.hours === 12 ? "h12" : "h23", timeZone: ctx.timeZone }).formatToParts(new Date(at)).find(p => p.type === "hour")?.value ?? "";

// Half a flip card as a Path, in 0...1 of the whole widget. a: radius of its top corners, b: of its bottom ones.
const half = (x, y, w, h, a, b, W, H) => { const X = v => v / W, Y = v => v / H;
  return [["M", X(x + a), Y(y)], ["L", X(x + w - a), Y(y)], ["Q", X(x + w), Y(y), X(x + w), Y(y + a)], ["L", X(x + w), Y(y + h - b)], ["Q", X(x + w), Y(y + h), X(x + w - b), Y(y + h)],
    ["L", X(x + b), Y(y + h)], ["Q", X(x), Y(y + h), X(x), Y(y + h - b)], ["L", X(x), Y(y + a)], ["Q", X(x), Y(y), X(x + a), Y(y)], ["Z"]]; };
// A whole card: 2 halves with the fold between them, where the ground shows through.
const flip = (x, w, L, W, H) => { const h = (L.ch - L.fold) / 2; return [...half(x, 16, w, h, L.r, 0, W, H), ...half(x, 16 + h + L.fold, w, h, 0, L.r, W, H)]; };

const LAYOUT = {
  small: { ch: 74, gap: 4, r: 8, digit: 48, fold: 2, ap: 13 },
  medium: { ch: 74, gap: 6, r: 10, digit: 48, fold: 2, ap: 13 },
  large: { ch: 88, gap: 8, r: 12, digit: 48, fold: 2, ap: 13 },
  extraLarge: { ch: 96, gap: 8, r: 12, digit: 48, fold: 2, ap: 13 },
};

widget = {
  layout: 2,
  initialState: { w: null, place: "" },
  refreshMinutes: 15,
  async load(ctx) {
    let here;
    try { here = await location.current({ maxAge: 900, place: true }); } catch (e) { if (!ctx.state.w) throw e; ctx.state.w = null; ctx.state.place = ""; return; }
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&forecast_hours=26"
      + "&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset&forecast_days=7&timezone=auto&timeformat=unixtime&temperature_unit=" + ctx.units.temperature);
    if (!r.ok) throw new Error("HTTP " + r.status + " for forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), c = d.current ?? {}, hr = d.hourly ?? {}, dl = d.daily ?? {};
    if (typeof c.temperature_2m !== "number") throw new Error("No current temperature in forecast");
    ctx.state.w = {
      got: ctx.now, unit: ctx.units.temperature === "fahrenheit" ? "F" : "C", temp: c.temperature_2m, code: c.weather_code ?? 2,
      hours: (hr.time ?? []).map((t, i) => ({ at: t * 1000, temp: hr.temperature_2m?.[i], code: hr.weather_code?.[i] ?? 2, day: hr.is_day?.[i] === 1 })).filter(h => typeof h.temp === "number"),
      days: (dl.time ?? []).map((t, i) => ({ at: t * 1000, hi: dl.temperature_2m_max?.[i], lo: dl.temperature_2m_min?.[i], code: dl.weather_code?.[i] ?? 2, rise: (dl.sunrise?.[i] ?? 0) * 1000, set: (dl.sunset?.[i] ?? 0) * 1000 })),
    };
    ctx.state.place = here.place?.city ?? here.place?.name ?? "";
  },
  // The clock needs a picture for each minute: 60 ahead, made anew at each reload.
  timeline(ctx) { const next = Math.floor(ctx.now / 60000) * 60000 + 60000; return Array.from({ length: 60 }, (_, i) => ({ at: next + i * 60000, state: {} })); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, L = LAYOUT[f] ?? LAYOUT.medium, w = ctx.state.w, big = f === "large" || f === "extraLarge";
    const day = isDayAt(ctx, w), skin = day ? DAY : NIGHT, t = timeOf(ctx), cw = (W - 32 - L.gap) / 2, x2 = 16 + cw + L.gap;
    const T = (s, font, weight, color, x, y, width, o = {}) => Text(String(s), { font, weight, color, lineLimit: 1, width, height: Math.ceil(font * 1.2), offset: { x, y }, frameAlign: "leading", ...o });
    const now = nowOf(w, ctx.now), today = todayOf(w, ctx.now), unit = w?.unit ?? (ctx.units.temperature === "fahrenheit" ? "F" : "C");
    const temp = now ? deg(now.temp) + unit : "–°" + unit, place = ctx.state.place || (w ? "Aquí" : "Buscando el clima");
    const date = cap(formatOf(ctx.locale, { weekday: big ? "long" : "short", day: "numeric", month: "short", timeZone: ctx.timeZone }).format(new Date(ctx.now)));
    const icon = (font, o) => (now ? sky(now.code, now.day ?? day, font, skin, o) : Icon("thermometer", { font, style: "duotone", color: skin.ink, fill: CLOUD, label: "Clima", ...o }));
    const clock = [
      Path({ d: [...flip(16, cw, L, W, H), ...flip(x2, cw, L, W, H)], width: W, height: H, fill: skin.card }),
      T(t.hh, L.digit, "light", skin.ink, 16, 16, cw, { height: L.ch, frameAlign: "center", minScale: 0.7, contentTransition: "numericText", accentable: true }),
      T(t.mm, L.digit, "light", skin.ink, x2, 16, cw, { height: L.ch, frameAlign: "center", minScale: 0.7, contentTransition: "numericText", accentable: true }),
      t.ap ? T(t.ap, L.ap, "semibold", skin.gray, x2, 16 + L.ch - Math.ceil(L.ap * 1.2) - 3, cw - 8, { frameAlign: "trailing" }) : null,
    ];
    const root = kids => ZStack({ align: "topLeading", fullBleed: true, padding: 0, containerBackground: { linear: [skin.ground, skin.ground] }, color: skin.ink, tint: skin.ink, maxWidth: "infinity", maxHeight: "infinity" }, ...clock, ...kids);

    if (f === "small") {
      const y = 16 + L.ch + 10;
      return root([
        HStack({ spacing: 4, width: W - 40, height: 20, offset: { x: 20, y }, frameAlign: "leading" }, icon(17), Text(temp, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 })),
        T(date, 15, "regular", skin.gray, 20, y + 24, W - 40, { minScale: 0.9 }),
      ]);
    }
    const y = 16 + L.ch + (big ? 16 : 8), right = big ? 150 : 124, left = W - 40 - right - 8;
    const head = [
      T(place, big ? 20 : 15, "semibold", skin.ink, 20, y, left, { minScale: 0.8 }),
      T(date, 15, "regular", skin.gray, 20, y + (big ? 30 : 24), left, { minScale: 0.9 }),
      HStack({ spacing: 6, width: right, height: big ? 41 : 38, offset: { x: W - 20 - right, y: y - 2 }, frameAlign: "trailing" }, icon(big ? 34 : 28), Text(temp, { font: big ? 34 : 28, weight: "light", lineLimit: 1, minScale: 0.8 })),
    ];
    if (f === "medium") return root(head);

    // Large adds the next hours, extra large the week too.
    const cond = T(now ? WORD(now.code) + (today ? " · Máx " + deg(today.hi) + " Mín " + deg(today.lo) : "") : "El pronóstico llega con tu ubicación", 15, "regular", skin.gray, 20, y + 54, W - 40, { minScale: 0.85 });
    const hours = w ? w.hours.filter(h => h.at > ctx.now - 36e5).filter((_, i) => i % 2 === 0).slice(0, 6) : [];
    const top = y + 86, chartH = f === "large" ? H - 20 - top : 150;
    const hourly = hours.length > 2 ? Chart({ type: "line", data: hours.map(h => ({ x: hourLabel(ctx, h.at), y: Math.round(h.temp) })), color: skin.ink, smooth: true, lineWidth: 2.5, fill: { from: 0.25, to: 0 }, yAxis: false, axisColor: skin.gray,
      mark: { at: hours.reduce((m, h, i) => (h.temp > hours[m].temp ? i : m), 0), dot: 8, label: deg(Math.max(...hours.map(h => h.temp))) }, width: W - 40, height: chartH, offset: { x: 20, y: top } }) : null;
    if (f === "large") return root([cond, ...head, hourly]);
    const week = w ? w.days.filter(d => d.at + 864e5 > ctx.now && typeof d.hi === "number").slice(0, 7) : [], wy = top + chartH + 24;
    const daily = week.length > 2 ? Chart({ type: "line", smooth: true, lineWidth: 2.5, legend: true, axisColor: skin.gray, yAxis: false,
      data: week.flatMap(d => [{ x: cap(formatOf(ctx.locale, { weekday: "short", timeZone: "UTC" }).format(new Date(d.at + 432e5))), y: Math.round(d.hi), series: "Máx", color: skin.ink }, { x: cap(formatOf(ctx.locale, { weekday: "short", timeZone: "UTC" }).format(new Date(d.at + 432e5))), y: Math.round(d.lo), series: "Mín", color: CLOUD }]),
      width: W - 40, height: H - 20 - wy, offset: { x: 20, y: wy } }) : null;
    return root([cond, ...head, hourly, daily]);
  },
  lockScreen: {
    circular: ctx => { const n = nowOf(ctx.state.w, ctx.now); return VStack({ spacing: 0 }, Icon(n ? glyph(n.code, n.day ?? isDayAt(ctx, ctx.state.w)) : "thermometer", { font: 20, label: n ? WORD(n.code) : "Clima" }), Text(n ? deg(n.temp) : "–°", { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const w = ctx.state.w, n = nowOf(w, ctx.now), d = todayOf(w, ctx.now);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text((ctx.state.place || "Clima") + " " + (n ? deg(n.temp) + (w.unit ?? "") : "–°"), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(n ? WORD(n.code) : "Buscando el clima", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(d ? "Máx " + deg(d.hi) + " Mín " + deg(d.lo) : "Máx –° Mín –°", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const n = nowOf(ctx.state.w, ctx.now); return Text(n ? (ctx.state.place ? ctx.state.place.slice(0, 16) + " " : "") + deg(n.temp) + (ctx.state.w.unit ?? "") : "Clima –°"); },
  },
};

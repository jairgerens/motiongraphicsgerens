// Design round 4: the "Clásico HTC" medium widget brought to iOS. No fold line, gradients, and the weather glyph
// between the cards without clashing with them.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PH = '/tmp/claude-0/s/138610267827/scratchpad/ph/node_modules/@phosphor-icons/core/assets';
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const icon = (name, size, color) => fs.readFileSync(`${PH}/fill/${name}-fill.svg`, 'utf8').replace('<svg ', `<svg width="${size}" height="${size}" style="color:${color};display:block" `);
const uid = () => 'u' + Math.random().toString(36).slice(2);

const W = 342, H = 162;
// Weather glyphs on a 20 x 20 grid, with the middle of what they draw (to center them on a point).
const SKY = { low: 'M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z',
  sun: 'M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z', rays: 'M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9', moon: 'M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z' };
const MID = { partly: [11, 9.2], partlyNight: [10.3, 9.7], sun: [10, 10] };
const glyph = (kind, size, c, cx, cy, extra = '') => {
  const f = (k, col) => `<path d="${SKY[k]}" fill="${col}"/>`;
  const body = kind === 'partly' ? f('low', c.cloud) + f('sun', c.sun) + `<path d="${SKY.rays}" fill="none" stroke="${c.sun}" stroke-width="1.25" stroke-linecap="round"/>`
    : kind === 'partlyNight' ? f('low', c.cloud) + f('moon', c.sun)
    : `<circle cx="10" cy="10" r="4.6" fill="${c.sun}"/><path d="M10 1.8V3.6M10 16.4V18.2M1.8 10H3.6M16.4 10H18.2M4.2 4.2L5.5 5.5M14.5 14.5L15.8 15.8M4.2 15.8L5.5 14.5M14.5 5.5L15.8 4.2" stroke="${c.sun}" stroke-width="1.3" stroke-linecap="round"/>`;
  const k = size / 20, [mx, my] = MID[kind];
  return `<svg style="position:absolute;left:${cx - mx * k}px;top:${cy - my * k}px;overflow:visible;${extra}" width="${size}" height="${size}" viewBox="0 0 20 20">${body}</svg>`;
};

const T = (s, x, y, w, font, { weight = 400, color, align = 'left', fit = false, group = '', h = null } = {}) => {
  const lh = h ?? Math.ceil(font * 1.2);
  return `<div class="${fit ? 'fit' : ''}" data-g="${group}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${lh}px;line-height:${lh}px;font-size:${font}px;font-weight:${weight};color:${color};text-align:${align};white-space:pre;overflow:hidden"><span>${s}</span></div>`;
};
const rr = (x, y, w, h, r) => `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z`;

// The 2 cards. With a notch, each card loses a round bite around the glyph (radius R, rounded joins f), so the glyph
// sits on the ground with the same room all around.
const G = { x0: 16, x1: 326, y0: 16, y1: 84, gap: 6, r: 12 };
const CX = (G.x0 + G.x1) / 2, CY = G.y1;
const cardPaths = (notch) => {
  const { x0, x1, y0, y1, gap, r } = G, cw = (x1 - x0 - gap) / 2, xr = x0 + cw, xl = xr + gap;
  if (!notch) return [rr(x0, y0, cw, y1 - y0, r), rr(xl, y0, cw, y1 - y0, r)];
  const { R, f } = notch, cx = CX, k = R / (R + f), dx = Math.sqrt((R + f) ** 2 - f ** 2), hx = gap / 2 + f, dy = Math.sqrt((R + f) ** 2 - hx ** 2);
  const left = `M${x0 + r},${y0} L${xr - r},${y0} Q${xr},${y0} ${xr},${y0 + r} L${xr},${y1 - dy} A${f},${f} 0 0 1 ${cx - hx * k},${y1 - dy * k} A${R},${R} 0 0 0 ${cx - dx * k},${y1 - f * k} A${f},${f} 0 0 1 ${cx - dx},${y1} L${x0 + r},${y1} Q${x0},${y1} ${x0},${y1 - r} L${x0},${y0 + r} Q${x0},${y0} ${x0 + r},${y0} Z`;
  const right = `M${xl + r},${y0} L${x1 - r},${y0} Q${x1},${y0} ${x1},${y0 + r} L${x1},${y1 - r} Q${x1},${y1} ${x1 - r},${y1} L${cx + dx},${y1} A${f},${f} 0 0 1 ${cx + dx * k},${y1 - f * k} A${R},${R} 0 0 0 ${cx + hx * k},${y1 - dy * k} A${f},${f} 0 0 1 ${xl},${y1 - dy} L${xl},${y0 + r} Q${xl},${y0} ${xl + r},${y0} Z`;
  return [left, right];
};
const cardsSvg = (t, notch) => {
  const id = uid(), [a, b] = t.card;
  return `<svg style="position:absolute;left:0;top:0" width="${W}" height="${H}"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${G.y0}" x2="0" y2="${G.y1}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    ${cardPaths(notch).map(d => `<path d="${d}" fill="url(#${id})" ${t.edge ? `stroke="${t.edge}" stroke-width="1"` : ''}/>`).join('')}</svg>`;
};

// The time: hours in the middle of the left card, minutes in the right card with a. m./p. m. at their foot.
const time = (t, s) => {
  const cw = (G.x1 - G.x0 - G.gap) / 2, x2 = G.x0 + cw + G.gap, h = G.y1 - G.y0, font = 64, cy = G.y0 + 2, ap = 30, group = uid();
  return T(s.hh, G.x0, cy, cw, font, { weight: 300, color: t.digits, align: 'center', fit: true, group, h })
    + T(s.mm, x2, cy, cw - ap + 4, font, { weight: 300, color: t.digits, align: 'center', fit: true, group, h })
    + T(s.ap, x2 + cw - ap - 2, cy + h / 2 + font * 0.36 - 16, ap, 13, { weight: 600, color: t.apColor });
};

// How the glyph meets the cards
const STYLES = {
  A: { name: 'Recorte', notch: { R: 29, f: 5 }, glyph: (t, s) => glyph(s.sky, 46, t.glyph, CX, CY) },
  B: { name: 'Insignia', notch: null, glyph: (t, s) => `<svg style="position:absolute;left:0;top:0" width="${W}" height="${H}"><circle cx="${CX}" cy="${CY}" r="27" fill="${t.badge}" stroke="${t.ring}" stroke-width="4"/></svg>` + glyph(s.sky, 36, t.glyph, CX, CY) },
  C: { name: 'Flotante', notch: null, glyph: (t, s) => glyph(s.sky, 50, t.glyph, CX, CY - 2, 'filter:drop-shadow(0 3px 5px rgba(0,0,0,.38)) drop-shadow(0 0 1px rgba(0,0,0,.25))') },
};

const widget = (t, s, style = STYLES.A) => {
  const bg = Array.isArray(t.ground) ? `linear-gradient(180deg, ${t.ground[0]}, ${t.ground[1]})` : t.ground;
  return `<div class="widget" style="background:${bg}">${cardsSvg(t, style.notch)}${time(t, s)}${style.glyph(t, s)}
    ${T(s.date, 20, 92, 140, 15, { weight: 600, color: t.ink })}${T(s.place, 20, 110, 120, 13, { color: t.gray })}${T(s.cond, 20, 126, 150, 13, { color: t.gray })}
    ${T(s.tempC, 196, 87, 126, 34, { weight: 300, color: t.ink, align: 'right' })}${T(s.hilo, 172, 126, 150, 13, { color: t.gray, align: 'right' })}</div>`;
};

// GRADIENTS
const WHITE_TXT = { ink: '#FFFFFF', gray: 'rgba(255,255,255,0.72)', glyph: { cloud: '#FFFFFF', sun: '#FFD60A' } };
const GRAFITO = {
  light: { ...WHITE_TXT, ground: ['#505054', '#1C1C1E'], card: ['#FFFFFF', '#E1E1E6'], digits: '#2C2C2E', apColor: 'rgba(60,60,67,0.6)', badge: '#48484A', ring: '#2E2E31', gray: 'rgba(235,235,245,0.66)' },
  dark: { ...WHITE_TXT, ground: ['#2C2C2E', '#000000'], card: ['#434346', '#262628'], digits: '#FFFFFF', apColor: 'rgba(235,235,245,0.6)', badge: '#3A3A3C', ring: '#121213', gray: 'rgba(235,235,245,0.62)' },
};
const SUNSET_BG = 'linear-gradient(165deg, #F39A5F 0%, #C35D86 48%, #3B3D87 100%)';
const CIELO = {
  light: { ...WHITE_TXT, ground: ['#62A4EC', '#2C67C0'], card: ['#FFFFFF', '#E4ECF7'], digits: '#1B2840', apColor: 'rgba(27,40,64,0.55)', gray: 'rgba(255,255,255,0.8)' },
  sunset: { ...WHITE_TXT, ground: SUNSET_BG, card: ['#FFFFFF', '#F4E5EC'], digits: '#2A2342', apColor: 'rgba(42,35,66,0.55)', gray: 'rgba(255,255,255,0.82)' },
  dark: { ...WHITE_TXT, ground: ['#26386A', '#0A0F27'], card: ['rgba(255,255,255,0.17)', 'rgba(255,255,255,0.08)'], edge: 'rgba(255,255,255,0.10)', digits: '#FFFFFF', apColor: 'rgba(255,255,255,0.6)', gray: 'rgba(255,255,255,0.68)' },
};
const VIDRIO = {
  light: { ...WHITE_TXT, ground: 'radial-gradient(90% 120% at 0% 0%, #8A6CFF 0%, rgba(138,108,255,0) 70%), radial-gradient(90% 120% at 100% 0%, #36B9F5 0%, rgba(54,185,245,0) 70%), radial-gradient(110% 110% at 70% 100%, #F0609E 0%, rgba(240,96,158,0) 70%), #5E4FD9',
    card: ['rgba(255,255,255,0.34)', 'rgba(255,255,255,0.16)'], edge: 'rgba(255,255,255,0.45)', digits: '#FFFFFF', apColor: 'rgba(255,255,255,0.75)', gray: 'rgba(255,255,255,0.82)' },
  dark: { ...WHITE_TXT, ground: 'radial-gradient(90% 120% at 0% 0%, #3B2A8C 0%, rgba(59,42,140,0) 70%), radial-gradient(90% 120% at 100% 0%, #0F4D6E 0%, rgba(15,77,110,0) 70%), radial-gradient(110% 110% at 70% 100%, #5A1C4C 0%, rgba(90,28,76,0) 70%), #120F2C',
    card: ['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.06)'], edge: 'rgba(255,255,255,0.18)', digits: '#FFFFFF', apColor: 'rgba(255,255,255,0.6)', gray: 'rgba(255,255,255,0.66)' },
};

// What it shows: a morning, a sunset and a night in Lima
const AM = { hh: '08', mm: '51', ap: 'a. m.', sky: 'partly', tempC: '20°C', date: 'Martes, 15 dic', place: 'Lima', cond: 'Parcialmente nublado', hilo: 'Máx. 25° · Mín. 18°' };
const DUSK = { ...AM, hh: '06', mm: '12', ap: 'p. m.', sky: 'sun', tempC: '22°C', cond: 'Despejado' };
const PM = { ...AM, hh: '09', mm: '08', ap: 'p. m.', sky: 'partlyNight', tempC: '19°C' };

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; font-feature-settings: 'tnum' 1; }
  .widget { position: relative; width: ${W}px; height: ${H}px; border-radius: 24px; overflow: hidden; flex: none; }
  .sheet { display: inline-block; padding: 40px 48px 44px; background: #F2F2F7; }
  .h1 { font-size: 26px; font-weight: 700; color: #1C1C1E; }
  .lead { font-size: 15px; color: #6E6E73; margin-top: 6px; max-width: 900px; line-height: 1.4; }
  .design { margin-top: 30px; }
  .dname { font-size: 19px; font-weight: 700; color: #1C1C1E; display: flex; align-items: center; }
  .dname .n { display: inline-block; width: 26px; height: 26px; border-radius: 13px; background: #1C1C1E; color: #fff; font-size: 14px; text-align: center; line-height: 26px; margin-right: 8px; }
  .rec { font-size: 12px; font-weight: 700; color: #fff; background: #34C759; border-radius: 10px; padding: 3px 9px; margin-left: 10px; }
  .dnote { font-size: 14px; color: #6E6E73; margin: 4px 0 12px; max-width: 900px; line-height: 1.4; }
  .row { display: flex; gap: 24px; align-items: flex-start; }
  .cap { font-size: 12px; font-weight: 500; color: #8E8E93; margin-top: 6px; text-align: center; }
  .zoom { position: relative; width: 252px; height: 162px; border-radius: 18px; overflow: hidden; flex: none; }
  .zoom > div { position: absolute; transform: scale(2); transform-origin: 0 0; }
  .sw { display: flex; gap: 10px; margin-top: 12px; }
  .sw div { width: 108px; height: 44px; border-radius: 12px; color: #fff; font-size: 12px; font-weight: 600; display: flex; align-items: flex-end; padding: 0 0 7px 10px; }
  .phones { display: inline-flex; gap: 48px; padding: 40px 48px 48px; background: #F2F2F7; }
  .phone { position: relative; width: 393px; height: 852px; border-radius: 55px; overflow: hidden; box-shadow: 0 0 0 10px #1C1C1E, 0 0 0 12px #3A3A3C; }
  .status { position: absolute; top: 0; left: 0; right: 0; height: 54px; display: flex; align-items: center; justify-content: space-between; padding: 0 30px 0 50px; font-size: 17px; font-weight: 600; }
  .island { position: absolute; left: 50%; top: 11px; width: 124px; height: 36px; margin-left: -62px; background: #000; border-radius: 20px; }
  .sys { display: flex; gap: 6px; align-items: center; }
  .home { position: absolute; top: 70px; left: 25px; width: 343px; }
  .wlabel { text-align: center; font-size: 12px; font-weight: 500; margin-top: 6px; }
  .grid { margin-top: 16px; display: grid; grid-template-columns: repeat(4, 62px); justify-content: space-between; row-gap: 16px; }
  .app { display: flex; flex-direction: column; align-items: center; width: 62px; }
  .appicon { width: 62px; height: 62px; border-radius: 15px; display: flex; align-items: center; justify-content: center; }
  .label { font-size: 12px; font-weight: 500; margin-top: 5px; white-space: nowrap; }
  .dock { position: absolute; left: 12px; right: 12px; bottom: 12px; height: 96px; border-radius: 38px; display: flex; justify-content: space-around; align-items: center; padding: 0 12px; }
  .col { display: flex; flex-direction: column; align-items: center; gap: 22px; }
  .col .t { font-size: 20px; font-weight: 700; color: #1C1C1E; }
`;

const withCap = (html, cap) => `<div>${html}<div class="cap">${cap}</div></div>`;
const zoomOf = (html) => `<div>${`<div class="zoom"><div style="left:${-(CX - 63) * 2}px;top:${-(CY - 42) * 2}px">${html}</div></div>`}<div class="cap">Detalle ×2</div></div>`;
const head = (n, name, note, rec) => `<div class="dname"><span class="n">${n}</span>${name}${rec ? '<span class="rec">Recomendado</span>' : ''}</div><div class="dnote">${note}</div>`;

const ICON_NOTES = {
  A: 'Las tarjetas se recortan alrededor del ícono, con el mismo espacio por todos lados y bordes redondeados. El ícono queda sobre el fondo y nunca toca las tarjetas.',
  B: 'El ícono va dentro de un círculo con un aro del color del fondo, como una insignia de iOS. Tapa las esquinas de las tarjetas, pero con un borde limpio.',
  C: 'Las tarjetas quedan enteras y el ícono flota encima con una sombra suave, como el ícono en relieve del HTC original.',
};
const GRAD = [
  { key: '1', name: 'Grafito', t: GRAFITO, note: 'El más fiel al HTC: fondo gris que baja a negro y tarjetas blancas con un degradado suave que sugiere el pliegue sin dibujar la línea. De noche, tarjetas oscuras.', caps: ['Modo claro · 8:51 a. m.', 'Modo oscuro · 9:08 p. m.'] },
  { key: '2', name: 'Cielo', t: CIELO, rec: true, note: 'El fondo es el cielo de ese momento, como en la app Clima de iOS: azul de día, naranja al atardecer, gris si llueve y azul noche de noche. El color ya te dice cómo está afuera antes de leer nada.', caps: ['Mañana · 8:51 a. m.', 'Noche · 9:08 p. m.'],
    swatches: [['Despejado', 'linear-gradient(180deg,#4FA6F2,#1E62C8)'], ['Parcial', 'linear-gradient(180deg,#62A4EC,#2C67C0)'], ['Nublado', 'linear-gradient(180deg,#8795A8,#4D596B)'], ['Lluvia', 'linear-gradient(180deg,#5D6A7C,#2C3541)'], ['Atardecer', SUNSET_BG], ['Noche', 'linear-gradient(180deg,#26386A,#0A0F27)']] },
  { key: '3', name: 'Vidrio', t: VIDRIO, note: 'Al estilo del vidrio de iOS 26: un degradado de color de fondo y tarjetas translúcidas con un borde de luz. Números blancos de día y de noche.', caps: ['Modo claro · 8:51 a. m.', 'Modo oscuro · 9:08 p. m.'] },
];

const pages = {
  '11-icono-sin-choque': `<div class="sheet"><div class="h1">Clásico HTC · el clima entre las tarjetas</div>
    <div class="lead">Tres formas de que el ícono no choque con las tarjetas. Misma posición y mismos íconos, y ya sin la línea que cortaba los números.</div>
    ${['A', 'B', 'C'].map(k => { const st = STYLES[k], day = widget(GRAFITO.light, AM, st);
      return `<div class="design">${head(k, st.name, ICON_NOTES[k], k === 'A')}<div class="row">${withCap(day, 'Modo claro · 8:51 a. m.')}${withCap(widget(GRAFITO.dark, PM, st), 'Modo oscuro · 9:08 p. m.')}${zoomOf(day)}</div></div>`; }).join('')}</div>`,
  '12-degradados': `<div class="sheet"><div class="h1">Clásico HTC · degradados</div>
    <div class="lead">Tres maneras de llevarlo a iOS, todas con el recorte alrededor del ícono.</div>
    ${GRAD.map(g => `<div class="design">${head(g.key, g.name, g.note, g.rec)}<div class="row">${withCap(widget(g.t.light, AM), g.caps[0])}${withCap(widget(g.t.dark, PM), g.caps[1])}</div>
      ${g.swatches ? `<div class="sw">${g.swatches.map(([n, bg]) => `<div style="background:${bg}">${n}</div>`).join('')}</div>` : ''}</div>`).join('')}</div>`,
};

const APPS = [['phone', '#34C759', '#248A3D', 'Teléfono'], ['chat-circle', '#5AC8FA', '#0A84FF', 'Mensajes'], ['camera', '#8E8E93', '#48484A', 'Cámara'], ['images', '#FF9F0A', '#FF375F', 'Fotos'], ['music-note', '#FF6482', '#FF2D55', 'Música'], ['map-trifold', '#30D158', '#0A84FF', 'Mapas'],
  ['envelope-simple', '#64D2FF', '#0A84FF', 'Correo'], ['calendar-blank', '#FF453A', '#D70015', 'Calendario'], ['note-pencil', '#FFD60A', '#FF9F0A', 'Notas'], ['gear-six', '#98989D', '#636366', 'Ajustes'], ['cloud-sun', '#64D2FF', '#0A60FF', 'Clima'], ['clock', '#3A3A3C', '#1C1C1E', 'Reloj']];
const app = (a, label) => `<div class="app"><div class="appicon" style="background:linear-gradient(160deg,${a[1]},${a[2]})">${icon(a[0], 32, '#FFFFFF')}</div>${label ? `<div class="label" style="color:${label}">${a[3]}</div>` : ''}</div>`;
const WALL = {
  day: ['radial-gradient(120% 90% at 80% 0%, #FFE3C7 0%, #F7C6D9 35%, #BFD7F5 75%, #A9C6EE 100%)', '#1C1C1E', 'rgba(255,255,255,0.4)'],
  dusk: ['radial-gradient(120% 90% at 80% 0%, #E9946E 0%, #B9608F 38%, #5A55AA 75%, #2F3375 100%)', '#FFFFFF', 'rgba(255,255,255,0.28)'],
  night: ['radial-gradient(120% 80% at 20% 10%, #2B3A67 0%, #141B33 45%, #07090F 100%)', '#FFFFFF', 'rgba(255,255,255,0.16)'],
};
const phone = (widgetHtml, wall, clock) => {
  const [bg, ink, dock] = WALL[wall];
  return `<div class="phone" style="background:${bg}"><div class="status" style="color:${ink}"><span>${clock}</span><span class="island"></span><span class="sys">${icon('cell-signal-full', 16, ink)}${icon('wifi-high', 16, ink)}${icon('battery-high', 21, ink)}</span></div>
    <div class="home">${widgetHtml}<div class="wlabel" style="color:${ink}">Reloj Flip</div><div class="grid">${APPS.map(a => app(a, ink)).join('')}</div></div>
    <div class="dock" style="background:${dock}">${[0, 1, 6, 4].map(i => app(APPS[i], '')).join('')}</div></div>`;
};
pages['13-cielo-en-pantalla'] = `<div class="phones">${[['Mañana', CIELO.light, AM, 'day', '8:51'], ['Atardecer', CIELO.sunset, DUSK, 'dusk', '18:12'], ['Noche', CIELO.dark, PM, 'night', '21:08']]
  .map(([n, t, s, wall, clock]) => `<div class="col"><div class="t">Cielo · ${n}</div>${phone(widget(t, s), wall, clock.replace('18:12', '6:12').replace('21:08', '9:08'))}</div>`).join('')}</div>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1500, height: 1000 } });
  for (const [name, body] of Object.entries(pages)) {
    await page.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div id="shot" style="display:inline-block">${body}</div></body></html>`);
    await page.evaluate(async () => { await document.fonts.ready; for (const el of document.querySelectorAll('.fit')) { let f = parseFloat(el.style.fontSize); const min = f * 0.6; while (el.firstChild.offsetWidth > el.clientWidth - 8 && f > min) { f -= 1; el.style.fontSize = f + 'px'; } }
      const groups = {}; for (const el of document.querySelectorAll('[data-g^="u"]')) (groups[el.dataset.g] ||= []).push(el);
      for (const els of Object.values(groups)) { const f = Math.min(...els.map(e => parseFloat(e.style.fontSize))); els.forEach(e => (e.style.fontSize = f + 'px')); } });
    await (await page.$('#shot')).screenshot({ path: path.join(OUT, `${name}.png`) });
  }
  await browser.close();
})();

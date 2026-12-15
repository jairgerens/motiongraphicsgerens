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
SKY.mid = 'M5.6 14.4C3.7 14.4 2.2 12.9 2.2 11C2.2 9.3 3.5 7.8 5.2 7.6C6 5.2 7.9 3.4 10.2 3.4C12.9 3.4 15.1 5.6 15.5 8.4C16.9 8.7 17.8 10 17.8 11.4C17.8 13.1 16.6 14.4 15 14.4Z';
const MID = { partly: [11, 9.2], partlyNight: [10.3, 9.7], sun: [10, 10], rain: [10, 11] };
const glyph = (kind, size, c, cx, cy, extra = '') => {
  const f = (k, col) => `<path d="${SKY[k]}" fill="${col}"/>`;
  const body = kind === 'partly' ? f('low', c.cloud) + f('sun', c.sun) + `<path d="${SKY.rays}" fill="none" stroke="${c.sun}" stroke-width="1.25" stroke-linecap="round"/>`
    : kind === 'partlyNight' ? f('low', c.cloud) + f('moon', c.sun)
    : kind === 'rain' ? f('mid', c.cloud) + `<path d="M6.6 16.4L5.7 18.6M10.6 16.4L9.7 18.6M14.6 16.4L13.7 18.6" stroke="#64D2FF" stroke-width="1.5" stroke-linecap="round"/>`
    : `<circle cx="10" cy="10" r="4.6" fill="${c.sun}"/><path d="M10 1.8V3.6M10 16.4V18.2M1.8 10H3.6M16.4 10H18.2M4.2 4.2L5.5 5.5M14.5 14.5L15.8 15.8M4.2 15.8L5.5 14.5M14.5 5.5L15.8 4.2" stroke="${c.sun}" stroke-width="1.3" stroke-linecap="round"/>`;
  const k = size / 20, [mx, my] = MID[kind];
  return `<svg style="position:absolute;left:${cx - mx * k}px;top:${cy - my * k}px;overflow:visible;${extra}" width="${size}" height="${size}" viewBox="0 0 20 20">${body}</svg>`;
};

const T = (s, x, y, w, font, { weight = 400, color, align = 'left', fit = false, group = '', h = null } = {}) => {
  const lh = h ?? Math.ceil(font * 1.2);
  return `<div class="${fit ? 'fit' : ''}" data-g="${group}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${lh}px;line-height:${lh}px;font-size:${font}px;font-weight:${weight};color:${color};text-align:${align};white-space:pre;overflow:hidden"><span>${s}</span></div>`;
};
const rr = (x, y, w, h, r) => `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z`;


// SOLO TARJETAS · toque iOS: 2 glass cards on the sky of the moment, the time large, a caption at the foot of each card.
const G = { x0: 16, x1: 326, y0: 16, y1: 146, gap: 6, r: 14 };
const cw = (G.x1 - G.x0 - G.gap) / 2, X2 = G.x0 + cw + G.gap;
const cardsSvg = (t) => { const id = uid();
  return `<svg style="position:absolute;left:0;top:0" width="${W}" height="${H}"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${G.y0}" x2="0" y2="${G.y1}"><stop offset="0" stop-color="#FFFFFF" stop-opacity="${t.glass[0]}"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="${t.glass[1]}"/></linearGradient></defs>
    ${[rr(G.x0, G.y0, cw, G.y1 - G.y0, G.r), rr(X2, G.y0, cw, G.y1 - G.y0, G.r)].map(d => `<path d="${d}" fill="url(#${id})"/>`).join('')}</svg>`; };
// Digits as Inter Display Light, each in a cell of the same width (as a flip clock has them).
const EM = 84, DH = Math.round(EM * 0.75);
const digits = (s, x, w, color, shift = 0) => `<div style="position:absolute;left:${x + shift}px;top:${G.y0 + 10}px;width:${w}px;height:${DH}px;line-height:${DH}px;text-align:center;font-family:'Inter Display';font-weight:300;font-size:${EM}px;color:${color};font-feature-settings:'tnum' 1">${s}</div>`;
const widget = (t, s) => {
  const ap = s.ap ? 16 : 0, base = G.y0 + 10 + DH / 2 + EM * 0.36;
  return `<div class="widget" style="background:linear-gradient(180deg, ${t.sky[0]}, ${t.sky[1]})">${cardsSvg(t)}
    ${digits(s.hh, G.x0, cw, '#FFFFFF')}${digits(s.mm, X2, cw, '#FFFFFF', -ap)}
    ${s.ap ? T(s.ap, X2 + cw - 12 - 32, base - 14, 32, 13, { weight: 600, color: 'rgba(255,255,255,0.72)', align: 'right' }) : ''}
    ${T(s.day, G.x0 + 14, 100, cw - 28, 15, { weight: 600, color: '#FFFFFF' })}${T(s.dm, G.x0 + 14, 118, cw - 28, 13, { color: 'rgba(255,255,255,0.75)' })}
    ${glyph(s.sky, 20, { cloud: '#FFFFFF', sun: '#FFD60A' }, X2 + 24, 109)}
    ${T(s.temp, X2 + 38, 100, cw - 52, 15, { weight: 600, color: '#FFFFFF' })}${T(s.hilo, X2 + 14, 118, cw - 28, 13, { color: 'rgba(255,255,255,0.75)' })}</div>`;
};
const SKIES = {
  clearDay: ['#2A74D6', '#1550B0'], partlyDay: ['#2F6CC0', '#1A4A96'], cloudDay: ['#56657B', '#364357'], rainDay: ['#465670', '#253247'],
  dusk: ['#B4502C', '#572A78'], night: ['#22346A', '#0B1230'],
};
const TH = k => ({ sky: SKIES[k], glass: k === 'night' ? [0.13, 0.07] : [0.16, 0.08] });
const AM = { hh: '08', mm: '51', ap: 'a. m.', sky: 'partly', day: 'Martes', dm: '15 de diciembre', temp: '20°C', hilo: 'Máx. 25°  Mín. 18°' };
const NOON = { ...AM, hh: '12', mm: '30', ap: 'p. m.', sky: 'sun', temp: '25°C' };
const RAIN = { ...AM, hh: '03', mm: '47', ap: 'p. m.', sky: 'rain', temp: '17°C', hilo: 'Máx. 21°  Mín. 16°', day: 'Jueves', dm: '17 de diciembre' };
const DUSK = { ...AM, hh: '06', mm: '12', ap: 'p. m.', sky: 'sun', temp: '22°C' };
const PM = { ...AM, hh: '09', mm: '08', ap: 'p. m.', sky: 'partlyNight', temp: '19°C' };
const H24 = { ...PM, hh: '21', ap: '' };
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
const pages = {
  '14-solo-tarjetas-ios': `<div class="sheet"><div class="h1">Solo tarjetas · toque iOS</div>
    <div class="lead">Tarjetas de vidrio sobre el cielo de ese momento, como en la app Clima de iOS. La hora ocupa casi todo el widget; al pie de cada tarjeta, la fecha y el clima con la máxima y la mínima de hoy.</div>
    <div class="design"><div class="row">${withCap(widget(TH('partlyDay'), AM), 'Mañana · parcialmente nublado')}${withCap(widget(TH('clearDay'), NOON), 'Mediodía · despejado')}</div></div>
    <div class="design"><div class="row">${withCap(widget(TH('rainDay'), RAIN), 'Tarde · lluvia')}${withCap(widget(TH('dusk'), DUSK), 'Atardecer')}</div></div>
    <div class="design"><div class="row">${withCap(widget(TH('night'), PM), 'Noche')}${withCap(widget(TH('night'), H24), 'Noche · con formato de 24 horas')}</div></div></div>`,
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
pages['15-solo-tarjetas-en-pantalla'] = `<div class="phones">${[['Mañana', TH('partlyDay'), AM, 'day', '8:51'], ['Atardecer', TH('dusk'), DUSK, 'dusk', '6:12'], ['Noche', TH('night'), PM, 'night', '9:08']]
  .map(([n, t, s, wall, clock]) => `<div class="col"><div class="t">${n}</div>${phone(widget(t, s), wall, clock)}</div>`).join('')}</div>`;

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

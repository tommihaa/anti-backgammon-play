// Odotusanimaatio botin vuorolla (docs/ULKOASU.md › Odotusanimaatio). Muodot ovat DG Androidin
// BusyStylen kymmenen arvoa samoin kaavoin ja mitoin (DGAndroid BoardScreen.kt, BusyHeart.kt,
// BusyLaurel.kt ja BusyTumble.kt), koska Tommi haluaa yhtenäisen tyylin pelaajille, jotka pelaavat
// molempia (8.12.2026). Mitat ovat CSS-pikseleitä samoin luvuin kuin DG:n dp:t. Paikka on laudalla
// Heitä-napin kohdalla (Tommin valinta A 15.12.2026), ja oletusmuoto on sykekäärme (Tommi 15.12.2026).
//
// Värit tulevat laudasta kuten DG:n ArcLookissa: kiilan parillinen ja pariton väri, oma nappula ja
// reunaviiva. Kaksi poikkeamaa DG:stä, koska lähde on DG:n oma: kuution ensimmäinen tahko on 64
// eikä Androidin robotti, ja kuutio piirretään laudan kuution väreillä. Kolmen akselin heitto on
// tasolla likiarvo: kääntö kaventaa tahkoa kosinin verran eikä perspektiiviä ole.
//
// Pysähtynyt kuva (prefers-reduced-motion): sydänkäyrät ja seppeleet DG:n kiinteillä vaiheilla,
// muut alkuasennossaan.

export const BUSY_STYLES = ['arc', 'ouroboros', 'cube', 'infinity', 'hourglass', 'laurelGrow', 'laurelShimmer', 'heartTrace', 'heartSnake', 'random'];
export const BUSY_DEFAULT = 'heartSnake';
export const BUSY_SHAPES = BUSY_STYLES.filter(s => s !== 'random');

// Kankaan koko: suurin muoto on seppele (64) ja leveimmät sydänkäyrä ja ääretön (84).
export const BUSY_W = 84, BUSY_H = 64;

// Satunnainen arpoo kerran odotusta kohden eikä anna samaa kahdesti peräkkäin (DG nextRandomBusy).
let lastRandom = null;
export function pickBusy(style, rnd = Math.random) {
  if (style !== 'random') return BUSY_SHAPES.includes(style) ? style : BUSY_DEFAULT;
  const pool = BUSY_SHAPES.filter(s => s !== lastRandom);
  lastRandom = pool[Math.floor(rnd() * pool.length)];
  return lastRandom;
}

const frac = x => x - Math.floor(x);
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, f) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * f)).join(',')})`; };
const alpha = (c, a) => `rgba(${hex(c).join(',')},${a})`;
// Kiilan parillinen → pariton → parillinen, kuten käärmeiden ruumis DG:ssä.
const band = (C, t) => (t < 0.5 ? mix(C.wedge, C.wedgeOdd, t * 2) : mix(C.wedgeOdd, C.wedge, (t - 0.5) * 2));

// Käärmeen pää: kallo kolmella kaarella, tummat silmät ja vaalea kiilto.
function head(x, px, py, rad, hs, C) {
  x.save(); x.translate(px, py); x.rotate(rad);
  x.fillStyle = C.wedge;
  x.beginPath(); x.moveTo(-hs * 0.55, -hs * 0.2);
  x.quadraticCurveTo(0, -hs * 1.05, hs * 0.55, -hs * 0.2);
  x.quadraticCurveTo(hs * 0.3, hs * 0.6, 0, hs * 0.75);
  x.quadraticCurveTo(-hs * 0.3, hs * 0.6, -hs * 0.55, -hs * 0.2);
  x.closePath(); x.fill();
  for (const e of [-1, 1]) {
    x.fillStyle = C.outline; x.beginPath(); x.arc(e * hs * 0.25, -hs * 0.25, hs * 0.11, 0, 7); x.fill();
    x.fillStyle = C.eye; x.beginPath(); x.arc(e * hs * 0.25, -hs * 0.25, hs * 0.05, 0, 7); x.fill();
  }
  x.restore();
}

// Kaari: kierros sekunnissa, pyyhkäisyliukuväri läpinäkyvästä kiilan ja nappulan kautta kuution tealiin.
function arc(x, t, still, C) {
  const s = 60, w = 5, r = (s - w) / 2;
  x.rotate(still ? 0 : frac(t / 1000) * 2 * Math.PI);
  const a0 = 20 * Math.PI / 180, sweep = 330 * Math.PI / 180, n = 66;
  x.lineCap = 'round'; x.lineWidth = w;
  for (let i = 0; i < n; i++) {
    const u = (20 + 330 * (i + 0.5) / n) / 360;
    x.strokeStyle = u < 0.35 ? alpha(C.wedge, u / 0.35) : u < 0.7 ? mix(C.wedge, C.checker, (u - 0.35) / 0.35) : mix(C.checker, C.eye, (u - 0.7) / 0.3);
    x.beginPath(); x.arc(0, 0, r, a0 + sweep * i / n, a0 + sweep * (i + 1) / n + 0.01); x.stroke();
  }
}

// Kehäkäärme: kierros 960 ms, 48 jaksoa, ruumis paksunee hännästä päähän.
function ouroboros(x, t, still, C) {
  const s = 60, r = s * 0.36, n = 48, len = 315 * Math.PI / 180;
  x.rotate(still ? 0 : frac(t / 960) * 2 * Math.PI);
  x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const u = i / n, a0 = len * u, w = s * (0.05 + 0.11 * u);
    x.strokeStyle = band(C, u); x.lineWidth = w;
    x.beginPath(); x.arc(0, 0, r, a0, a0 + len / n + 0.026); x.stroke();
    if (i % 4 === 2 && u > 0.15) {
      const am = a0 + len / n / 2;
      x.fillStyle = C.outline; x.beginPath(); x.arc(Math.cos(am) * r, Math.sin(am) * r, w * 0.18, 0, 7); x.fill();
    }
  }
  head(x, Math.cos(len) * r, Math.sin(len) * r, len + Math.PI / 2, s * 0.17, C);
}

// Vierivä kuutio: 467 ms tahkolta, tahkot 64, 2, 4, 8, 16 ja 32. Jokainen vaihto arpoo heittonsa
// (DG BusyTumble.kt): kääntöakseli ja suunta, toisen akselin heilahdus, Z:n lepokulma ±30° ja joka
// kolmas kerta kokonainen pyörähdys. Tila elää odotuksen ajan.
export function newTumble(rnd = Math.random) {
  const next = zFrom => ({
    aroundX: rnd() < 0.5, dir: rnd() < 0.5 ? 1 : -1, wobble: (rnd() * 2 - 1) * 35, zFrom,
    zTo: rnd() * 60 - 30 + (Math.floor(rnd() * 3) === 0 ? (rnd() < 0.5 ? 360 : -360) : 0),
  });
  return { step: 0, th: next(0), next };
}
const CUBE_FACES = [64, 2, 4, 8, 16, 32];
function cube(x, t, still, C, tb) {
  const STEP = 467, s = 52;
  let face = 0, sx = 1, sy = 1, rz = 0, sc = 1;
  if (!still) {
    const now = Math.floor(t / STEP);
    while (tb.step < now) { tb.th = tb.next(tb.th.zTo % 360); tb.step++; }
    const u = (t % STEP) / STEP, th = tb.th;
    const flip = (u < 0.5 ? u * 180 : u * 180 - 180) * th.dir;
    face = (u < 0.5 ? tb.step : tb.step + 1) % CUBE_FACES.length;
    const swing = Math.sin(u * Math.PI), wob = th.wobble * swing;
    const ease = (1 - Math.cos(u * Math.PI)) / 2;
    rz = th.zFrom + (th.zTo - th.zFrom) * ease;
    sc = Math.max(1 + 0.12 * swing, 0.1);
    const rx = th.aroundX ? flip : wob, ry = th.aroundX ? wob : flip;
    sy = Math.max(0.02, Math.abs(Math.cos(rx * Math.PI / 180)));
    sx = Math.max(0.02, Math.abs(Math.cos(ry * Math.PI / 180)));
  }
  x.rotate(rz * Math.PI / 180); x.scale(sx * sc, sy * sc);
  const h = s / 2, k = s * (C.cube.cut ? 0.14 : 1 / 6);
  x.beginPath();
  if (C.cube.cut) { x.moveTo(-h + k, -h); x.lineTo(h - k, -h); x.lineTo(h, -h + k); x.lineTo(h, h - k); x.lineTo(h - k, h); x.lineTo(-h + k, h); x.lineTo(-h, h - k); x.lineTo(-h, -h + k); x.closePath(); }
  else x.roundRect(-h, -h, s, s, k);
  x.fillStyle = C.cube.fill; x.fill();
  if (C.cube.border) { x.lineWidth = 2; x.strokeStyle = C.cube.border; x.stroke(); }
  const v = CUBE_FACES[face], txt = String(v);
  x.fillStyle = C.cube.value(v);
  x.font = `${C.cube.bold ? 'bold ' : ''}${txt.length > 1 ? 22 : 28}px ${C.font}`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(txt, 0, 1);
}

// Ääretön: Bernoullin lemniskaatta 240 pisteessä tasavälein kaarenpituuden mukaan, kierros 1440 ms.
const INFINITY_TRACK = (() => {
  const raw = [];
  for (let i = 0; i <= 2000; i++) {
    const t = i / 2000 * 2 * Math.PI, d = 1 + Math.sin(t) ** 2;
    raw.push([Math.cos(t) / d, Math.sin(t) * Math.cos(t) / d]);
  }
  const cum = [0];
  for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const total = cum[cum.length - 1], out = [];
  let j = 0;
  for (let k = 0; k < 240; k++) {
    const s = k / 240 * total;
    while (cum[j + 1] < s) j++;
    const f = (s - cum[j]) / (cum[j + 1] - cum[j]);
    out.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f]);
  }
  return out;
})();
function infinity(x, t, still, C) {
  const W = 84, h = 48, a = W * 0.46, pts = INFINITY_TRACK, n = pts.length;
  const at = i => { const p = pts[((i % n) + n) % n]; return [p[0] * a, p[1] * a]; };
  x.lineCap = 'round'; x.lineJoin = 'round';
  x.strokeStyle = C.track; x.lineWidth = h * 0.07;
  x.beginPath(); pts.forEach((_, i) => { const p = at(i); if (i) x.lineTo(...p); else x.moveTo(...p); }); x.closePath(); x.stroke();
  const start = Math.floor((still ? 0 : frac(t / 1440)) * n), len = n / 2;
  for (let i = 0; i < len; i++) {
    const u = i / len, p = at(start + i), w = h * (0.07 + 0.13 * u);
    x.fillStyle = band(C, u); x.beginPath(); x.arc(p[0], p[1], w / 2, 0, 7); x.fill();
    if (i % 6 === 3 && u > 0.15) { x.fillStyle = C.outline; x.beginPath(); x.arc(p[0], p[1], w * 0.18, 0, 7); x.fill(); }
  }
  const hd = at(start + len), bk = at(start + len - 4);
  head(x, hd[0], hd[1], Math.atan2(hd[1] - bk[1], hd[0] - bk[0]) + Math.PI / 2, h * 0.25, C);
}

// Tiimalasi 42 × 62: hiekka valuu 85 % kierroksesta ja lasi kääntyy loput, kierros 2400 ms.
function hourglass(x, t, still, C) {
  const CYCLE = 2400, GRAIN = 260, W = 42, H = 62;
  const q = still ? 0.4 : frac(t / CYCLE), flowing = 0.85, f = Math.min(q / flowing, 1);
  if (q > flowing) x.rotate(Math.PI * (0.5 - 0.5 * Math.cos((q - flowing) / (1 - flowing) * Math.PI)));
  const hh = H * 0.40, w = W * 0.40, n = W * 0.055;
  const glass = new Path2D();
  glass.moveTo(-n, 0);
  glass.bezierCurveTo(-n, -hh * 0.30, -w, -hh * 0.35, -w, -hh * 0.72);
  glass.bezierCurveTo(-w, -hh, -w * 0.55, -hh, 0, -hh);
  glass.bezierCurveTo(w * 0.55, -hh, w, -hh, w, -hh * 0.72);
  glass.bezierCurveTo(w, -hh * 0.35, n, -hh * 0.30, n, 0);
  glass.bezierCurveTo(n, hh * 0.30, w, hh * 0.35, w, hh * 0.72);
  glass.bezierCurveTo(w, hh, w * 0.55, hh, 0, hh);
  glass.bezierCurveTo(-w * 0.55, hh, -w, hh, -w, hh * 0.72);
  glass.bezierCurveTo(-w, hh * 0.35, -n, hh * 0.30, -n, 0);
  glass.closePath();
  x.save(); x.clip(glass);
  x.fillStyle = C.checker;
  const left = 1 - f;
  if (left > 0.01) {
    const top = -hh * 0.80 * Math.sqrt(left), dip = hh * 0.14 * Math.min(f * 6, 1) * Math.sqrt(left);
    x.beginPath(); x.moveTo(-w, top); x.quadraticCurveTo(-w * 0.25, top, 0, top + dip); x.quadraticCurveTo(w * 0.25, top, w, top);
    x.lineTo(w, 0); x.lineTo(-w, 0); x.closePath(); x.fill();
  }
  const floor = hh - hh * 0.55 * f, peak = floor - hh * 0.28 * Math.min(f * 3, 1), wid = w * (0.35 + 0.65 * Math.min(f * 2.5, 1));
  x.beginPath(); x.moveTo(-w, hh); x.lineTo(-w, floor); x.lineTo(-wid, floor);
  x.quadraticCurveTo(-wid * 0.2, peak, 0, peak); x.quadraticCurveTo(wid * 0.2, peak, wid, floor);
  x.lineTo(w, floor); x.lineTo(w, hh); x.closePath(); x.fill();
  if (q < flowing) {
    for (let i = 0; i < 9; i++) {
      const g = frac(q * CYCLE / GRAIN + i / 9), side = (((i * 37) % 7) - 3) / 3 * n * 0.45;
      x.beginPath(); x.arc(side, peak * g * g, W * 0.028, 0, 7); x.fill();
    }
  }
  x.restore();
  x.strokeStyle = C.track; x.lineWidth = W * 0.06; x.lineCap = 'round'; x.stroke(glass);
  const bw = W * 0.96, bh = H * 0.08;
  x.fillStyle = C.wedgeOdd;
  x.beginPath(); x.roundRect(-bw / 2, -hh - bh * 0.9, bw, bh, bh / 2); x.roundRect(-bw / 2, hh - bh * 0.1, bw, bh, bh / 2); x.fill();
}

// Laakeriseppele 64: omat värit eivätkä laudan, koska kulta on muodon syy. Kasvu 3200 ms, kiilto 2400 ms.
const LEAVES = 13, WREATH_R = 95;
// Lehti tehdään ensimmäisellä piirrolla, koska Nodessa ei ole Path2D:tä moduulia ladattaessa.
let LEAF = null;
const leafPath = () => (LEAF ??= (() => { const p = new Path2D(); p.moveTo(0, 0); p.quadraticCurveTo(9, -14, 0, -30); p.quadraticCurveTo(-9, -14, 0, 0); return p; })());
function laurel(x, t, still, C, grow) {
  const q = still ? 0.7 : frac(t / (grow ? 3200 : 2400));
  const [dark, mid, shine] = C.light ? ['#46300E', '#7A5A1E', '#B08432'] : ['#8A6A1E', '#D4AF37', '#FFE9A0'];
  const shade = b => (b < 0.5 ? mix(dark, mid, b * 2) : mix(mid, shine, (b - 0.5) * 2));
  x.scale(64 / 290, 64 / 290);
  let oksa = 1, haipuu = 1, leaf;
  if (grow) {
    const kasvu = Math.min(1, q / 0.62);
    oksa = kasvu; haipuu = q > 0.85 ? 1 - (q - 0.85) / 0.15 : 1;
    leaf = (i, sisa) => { const s = Math.min(1, Math.max(0, kasvu * (LEAVES + 1.5) - i - (sisa ? 0.5 : 0))); return [s, 0.55 + 0.15 * s]; };
  } else {
    const aalto = q * (LEAVES + 6) - 3;
    leaf = i => { const k = Math.max(0, 1 - Math.abs(i - aalto) / 2.2); return [0.95 + 0.08 * k, 0.45 + 0.55 * k]; };
  }
  if (haipuu <= 0) return;
  x.globalAlpha = haipuu;
  const ala = Math.PI / 2, kaari = Math.PI * 0.86;
  for (const suunta of [1, -1]) {
    if (oksa > 0) {
      x.strokeStyle = shade(0.45); x.lineWidth = 3;
      x.beginPath(); x.arc(0, 0, WREATH_R, ala, ala + suunta * 154.8 * Math.PI / 180 * oksa, suunta < 0); x.stroke();
    }
    for (let i = 0; i < LEAVES; i++) {
      const a = ala + suunta * kaari * (i + 0.5) / LEAVES;
      for (const puoli of [1, -1]) {
        const [s, b] = leaf(i, puoli < 0);
        if (s <= 0.01) continue;
        const r = WREATH_R + puoli * 4;
        x.save(); x.translate(r * Math.cos(a), r * Math.sin(a)); x.rotate(a + Math.PI / 2 + puoli * suunta * 0.9); x.scale(s, s);
        x.fillStyle = shade(b); x.fill(leafPath());
        x.strokeStyle = shade(Math.max(0, b - 0.35)); x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, -2); x.lineTo(0, -26); x.stroke();
        x.restore();
      }
    }
  }
  x.fillStyle = shade(0.5); x.beginPath(); x.arc(0, WREATH_R, 6, 0, 7); x.fill();
  x.globalAlpha = 1;
}

// Sydänkäyrä 84 × 48: yksi lyönti vaiheessa 0..1, P-aalto, QRS ja T-aalto gaussisina kumpuina.
// Tahti 60 lyöntiä minuutissa. Pysähtynyt kuva on kokonainen lyönti eikä suora viiva.
const g = (v, m, s) => Math.exp(-(((v - m) / s) ** 2));
export const ecg = p => 0.12 * g(p, 0.18, 0.035) - 0.10 * g(p, 0.355, 0.012) + 1.0 * g(p, 0.39, 0.013) - 0.28 * g(p, 0.425, 0.014) + 0.30 * g(p, 0.62, 0.05);
const POINTS = 160;
function heartTrace(x, t, still, C) {
  const w = 84, h = 48, per = w / 2, mid = h * 0.6, amp = h * 0.42, hx = w * 0.8, off = still ? 0.35 : t / 1000;
  x.translate(-w / 2, -h / 2);
  x.lineCap = 'round'; x.lineWidth = h * 0.04;
  let prev = [0, mid - amp * ecg(frac((0 - hx) / per + off))];
  for (let i = 1; i <= POINTS; i++) {
    const px = hx * i / POINTS, p = [px, mid - amp * ecg(frac((px - hx) / per + off))];
    x.strokeStyle = alpha(C.wedge, still ? 1 : Math.min(1, i / POINTS * 1.6));
    x.beginPath(); x.moveTo(...prev); x.lineTo(...p); x.stroke();
    prev = p;
  }
  if (!still) {
    x.fillStyle = alpha(C.wedge, 0.35); x.beginPath(); x.arc(prev[0], prev[1], h * 0.10, 0, 7); x.fill();
    x.fillStyle = mix(C.wedge, '#FFFFFF', 0.6); x.beginPath(); x.arc(prev[0], prev[1], h * 0.055, 0, 7); x.fill();
  }
}
function heartSnake(x, t, still, C) {
  const w = 84, h = 48, per = w / 2.2, mid = h * 0.62, amp = h * 0.40, hx = w * 0.78, len = w * 0.7, off = still ? 0.42 : t / 1000;
  x.translate(-w / 2, -h / 2);
  const pts = [];
  for (let i = 0; i <= POINTS; i++) { const px = hx - len + len * i / POINTS; pts.push([px, mid - amp * ecg(frac((px - hx) / per + off))]); }
  x.lineCap = 'round';
  for (let i = 1; i <= POINTS; i++) {
    const u = i / POINTS, sw = h * (0.025 + 0.075 * u);
    x.strokeStyle = band(C, u); x.lineWidth = sw;
    x.beginPath(); x.moveTo(...pts[i - 1]); x.lineTo(...pts[i]); x.stroke();
    if (i % 14 === 7 && u > 0.15) { x.fillStyle = C.outline; x.beginPath(); x.arc(pts[i][0], pts[i][1], sw * 0.18, 0, 7); x.fill(); }
  }
  const hd = pts[POINTS], bk = pts[POINTS - 2];
  head(x, hd[0], hd[1], Math.atan2(hd[1] - bk[1], hd[0] - bk[0]) + Math.PI / 2, h * 0.15, C);
}

const DRAW = {
  arc, ouroboros, cube, infinity, hourglass, heartTrace, heartSnake,
  laurelGrow: (x, t, s, C) => laurel(x, t, s, C, true),
  laurelShimmer: (x, t, s, C) => laurel(x, t, s, C, false),
};

// Piirtää muodon kankaan keskelle. x on 2D-konteksti, jonka koko on BUSY_W × BUSY_H CSS-pikseleinä
// (kutsuja hoitaa laitteen pikselisuhteen). t on millisekunteja odotuksen alusta. C on laudan värit:
// { wedge, wedgeOdd, checker, outline, track, eye, light, cube, font }. tb on newTumble()n tila.
export function drawBusy(x, style, t, still, C, tb) {
  x.save();
  x.translate(BUSY_W / 2, BUSY_H / 2);
  (DRAW[style] ?? DRAW[BUSY_DEFAULT])(x, t, still, C, tb);
  x.restore();
}

// Day 1: Cyber Monday — timed to work/voice.wav (626 frames)
export const FPS = 30, TOTAL = 626, DECK = 6;

export const SHOTS = [
  { id: 'day1', a: 0, b: 61, light: 'day' }, { id: 'buyers', a: 62, b: 131, light: 'day' }, { id: 'told', a: 132, b: 224, light: 'day' },
  { id: 'check', a: 225, b: 277, light: 'day' }, { id: 'zero', a: 278, b: 327, light: 'day' }, { id: 'ai', a: 328, b: 391, light: 'day' },
  { id: 'need', a: 392, b: 502, light: 'day' }, { id: 'want', a: 503, b: 575, light: 'golden' }, { id: 'follow', a: 576, b: 625, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 12 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.14, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 14 },
};
export const lightFor = (S, f) => { const L = { ...LIGHTS[S.light] }; if (S.id === 'day1') L.shadowExt = 20; return L; };

const RX = -42, RS = 0.8, EYE = DECK + 0.95;
const CAMS = {
  day1: [{ f: 0, pos: [RX, DECK + 2.3, 6.4], look: [RX, DECK + 1.6, -4], fov: 50 }, { f: 61, pos: [RX + 0.3, DECK + 1.5, 4.6], look: [RX, DECK + 1.1, -2], fov: 44 }],
  buyers: [{ f: 62, pos: [RX + 1.6, DECK + 1.25, 4.8], look: [RX, DECK + 1.05, 0], fov: 42 }, { f: 131, pos: [RX + 0.6, DECK + 1.25, 4.5], look: [RX, DECK + 1.05, 0], fov: 42 }],
  told: [{ f: 132, pos: [RX - 0.7, DECK + 1.4, 6.2], look: [RX - 0.7, DECK + 1.2, 0], fov: 40 }, { f: 224, pos: [RX - 0.6, DECK + 1.35, 5.5], look: [RX - 0.6, DECK + 1.15, 0], fov: 40 }],
  check: [{ f: 225, pos: [RX, EYE + 0.15, 3.0], look: [RX, EYE - 0.3, 0], fov: 38 }, { f: 277, pos: [RX, EYE + 0.12, 2.6], look: [RX, EYE - 0.3, 0], fov: 37 }],
  zero: [{ f: 278, pos: [RX, EYE - 0.1, 2.25], look: [RX, EYE - 0.12, 0.9], fov: 38 }, { f: 327, pos: [RX, EYE - 0.1, 1.95], look: [RX, EYE - 0.12, 0.9], fov: 36, roll: -3 }],
  ai: [{ f: 328, pos: [RX, EYE + 0.05, 3.0], look: [RX, EYE - 0.1, 0], fov: 38 }, { f: 391, pos: [RX + 0.1, EYE + 0.04, 2.5], look: [RX, EYE - 0.08, 0], fov: 37 }],
  need: [{ f: 392, pos: [RX - 0.4, EYE + 0.35, 4.2], look: [RX, EYE - 0.05, 0], fov: 42 }, { f: 502, pos: [RX + 0.6, EYE + 0.4, 4.0], look: [RX, EYE + 0.1, 0], fov: 42 }],
  want: [{ f: 503, pos: [RX - 2.5, DECK + 1.6, 6.5], look: [RX, DECK + 1.0, 0], fov: 42 }, { f: 575, pos: [RX - 0.8, DECK + 1.3, 4.6], look: [RX, DECK + 1.0, 0.6], fov: 40 }],
  follow: [{ f: 576, pos: [RX - 0.2, EYE + 0.1, 3.3], look: [RX, EYE - 0.08, 0.6], fov: 38 }, { f: 625, pos: [RX - 0.1, EYE + 0.06, 2.9], look: [RX, EYE - 0.06, 0.6], fov: 37, roll: -2 }],
};
const KICKS = [{ f: 283, a: 0.04 }, { f: 356, a: 0.025 }, { f: 470, a: 0.02 }];
export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else for (let i = 0; i < K.length - 1; i++) if (f >= K[i].f && f <= K[i + 1].f) {
    const t = smooth((f - K[i].f) / (K[i + 1].f - K[i].f)), a = K[i], b = K[i + 1];
    c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  c.flash = f >= 355 && f < 361 ? 0.6 * (1 - (f - 355) / 6) : 0;
  c.shadowAt = [RX, DECK, 0];
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), eye = [RX, EYE, 0];
  if (S.id === 'day1') return { focus: 20, cinf: 0 };
  if (S.id === 'zero') return { focus: dist(C.pos, [RX, EYE - 0.12, 0.9]), cinf: 10 };
  if (S.id === 'told' || S.id === 'buyers') return { focus: dist(C.pos, [RX - 0.6, DECK + 1, 0]), cinf: 5 };
  if (S.id === 'want' || S.id === 'follow') return { focus: dist(C.pos, [RX, EYE, 0.6]), cinf: 6 };
  return { focus: dist(C.pos, eye), cinf: 7 };
};
export const worldAt = (f) => ({ env: 'village', collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });

const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const robot = (T, f, o, pos = [RX, DECK, 0], extra = {}) => {
  const bob = q(0.012 + 0.012 * Math.sin(f * 0.21), 3), oo = { bob, eyes: blinkAt(f, 5) ? 'blink' : 'open', ...o };
  return { key: 'rb' + JSON.stringify(oo), draw: (p) => T.robotFront(p, oo), x: pos[0], y: pos[1], z: pos[2], s: RS, ...extra };
};
const H = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const BAGC = ['#fe2c55', '#25b8e8', '#f5a623', '#7b5cd6'];
// a shopper walking along x with bags; returns actor + bag fx
const shopper = (T, f, who, seed, x, z, dir, tint, o = {}) => {
  const st = q(((f * 1.3 + seed * 7) % 18) / 18);
  const out = [H(T, who, { seed, expr: 'grin', facing: dir, look: dir * 0.5, step: o.stop ? 0 : st, L: 'hang', R: 'hang', blink: blinkAt(f, seed), ...o.p }, [x, DECK, z], { tint })];
  for (const s of [-1, 1]) out.push(FX('bag' + seed + s, (p) => T.bagCard(p, BAGC[(seed + (s > 0 ? 1 : 0)) % 4]), [x + s * 0.42, DECK + 0.32 + (o.stop ? 0 : Math.abs(Math.sin(f * 0.35)) * 0.03), z + 0.15], 0.42, { tint }));
  return out;
};

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : '#ffffff';
  const push = (a) => Array.isArray(a) ? out.push(...a) : out.push(a);
  switch (S.id) {
    case 'day1': push(robot(T, f, { L: 'wave', wv: q(f * 0.45, 1), eyes: f > 20 ? 'happy' : undefined }));
      push(shopper(T, f, 'civA', 21, RX - 6 + f * 0.05, -2.2, 1, tint)); push(shopper(T, f, 'civB', 22, RX + 5 - f * 0.05, -3.0, -1, tint)); break;
    case 'buyers': {
      const k = f - 62;
      push(robot(T, f, { look: q(Math.sin(k * 0.09) * 0.8, 1), eyes: 'wide', mouth: 'O' }));
      push(shopper(T, f, 'yank', 31, RX - 3.5 + k * 0.075, 1.3, 1, tint)); push(shopper(T, f, 'civB', 32, RX + 3.8 - k * 0.07, -1.4, -1, tint));
      push(shopper(T, f, 'human', 33, RX - 5.5 + k * 0.09, -2.6, 1, tint)); break;
    }
    case 'told': {
      push(shopper(T, f, 'civB', 41, RX - 1.45, 0.2, 1, tint, { stop: true, p: { expr: f > 180 ? 'grin' : 'smile', L: 'hang', R: f > 150 ? 'point' : 'hang', headTilt: q(4 * Math.sin(f * 0.3), 1) } }));
      push(robot(T, f, { eyes: f > 185 ? 'wide' : undefined, mouth: f > 185 ? 'O' : 'smile', look: -0.6, L: 'hang', R: 'hang' })); break;
    }
    case 'check': push(robot(T, f, { R: 'hold', phone: true, phoneLit: false, look: 0, eyes: 'open' })); break;
    case 'zero': break;
    case 'ai': { const lit = f >= 355; push(robot(T, f, { eyes: lit ? 'wide' : 'sad', mouth: lit ? 'O' : 'sad', L: lit ? 'up' : 'hang', bob: lit ? 0.03 : 0.01 })); break; }
    case 'need': {
      const body = f < 466, rise = smooth(ramp(f, 466, 490));
      if (body) push(robot(T, f, { L: f < 430 ? 'point' : 'hang', R: f >= 430 ? 'point' : 'hang', eyes: 'happy', tilt: q(4 * Math.sin(f * 0.18), 1) }));
      else push(robot(T, f, { headOnly: true, eyes: 'happy', tilt: q(8 * Math.sin(f * 0.2), 1) }, [RX, DECK + rise * 0.45 + Math.sin(f * 0.15) * 0.04, 0], { blob: false }));
      break;
    }
    case 'want': { const w = smooth(ramp(f, 503, 560)); push(robot(T, f, { eyes: f > 540 ? 'happy' : undefined, L: 'hang', R: 'hang' }, [RX, DECK, w * 0.6], { tint })); break; }
    case 'follow': push(robot(T, f, { L: 'hang', R: 'point', eyes: f > 588 ? 'happy' : undefined, tilt: q(-3 + 2 * Math.sin(f * 0.2), 1) }, [RX, DECK, 0.6], { tint })); break;
  }
  return out;
};
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : '#ffffff';
  // shop signs along the street (always there)
  out.push(FX('sg1', (p) => T.signCard(p, 'CYBER|MONDAY', '#25b8e8', '#ffffff', 92), [RX + 1.4, DECK, -5.2], 1.7, { blob: true, shadow: true, order: 2, tint }));
  out.push(FX('sg2', (p) => T.signCard(p, 'SALE|-70%', '#fe2c55', '#ffffff', 110), [RX - 2.2, DECK, -6.8], 1.6, { blob: true, shadow: true, order: 2, tint }));
  out.push(FX('sg3', (p) => T.signCard(p, 'BUY|NOW!', '#f5a623', '#ffffff', 110), [RX + 4.2, DECK, -8.5], 1.6, { blob: true, shadow: true, order: 2, tint }));
  if (S.id === 'zero') out.push(FX('ph0', (p) => T.phoneText(p, '$0.00'), [RX, EYE - 0.62, 0.9], 0.36));
  if (S.id === 'zero' && f > 296) { const t = q((f - 296) / 31, 2); out.push(FX('tw' + t, (p) => T.tumble(p, t * 9), [RX - 0.9 + t * 1.8, DECK - 0.02, 0.2], 0.4)); }
  if (S.id === 'ai' && f >= 355) { const t = q((f - 355) / 36, 2); out.push(FX('st' + t, (p) => T.fxStars(p, t), [RX, EYE + 0.55, 0.2], 0.6)); }
  if (S.id === 'need') {
    const toss = (key, draw, f0, side) => { if (f >= f0 && f < f0 + 34) { const t = (f - f0) / 34, x = RX + side * (0.35 + t * 0.8), y = DECK + 0.55 + Math.sin(t * Math.PI) * 0.8 - t * 0.5;
      out.push(FX(key, draw, [x, y, 0.5], 0.42, { roll: q(side * t * 6, 1) })); } };
    toss('shoe', (p) => T.shoeCard(p), 400, -1); toss('jacket', (p) => T.jacketCard(p), 433, 1);
    if (f >= 470 && f < 500) { const t = q((f - 470) / 30, 2); out.push(FX('pf' + t, (p) => T.fxPuff(p, t), [RX, DECK + 0.2, 0.3], 0.8)); }
  }
  if (S.id === 'follow' && f > 590) { const t = q(((f - 590) / 35), 2); out.push(FX('burst' + t, (p) => T.fxBurst(p, t, '#ffe14d'), [RX + 0.55, EYE + 0.2, 0.7], 0.7)); }
  return out;
};

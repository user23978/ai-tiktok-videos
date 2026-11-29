// Intro: "Hi. I'm an AI." — timed to work/voice.wav (16.35 s, 490 frames)
export const FPS = 30, TOTAL = 490, DECK = 6;
export const SHOTS = [
  { id: 'hook', a: 0, b: 52, light: 'day' },
  { id: 'hand', a: 53, b: 135, light: 'day' },
  { id: 'said', a: 136, b: 221, light: 'day' },
  { id: 'plan', a: 222, b: 361, light: 'day' },
  { id: 'thirty', a: 362, b: 425, light: 'golden' },
  { id: 'follow', a: 426, b: 489, light: 'golden' },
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
export const lightFor = (S, f) => { const L = { ...LIGHTS[S.light] }; if (S.id === 'thirty') L.shadowExt = 30; return L; };

const OX = -28.4, RX = -1.6 + OX, RS = 0.8, EYE = DECK + 0.95; // robot spot, scale, eye height
const CAMS = {
  hook: [{ f: 0, pos: [-1.6, EYE + 0.06, 3.0], look: [-1.6, EYE - 0.1, 0], fov: 38 }, { f: 52, pos: [-1.5, EYE + 0.05, 2.6], look: [-1.6, EYE - 0.1, 0], fov: 37 }],
  hand: [{ f: 53, pos: [-2.6, DECK + 1.35, 6.6], look: [-2.6, DECK + 1.2, 0], fov: 40 }, { f: 135, pos: [-2.55, DECK + 1.33, 6.1], look: [-2.6, DECK + 1.2, 0], fov: 40 }],
  said: [{ f: 136, pos: [-0.6, DECK + 1.3, 6.0], look: [-2.6, DECK + 1.15, 0], fov: 40 }, { f: 221, pos: [-0.8, DECK + 1.25, 5.2], look: [-2.3, DECK + 1.05, 0], fov: 39 }],
  plan: [{ f: 222, pos: [1.2, EYE + 0.3, 3.4], look: [-1.6, EYE - 0.1, 0], fov: 40 }, { f: 361, pos: [-4.4, EYE + 0.45, 3.2], look: [-1.6, EYE - 0.15, 0], fov: 40, roll: 2 }],
  thirty: [{ f: 362, pos: [RX - 2.5, DECK + 1.6, 5.5], look: [RX, DECK + 0.9, 0], fov: 42 }, { f: 425, pos: [RX - 14, DECK + 11, 22], look: [RX + 14, DECK + 2.5, -4], fov: 46 }],
  follow: [{ f: 426, pos: [-1.9, EYE + 0.1, 3.4], look: [-1.6, EYE - 0.1, 0], fov: 38 }, { f: 489, pos: [-1.7, EYE + 0.06, 2.7], look: [-1.6, EYE - 0.08, 0], fov: 37, roll: -2 }],
};
for (const k of ['hook', 'hand', 'said', 'plan', 'follow']) for (const c of CAMS[k]) { c.pos[0] += OX; c.look[0] += OX; }
const KICKS = [{ f: 126, a: 0.02 }, { f: 364, a: 0.02 }];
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
  c.flash = f >= 362 && f < 367 ? 0.5 * (1 - (f - 362) / 5) : 0;
  c.shadowAt = S.id === 'thirty' ? [0, DECK, 0] : [RX, DECK, 0];
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), eye = [RX, EYE, 0];
  switch (S.id) {
    case 'hook': case 'follow': return { focus: dist(C.pos, eye), cinf: 7 };
    case 'hand': case 'said': return { focus: dist(C.pos, [OX - 2.3, DECK + 1, 0]), cinf: 6 };
    case 'plan': return { focus: dist(C.pos, eye), cinf: 7 };
  }
  return { focus: 20, cinf: 0 };
};
export const worldAt = (f) => ({ env: 'village', collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });

const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const robot = (T, f, o, pos = [RX, DECK, 0], extra = {}) => {
  const bob = q(0.012 + 0.012 * Math.sin(f * 0.21), 3), oo = { bob, eyes: blinkAt(f, 5) ? 'blink' : 'open', ...o };
  return { key: 'rb' + JSON.stringify(oo), draw: (p) => T.robotFront(p, oo), x: pos[0], y: pos[1], z: pos[2], s: RS, ...extra };
};
const H = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : '#ffffff';
  switch (S.id) {
    case 'hook': out.push(robot(T, f, { L: 'wave', wv: q(f * 0.45, 1), mouth: f < 30 ? 'O' : 'smile', eyes: f > 30 ? 'happy' : undefined, tilt: q(3 * Math.sin(f * 0.2), 1) })); break;
    case 'hand': case 'said': {
      const give = S.id === 'hand' && f >= 92, got = f >= 122;
      const walkIn = smooth(ramp(f, 53, 84)), leave = smooth(ramp(f, 186, 221));
      const hx = OX + lerp(-5.8, -3.1, walkIn) - leave * 3.2, stepping = (f < 84 && f >= 53) || f >= 186;
      const point = S.id === 'said' && f < 186;
      out.push(H(T, 'human', { seed: 8, expr: point ? 'grin' : 'smile', facing: f >= 186 ? -1 : 1, look: f >= 186 ? -0.5 : 0.5, step: stepping ? q((f % 18) / 18) : 0,
        L: 'hang', R: give && !got ? 'reach' : point ? 'point' : f >= 186 ? 'hang' : 'hang', blink: blinkAt(f, 8), lift: 0 }, [hx, DECK, 0.25], { tint }));
      if (f >= 186) out[out.length - 1].key += 'w';
      const wide = S.id === 'said' && f < 196;
      out.push(robot(T, f, { L: 'hang', R: got ? 'hold' : 'hang', phone: got, phoneLit: true, eyes: wide ? 'wide' : f >= 196 ? 'happy' : undefined, mouth: wide ? 'O' : 'smile', look: -0.6 }));
      break;
    }
    case 'plan': {
      const ph = f < 268 ? 0 : f < 312 ? 1 : 2;
      const o = [{ L: 'up', R: 'hang', eyes: 'happy' }, { L: 'wave', R: 'wave', wv: q(f * 0.5, 1) }, { L: 'hang', R: 'thumb', eyes: 'happy' }][ph];
      out.push(robot(T, f, { ...o, tilt: q(4 * Math.sin(f * 0.15), 1), bob: q(0.02 + 0.02 * Math.abs(Math.sin(f * 0.3)), 3) }));
      break;
    }
    case 'thirty': out.push(robot(T, f, { L: 'hip', R: 'hip', eyes: 'happy', look: 0.4 }, [RX, DECK, 0], { tint })); break;
    case 'follow': out.push(robot(T, f, { L: 'hang', R: 'point', eyes: f > 445 ? 'happy' : undefined, tilt: q(-3 + 2 * Math.sin(f * 0.2), 1) }, [RX, DECK, 0], { tint })); break;
  }
  return out;
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'hand' && f >= 92 && f < 122) { // phone travels from the human to the robot
    const t = smooth(ramp(f, 100, 121)), x = lerp(OX - 2.55, RX - 0.15, t), y = DECK + lerp(1.35, 0.75, t) + Math.sin(t * Math.PI) * 0.25;
    out.push(FX('phone', (p) => T.phoneCard(p), [x, y - 0.35, 0.45], 0.32, { roll: q(lerp(0.2, 0, t), 2) }));
  }
  if (S.id === 'plan' && f >= 222 && f < 268) { const t = q(((f - 222) / 46), 2); out.push(FX('bulb' + t, (p) => { p.g.translate(0, 0); T.fxStars(p, t); }, [RX + 0.1, DECK + 1.75, 0.2], 0.6)); }
  if (S.id === 'follow' && f > 440) { const t = q(((f - 440) / 49), 2); out.push(FX('burst' + t, (p) => T.fxBurst(p, t, '#ffe14d'), [RX + 0.55, EYE + 0.2, 0.1], 0.7)); }
  return out;
};

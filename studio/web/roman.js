FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.top) hatOn(p, { hat: "tophat", jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  if (O.cowboy) cowboyHat(p, cx, hc, H, light, O.cowboy);
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };

// ---------------- extra cast for the AI channel ----------------
OUTFITS.yank = { tunic: "#c98a3c", skin: "#f5c9a0", cowboy: "#e8d6a8", moustache: "#6a4228", stout: true };
OUTFITS.gent = { tunic: "#2f3446", skin: "#ffe2c2", top: true, moustache: "#d8d2c6" };
OUTFITS.human = { tunic: "#3f7fbf", skin: "#f5c9a0", hair: "#3a2a20" };

/** cowboy hat drawn over a head (called from romanFront when O.cowboy) */
export const cowboyHat = (p, cx, hc, H, light, col) => {
  const u = 2 * H.a / 100, yb = hc - H.b * 0.55;
  const brim = ellPts(cx, yb, H.a * 1.75, H.b * 0.22, 0, 360, 0, 48);
  p.shadedFill(brim, col, mul(col, [0.7, 0.66, 0.6]), light, H.a, 0.3); p.poly(brim, null, 4 * u);
  const crown = [...ellPts(cx, yb, H.a * 0.74, H.b * 0.95, 180, 270, 0, 12), [cx, yb - H.b * 0.78], ...ellPts(cx, yb, H.a * 0.74, H.b * 0.95, 270, 360, 0, 12)];
  p.shadedFill(crown, col, mul(col, [0.7, 0.66, 0.6]), light, H.a, 0.3); p.poly(crown, null, 4.5 * u);
  p.band([[cx - H.a * 0.76, yb - 10 * u], [cx + H.a * 0.76, yb - 10 * u]], "#7a3b22", 9 * u, 1.5 * u);
};

/** friendly robot (our mascot). opts: eyes ('open'|'happy'|'wide'|'blink'), L/R arm poses (hang|wave|up|thumb|hold|point), wv, bob, tilt, screen */
export const robotFront = (p, opts = {}) => {
  const { eyes = "open", L = "hang", R = "hang", wv = 0, bob = 0, tilt = 0, look = 0, mouth = "smile" } = opts;
  const u = 2.2, cx = 300, sole = 975, by = -bob * 120;
  const ow = 5 * u, light = rad(-120), thick = thickAngle(light);
  const WHITE = "#f4f6f8", SHW = "#b9c2cf", CYAN = "#25e8e2", DARK = "#1c1c24";
  p.rot = tilt ? [rad(tilt), cx, sole - 120] : null;
  const ho = !!opts.headOnly;
  // legs: short stubs
  if (!ho) for (const s of [-1, 1]) {
    p.stroke([[cx + s * 34 * u, sole - 95 + by], [cx + s * 36 * u, sole - 22]], 13 * u + 6, INK);
    p.stroke([[cx + s * 34 * u, sole - 95 + by], [cx + s * 36 * u, sole - 22]], 13 * u, "#8e98a6");
    const foot = rrect(cx + s * 36 * u - 26 * u, sole - 30, cx + s * 36 * u + 26 * u, sole, 10 * u);
    p.poly(foot, "#3b3f4a", 3 * u);
  }
  // body
  const bt = sole - 380 + by, bb = sole - 90 + by, bw = 108 * u;
  const arm = (s, pose) => {
    const sh = [cx + s * bw * 0.48, bt + 60];
    let e, h;
    switch (pose) {
      case "wave": e = [sh[0] + s * 70, sh[1] - 60]; h = [e[0] + s * (30 + 25 * Math.sin(wv)), e[1] - 110]; break;
      case "up": e = [sh[0] + s * 55, sh[1] - 90]; h = [e[0] + s * 10, e[1] - 130]; break;
      case "thumb": e = [sh[0] + s * 80, sh[1] + 50]; h = [e[0] + s * 50, e[1] - 70]; break;
      case "point": e = [sh[0] + s * 90, sh[1] - 5]; h = [e[0] + s * 95, e[1] - 25]; break;
      case "hold": e = [sh[0] + s * 50, sh[1] + 110]; h = [cx + s * 40, sh[1] + 120]; break;
      default: e = [sh[0] + s * 30, sh[1] + 100]; h = [sh[0] + s * 34, sh[1] + 200];
    }
    return { sh, e, h, pose };
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.sh, a.e, a.h), 12 * u + 6, INK); p.stroke(curve(a.sh, a.e, a.h), 12 * u, "#8e98a6");
    p.ell(a.h[0], a.h[1], 15 * u, 15 * u, WHITE, 3.5 * u);
    if (a.pose === "thumb") p.poly(rrect(a.h[0] - 5 * u, a.h[1] - 34 * u, a.h[0] + 5 * u, a.h[1] - 6 * u, 5 * u), WHITE, 3 * u);
  };
  if (!ho) { for (const a of arms) if (a.pose !== "hold") drawArm(a);
  const body = rrect(cx - bw / 2 * 1.0, bt, cx + bw / 2, bb, 40 * u);
  p.gradFill(body, WHITE, SHW, light); p.inkRing(body, ow, thick);
  p.poly(rrect(cx - 30 * u, bt + 70, cx + 30 * u, bt + 150, 12 * u), "#2c2f3a", 3 * u);
  p.dot(cx - 14 * u, bt + 110, 6 * u, "#fe2c55"); p.dot(cx + 14 * u, bt + 110, 6 * u, CYAN); }
  // head
  const hb = bt - 12, ht = hb - 250, hw = 150 * u;
  p.stroke([[cx, ht], [cx, ht - 60]], 5 * u, INK);
  p.ell(cx, ht - 70, 14 * u, 14 * u, "#ffe14d", 4 * u);
  for (const s of [-1, 1]) p.poly(rrect(cx + s * hw / 2 - 12 * u, ht + 80, cx + s * hw / 2 + 12 * u, ht + 170, 8 * u), "#2c2f3a", 3 * u);
  const head = rrect(cx - hw / 2, ht, cx + hw / 2, hb, 50 * u);
  p.gradFill(head, WHITE, SHW, light); p.inkRing(head, ow, thick);
  const scr = rrect(cx - hw * 0.4, ht + 38, cx + hw * 0.4, hb - 62, 34 * u);
  p.poly(scr, DARK, 0);
  const ex = look * 14 * u, ey = (ht + 38 + hb - 62) / 2;
  for (const s of [-1, 1]) {
    const x = cx + s * 34 * u + ex;
    if (eyes === "blink") p.stroke([[x - 14 * u, ey], [x + 14 * u, ey]], 5 * u, CYAN);
    else if (eyes === "sad") { p.ell(x, ey + 4 * u, 13 * u, 13 * u, CYAN, 0); p.stroke([[x - 16 * u, ey - 18 * u - s * 6 * u], [x + 16 * u, ey - 18 * u + s * 6 * u]], 5 * u, CYAN); }
    else if (eyes === "happy") p.stroke(ellPts(x, ey + 6 * u, 15 * u, 13 * u, 200, 340, 0, 16), 6 * u, CYAN);
    else { const r = eyes === "wide" ? 20 : 16; p.ell(x, ey, r * u, r * u, CYAN, 0); p.dot(x + 5 * u, ey - 6 * u, 5 * u, "#ffffff"); }
  }
  const my = hb - 32;
  if (mouth === "O") p.ell(cx, my, 10 * u, 9 * u, "#2c2f3a", 3 * u);
  else if (mouth === "sad") p.stroke(ellPts(cx, my + 6 * u, 20 * u, 12 * u, 210, 330, 0, 16), 5 * u, INK);
  else p.stroke(ellPts(cx, my - 14 * u, 22 * u, 14 * u, 30, 150, 0, 16), 5 * u, INK);
  if (!ho) for (const a of arms) if (a.pose === "hold") { drawArm(a); }
  if (opts.phone) { const [hx, hy] = arms[1].pose === "hold" ? arms[1].h : arms[0].h; phoneAt(p, hx - 34 * u, hy - 120, u * 1.1, opts.phoneLit); }
  p.rot = null;
};

/** smartphone drawn at (x,y) top-left */
export const phoneAt = (p, x, y, u, lit = true) => {
  const w = 62 * u, h = 112 * u, ph = rrect(x, y, x + w, y + h, 10 * u);
  p.poly(ph, "#1e1e26", 4 * u);
  const sc = rrect(x + 5 * u, y + 9 * u, x + w - 5 * u, y + h - 9 * u, 5 * u);
  if (lit) { p.gradFill(sc, "#fe2c55", "#25e8e2", rad(-60), 0.1); p.ell(x + w / 2, y + h / 2, 12 * u, 12 * u, "#ffffff", 0); p.poly([[x + w / 2 - 4 * u, y + h / 2 - 7 * u], [x + w / 2 + 8 * u, y + h / 2], [x + w / 2 - 4 * u, y + h / 2 + 7 * u]], "#fe2c55", 0); }
  else p.poly(sc, "#2c2f3a", 0);
};
export const phoneCard = (p) => phoneAt(p, 200, 330, 3.2, true);

/** numbered granite block (diegetic text) */
export const stoneCard = (p, num) => {
  const pts = rrect(80, 330, 520, 640, 18);
  p.gradFill(pts, "#a7a39b", "#77736c", rad(-120)); p.inkRing(pts, 9, thickAngle(rad(-120)));
  const g = p.g; g.save(); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? "#8f8b83" : "#bdb8ae"; g.fillRect(100 + (i * 97) % 400, 350 + (i * 53) % 270, 6, 6); } g.restore();
  g.save(); g.font = "900 110px Arial Black, Arial"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 10; g.strokeStyle = "#5a2a1a"; g.fillStyle = "#f4f0e6";
  g.strokeText(num, 300, 530); g.fillText(num, 300, 530); g.restore();
};
/** sack of money */
export const moneyBag = (p) => {
  const pts = blobPts(300, 640, { a: 150, b: 150, nTop: 2.2, nBot: 2.6, egg: 0.25, asym: 0, rot: 0, noise: 0.01, seed: 5 });
  p.gradFill(pts, "#c9a96a", "#8f7444", rad(-120)); p.inkRing(pts, 9, thickAngle(rad(-120)));
  p.poly([[250, 500], [350, 500], [380, 450], [220, 450]], "#c9a96a", 8); p.band([[245, 505], [355, 505]], "#7a3b22", 18, 3);
  const g = p.g; g.save(); g.font = "900 170px Arial Black, Arial"; g.textAlign = "center"; g.fillStyle = "#3c7a2e"; g.fillText("$", 300, 720); g.restore();
};
/** SOLD sign */
export const soldSign = (p) => {
  p.stroke([[300, 980], [300, 520]], 20, "#7a5434");
  const pts = rrect(90, 330, 510, 560, 14); p.poly(pts, "#f4efe2", 9);
  const g = p.g; g.save(); g.font = "900 150px Arial Black, Arial"; g.textAlign = "center"; g.fillStyle = "#c8282b"; g.fillText("SOLD", 300, 505); g.restore();
};
/** tumbleweed */
export const tumble = (p, rot) => { const g = p.g; g.save(); g.translate(300, 600); g.rotate(rot); for (let i = 0; i < 14; i++) p.stroke(ellPts(0, 0, 120 - i * 4, 100 - i * 3, i * 25, i * 25 + 250, 0, 20), 6, "#9a7a4a"); g.restore(); };

/** generic sign on a post */
export const signCard = (p, text, bg = "#fe2c55", fg = "#ffffff", size = 96) => {
  p.stroke([[300, 990], [300, 560]], 22, "#7a5434");
  const pts = rrect(40, 330, 560, 580, 18); p.poly(pts, bg, 10);
  const g = p.g; g.save(); g.font = `900 ${size}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  const ls = text.split("|"); ls.forEach((l, i) => { const y = 455 + (i - (ls.length - 1) / 2) * size * 1.05; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText(l, 300, y); g.fillStyle = fg; g.fillText(l, 300, y); });
  g.restore();
};
export const bagCard = (p, col = "#fe2c55") => {
  const b = rrect(170, 480, 430, 800, 14); p.gradFill(b, col, mul(col, [0.7, 0.7, 0.8]), rad(-120)); p.inkRing(b, 9, thickAngle(rad(-120)));
  p.stroke(ellPts(300, 480, 70, 70, 180, 360, 0, 16), 12); const g = p.g; g.save(); g.font = "900 90px Arial Black"; g.textAlign = "center"; g.fillStyle = "#ffffff"; g.fillText("%", 300, 680); g.restore();
};
export const shoeCard = (p) => { const s = [[120, 600], [320, 600], [480, 660], [490, 720], [120, 720]]; p.poly(s, "#fe2c55", 10); p.poly([[120, 690], [490, 690], [490, 730], [120, 730]], "#f4f4f4", 8); p.poly([[130, 600], [130, 470], [300, 470], [320, 600]], "#fe2c55", 10); for (let i = 0; i < 3; i++) p.stroke([[220 + i * 30, 520], [260 + i * 30, 600]], 6, "#ffffff"); };
export const jacketCard = (p) => { const j = [[180, 380], [420, 380], [520, 470], [480, 560], [440, 520], [440, 800], [160, 800], [160, 520], [120, 560], [80, 470]]; p.gradFill(j, "#3f7fbf", "#2a5a8a", rad(-120)); p.inkRing(j, 10, thickAngle(rad(-120))); p.stroke([[300, 400], [300, 800]], 6); p.poly([[250, 380], [300, 450], [350, 380]], "#f4f4f4", 6); };
/** big phone screen with text (insert shot) */
export const phoneText = (p, text) => {
  const ph = rrect(150, 180, 450, 820, 40); p.poly(ph, "#1e1e26", 12);
  const sc = rrect(170, 230, 430, 770, 22); p.poly(sc, "#f4f6f8", 0);
  const g = p.g; g.save(); g.textAlign = "center"; g.fillStyle = "#6b7280"; g.font = "700 34px Arial"; g.fillText("BUDGET", 300, 400);
  g.font = "900 92px Arial Black, Arial"; g.fillStyle = "#c8282b"; g.fillText(text, 300, 520); g.restore();
};

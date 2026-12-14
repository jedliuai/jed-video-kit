// 我是 Claude Fable 5.2 · 扁平手绘引擎（Canvas 2D，全部矢量 + 抗锯齿）
// 每个镜头 shot({ name, o0, o1, bg, draw(c) })：c = { t, lt, bt, lb, k(a,b) … }，bt = 镜头内第几拍，lb = 镜头内第几小节
// 镜头之间可以有转场 tr：'blob' | 'iris' | 'wipe' | 'slide' | 'fade' | 'cut'
// 字幕 cap(o, 文字, { bars, dark, pos })：{…} 里的字用陶土橙并画手绘下划线
'use strict';
const W = 1920, H = 1080, FPS = 60;
const { B, BAR, O0, END } = window.TL;
const ob = (k, beat = 0) => O0 + k * BAR + beat * B;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sat = x => clamp(x, 0, 1);
const rmp = (t, a, b) => sat((t - a) / (b - a));
const E = {
  lin: x => x, inQ: x => x * x, outQ: x => 1 - (1 - x) * (1 - x), ioQ: x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2,
  inC: x => x * x * x, outC: x => 1 - Math.pow(1 - x, 3), ioC: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  outQu: x => 1 - Math.pow(1 - x, 5), ioQu: x => x < .5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2,
  outE: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x), inE: x => x <= 0 ? 0 : Math.pow(2, 10 * x - 10),
  ioE: x => x <= 0 ? 0 : x >= 1 ? 1 : x < .5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2,
  outBack: x => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  outBack2: x => { const c = 2.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  outEl: x => x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 10 - .75) * (2 * Math.PI) / 3.2) + 1,
  ioS: x => x * x * (3 - 2 * x),
};
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57.31), hash(i + 1 + seed * 57.31), u) * 2 - 1; }
// 0→1 的进度，带缓动：K(t, a, b, ease)
const K = (t, a, b, e = E.outC) => e(rmp(t, a, b));

// ---------------------------------------------------------------- 颜色（取自 anthropic.com）
const C = {
  ivory: '#FAF9F5', ivory2: '#F0EEE6', ivory3: '#E8E6DC', slate: '#141413', slate2: '#262624', slate3: '#30302E',
  clay: '#D97757', clayD: '#C6613F', clayL: '#EBB59E', kraft: '#D4A27F', manilla: '#EBDBBC', oat: '#E3DACC',
  sage: '#BCD1CA', sageD: '#8FB3A7', sky: '#6A9BCC', skyL: '#B8CFE6', olive: '#788C5D', oliveL: '#B5C29A', fig: '#C46686', figL: '#E6B3C2',
  cloud: '#B0AEA5', gray: '#87867F', gray2: '#5E5D59', white: '#FFFFFF',
};
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function mixHex(h1, h2, k) {
  const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
  const r = Math.round(lerp(a >> 16 & 255, b >> 16 & 255, k)), g = Math.round(lerp(a >> 8 & 255, b >> 8 & 255, k)), bl = Math.round(lerp(a & 255, b & 255, k));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

// ---------------------------------------------------------------- 画布
const cv = document.getElementById('c');
const QS = new URLSearchParams(location.search);
if (QS.get('w')) { cv.width = +QS.get('w'); cv.height = +QS.get('h'); }
const ctx0 = cv.getContext('2d');
function mkCanvas(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const bufA = mkCanvas(), bufB = mkCanvas(), bufM = mkCanvas();
const cA = bufA.getContext('2d'), cB = bufB.getContext('2d'), cM = bufM.getContext('2d');
let X = cA;   // 当前绘制目标（所有绘图函数都画在 X 上）

// ---------------------------------------------------------------- 手绘线
// 形状 = 点列。先按 4px 重采样，再沿法线方向加一点静态的低频抖动（同一个 seed 每帧一样，不会“抖”）
function resample(pts, step = 4, closed = false) {
  const P = closed ? pts.concat([pts[0]]) : pts; const out = [P[0]]; let acc = 0;
  for (let i = 1; i < P.length; i++) {
    let [x0, y0] = P[i - 1]; const [x1, y1] = P[i]; let d = Math.hypot(x1 - x0, y1 - y0);
    while (acc + d >= step) { const u = (step - acc) / d; x0 = x0 + (x1 - x0) * u; y0 = y0 + (y1 - y0) * u; out.push([x0, y0]); d = Math.hypot(x1 - x0, y1 - y0); acc = 0; }
    acc += d;
  }
  const last = P[P.length - 1]; const l = out[out.length - 1]; if (Math.hypot(last[0] - l[0], last[1] - l[1]) > .5) out.push([last[0], last[1]]);
  return out;
}
function wobble(pts, amp = 1.4, wl = 110, seed = 1, closed = false) {
  if (amp <= 0) return pts;
  const n = pts.length, out = []; let s = 0;
  for (let i = 0; i < n; i++) {
    if (i > 0) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    let d = vnoise(s / wl, seed) * amp + vnoise(s / (wl * .37), seed + 9) * amp * .35;
    if (closed) { const L = 1e9; d *= 1; }
    out.push([pts[i][0] - ty * d, pts[i][1] + tx * d]);
  }
  if (closed) { // 闭合形状：首尾抖动对齐
    const m = Math.min(12, n >> 2);
    for (let i = 0; i < m; i++) { const k = i / m; const j = n - m + i; out[j] = [lerp(out[j][0], out[0][0] + (pts[j][0] - pts[0][0]), k * k), lerp(out[j][1], out[0][1] + (pts[j][1] - pts[0][1]), k * k)]; }
  }
  return out;
}
// 截取前 prog 比例（画线动画）
function cut(pts, p0, p1 = null) {
  if (p1 === null) { p1 = p0; p0 = 0; }
  if (p1 >= 1 && p0 <= 0) return pts;
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1], a = p0 * tot, b = p1 * tot; const out = [];
  for (let i = 0; i < pts.length; i++) {
    if (L[i] >= a && L[i] <= b) out.push(pts[i]);
    else if (i > 0 && L[i - 1] < a && L[i] > a) { const u = (a - L[i - 1]) / (L[i] - L[i - 1]); out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); }
    if (i > 0 && L[i - 1] < b && L[i] > b) { const u = (b - L[i - 1]) / (L[i] - L[i - 1]); out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); break; }
  }
  return out;
}
function tracePath(pts, closed = false) {
  const n = pts.length; if (n < 2) return;
  X.moveTo(pts[0][0], pts[0][1]);
  if (n === 2) { X.lineTo(pts[1][0], pts[1][1]); return; }
  for (let i = 1; i < n - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; X.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
  X.lineTo(pts[n - 1][0], pts[n - 1][1]);
  if (closed) X.closePath();
}
// 主力画线函数
// o: { w 线宽, col, prog 0..1（或 [a,b]）, amp 抖动, wl, seed, closed, alpha, dash, cap }
function pen(pts, o = {}) {
  const closed = !!o.closed, prog = o.prog === undefined ? 1 : o.prog;
  if ((Array.isArray(prog) ? prog[1] - prog[0] : prog) <= 0.0005) return;
  let P = o.raw ? pts : wobble(resample(pts, 4, closed), o.amp === undefined ? 1.3 : o.amp, o.wl || 110, o.seed || 1, closed);
  if (closed && !o.raw) P = P.concat([P[0]]);
  if (Array.isArray(prog)) P = cut(P, prog[0], prog[1]); else if (prog < 1) P = cut(P, prog);
  if (P.length < 2) return;
  X.save();
  if (o.alpha !== undefined) X.globalAlpha *= o.alpha;
  X.lineWidth = o.w || 5; X.strokeStyle = o.col || C.slate; X.lineCap = o.cap || 'round'; X.lineJoin = 'round';
  if (o.dash) X.setLineDash(o.dash);
  X.beginPath(); tracePath(P, false); X.stroke(); X.restore();
}
// 色块：可以和线稿错开 (dx, dy)，像丝网套色
function blob(pts, col, o = {}) {
  let P = o.raw ? pts : wobble(resample(pts, 5, true), o.amp === undefined ? 1.6 : o.amp, o.wl || 130, (o.seed || 1) + 3, true);
  X.save(); if (o.alpha !== undefined) X.globalAlpha *= o.alpha;
  X.translate(o.dx || 0, o.dy || 0);
  X.fillStyle = col; X.beginPath(); tracePath(P, true); X.fill(); X.restore();
}
// 形状生成器（返回点列）
const G = {
  line: (x0, y0, x1, y1) => [[x0, y0], [x1, y1]],
  poly: pts => pts,
  rect: (x, y, w, h, r = 0) => {
    if (r <= 0) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    r = Math.min(r, w / 2, h / 2); const out = []; const q = (cx, cy, a0) => { for (let i = 0; i <= 8; i++) { const a = a0 + i / 8 * Math.PI / 2; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    q(x + w - r, y + r, -Math.PI / 2); q(x + w - r, y + h - r, 0); q(x + r, y + h - r, Math.PI / 2); q(x + r, y + r, Math.PI); return out;
  },
  circle: (cx, cy, r, a0 = -Math.PI / 2, n = 0) => { n = n || Math.max(24, Math.round(r * .6)); const o = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; },
  ellipse: (cx, cy, rx, ry, rot = 0, a0 = -Math.PI / 2) => { const n = Math.max(32, Math.round((rx + ry) * .4)); const o = [], c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; const x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * c - y * s, cy + x * s + y * c]); } return o; },
  arc: (cx, cy, r, a0, a1, n = 0) => { n = n || Math.max(8, Math.round(Math.abs(a1 - a0) * r / 6)); const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; },
  bez: (p0, p1, p2, p3, n = 40) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; },
  // 有机团块：半径带噪声的圆
  organic: (cx, cy, r, seed = 1, wob = .12, t = 0) => { const n = 72, o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const k = 1 + wob * (Math.sin(a * 2 + seed * 3 + t) * .5 + Math.sin(a * 3 - seed * 1.7 + t * 1.3) * .3 + Math.sin(a * 5 + seed * 5 - t * .7) * .2); o.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]); } return o; },
};
const xf = (pts, dx = 0, dy = 0, s = 1, rot = 0) => { const c = Math.cos(rot), sn = Math.sin(rot); return pts.map(([x, y]) => [dx + (x * c - y * sn) * s, dy + (x * sn + y * c) * s]); };
// 带色块的形状：先错位色块，再线稿
function shape(pts, o = {}) {
  if (o.fill) blob(pts, o.fill, { dx: o.fdx === undefined ? 7 : o.fdx, dy: o.fdy === undefined ? 6 : o.fdy, seed: o.seed, alpha: o.falpha === undefined ? (o.alpha === undefined ? 1 : o.alpha) * sat((o.prog === undefined ? 1 : o.prog) * 1.6 - .5) : o.falpha, amp: o.famp });
  if (o.line !== false) pen(pts, Object.assign({ closed: true }, o, { col: o.col || C.slate }));
}

// ---------------------------------------------------------------- 字体与文字
const FONT = { serif: 'Latin, Serif', sans: 'Sans', mono: 'Mono', zh: 'Serif', latin: 'Latin, Serif' };
async function loadFonts() {
  const list = [['Serif', 'fonts/NotoSerifSC-VF.ttf', '200 900'], ['Sans', 'fonts/NotoSansSC-VF.ttf', '100 900'], ['Latin', 'fonts/SitkaVF.ttf', '400 700'],
    ['LatinI', 'fonts/SitkaVF-Italic.ttf', '400 700'], ['Mono', 'fonts/CascadiaMono.ttf', '200 700']];
  // Sitka 的数字是旧式（高低不齐），所以数字交给思源宋体的等高数字：Latin 字体排除 0–9
  for (const [n, u, w] of list) { const d = { weight: w }; if (n === 'Latin' || n === 'LatinI') d.unicodeRange = 'U+0000-002F, U+003A-10FFFF'; const f = new FontFace(n, `url(${u})`, d); await f.load(); document.fonts.add(f); }
}
const IMG = {};
async function loadImages() {
  for (const n of ['mark', 'watermark']) await new Promise(r => { const i = new Image(); i.onload = () => { IMG[n] = i; r(); }; i.onerror = r; i.src = `img/${n}.png`; });
}
function font(size, weight = 500, fam = FONT.serif) { return `${weight} ${size}px ${fam}`; }
// 基础文字
function text(s, x, y, o = {}) {
  X.save(); X.font = font(o.size || 40, o.weight || 500, o.fam || FONT.serif);
  X.textAlign = o.align || 'left'; X.textBaseline = o.base || 'alphabetic';
  if (o.track) X.letterSpacing = o.track + 'px';
  if (o.alpha !== undefined) X.globalAlpha *= o.alpha;
  X.fillStyle = o.col || C.slate; X.fillText(s, x, y); X.restore();
}
function measure(s, size, weight = 500, fam = FONT.serif, track = 0) { X.save(); X.font = font(size, weight, fam); if (track) X.letterSpacing = track + 'px'; const w = X.measureText(s).width; X.restore(); return w; }
// 逐字出现：每个字从下方 dy 升起 + 淡入（按字符错开），prog 0..1
function textIn(s, x, y, prog, o = {}) {
  const size = o.size || 40, weight = o.weight || 500, fam = o.fam || FONT.serif, track = o.track || 0;
  const chars = [...s]; const total = measure(s, size, weight, fam, track);
  let cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
  const n = chars.length, spread = o.spread === undefined ? .55 : o.spread;
  X.save(); X.font = font(size, weight, fam); X.textBaseline = o.base || 'alphabetic'; if (track) X.letterSpacing = track + 'px';
  for (let i = 0; i < n; i++) {
    const w = X.measureText(chars[i]).width + track;
    const a = n > 1 ? i / (n - 1) * spread : 0; const k = rmp(prog, a, a + 1 - spread);
    const e = (o.ease || E.outC)(k);
    if (e > 0.001) {
      X.save(); X.globalAlpha *= (o.alpha === undefined ? 1 : o.alpha) * sat(k * 2.2);
      X.fillStyle = (o.colAt && o.colAt(i)) || o.col || C.slate;
      X.translate(cx, y + (1 - e) * (o.dy === undefined ? size * .35 : o.dy));
      if (o.rot) X.rotate((1 - e) * o.rot);
      X.fillText(chars[i], 0, 0); X.restore();
    }
    cx += w;
  }
  X.restore(); return total;
}
// 打字机：等宽，带光标
function typeText(s, x, y, prog, o = {}) {
  const n = Math.floor(prog * ([...s].length + .001)); const vis = [...s].slice(0, n).join('');
  text(vis, x, y, Object.assign({ fam: FONT.mono, size: 34, weight: 400 }, o));
  if (o.cursor !== false) {
    const w = measure(vis, o.size || 34, o.weight || 400, FONT.mono, o.track || 0);
    const blink = o.blinkT === undefined ? 1 : (Math.floor(o.blinkT * 2.2) % 2 === 0 ? 1 : 0);
    if (prog >= 1 ? blink : 1) { X.save(); X.fillStyle = o.ccol || C.clay; X.fillRect(x + w + 4, y - (o.size || 34) * .8, (o.size || 34) * .52, (o.size || 34) * .95); X.restore(); }
  }
}
// 富文本：{} 内高亮
function richParts(s) { const out = []; let hl = false, buf = ''; for (const ch of s) { if (ch === '{' || ch === '}') { if (buf) out.push([buf, hl]); buf = ''; hl = ch === '{'; } else buf += ch; } if (buf) out.push([buf, hl]); return out; }

// ---------------------------------------------------------------- 星芒（Claude 标志的手绘版）
// 12 根长短不一的圆头射线；grow 0..1 长出来，think 让射线呼吸
function spark(x, y, r, o = {}) {
  const n = o.n || 12, grow = o.grow === undefined ? 1 : o.grow, rot = o.rot || 0, col = o.col || C.clay, t = o.t || 0;
  X.save(); X.translate(x, y); X.rotate(rot); if (o.alpha !== undefined) X.globalAlpha *= o.alpha;
  X.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + (hash(i * 3.1 + (o.seed || 0)) - .5) * .16;
    const len = r * (.72 + .28 * hash(i * 7.7 + (o.seed || 0))) * (1 + (o.think || 0) * .22 * Math.sin(t * 5 + i * 1.9));
    const gi = sat(grow * 1.6 - i / n * .6); const L = len * E.outBack(gi);
    if (L <= 0.5) continue;
    const w0 = r * .16, w1 = r * .075;   // 根部粗、尖端细，圆头
    const c = Math.cos(a), s = Math.sin(a), px = -s, py = c;
    const r0 = r * .1;
    X.beginPath();
    X.moveTo(c * r0 + px * w0 / 2, s * r0 + py * w0 / 2);
    X.lineTo(c * L + px * w1 / 2, s * L + py * w1 / 2);
    X.arc(c * L, s * L, w1 / 2, a + Math.PI / 2, a - Math.PI / 2, true);
    X.lineTo(c * r0 - px * w0 / 2, s * r0 - py * w0 / 2);
    X.closePath(); X.fill();
  }
  X.beginPath(); X.arc(0, 0, r * .2 * sat(grow * 3), 0, Math.PI * 2); X.fill();
  X.restore();
}

// ---------------------------------------------------------------- 镜头 / 字幕
const SHOTS = [];
function shot(def) { def.t0 = ob(def.o0, def.b0 || 0); def.t1 = def.o1 === undefined ? END : ob(def.o1, def.b1 || 0); SHOTS.push(def); return def; }
const CAPS = [];
function cap(o, s, opt = {}) { CAPS.push(Object.assign({ t0: ob(o, opt.beat || 0), t1: ob(o + (opt.bars || 1), opt.endBeat || 0), s }, opt)); }
function shotAt(t) { let best = SHOTS[0]; for (const s of SHOTS) if (t >= s.t0) best = s; return best; }
function ctxFor(S, t) {
  const lt = t - S.t0; const bt = lt / B, lb = lt / BAR;
  return { t, lt, bt, lb, S, dur: S.t1 - S.t0, // k(a,b,e)：镜头内第 a 拍到第 b 拍的进度
    k: (a, b, e = E.outC) => e(rmp(bt, a, b)), u: sat(lt / (S.t1 - S.t0)) };
}
function drawShot(S, t, target) {
  X = target; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  const c = ctxFor(S, t);
  const bg = typeof S.bg === 'function' ? S.bg(c) : (S.bg || C.ivory);
  X.fillStyle = bg; X.fillRect(0, 0, W, H);
  // 镜头整体慢推：zoom 默认从 1 推到 1.025
  const z = S.zoom ? S.zoom(c) : lerp(1, S.push === undefined ? 1.025 : 1 + S.push, E.ioS(c.u));
  const [px, py] = S.focus || [W / 2, H / 2];
  X.save(); X.translate(px, py); X.scale(z, z); X.translate(-px, -py);
  S.draw(c);
  X.restore();
  if (S.over) { X.save(); S.over(c); X.restore(); }
}
// 转场遮罩：返回在 bufM 上画的形状（白 = 新镜头）
function trMask(kind, k, S) {
  cM.setTransform(1, 0, 0, 1, 0, 0); cM.clearRect(0, 0, W, H); cM.fillStyle = '#fff';
  const [cx, cy] = S.trAt || [W / 2, H / 2];
  const Xs = X; X = cM;
  if (kind === 'blob' || kind === 'iris') {
    const R = Math.hypot(W, H) * 1.05 * k;
    const pts = kind === 'blob' ? G.organic(cx, cy, R, S.trSeed || 2, .16 * (1 - k * .6), k * 3) : G.circle(cx, cy, R, 0, 160);
    cM.beginPath(); tracePath(pts, true); cM.fill();
  } else if (kind === 'wipe') {
    const x = lerp(-300, W + 300, k); const pts = [[x - 260, -20]]; for (let i = 0; i <= 30; i++) { const y = i / 30 * (H + 40) - 20; pts.push([x + 180 * (y / H - .5) + vnoise(y / 120, 4) * 30, y]); } pts.push([x - 2400, H + 20], [x - 2400, -20]);
    cM.beginPath(); tracePath(pts, true); cM.fill();
  } else if (kind === 'fade') { cM.globalAlpha = k; cM.fillRect(0, 0, W, H); cM.globalAlpha = 1; }
  X = Xs;
}
let lastShot = null;
function renderAt(t) {
  const S = shotAt(t); lastShot = S;
  const i = SHOTS.indexOf(S), P = SHOTS[i - 1];
  const trDur = (S.trDur || 2) * B; const kRaw = (t - S.t0) / trDur;
  if (P && S.tr && S.tr !== 'cut' && kRaw < 1) {
    const k = (S.trEase || E.ioC)(sat(kRaw));
    if (S.tr === 'slide') {
      drawShot(P, Math.min(t, P.t1 - 1e-3), cA); drawShot(S, t, cB);
      X = ctx0; X.setTransform(1, 0, 0, 1, 0, 0);
      const dir = S.trDir || 1; X.drawImage(bufA, -k * W * dir, 0); X.drawImage(bufB, (1 - k) * W * dir, 0);
    } else {
      drawShot(P, Math.min(t, P.t1 - 1e-3), cA); drawShot(S, t, cB);
      trMask(S.tr, k, S); cB.save(); cB.setTransform(1, 0, 0, 1, 0, 0); cB.globalCompositeOperation = 'destination-in'; cB.drawImage(bufM, 0, 0); cB.restore();
      X = ctx0; X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(bufA, 0, 0);
      // 边缘先跑一圈色带
      if (S.tr === 'blob' || S.tr === 'iris' || S.tr === 'wipe') {
        const kk = (S.trEase || E.ioC)(sat(kRaw * 1.0 + (S.tr === 'wipe' ? .05 : .07))); const band = S.trBand || C.clay;
        if (kk > k + .001) { trMask(S.tr, kk, S); cM.save(); cM.globalCompositeOperation = 'source-in'; cM.fillStyle = band; cM.fillRect(0, 0, W, H); cM.restore(); X.drawImage(bufM, 0, 0); }
      }
      X.drawImage(bufB, 0, 0);
    }
  } else {
    drawShot(S, t, cA); X = ctx0; X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(bufA, 0, 0);
  }
  X = ctx0; X.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  drawCaps(t);
  grain(t);
  if (window.HOOK) window.HOOK(t);
}

// 字幕：底部居中，思源宋体；{} 陶土橙 + 手绘下划线。dark：深色背景用象牙白
function drawCaps(t) {
  for (const c of CAPS) {
    if (t < c.t0 - .01 || t >= c.t1) continue;
    const S = shotAt(t); const dark = c.dark !== undefined ? c.dark : !!S.dark;
    const kin = rmp(t - c.t0, 0, .42), kout = c.hold ? 1 : 1 - rmp(t - (c.t1 - .16), 0, .16);
    const size = c.size || 48, y = c.y || 976, weight = c.weight || 600;
    const parts = richParts(c.s); const full = parts.map(p => p[0]).join('');
    const tw = measure(full, size, weight, FONT.serif);
    let x = (c.x || W / 2) - tw / 2;
    const col = dark ? C.ivory : C.slate;
    let idx = 0; const n = [...full].length;
    X.save(); X.globalAlpha = kout;
    if (c.box) { X.save(); X.globalAlpha *= .88 * sat(kin * 2); X.fillStyle = dark ? C.slate : C.ivory; X.beginPath(); X.roundRect(x - 40, y - size - 6, tw + 80, size + 40, 16); X.fill(); X.restore(); }
    for (const [s, hl] of parts) {
      const w = measure(s, size, weight, FONT.serif);
      const a0 = idx / Math.max(1, n) * .5;
      textIn(s, x, y, rmp(kin, a0, a0 + .5 + s.length / n * .5) , { size, weight, col: hl ? (c.hl || C.clay) : col, spread: .5, dy: 16 });
      if (hl) {
        const ku = E.outC(rmp(t - c.t0, .3, .75));
        if (ku > 0) pen(G.bez([x - 4, y + 14], [x + w * .3, y + 19], [x + w * .7, y + 10], [x + w + 6, y + 15]), { w: 5, col: c.hl || C.clay, prog: ku, seed: idx + 3, amp: 1.2, alpha: .9 });
      }
      x += w; idx += [...s].length;
    }
    X.restore();
  }
}
// 纸面颗粒：预生成的噪声图，每 2 帧换一个偏移，很淡
const grainC = mkCanvas(512, 512); { const g = grainC.getContext('2d'); const id = g.createImageData(512, 512); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }
let grainPat = null;
function grain(t) {
  if (!grainPat) grainPat = ctx0.createPattern(grainC, 'repeat');
  const f = Math.floor(t * 30); const ox = hash(f) * 512, oy = hash(f + 7) * 512;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .07;
  X.translate(-ox, -oy); X.fillStyle = grainPat; X.fillRect(ox, oy, cv.width, cv.height); X.restore();
}

// ---------------------------------------------------------------- 常用版式
// 发布页式小标签：[01] ………… CODE
function chapter(num, zh, en, x, y, prog, o = {}) {
  const col = o.col || C.slate, dim = o.dim || C.gray;
  textIn(`[${num}]`, x, y, prog, { fam: FONT.mono, size: 26, weight: 400, col: dim, spread: .2 });
  const lx0 = x + 86, lx1 = x + 86 + 320 * E.outC(rmp(prog, .1, .8));
  X.save(); X.fillStyle = dim; for (let px = lx0; px < lx1; px += 9) { X.beginPath(); X.arc(px, y - 8, 1.6, 0, Math.PI * 2); X.fill(); } X.restore();
  textIn(en, x + 86 + 336, y, rmp(prog, .4, 1), { fam: FONT.mono, size: 26, weight: 400, col: dim, track: 4 });
  textIn(zh, x, y + 104, rmp(prog, .15, 1), { size: 92, weight: 500, col, track: 2 });
}
// 计数器
function countTo(v, prog, dec = 0) { return (v * prog).toFixed(dec); }
// 轻微上下浮动
const bob = (t, a = 6, f = .8, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph) * a;

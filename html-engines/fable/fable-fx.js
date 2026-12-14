// Fable 风格包 · 可复用特效层（从「我是 Claude Fable 5.2」抽出来，不含任何那一期的镜头）
// 纯浏览器 Canvas 2D，无依赖。任何"画面源"（<video>、<canvas>、<img>、ImageBitmap）都能当镜头喂进来：
//   真人口播视频、录屏、B-roll 画布都行。输出画在 1920×1080 的 ctx 上。
//
//   await FX.loadFonts('fonts/');                       // 先加载字体（相对路径）
//   FX.transition(ctx, srcA, srcB, 'blob', k, { at:[960,540], band:FX.C.clay });   // k: 0→1
//   FX.push(ctx, src, u);                               // 镜头慢推（u: 本镜头内 0→1）
//   FX.caption(ctx, '只给我{一段话}', t, { dark:false });  // 字幕，{} 里陶土橙 + 手绘下划线；t = 字幕出现后的秒数
//   FX.chapter(ctx, '02', '造东西', 'BUILD', prog);      // 章节小标签 + 大字短标题
//   FX.grain(ctx, t);                                   // 纸面颗粒（最后一步叠）
'use strict';
const FX = (() => {
  const W = 1920, H = 1080;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sat = x => clamp(x, 0, 1);
  const lerp = (a, b, k) => a + (b - a) * k, rmp = (t, a, b) => sat((t - a) / (b - a));
  const E = {
    outC: x => 1 - Math.pow(1 - x, 3), ioC: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    ioS: x => x * x * (3 - 2 * x), outQu: x => 1 - Math.pow(1 - x, 5),
  };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const vnoise = (x, seed = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57.31), hash(i + 1 + seed * 57.31), u) * 2 - 1; };
  // 取自 anthropic.com 的配色
  const C = { ivory: '#FAF9F5', ivory2: '#F0EEE6', slate: '#141413', slate2: '#262624', clay: '#D97757', clayD: '#C6613F', clayL: '#EBB59E', kraft: '#D4A27F',
    manilla: '#EBDBBC', oat: '#E3DACC', sage: '#BCD1CA', sky: '#6A9BCC', olive: '#788C5D', fig: '#C46686', gray: '#87867F', white: '#FFFFFF' };
  const FONT = { serif: 'Latin, Serif', mono: 'Mono' };
  async function loadFonts(base = 'fonts/') {
    for (const [n, u, w] of [['Serif', 'NotoSerifSC-VF.ttf', '200 900'], ['Sans', 'NotoSansSC-VF.ttf', '100 900'], ['Latin', 'SitkaVF.ttf', '400 700'], ['Mono', 'CascadiaMono.ttf', '200 700']]) {
      const d = { weight: w }; if (n === 'Latin') d.unicodeRange = 'U+0000-002F, U+003A-10FFFF';   // 数字交给思源宋体（等高数字）
      const f = new FontFace(n, `url(${base}${u})`, d); try { await f.load(); document.fonts.add(f); } catch (e) { console.warn('字体没找到，跳过：' + u); }
    }
  }
  const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const bufA = mk(), bufB = mk(), bufM = mk(); const cA = bufA.getContext('2d'), cB = bufB.getContext('2d'), cM = bufM.getContext('2d');
  let X = null;

  // ---- 手绘线（静态微抖：同一 seed 每帧一样，不会"抖"）
  function resample(pts, step = 4) { const out = [pts[0]]; let acc = 0; for (let i = 1; i < pts.length; i++) { let [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i]; let d = Math.hypot(x1 - x0, y1 - y0); while (acc + d >= step) { const u = (step - acc) / d; x0 += (x1 - x0) * u; y0 += (y1 - y0) * u; out.push([x0, y0]); d = Math.hypot(x1 - x0, y1 - y0); acc = 0; } acc += d; } out.push(pts[pts.length - 1]); return out; }
  function wobble(pts, amp = 1.3, wl = 110, seed = 1) { const n = pts.length, out = []; let s = 0; for (let i = 0; i < n; i++) { if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const d = vnoise(s / wl, seed) * amp + vnoise(s / (wl * .37), seed + 9) * amp * .35; out.push([pts[i][0] - ty * d, pts[i][1] + tx * d]); } return out; }
  function cutPts(pts, p) { if (p >= 1) return pts; const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const b = p * L[L.length - 1], out = []; for (let i = 0; i < pts.length; i++) { if (L[i] <= b) out.push(pts[i]); else { const u = (b - L[i - 1]) / (L[i] - L[i - 1]); out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); break; } } return out; }
  function trace(pts, closed) { const n = pts.length; X.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; X.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } X.lineTo(pts[n - 1][0], pts[n - 1][1]); if (closed) X.closePath(); }
  function pen(pts, o = {}) { let P = wobble(resample(pts, 4), o.amp ?? 1.3, 110, o.seed || 1); P = cutPts(P, o.prog ?? 1); if (P.length < 2) return; X.save(); if (o.alpha !== undefined) X.globalAlpha *= o.alpha; X.lineWidth = o.w || 5; X.strokeStyle = o.col || C.slate; X.lineCap = X.lineJoin = 'round'; X.beginPath(); trace(P, false); X.stroke(); X.restore(); }
  const bez = (p0, p1, p2, p3, n = 40) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0], u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]); } return o; };
  const organic = (cx, cy, r, seed = 1, wob = .12, t = 0) => { const o = []; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; const k = 1 + wob * (Math.sin(a * 2 + seed * 3 + t) * .5 + Math.sin(a * 3 - seed * 1.7 + t * 1.3) * .3 + Math.sin(a * 5 + seed * 5 - t * .7) * .2); o.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]); } return o; };
  const circle = (cx, cy, r, n = 160) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };

  // ---- 文字
  const font = (s, w = 500, f = FONT.serif) => `${w} ${s}px ${f}`;
  function measure(s, size, weight = 500, fam = FONT.serif, track = 0) { X.save(); X.font = font(size, weight, fam); if (track) X.letterSpacing = track + 'px'; const w = X.measureText(s).width; X.restore(); return w; }
  // 逐字升起：每个字从下方升起 + 淡入
  function textIn(s, x, y, prog, o = {}) {
    const size = o.size || 40, weight = o.weight || 500, fam = o.fam || FONT.serif, track = o.track || 0; const chars = [...s], n = chars.length, spread = o.spread ?? .55;
    let cx = x; X.save(); X.font = font(size, weight, fam); if (track) X.letterSpacing = track + 'px';
    for (let i = 0; i < n; i++) { const w = X.measureText(chars[i]).width + track; const a = n > 1 ? i / (n - 1) * spread : 0; const k = rmp(prog, a, a + 1 - spread), e = E.outC(k);
      if (e > .001) { X.save(); X.globalAlpha *= sat(k * 2.2); X.fillStyle = o.col || C.slate; X.fillText(chars[i], cx, y + (1 - e) * (o.dy ?? size * .35)); X.restore(); } cx += w; }
    X.restore();
  }
  const richParts = s => { const out = []; let hl = false, buf = ''; for (const ch of s) { if (ch === '{' || ch === '}') { if (buf) out.push([buf, hl]); buf = ''; hl = ch === '{'; } else buf += ch; } if (buf) out.push([buf, hl]); return out; };

  // ---- 镜头慢推：src 画满 1920×1080，u 0→1 内从 1 推到 1+push
  function push(ctx, src, u, o = {}) { const z = lerp(1, 1 + (o.push ?? .025), E.ioS(sat(u))); const [px, py] = o.focus || [W / 2, H / 2]; ctx.save(); ctx.translate(px, py); ctx.scale(z, z); ctx.translate(-px, -py); ctx.drawImage(src, 0, 0, W, H); ctx.restore(); }

  // ---- 转场：kind = 'blob' | 'iris' | 'wipe' | 'slide' | 'fade'；k 0→1；A 旧镜头，B 新镜头
  // blob = 陶土橙边的有机团块从 at 点长大（主力）；iris = 正圆版；wipe = 手撕感斜刷；slide = 整屏推走；fade = 淡入
  function drawMask(kind, k, at) {
    cM.setTransform(1, 0, 0, 1, 0, 0); cM.clearRect(0, 0, W, H); cM.fillStyle = '#fff'; const Xs = X; X = cM; const [cx, cy] = at;
    if (kind === 'blob' || kind === 'iris') { const R = Math.hypot(W, H) * 1.05 * k; const pts = kind === 'blob' ? organic(cx, cy, R, 2, .16 * (1 - k * .6), k * 3) : circle(cx, cy, R); cM.beginPath(); trace(pts, true); cM.fill(); }
    else if (kind === 'wipe') { const x = lerp(-300, W + 300, k); const pts = [[x - 260, -20]]; for (let i = 0; i <= 30; i++) { const y = i / 30 * (H + 40) - 20; pts.push([x + 180 * (y / H - .5) + vnoise(y / 120, 4) * 30, y]); } pts.push([x - 2400, H + 20], [x - 2400, -20]); cM.beginPath(); trace(pts, true); cM.fill(); }
    else if (kind === 'fade') { cM.globalAlpha = k; cM.fillRect(0, 0, W, H); cM.globalAlpha = 1; }
    X = Xs;
  }
  function transition(ctx, A, B, kind, kRaw, o = {}) {
    const at = o.at || [W / 2, H / 2], ease = o.ease || E.ioC, k = ease(sat(kRaw));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (kind === 'slide') { const dir = o.dir || 1; ctx.drawImage(A, -k * W * dir, 0, W, H); ctx.drawImage(B, (1 - k) * W * dir, 0, W, H); return; }
    cA.setTransform(1, 0, 0, 1, 0, 0); cA.drawImage(A, 0, 0, W, H); cB.setTransform(1, 0, 0, 1, 0, 0); cB.globalCompositeOperation = 'source-over'; cB.clearRect(0, 0, W, H); cB.drawImage(B, 0, 0, W, H);
    drawMask(kind, k, at); cB.save(); cB.globalCompositeOperation = 'destination-in'; cB.drawImage(bufM, 0, 0); cB.restore();
    ctx.drawImage(bufA, 0, 0);
    if (kind === 'blob' || kind === 'iris' || kind === 'wipe') {   // 边缘先跑一圈陶土橙色带，再露出新镜头
      const kk = ease(sat(kRaw + (kind === 'wipe' ? .05 : .07)));
      if (kk > k + .001) { drawMask(kind, kk, at); cM.save(); cM.globalCompositeOperation = 'source-in'; cM.fillStyle = o.band || C.clay; cM.fillRect(0, 0, W, H); cM.restore(); ctx.drawImage(bufM, 0, 0); }
    }
    ctx.drawImage(bufB, 0, 0);
  }

  // ---- 字幕：底部居中，思源宋体；{} 里陶土橙 + 手绘下划线。dark 用象牙白字；box 加底板（录屏镜头用）
  function caption(ctx, s, t, o = {}) {
    X = ctx; const size = o.size || 48, y = o.y || 976, weight = o.weight || 600, dark = !!o.dark;
    const kin = rmp(t, 0, .42), kout = o.dur ? 1 - rmp(t, o.dur - .16, o.dur) : 1; if (kin <= 0 || kout <= 0) return;
    const parts = richParts(s), full = parts.map(p => p[0]).join(''), n = [...full].length, tw = measure(full, size, weight);
    let x = (o.x || W / 2) - tw / 2, idx = 0; const col = dark ? C.ivory : C.slate;
    X.save(); X.globalAlpha = kout;
    if (o.box) { X.save(); X.globalAlpha *= .88 * sat(kin * 2); X.fillStyle = dark ? C.slate : C.ivory; X.beginPath(); X.roundRect(x - 40, y - size - 6, tw + 80, size + 40, 16); X.fill(); X.restore(); }
    for (const [p, hl] of parts) { const w = measure(p, size, weight), a0 = idx / Math.max(1, n) * .5;
      textIn(p, x, y, rmp(kin, a0, a0 + .5 + p.length / n * .5), { size, weight, col: hl ? C.clay : col, spread: .5, dy: 16 });
      if (hl) { const ku = E.outC(rmp(t, .3, .75)); if (ku > 0) pen(bez([x - 4, y + 14], [x + w * .3, y + 19], [x + w * .7, y + 10], [x + w + 6, y + 15]), { w: 5, col: C.clay, prog: ku, seed: idx + 3, amp: 1.2, alpha: .9 }); }
      x += w; idx += [...p].length; }
    X.restore();
  }

  // ---- 章节标签：[02] ········· BUILD + 大字短标题（左上角；章节卡骨架 = 编号 + 短标题 + 插画 + N/M）
  function chapter(ctx, num, zh, en, prog, o = {}) {
    X = ctx; const x = o.x ?? 64, y = o.y ?? 120, col = o.col || C.slate, dim = o.dim || C.gray;
    textIn(`[${num}]`, x, y, prog, { fam: FONT.mono, size: 26, weight: 400, col: dim, spread: .2 });
    const lx0 = x + 86, lx1 = lx0 + 320 * E.outC(rmp(prog, .1, .8)); X.save(); X.fillStyle = dim; for (let px = lx0; px < lx1; px += 9) { X.beginPath(); X.arc(px, y - 8, 1.6, 0, Math.PI * 2); X.fill(); } X.restore();
    textIn(en, lx0 + 336, y, rmp(prog, .4, 1), { fam: FONT.mono, size: 26, weight: 400, col: dim, track: 4 });
    textIn(zh, x, y + 104, rmp(prog, .15, 1), { size: 92, weight: 500, col, track: 2 });
  }

  // ---- 纸面颗粒：很淡，每 2 帧换偏移（30fps 取样）。最后一步叠
  const grainC = mk(512, 512); { const g = grainC.getContext('2d'), id = g.createImageData(512, 512); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }
  let grainPat = null;
  function grain(ctx, t, alpha = .07) { if (!grainPat) grainPat = ctx.createPattern(grainC, 'repeat'); const f = Math.floor(t * 30), ox = hash(f) * 512, oy = hash(f + 7) * 512; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = alpha; ctx.translate(-ox, -oy); ctx.fillStyle = grainPat; ctx.fillRect(ox, oy, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }

  return { W, H, C, E, FONT, loadFonts, transition, push, caption, chapter, grain, pen, bez, textIn, measure, hash, vnoise };
})();
if (typeof window !== 'undefined') window.FX = FX;

// 插画库：全部用 pen / blob / shape 手绘线 + 错位色块
'use strict';
const LW = 5;   // 默认线宽

// 文件夹：open 0..1 前盖向下翻开
function folder(x, y, s, o = {}) {
  const prog = o.prog === undefined ? 1 : o.prog, open = o.open || 0, lc = o.col || C.slate, fill = o.fill || C.manilla;
  const w = 300 * s, h = 210 * s, tab = 110 * s;
  const back = [[x - w / 2, y - h / 2 + 26 * s], [x - w / 2, y - h / 2], [x - w / 2 + tab, y - h / 2], [x - w / 2 + tab + 24 * s, y - h / 2 + 26 * s], [x + w / 2, y - h / 2 + 26 * s], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
  shape(back, { fill: o.backFill || fill, col: lc, w: LW * s * 1.1, prog, seed: 11, fdx: 8 * s, fdy: 7 * s });
  // 里面：一张纸（空的）
  if (o.paper) { const pp = G.rect(x - w * .36, y - h * .42 - o.paper * 30 * s, w * .72, h * .7, 6 * s); shape(pp, { fill: C.ivory, col: lc, w: LW * s * .9, prog: sat(prog * 2 - 1), seed: 14, fdx: 0, fdy: 0 }); }
  // 前盖：绕底边翻开（纵向压扁 + 往下错）
  const fh = h * .82 * (1 - open * 1.55), top = y + h / 2 - fh;
  const skew = open * 40 * s;
  const front = [[x - w / 2 - 4 * s - skew, top], [x + w / 2 + 4 * s + skew, top], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
  if (Math.abs(fh) > 2) shape(front, { fill: o.frontFill || C.kraft, col: lc, w: LW * s * 1.1, prog: sat(prog * 1.4 - .4), seed: 12, fdx: 7 * s, fdy: 6 * s });
}

// 笔记本电脑：screen(x0,y0,w,h) 回调画屏幕内容
function laptop(x, y, s, o = {}) {
  const prog = o.prog === undefined ? 1 : o.prog, lc = o.col || C.slate;
  const sw = 760 * s, sh = 470 * s, bez = 22 * s;
  const sx = x - sw / 2, sy = y - sh;
  // 屏幕外壳
  shape(G.rect(sx, sy, sw, sh, 22 * s), { fill: o.shell || C.slate2, col: lc, w: LW * s * 1.2, prog, seed: 21, fdx: 9 * s, fdy: 8 * s });
  // 屏幕
  const scr = [sx + bez, sy + bez, sw - bez * 2, sh - bez * 2 - 8 * s];
  if (prog > .5) {
    X.save(); X.beginPath(); X.roundRect(scr[0], scr[1], scr[2], scr[3], 8 * s); X.clip();
    X.fillStyle = o.screenBg || '#0B0B0A'; X.fillRect(scr[0], scr[1], scr[2], scr[3]);
    if (o.screen) o.screen(...scr);
    X.restore();
    pen(G.rect(scr[0], scr[1], scr[2], scr[3], 8 * s), { closed: true, w: 2.5 * s, col: lc, alpha: sat(prog * 2 - 1), seed: 23, amp: .6 });
  }
  // 键盘底座（梯形）
  const by = y + 6 * s, bw = sw * 1.16, bh = 46 * s;
  const base = [[x - sw / 2 - 10 * s, y], [x + sw / 2 + 10 * s, y], [x + bw / 2, by + bh], [x - bw / 2, by + bh]];
  shape(base, { fill: o.base || C.cloud, col: lc, w: LW * s * 1.2, prog: sat(prog * 1.5 - .3), seed: 22, fdx: 8 * s, fdy: 6 * s });
  pen(G.line(x - 90 * s, by + 18 * s, x + 90 * s, by + 18 * s), { w: LW * s, col: lc, prog: sat(prog * 2 - 1), seed: 24 });
  return scr;
}

// 软件窗口：标题栏 + 三个点
function winBox(x, y, w, h, o = {}) {
  const prog = o.prog === undefined ? 1 : o.prog, s = o.s || 1, lc = o.col || C.slate;
  if (prog <= 0) return;
  const e = E.outBack(sat(prog)); X.save(); X.translate(x + w / 2, y + h / 2); X.scale(lerp(.6, 1, e), lerp(.6, 1, e)); X.translate(-x - w / 2, -y - h / 2); X.globalAlpha *= sat(prog * 3);
  shape(G.rect(x, y, w, h, 10 * s), { fill: o.fill || C.ivory, col: lc, w: 3.5 * s, seed: o.seed || 31, fdx: 6 * s, fdy: 6 * s, amp: .8 });
  X.fillStyle = o.bar || C.oat; X.beginPath(); X.roundRect(x + 2 * s, y + 2 * s, w - 4 * s, 30 * s, [9 * s, 9 * s, 0, 0]); X.fill();
  pen(G.line(x, y + 32 * s, x + w, y + 32 * s), { w: 3 * s, col: lc, seed: (o.seed || 31) + 1, amp: .6 });
  [C.clay, C.kraft, C.sage].forEach((c, i) => { X.fillStyle = c; X.beginPath(); X.arc(x + 20 * s + i * 20 * s, y + 17 * s, 5.5 * s, 0, 7); X.fill(); });
  if (o.title) text(o.title, x + 84 * s, y + 24 * s, { fam: FONT.mono, size: 15 * s, col: C.gray2 });
  if (o.body) { X.save(); X.beginPath(); X.rect(x, y + 34 * s, w, h - 34 * s); X.clip(); o.body(x, y + 34 * s, w, h - 34 * s); X.restore(); }
  X.restore();
}
// 文字行占位（像排好版的段落）
function textLines(x, y, w, n, o = {}) {
  const lh = o.lh || 22, col = o.col || C.cloud, prog = o.prog === undefined ? 1 : o.prog, th = o.th || 8;
  for (let i = 0; i < n; i++) {
    const lw = w * (i === n - 1 ? .55 : .78 + .22 * hash(i * 3.3 + (o.seed || 0)));
    const k = sat(prog * n - i); if (k <= 0) break;
    X.fillStyle = (o.colAt && o.colAt(i)) || col; X.beginPath(); X.roundRect(x, y + i * lh, lw * E.outC(k), th, th / 2); X.fill();
  }
}

// 星芒阵列：n 个小星芒按网格排，每个在 (i) 时刻出现
function sparkField(cols, rows, x0, y0, x1, y1, o = {}) {
  const t = o.t || 0, grow = o.grow || (() => 1), r = o.r || 8;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const id = j * cols + i; const g = grow(id, i, j); if (g <= 0) continue;
    const px = lerp(x0, x1, cols > 1 ? i / (cols - 1) : .5), py = lerp(y0, y1, rows > 1 ? j / (rows - 1) : .5);
    const p = o.pos ? o.pos(id, px, py, g) : [px, py];
    spark(p[0], p[1], r * (o.scale ? o.scale(id) : 1), { grow: g, rot: hash(id) * 6 + t * (hash(id + 2) - .5) * 2, col: o.col ? o.col(id) : C.clay, seed: id % 7, think: o.think || 0, t: t + id, n: 10 });
  }
}

// 两节机械臂：肩 (sx,sy)，臂长 L1 L2，末端目标 (tx,ty)；elbow = ±1；返回 [肘, 腕]
function ik(sx, sy, L1, L2, tx, ty, elbow = 1) {
  let dx = tx - sx, dy = ty - sy; let d = Math.hypot(dx, dy); d = clamp(d, Math.abs(L1 - L2) + 1, L1 + L2 - 1);
  const a = Math.atan2(dy, dx); const c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d); const b = Math.acos(clamp(c, -1, 1));
  const a1 = a - elbow * b; const ex = sx + Math.cos(a1) * L1, ey = sy + Math.sin(a1) * L1;
  return [[ex, ey], [sx + Math.cos(a) * d, sy + Math.sin(a) * d]];
}
// 画一条机械臂（底座在下）；grip 0 张开 1 合上；wristRot 腕部转角
function robotArm(sx, sy, tx, ty, o = {}) {
  const s = o.s || 1, L1 = (o.L1 || 230) * s, L2 = (o.L2 || 210) * s, lc = o.col || C.slate, prog = o.prog === undefined ? 1 : o.prog;
  const [el, wr] = ik(sx, sy, L1, L2, tx, ty, o.elbow || 1);
  const fillA = o.fill || C.ivory, acc = o.acc || C.clay;
  // 底座
  shape(G.rect(sx - 70 * s, sy + 20 * s, 140 * s, 46 * s, 10 * s), { fill: C.slate2, col: lc, w: LW * s, prog, seed: 41, fdx: 6 * s, fdy: 5 * s });
  shape(G.rect(sx - 42 * s, sy - 8 * s, 84 * s, 34 * s, 8 * s), { fill: C.cloud, col: lc, w: LW * s, prog, seed: 42, fdx: 5 * s, fdy: 4 * s });
  const limb = (a, b, wdt, seed, f) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    const pts = xf(G.rect(-wdt / 2, -wdt / 2, l + wdt, wdt, wdt / 2), a[0], a[1], 1, ang);
    shape(pts.map(([px, py]) => [px - Math.cos(ang) * 0, py]), { fill: f, col: lc, w: LW * s, prog, seed, fdx: 6 * s, fdy: 5 * s, amp: .9 });
  };
  limb([sx, sy], el, 58 * s, 43, fillA);
  limb(el, wr, 46 * s, 44, fillA);
  // 关节
  for (const [p, r, sd] of [[[sx, sy], 26 * s, 45], [el, 22 * s, 46]]) { shape(G.circle(p[0], p[1], r), { fill: acc, col: lc, w: LW * s, prog, seed: sd, fdx: 3 * s, fdy: 3 * s }); X.fillStyle = lc; X.beginPath(); X.arc(p[0], p[1], 5 * s, 0, 7); X.fill(); }
  // 手爪：朝向 = 小臂方向 + wristRot
  const ang = o.gripAng !== undefined ? o.gripAng : Math.atan2(wr[1] - el[1], wr[0] - el[0]) + (o.wristRot || 0);
  X.save(); X.translate(wr[0], wr[1]); X.rotate(ang);
  shape(G.rect(-6 * s, -30 * s, 34 * s, 60 * s, 8 * s), { fill: C.slate2, col: lc, w: LW * s, prog, seed: 47, fdx: 4 * s, fdy: 3 * s });
  const g = o.grip || 0, open = lerp(30, 10, g) * s;
  for (const sg of [-1, 1]) { const f = [[28 * s, sg * open], [74 * s, sg * open], [74 * s, sg * (open + 12 * s)], [28 * s, sg * (open + 12 * s)]]; shape(f, { fill: C.cloud, col: lc, w: 4 * s, prog, seed: 48 + sg, fdx: 3 * s, fdy: 2 * s, amp: .5 }); }
  X.restore();
  return { el, wr, ang, tip: [wr[0] + Math.cos(ang) * 74 * s, wr[1] + Math.sin(ang) * 74 * s] };
}

// 横条图
function barChart(rows, x, y, o = {}) {
  const bw = o.w || 900, bh = o.bh || 58, gap = o.gap || 34, max = o.max || 100, prog = o.prog === undefined ? 1 : o.prog, lw = o.labelW || 330;
  rows.forEach((r, i) => {
    const yy = y + i * (bh + gap); const k = E.outQu(rmp(prog, i * .08, .55 + i * .08));
    textIn(r.name, x + lw - 24, yy + bh * .68, rmp(prog, i * .08, .4 + i * .08), { align: 'right', size: r.hl ? 34 : 30, weight: r.hl ? 600 : 400, fam: FONT.sans, col: r.hl ? C.slate : C.gray2 });
    const L = bw * r.v / max * k;
    if (L > 2) shape(G.rect(x + lw, yy, L, bh, 6), { fill: r.col || (r.hl ? C.clay : C.oat), col: C.slate, w: 4, seed: 60 + i, fdx: 6, fdy: 5, amp: .7 });
    if (k > .02) text((r.v * k).toFixed(r.dec === undefined ? 1 : r.dec) + (r.unit || '%'), x + lw + L + 20, yy + bh * .72, { fam: FONT.latin, size: r.hl ? 46 : 36, weight: r.hl ? 600 : 400, col: r.hl ? C.clayD : C.gray2, alpha: sat(k * 3) });
  });
}

// 魔方（等轴测，3×3），topRot 顶层转角
function cube3(cx, cy, s, o = {}) {
  const lc = C.slate, rot = o.topRot || 0, cols = o.cols || { top: [C.clay, C.manilla], left: [C.sage, C.sky], right: [C.kraft, C.olive] };
  const iso = (x, y, z) => [cx + (x - y) * Math.cos(Math.PI / 6) * s, cy + ((x + y) * Math.sin(Math.PI / 6) - z) * s];
  const cell = (pts, col, sd) => shape(pts, { fill: col, col: lc, w: 3.5, seed: sd, fdx: 0, fdy: 0, amp: .5, famp: .4 });
  const pick = (arr, i) => arr[Math.floor(hash(i * 5.7 + (o.seed || 0)) * arr.length)];
  // 左面 (x=0..3, y=3, z) 和右面 (x=3, y, z)
  for (let z = 0; z < 3; z++) for (let i = 0; i < 3; i++) {
    const top = z === 2;
    if (!top || rot === 0) {
      cell([iso(i, 3, z + 1), iso(i + 1, 3, z + 1), iso(i + 1, 3, z), iso(i, 3, z)], pick(cols.left, z * 3 + i), 70 + z * 3 + i);
      cell([iso(3, 3 - i, z + 1), iso(3, 2 - i, z + 1), iso(3, 2 - i, z), iso(3, 3 - i, z)], pick(cols.right, z * 3 + i + 9), 80 + z * 3 + i);
    }
  }
  // 顶层：整体绕中心转
  const R = (x, y) => { const c = Math.cos(rot), sn = Math.sin(rot); const dx = x - 1.5, dy = y - 1.5; return [1.5 + dx * c - dy * sn, 1.5 + dx * sn + dy * c]; };
  if (rot !== 0) {
    // 顶层侧面（转动中）
    const faces = [];
    for (let i = 0; i < 3; i++) {
      for (const [a, b, colArr, sd] of [[[i, 3], [i + 1, 3], cols.left, 100], [[3, 3 - i], [3, 2 - i], cols.right, 110], [[3 - i, 0], [2 - i, 0], cols.left, 120], [[0, i], [0, i + 1], cols.right, 130]]) {
        const A = R(...a), Bp = R(...b); const nx = (A[0] + Bp[0]) / 2 - 1.5, ny = (A[1] + Bp[1]) / 2 - 1.5;
        if (nx + ny > 0) faces.push({ d: nx + ny, pts: [iso(A[0], A[1], 3), iso(Bp[0], Bp[1], 3), iso(Bp[0], Bp[1], 2), iso(A[0], A[1], 2)], col: pick(colArr, sd + i), sd: sd + i });
      }
    }
    faces.sort((a, b) => a.d - b.d).forEach(f => cell(f.pts, f.col, f.sd));
  }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const p = [R(i, j), R(i + 1, j), R(i + 1, j + 1), R(i, j + 1)].map(q => iso(q[0], q[1], 3));
    cell(p, pick(cols.top, j * 3 + i + 30), 90 + j * 3 + i);
  }
}

// 钟（静段）：hand 0..1 = 一圈
function clockFace(cx, cy, r, o = {}) {
  shape(G.circle(cx, cy, r), { fill: o.fill || C.ivory, col: o.col || C.slate, w: LW * 1.2, prog: o.prog, seed: 151, fdx: 10, fdy: 9 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; pen(G.line(cx + Math.cos(a) * r * .82, cy + Math.sin(a) * r * .82, cx + Math.cos(a) * r * .92, cy + Math.sin(a) * r * .92), { w: i % 3 ? 4 : 7, col: o.col || C.slate, prog: o.prog, seed: 152 + i, amp: .3 }); }
  const ha = (o.h || 0) * Math.PI * 2 - Math.PI / 2, ma = (o.m || 0) * Math.PI * 2 - Math.PI / 2;
  pen(G.line(cx, cy, cx + Math.cos(ha) * r * .5, cy + Math.sin(ha) * r * .5), { w: 10, col: o.col || C.slate, seed: 170, amp: .3 });
  pen(G.line(cx, cy, cx + Math.cos(ma) * r * .74, cy + Math.sin(ma) * r * .74), { w: 6, col: C.clay, seed: 171, amp: .3 });
  X.fillStyle = o.col || C.slate; X.beginPath(); X.arc(cx, cy, 10, 0, 7); X.fill();
}

// 大对勾
function checkMark(cx, cy, s, prog, o = {}) {
  pen(xf([[-.5, .02], [-.14, .38], [.56, -.42]], cx, cy, s), { w: o.w || 26 * s / 200, col: o.col || C.clay, prog, seed: 181, amp: 1, cap: 'round' });
}
// 彩纸：从 (cx,cy) 炸开，k = 炸开后的秒数
function confetti(cx, cy, k, n = 90, o = {}) {
  const cols = o.cols || [C.clay, C.sage, C.sky, C.kraft, C.manilla, C.fig, C.olive];
  for (let i = 0; i < n; i++) {
    const a = hash(i * 1.3) * Math.PI * 2, v = 500 + hash(i * 2.1) * 900, g = 900;
    const x = cx + Math.cos(a) * v * k * (1 - k * .25), y = cy + Math.sin(a) * v * k * .8 + g * k * k * .6 - 120 * k;
    const life = 1 - rmp(k, .9 + hash(i) * .6, 1.6 + hash(i) * .6); if (life <= 0) continue;
    X.save(); X.translate(x, y); X.rotate(k * (hash(i * 4.4) - .5) * 14); X.globalAlpha *= life;
    X.fillStyle = cols[i % cols.length];
    const kind = i % 3; if (kind === 0) { X.beginPath(); X.roundRect(-9, -5, 18, 10, 3); X.fill(); } else if (kind === 1) { X.beginPath(); X.arc(0, 0, 7, 0, 7); X.fill(); } else { X.lineWidth = 5; X.strokeStyle = cols[i % cols.length]; X.lineCap = 'round'; X.beginPath(); X.moveTo(-10, 0); X.quadraticCurveTo(0, -10, 10, 0); X.stroke(); }
    X.restore();
  }
}

// 拼图块：中心 (x,y)，边长 s；tabs = [上,右,下,左]，1 凸 -1 凹 0 平
function puzzlePts(x, y, s, tabs = [1, 1, -1, -1]) {
  const h = s / 2, out = [];
  const edge = (ax, ay, bx, by, t) => {
    const dx = bx - ax, dy = by - ay; const nx = dy / s, ny = -dx / s; // 外法线
    const P = (u, v) => [ax + dx * u + nx * v * s, ay + dy * u + ny * v * s];
    out.push(P(0, 0));
    if (t !== 0) { out.push(P(.36, 0)); out.push(P(.38, .1 * t)); for (let i = 0; i <= 12; i++) { const a = Math.PI - i / 12 * Math.PI; out.push(P(.5 + Math.cos(a) * .14, (.2 + Math.sin(a) * .13) * t)); } out.push(P(.62, .1 * t)); out.push(P(.64, 0)); }
  };
  edge(x - h, y - h, x + h, y - h, tabs[0]); edge(x + h, y - h, x + h, y + h, tabs[1]); edge(x + h, y + h, x - h, y + h, tabs[2]); edge(x - h, y + h, x - h, y - h, tabs[3]);
  return out;
}

// 黑洞（墨线版）：事件视界 + 陶土橙吸积盘 + 透镜弧
function blackHole(cx, cy, r, o = {}) {
  const t = o.t || 0, prog = o.prog === undefined ? 1 : o.prog, tilt = o.tilt || .28;
  const ring = (rr, a0, a1, col, w, sd, al = 1) => pen(G.arc(0, 0, rr, a0, a1).map(([x, y]) => [cx + x, cy + y * tilt]), { w, col, prog, seed: sd, alpha: al, amp: .6 });
  // 盘后半部分
  for (let i = 0; i < 7; i++) { const rr = r * (1.35 + i * .2); ring(rr, Math.PI + .05, Math.PI * 2 - .05, i % 2 ? C.kraft : C.clay, 9 - i * .7, 200 + i, .95); }
  // 透镜弧：盘的背面被弯到视界上方
  for (let i = 0; i < 4; i++) pen(G.arc(cx, cy, r * (1.12 + i * .09), Math.PI * 1.02, Math.PI * 1.98), { w: 6 - i, col: i % 2 ? C.kraft : C.clay, prog, seed: 220 + i, alpha: .9 - i * .15 });
  // 视界
  shape(G.circle(cx, cy, r), { fill: C.slate, col: C.slate, w: LW, prog, seed: 230, fdx: 0, fdy: 0 });
  // 光子环
  pen(G.circle(cx, cy, r * 1.04), { closed: true, w: 3, col: C.manilla, prog, seed: 231, alpha: .9 });
  // 盘前半部分
  for (let i = 0; i < 7; i++) { const rr = r * (1.35 + i * .2); ring(rr, .05 + t * 0, Math.PI - .05, i % 2 ? C.kraft : C.clay, 11 - i * .8, 240 + i); }
  // 旋转的亮点
  for (let i = 0; i < 14; i++) { const a = hash(i) * 7 + t * (1.4 - hash(i + 1) * .6); const rr = r * (1.4 + hash(i + 3) * 1.1); const y = Math.sin(a) * rr * tilt; if (Math.sin(a) < 0 && Math.abs(Math.cos(a) * rr) < r * 1.05) continue; X.fillStyle = C.manilla; X.globalAlpha = .9 * prog; X.beginPath(); X.arc(cx + Math.cos(a) * rr, cy + y, 4, 0, 7); X.fill(); X.globalAlpha = 1; }
}

// 二十面体（病毒衣壳）线稿：rot 弧度
const ICO = (() => {
  const p = (1 + Math.sqrt(5)) / 2; const v = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]].map(a => { const l = Math.hypot(...a); return a.map(x => x / l); });
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  return { v, f };
})();
function capsid(cx, cy, r, ry, rx, o = {}) {
  const prog = o.prog === undefined ? 1 : o.prog;
  const R = ([x, y, z]) => { let c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c]; return [x, y, z]; };
  const V = ICO.v.map(R);
  const faces = ICO.f.map((f, i) => { const a = V[f[0]], b = V[f[1]], c = V[f[2]]; const n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]; const cz = (a[2] + b[2] + c[2]) / 3; return { f, n, cz, i }; });
  faces.sort((a, b) => a.cz - b.cz);
  const P = v => [cx + v[0] * r, cy + v[1] * r];
  const cols = [C.sage, C.sky, C.sageD, C.skyL];
  for (const F of faces) {
    if (F.n[2] < 0) continue;   // 背面不画（朝向观察者 z<0？这里取 n.z>0 为正面）
    const [a, b, c] = F.f.map(i => V[i]);
    const shade = .55 + .45 * Math.max(0, (F.n[0] * -.4 + F.n[1] * -.5 + F.n[2] * .77) / Math.hypot(...F.n));
    const pts = [P(a), P(b), P(c)];
    X.save(); X.globalAlpha *= sat(prog * 2 - F.i / 40);
    X.fillStyle = mixHex(C.slate2, cols[F.i % 4], shade); X.beginPath(); X.moveTo(...pts[0]); X.lineTo(...pts[1]); X.lineTo(...pts[2]); X.closePath(); X.fill();
    // 每个面上 3 个“衣壳蛋白”小团
    const ctr = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
    // 三重轴上的凸起：一个缩小的三角团 + 高光
    const tri = pts.map(p => [lerp(ctr[0], p[0], .42), lerp(ctr[1], p[1], .42)]);
    X.fillStyle = mixHex(C.clayD, C.manilla, shade * .8); X.beginPath(); X.moveTo(...tri[0]); X.lineTo(...tri[1]); X.lineTo(...tri[2]); X.closePath(); X.lineJoin = 'round'; X.lineWidth = r * .05; X.strokeStyle = X.fillStyle; X.stroke(); X.fill();
    X.restore();
    pen(pts, { closed: true, w: 3.5, col: C.slate, prog: sat(prog * 1.5 - F.i / 30), seed: 300 + F.i, amp: .5 });
  }
  X.save(); X.globalAlpha *= sat(prog * 1.5 - .5);
  V.forEach(v => { if (v[2] < -.1) return; const p = P(v); X.fillStyle = C.slate; X.beginPath(); X.arc(p[0], p[1], r * .045, 0, 7); X.fill(); X.fillStyle = C.ivory; X.beginPath(); X.arc(p[0], p[1], r * .018, 0, 7); X.fill(); });
  X.restore();
}

// 玻璃罩
function glassDome(cx, cy, r, o = {}) {
  const prog = o.prog === undefined ? 1 : o.prog;
  const dome = G.arc(cx, cy, r, Math.PI, Math.PI * 2).concat([[cx + r, cy + r * .9], [cx - r, cy + r * .9]]);
  X.save(); X.globalAlpha *= .35 * prog; blob(dome, C.skyL, { dx: 0, dy: 0, seed: 401 }); X.restore();
  pen(G.arc(cx, cy, r, Math.PI, Math.PI * 2).concat([[cx + r, cy + r * .9]]), { w: LW, col: C.slate, prog, seed: 402 });
  pen([[cx - r, cy + r * .9], [cx - r, cy]], { w: LW, col: C.slate, prog, seed: 403 });
  pen(G.arc(cx, cy, r * .82, Math.PI * 1.15, Math.PI * 1.42), { w: 6, col: C.white, prog, seed: 404, alpha: .9 });
  shape(G.rect(cx - r * 1.15, cy + r * .9, r * 2.3, 34, 8), { fill: C.kraft, col: C.slate, w: LW, prog, seed: 405 });
}

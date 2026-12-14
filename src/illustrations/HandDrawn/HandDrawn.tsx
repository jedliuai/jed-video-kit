import React from 'react';
import {clamp, easeOut, easeOutBack, prog} from '../../lib/anim';
import {MONO, SANS, SERIF} from '../../lib/fonts';
import {PAPER as C} from '../../themes/paper';

// 手绘插画件（奶油纸风格）：粗黑圆头线逐笔画出 + 错位色块 + 轻微抖动滤镜。
// 出自 jed-explainer-video 模板，各期章节卡、讲解卡、钩子都用它。画新 B-roll 先在这里找现成的图标。

// ---------- 手绘基础件：粗黑圆头线 + 错位色块 + 逐笔画出 ----------
export const R = (x: number, y: number, w: number, h: number, r = 14) =>
	`M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
export const CIRCLE = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy} A${r} ${r} 0 1 1 ${cx - r} ${cy} Z`;

export const Ink: React.FC<{d: string; p?: number; w?: number; c?: string; fill?: string; off?: [number, number]; dash?: string; op?: number}> = ({d, p = 1, w = 7, c = C.ink, fill, off = [9, 9], dash, op = 1}) => {
	if (p <= 0) return null;
	return (
		<g opacity={op}>
			{fill && <path d={d} fill={fill} transform={`translate(${off[0]} ${off[1]})`} opacity={clamp(p * 1.8 - 0.5)} />}
			{dash ? (
				<path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={clamp(p * 3)} />
			) : (
				<path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - p} />
			)}
		</g>
	);
};

export const T: React.FC<{x: number; y: number; s?: number; c?: string; w?: number; a?: 'start' | 'middle' | 'end'; f?: string; op?: number; ls?: number; r?: number; children: React.ReactNode}> = ({x, y, s = 60, c = C.ink, w = 700, a = 'middle', f = SERIF, op = 1, ls = 0, r = 0, children}) => (
	<text x={x} y={y} fontSize={s} fill={c} fontWeight={w} textAnchor={a} fontFamily={f} opacity={op} letterSpacing={ls} transform={r ? `rotate(${r} ${x} ${y})` : undefined}>
		{children}
	</text>
);

// 弹出（带回弹）
export const Pop: React.FC<{t: number; t0: number; cx: number; cy: number; d?: number; children: React.ReactNode}> = ({t, t0, cx, cy, d = 0.35, children}) => {
	const k = easeOutBack(prog(t, t0, d));
	if (t < t0) return null;
	return <g transform={`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>;
};

export const Wobble: React.FC<{id: string; children: React.ReactNode; amt?: number}> = ({id, children, amt = 4}) => (
	<>
		<defs>
			<filter id={id} x="-5%" y="-5%" width="110%" height="110%">
				<feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={2} seed={7} result="n" />
				<feDisplacementMap in="SourceGraphic" in2="n" scale={amt} />
			</filter>
		</defs>
		<g filter={`url(#${id})`}>{children}</g>
	</>
);

// ---------- 图标（以 (x,y) 为左上角） ----------
export const Book: React.FC<{x: number; y: number; w?: number; h?: number; color?: string; p: number}> = ({x, y, w = 70, h = 190, color = C.kraft, p}) => (
	<g>
		<Ink d={R(x, y, w, h, 8)} p={p} fill={color} w={6} off={[6, 6]} />
		<Ink d={`M${x + 12} ${y + 22} H${x + w - 12} M${x + 12} ${y + 38} H${x + w - 12}`} p={p} w={5} />
	</g>
);
export const Browser: React.FC<{x: number; y: number; w: number; h: number; p: number; fill?: string; children?: React.ReactNode}> = ({x, y, w, h, p, fill = C.ivory, children}) => (
	<g>
		<Ink d={R(x, y, w, h, 22)} p={p} fill={C.oat} w={7} />
		<Ink d={`M${x} ${y + 62} H${x + w}`} p={p} w={6} />
		{[0, 1, 2].map((i) => <circle key={i} cx={x + 38 + i * 36} cy={y + 31} r={9} fill={[C.clay, C.kraft, C.olive][i]} opacity={clamp(p * 2 - 0.6)} />)}
		{children}
	</g>
);
export const Moon: React.FC<{cx: number; cy: number; r?: number; p: number}> = ({cx, cy, r = 110, p}) => (
	<g>
		<Ink d={`M${cx + r * 0.2} ${cy - r} A${r} ${r} 0 1 0 ${cx + r * 0.9} ${cy + r * 0.45} A${r * 0.8} ${r * 0.8} 0 1 1 ${cx + r * 0.2} ${cy - r} Z`} p={p} fill={C.kraft} w={7} />
		{[[cx + 150, cy - 90], [cx + 230, cy + 10], [cx + 120, cy + 100]].map(([a, b], i) => (
			<Ink key={i} d={`M${a} ${b - 18} L${a} ${b + 18} M${a - 18} ${b} L${a + 18} ${b}`} p={clamp(p * 2 - i * 0.2)} w={6} c={C.clay} />
		))}
	</g>
);
export const Coin: React.FC<{cx: number; cy: number; r?: number; p: number; label?: string}> = ({cx, cy, r = 70, p, label = '¥'}) => (
	<g>
		<Ink d={CIRCLE(cx, cy, r)} p={p} fill={C.kraft} w={7} />
		<Ink d={CIRCLE(cx, cy, r * 0.68)} p={p} w={4} />
		{p > 0.7 && <T x={cx} y={cy + r * 0.3} s={r * 0.95} w={800}>{label}</T>}
	</g>
);
export const Key: React.FC<{x: number; y: number; p: number; s?: number}> = ({x, y, p, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Ink d={CIRCLE(120, 120, 100)} p={p} fill={C.kraft} w={8} />
		<Ink d={CIRCLE(120, 120, 38)} p={p} w={7} />
		<Ink d={`M215 120 H640 M520 120 V230 M600 120 V200`} p={p} w={14} />
		<Ink d={R(215, 100, 420, 40, 10)} p={p} fill={C.kraft} w={6} off={[0, 8]} />
	</g>
);
export const Phone: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => (
	<g>
		<Ink d={R(x, y, 150, 280, 26)} p={p} fill={C.sky} w={7} />
		<Ink d={R(x + 14, y + 36, 122, 190, 8)} p={p} w={5} fill={C.ivory} off={[0, 0]} />
		<Ink d={`M${x + 60} ${y + 252} H${x + 90}`} p={p} w={6} />
	</g>
);
export const Laptop: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => (
	<g>
		<Ink d={R(x, y, 330, 200, 14)} p={p} fill={C.sage} w={7} />
		<Ink d={R(x + 18, y + 18, 294, 160, 6)} p={p} fill={C.ivory} off={[0, 0]} w={5} />
		<Ink d={`M${x - 36} ${y + 226} H${x + 366} L${x + 340} ${y + 202} H${x - 10} Z`} p={p} fill={C.kraft} w={7} />
	</g>
);
export const Doc: React.FC<{x: number; y: number; p: number; color?: string; w?: number; h?: number}> = ({x, y, p, color = C.oat, w = 220, h = 290}) => (
	<g>
		<Ink d={`M${x} ${y} H${x + w - 50} L${x + w} ${y + 50} V${y + h} H${x} Z`} p={p} fill={color} w={7} />
		<Ink d={`M${x + w - 50} ${y} V${y + 50} H${x + w}`} p={p} w={6} />
		<Ink d={`M${x + 32} ${y + 100} H${x + w - 32} M${x + 32} ${y + 150} H${x + w - 32} M${x + 32} ${y + 200} H${x + w - 80}`} p={p} w={6} />
	</g>
);
export const Card: React.FC<{x: number; y: number; p: number; w?: number; h?: number}> = ({x, y, p, w = 560, h = 350}) => (
	<g>
		<Ink d={R(x, y, w, h, 34)} p={p} fill={C.sky} w={8} />
		<Ink d={R(x + 40, y + 70, 90, 70, 12)} p={p} fill={C.kraft} w={6} off={[0, 0]} />
		<Ink d={`M${x} ${y + 190} H${x + w}`} p={p} w={10} />
		<Ink d={`M${x + 40} ${y + 270} H${x + 300}`} p={p} w={9} />
	</g>
);
export const Bubble: React.FC<{x: number; y: number; w: number; h: number; p: number; color?: string; tail?: 'l' | 'r'; q?: string}> = ({x, y, w, h, p, color = C.oat, tail = 'l', q = '?'}) => (
	<g>
		<Ink d={R(x, y, w, h, Math.min(40, h / 2))} p={p} fill={color} w={7} />
		<Ink d={tail === 'l' ? `M${x + 50} ${y + h} l-22 38 l66 -38` : `M${x + w - 50} ${y + h} l22 38 l-66 -38`} p={p} w={7} />
		{p > 0.6 && <T x={x + w / 2} y={y + h / 2 + h * 0.18} s={h * 0.62} w={800} c={C.clay}>{q}</T>}
	</g>
);
export const Hook: React.FC<{x: number; y: number; p: number; s?: number}> = ({x, y, p, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Ink d={`M0 -300 V150 Q0 260 -80 260 Q-160 260 -160 170 L-130 170`} p={p} w={10} c={C.ink} />
		<Ink d={CIRCLE(0, -310, 14)} p={p} w={6} />
	</g>
);
export const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; w?: number; c?: string}> = ({x1, y1, x2, y2, p, w = 9, c = C.ink}) => {
	const a = Math.atan2(y2 - y1, x2 - x1);
	const hx = (k: number) => x2 - Math.cos(a + k) * 46, hy = (k: number) => y2 - Math.sin(a + k) * 46;
	return <Ink d={`M${x1} ${y1} L${x2} ${y2} M${hx(0.5)} ${hy(0.5)} L${x2} ${y2} L${hx(-0.5)} ${hy(-0.5)}`} p={p} w={w} c={c} />;
};
export const Cross: React.FC<{cx: number; cy: number; r?: number; p: number; c?: string}> = ({cx, cy, r = 70, p, c = C.clay}) => (
	<Ink d={`M${cx - r} ${cy - r} L${cx + r} ${cy + r}`} p={prog(p, 0, 0.5)} w={16} c={c} />
);
export const Cross2: React.FC<{cx: number; cy: number; r?: number; p: number; c?: string}> = ({cx, cy, r = 70, p, c = C.clay}) => (
	<g>
		<Ink d={`M${cx - r} ${cy - r} L${cx + r} ${cy + r}`} p={prog(p, 0, 0.5)} w={16} c={c} />
		<Ink d={`M${cx + r} ${cy - r} L${cx - r} ${cy + r}`} p={prog(p, 0.5, 0.5)} w={16} c={c} />
	</g>
);
export const Stamp: React.FC<{cx: number; cy: number; text: string; s?: number; p: number; r?: number; c?: string}> = ({cx, cy, text, s = 90, p, r = -8, c = C.clay}) => {
	if (p <= 0) return null;
	const k = 1 + (1 - easeOut(p)) * 0.6, w = text.length * s * 1.05 + 70;
	return (
		<g transform={`translate(${cx} ${cy}) rotate(${r}) scale(${k}) translate(${-cx} ${-cy})`} opacity={clamp(p * 4)}>
			<path d={R(cx - w / 2, cy - s * 0.95, w, s * 1.45, 16)} fill="none" stroke={c} strokeWidth={9} />
			<path d={R(cx - w / 2 + 10, cy - s * 0.95 + 10, w - 20, s * 1.45 - 20, 10)} fill="none" stroke={c} strokeWidth={3} />
			<T x={cx} y={cy + s * 0.18} s={s} c={c} w={900}>{text}</T>
		</g>
	);
};
export const Person: React.FC<{cx: number; cy: number; p: number; color?: string; s?: number}> = ({cx, cy, p, color = C.kraft, s = 1}) => (
	<g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
		<Ink d={CIRCLE(cx, cy - 60, 48)} p={p} fill={color} w={7} />
		<Ink d={`M${cx - 90} ${cy + 120} Q${cx - 90} ${cy + 10} ${cx} ${cy + 10} Q${cx + 90} ${cy + 10} ${cx + 90} ${cy + 120} Z`} p={p} fill={color} w={7} />
	</g>
);

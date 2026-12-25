import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeOutBack, lerp, outQuint, smoother} from '../../lib/anim';
import {SANS} from '../../lib/fonts';
import {FOREST as C} from '../../themes/forest';
import {camAt, SPOT_VIEW, View} from '../../screen/SpotRec/SpotRec';
import {GREEN_HEAD, GREEN_WINDOW, GreenWindow} from '../../screen/GreenWindow/GreenWindow';
import {Check} from '../../ui/CheckStamp/CheckStamp';
import {Rise} from '../../text/RiseText/RiseText';

// 教程片头，一个窗口演完三件事：左边大标题 + 右边斜立着的真实录屏 → 窗口转正铺满，讲重点 → 缩成其中一张步骤卡，
// 其它几张从下面升上来，变成「一共几步」的总览。中间没有一刀硬切。
// 出自 20261225「ChatGPT Team 免费领一个月」期。

export type HookStep = {name: string; still: string; cam: [number, number, number]}; // cam = 缩略图取景：中心 x、中心 y、倍数（源坐标）

export const WindowHook: React.FC<{
	top: string; // 第一行：是什么
	big: [string, string]; // 第二行最大的字：[金色部分, 其余]
	sub?: string; // 小字
	windowTitle: string;
	window: React.ReactNode; // 窗口里的内容，通常是 <SpotRec/>
	steps: HookStep[]; // 3–5 步
	heading: string; // 总览上面那句话
	flat: number; // 窗口开始转正
	shrink: number; // 窗口开始缩成卡片
	rows?: number; // 其它卡片开始升起，默认 shrink + 0.45
	land?: number; // 窗口缩进第几张卡（从 0 数），那一步的缩略图要和窗口内容是同一个画面
	doneLast?: boolean; // 最后一张不写数字，打勾
	star?: number; // 右上角弹一颗星（提醒收藏）；不给就没有
	view?: View;
	children?: React.ReactNode; // 窗口铺满时盖在上面的东西，比如 PriceFlipCard
}> = ({top, big, sub, windowTitle, window: content, steps, heading, flat, shrink, rows = shrink + 0.45, land = 1, doneLast, star, view = SPOT_VIEW, children}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const {x: WX, y: WY, w: WW, h: WH} = GREEN_WINDOW;
	const n = steps.length, X0 = 110, GAP = 30, CW = (1700 - GAP * (n - 1)) / n, k = CW / WW, TH = WH * k, Y0 = 392 - (TH - 180) * 0.5;
	const e = outQuint((t + 0.12) / 1.3), f = smoother((t - flat) / 1.05), g = smoother((t - shrink) / 0.85);
	// 窗口的三个姿势：右侧立着 → 转正铺满 → 缩成第 land 张卡
	const A = {x: 1492 + (1 - e) * 420, y: 466 + Math.sin(t * 1.15) * 7, s: 0.6, rx: 7, ry: -25 + t * 1.5, rz: 1.6};
	const B = {x: WX + WW / 2, y: WY + WH / 2, s: 1, rx: 0, ry: 0, rz: 0};
	const D = {x: X0 + land * (CW + GAP) + CW / 2, y: Y0 + TH / 2, s: k, rx: 0, ry: 0, rz: 0};
	const mix = (q: keyof typeof A) => lerp(lerp(A[q], B[q], f), D[q], g);
	const still = f >= 1 && g <= 0;
	const tf = still ? undefined : `perspective(2200px) translate(${mix('x') - B.x}px, ${mix('y') - B.y}px) rotateX(${mix('rx')}deg) rotateY(${mix('ry')}deg) rotateZ(${mix('rz')}deg) scale(${mix('s')})`;
	const out = smoother((t - flat + 0.12) / 0.5), fs = Math.min(43, (CW - 40) / Math.max(...steps.map((s) => s.name.length)) * 0.94);
	return (
		<div style={{position: 'absolute', inset: 0, fontFamily: SANS}}>
			{out < 1 && (
				<div style={{position: 'absolute', left: 110 - out * 260, top: 262, opacity: 1 - out, color: C.paper}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 24, fontSize: 74, fontWeight: 900, lineHeight: 1.2}}><span style={{width: 62, height: 64, background: C.gold}} /><Rise text={top} t0={-0.4} step={0.02} /></div>
					<div style={{fontSize: 148, fontWeight: 900, lineHeight: 1.26, marginTop: 14, whiteSpace: 'nowrap'}}><span style={{color: C.gold}}><Rise text={big[0]} t0={-0.22} /></span><Rise text={big[1]} t0={-0.1} /></div>
					<div style={{height: 16, background: C.gold, marginTop: 22, width: `${100 * outQuint((t - 0.25) / 0.8)}%`}} />
					{sub && <div style={{fontSize: 48, fontWeight: 800, marginTop: 26, color: C.mute}}><Rise text={sub} t0={0.5} step={0.015} /></div>}
				</div>
			)}

			{g > 0 && (
				<>
					<div style={{position: 'absolute', left: X0, top: Y0 - 154, display: 'flex', alignItems: 'center', gap: 24, fontSize: 80, fontWeight: 900, lineHeight: 1.2, color: C.paper}}><span style={{width: 64, height: 64, background: C.gold, transform: `scale(${easeOutBack((t - shrink - 0.5) / 0.4)})`}} /><Rise text={heading} t0={shrink + 0.55} step={0.024} /></div>
					{steps.map((s, i) => {
						const a = rows + 0.16 * i, q = outQuint((t - a) / 0.75), me = i === land;
						return (
							<div key={i} style={{position: 'absolute', left: X0 + i * (CW + GAP), top: Y0, width: CW, borderRadius: 18, overflow: 'hidden', background: me && g < 1 ? 'transparent' : C.paper, opacity: me ? 1 : clamp((t - a) / 0.16), transform: me ? undefined : `translateY(${(1 - q) * 110}px) rotate(${(1 - q) * 2.5}deg)`, boxShadow: me && g < 1 ? undefined : C.shadow}}>
								{me && g < 1 ? <div style={{height: TH}} /> : <Thumb s={s} w={CW} view={view} />}
								<div style={{padding: '22px 20px 26px', background: C.paper, color: C.ink, opacity: me ? clamp((g - 0.9) / 0.1) : 1}}>
									<div style={{width: 58, height: 58, background: C.green, borderRadius: 10, color: C.paper, fontSize: 40, fontWeight: 900, lineHeight: '56px', textAlign: 'center'}}>{doneLast && i === n - 1 ? <Check size={58} bg="transparent" k={(t - a - 0.4) / 0.35} /> : i + 1}</div>
									<div style={{fontSize: fs, fontWeight: 900, marginTop: 14, whiteSpace: 'nowrap', letterSpacing: -0.5}}>{s.name}</div>
								</div>
							</div>
						);
					})}
					{star !== undefined && t > star && <Star t={t - star} x={1610} y={Y0 - 240} />}
				</>
			)}

			{g < 1 && (
				<GreenWindow title={windowTitle} style={{transform: tf, willChange: 'transform'}}>
					{content}
					{t < 2.3 && <div style={{position: 'absolute', top: -200, bottom: -200, width: 420, left: lerp(-700, WW + 300, smoother((t - 0.55) / 1.6)), transform: 'skewX(-41deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.55) 45%, rgba(255,255,255,.75) 50%, rgba(255,255,255,.55) 55%, rgba(255,255,255,0))'}} />}
				</GreenWindow>
			)}
			{children}
		</div>
	);
};

/** 步骤卡上的缩略图：直接从真实截图里取一块，不另外画图标 */
const Thumb: React.FC<{s: HookStep; w: number; view: View}> = ({s, w, view}) => {
	const k = w / GREEN_WINDOW.w, bar = GREEN_HEAD * k, h = GREEN_WINDOW.h * k, c = camAt([[0, ...s.cam]], 0, view), z = c.s * k;
	return (
		<div style={{height: h, overflow: 'hidden', position: 'relative', background: '#fff'}}>
			<div style={{height: bar, background: C.green}} />
			<div style={{position: 'absolute', left: 0, top: bar, width: w, height: h - bar, overflow: 'hidden'}}><Img src={staticFile(s.still)} style={{position: 'absolute', left: -c.x * z, top: -c.y * z, width: view.srcW * z, maxWidth: 'none'}} /></div>
		</div>
	);
};

const Star: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => {
	const q = clamp((t - 0.3) / 0.5), o = outQuint(q);
	const path = Array.from({length: 10}, (_, i) => { const r = i % 2 ? 31 : 70, a = -Math.PI / 2 + (i * Math.PI) / 5; return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join(' ') + 'Z';
	return (
		<svg width={260} height={260} viewBox="-130 -130 260 260" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
			{q > 0 && q < 1 && Array.from({length: 8}, (_, i) => { const a = (i * Math.PI) / 4 + 0.39, r1 = lerp(74, 104, o), r2 = lerp(78, 128, o); return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke={C.gold} strokeWidth={9} strokeLinecap="round" opacity={1 - q} />; })}
			<g transform={`rotate(${(1 - easeOutBack(t / 0.6)) * -50}) scale(${easeOutBack(t / 0.5, 2)})`}><path d={path} fill={C.gold} stroke={C.gold} strokeWidth={13} strokeLinejoin="round" /></g>
		</svg>
	);
};

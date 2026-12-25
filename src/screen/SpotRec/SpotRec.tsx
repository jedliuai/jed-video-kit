import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, lerp, outQuint, smoother} from '../../lib/anim';
import {SANS} from '../../lib/fonts';
import {FOREST as C} from '../../themes/forest';
import {contentOf, WinBox} from '../GreenWindow/GreenWindow';

// 聚光录屏：放在 GreenWindow 里，一次管四件事——推镜、聚光框、打码、快进标。
// 另外两个放在窗口外层：ClickCursor（大光标点击）、LiftOut（把一小条界面拎到中间放大）。
// 所有坐标都写源录屏的像素，镜头怎么推都跟得住。
// 出自 20261225「ChatGPT Team 免费领一个月」期。

export type Rect = [number, number, number, number]; // 源录屏里的 x, y, 宽, 高
/** [从第几秒开始推, 中心 x, 中心 y, 放大倍数]；倍数 1 = 源画面正好铺满窗口宽 */
export type Cam = [number, number, number, number];
export type Seg = {
	at: number; // 本 Sequence 内第几秒开始放这一段
	dur: number;
	still?: string; // public/ 下的截图。静止的画面用截图，不逐帧解视频，渲染快很多
	file?: string; // public/ 下的录屏
	src?: number; // 从录屏第几秒开始
	rate?: number; // 倍速
	tall?: number; // 截图比一屏高出多少像素（长截图，给滚动用）
};
export type Spot = {
	r: Rect;
	t0: number;
	t1: number;
	link?: boolean; // 从上一个框直接滑过来，不重新描边
	fade?: number; // 收掉要多久；马上换页的给 0，免得框留在新页面上
};
export type Mask = {r: Rect; t0?: number; t1?: number; color?: string}; // 打码：盖一块和底色一样的颜色
export type View = {box: WinBox; srcW: number; srcH: number; cropBottom: number};
/** 默认：2560×1440 的录屏，裁掉底部 72 px 任务栏，放进默认的 GreenWindow */
export const SPOT_VIEW: View = {box: contentOf(), srcW: 2560, srcH: 1440, cropBottom: 72};

/** 某一刻镜头在哪：左上角（源坐标）和缩放。到点后用 d 秒慢起慢停推过去 */
export const camAt = (cam: Cam[], t: number, view: View = SPOT_VIEW, tall = 0, d = 0.95) => {
	let [x, y, z] = cam[0].slice(1);
	for (let i = 1; i < cam.length && t >= cam[i][0]; i++) {
		const k = smoother((t - cam[i][0]) / d);
		x = lerp(x, cam[i][1], k);
		y = lerp(y, cam[i][2], k);
		z = Math.exp(lerp(Math.log(z), Math.log(cam[i][3]), k)); // 倍数按对数插值，推近的速度才均匀
	}
	const w = view.srcW / z, h = (w * view.box.h) / view.box.w;
	return {x: clamp(x - w / 2, 0, view.srcW - w), y: clamp(y - h / 2, 0, Math.max(0, view.srcH - view.cropBottom + tall - h)), s: view.box.w / w};
};

export const SpotRec: React.FC<{cam: Cam[]; segs: Seg[]; spots?: Spot[]; masks?: Mask[]; ff?: [number, number][]; ffText?: string; view?: View}> = ({cam, segs, spots = [], masks = [], ff = [], ffText = '等待已快进', view = SPOT_VIEW}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const c = camAt(cam, t, view, Math.max(0, ...segs.map((s) => s.tall ?? 0)));
	const at = (x: number, y: number) => [(x - c.x) * c.s, (y - c.y) * c.s];
	const pic = (tall = 0): React.CSSProperties => ({position: 'absolute', left: -c.x * c.s, top: -c.y * c.s, width: view.srcW * c.s, height: (view.srcH + tall) * c.s, maxWidth: 'none'});
	return (
		<>
			{segs.map((s, i) => {
				const a = Math.round(s.at * fps), b = Math.round((s.at + s.dur) * fps);
				return (
					<Sequence key={i} from={a} durationInFrames={Math.max(1, b - a)} layout="none">
						{s.still ? <Img src={staticFile(s.still)} style={pic(s.tall)} /> : <OffthreadVideo src={staticFile(s.file!)} startFrom={Math.round((s.src ?? 0) * fps)} playbackRate={s.rate ?? 1} muted style={pic()} />}
					</Sequence>
				);
			})}
			{masks.map((m, i) => {
				if (t < (m.t0 ?? 0) || t >= (m.t1 ?? 1e9)) return null;
				const [x, y] = at(m.r[0], m.r[1]);
				return <div key={i} style={{position: 'absolute', left: x, top: y, width: m.r[2] * c.s, height: m.r[3] * c.s, background: m.color ?? '#fff'}} />;
			})}
			<Spotlight spots={spots} t={t} at={at} s={c.s} w={view.box.w} h={view.box.h} />
			{ff.map(([a, b], i) => {
				const o = Math.min(clamp((t - a) / 0.12), clamp((b - t) / 0.15));
				return o > 0 ? (
					<div key={i} style={{position: 'absolute', right: 28, bottom: 26, opacity: o, display: 'flex', alignItems: 'center', gap: 14, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: C.paper, background: C.deep, borderRadius: 40, padding: '10px 28px 12px 24px'}}>
						<svg width={40} height={26} viewBox="0 0 40 26">{[0, 18].map((x, j) => <path key={j} d={`M${x + 2} 2 L${x + 18} 13 L${x + 2} 24 Z`} fill={C.gold} opacity={0.45 + 0.55 * Math.abs(Math.sin(t * 7 - j * 0.9))} />)}</svg>
						{ffText}
					</div>
				) : null;
			})}
		</>
	);
};

/** 聚光框：周围退成很淡的灰绿，框里留白，金边沿着框走一圈 */
const Spotlight: React.FC<{spots: Spot[]; t: number; at: (x: number, y: number) => number[]; s: number; w: number; h: number}> = ({spots, t, at, s, w: W, h: H}) => {
	let i = -1;
	spots.forEach((q, k) => { if (t >= q.t0) i = k; });
	if (i < 0) return null;
	const q = spots[i], next = spots[i + 1], fade = next?.link ? 0 : q.fade ?? 0.2;
	if (t >= q.t1 + fade && !next?.link) return null;
	const prev = q.link ? spots[i - 1] : null, k = smoother((t - q.t0) / 0.36);
	const r = prev ? q.r.map((v, j) => lerp(prev.r[j], v, k)) : q.r;
	const op = (prev ? 1 : clamp((t - q.t0) / 0.22)) * (t > q.t1 && fade ? clamp(1 - (t - q.t1) / fade) : 1);
	const pad = 10, [x, y] = at(r[0], r[1]), w = r[2] * s + pad * 2, h = r[3] * s + pad * 2, rad = Math.min(20, h / 2);
	return (
		<>
			<div style={{position: 'absolute', left: x - pad, top: y - pad, width: w, height: h, borderRadius: rad, boxShadow: `0 14px 34px 2px rgba(6,40,20,.30), 0 0 0 3000px ${C.dim}, 0 0 0 3000px ${C.veil}`, opacity: op}} />
			<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: op}}>
				<rect x={x - pad} y={y - pad} width={w} height={h} rx={rad} fill="none" stroke={C.focus} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={prev ? 0 : 1 - smoother((t - q.t0) / 0.6)} />
			</svg>
		</>
	);
};

/** 大光标：提前 0.6 秒飞进来停住，times 里每点一次按一下、荡两圈。放在窗口外层，点到底边也不会被切掉 */
export const ClickCursor: React.FC<{x: number; y: number; times: number[]; cam: Cam[]; view?: View}> = ({x: sx, y: sy, times, cam, view = SPOT_VIEW}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const a = times[0], b = times[times.length - 1], OUT = 0.5;
	if (t < a - 0.6 || t > b + OUT) return null;
	const c = camAt(cam, t, view), x = view.box.x + (sx - c.x) * c.s, y = view.box.y + (sy - c.y) * c.s;
	const m = 1 - smoother((t - a + 0.6) / 0.5), press = times.some((q) => t > q - 0.06 && t < q + 0.1) ? 0.84 : 1;
	return (
		<>
			{times.flatMap((q) => [0, 0.13].map((dl) => {
				const u = (t - q - dl) / 0.5, r = 84 * outQuint(u);
				return u > 0 && u < 1 ? <div key={`${q}-${dl}`} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `6px solid ${C.focus}`, boxSizing: 'border-box', opacity: 1 - u}} /> : null;
			}))}
			<svg width={96} height={112} viewBox="0 0 96 112" style={{position: 'absolute', overflow: 'visible', left: x + m * 230 - 8, top: y + m * 150 - 7, transform: `scale(${press}) rotate(${m * 14}deg)`, transformOrigin: '8px 7px', opacity: Math.min(clamp((t - a + 0.6) / 0.14), clamp((b + OUT - t) / 0.16), clamp((y + m * 150 - view.box.y) / 70)), filter: 'drop-shadow(0 8px 9px rgba(4,24,12,.38))'}}>
				<path d="M8 7 L8 82 L28 64 L43 99 L60 92 L45 58 L71 57 Z" fill={C.cursor} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
			</svg>
		</>
	);
};

/**
 * 拎出来：把界面角落里的一小条（比如左下角的账号栏）从原位置飞到窗口中间放大，周围压淡。
 * children 里照着原样重画这一条最清楚；不想重画就给 still，直接放大截图（放大 2 倍以上会糊）。
 */
export const LiftOut: React.FC<{r: Rect; cam: [number, number, number]; t0: number; t1: number; width?: number; still?: string; view?: View; children?: React.ReactNode}> = ({r, cam, t0, t1, width = 1130, still, view = SPOT_VIEW, children}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	if (t < t0 || t > t1) return null;
	const {box} = view, c = camAt([[0, ...cam]], 0, view), h = (width * r[3]) / r[2], k = smoother((t - t0) / 0.62), s0 = (r[2] * c.s) / width, z = width / r[2];
	const x = lerp(box.x + (r[0] - c.x) * c.s, box.x + (box.w - width) / 2, k), y = lerp(box.y + (r[1] - c.y) * c.s, box.y + (box.h - h) / 2 - 10, k);
	return (
		<div style={{opacity: clamp((t1 - t) / 0.2)}}>
			<div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: '0 0 22px 22px', background: `linear-gradient(${C.dim}, ${C.dim}), ${C.veil}`, opacity: clamp((t - t0) / 0.2)}} />
			<div style={{position: 'absolute', left: x, top: y, width, height: h, transform: `scale(${lerp(s0, 1, k)})`, transformOrigin: '0 0', background: '#fff', borderRadius: 34, overflow: 'hidden', boxShadow: `0 ${40 * k}px ${80 * k}px -12px rgba(4,26,13,${0.5 * k}), 0 0 0 ${lerp(7 / s0, 7, k)}px ${C.focus}`}}>
				{children ?? (still ? <Img src={staticFile(still)} style={{position: 'absolute', left: -r[0] * z, top: -r[1] * z, width: view.srcW * z, maxWidth: 'none'}} /> : null)}
			</div>
		</div>
	);
};

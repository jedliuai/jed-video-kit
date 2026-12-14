import React from 'react';
import {Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, sine} from '../../lib/anim';

// 出自 20261204「抖音 CLI 和 skill」期，教程类录屏都能用。
// 录屏窗口：把源录屏放进画面里的一个框，按关键帧推近 / 拉远；高亮框和荧光笔用源像素坐标，跟着推拉一起缩放。

export type Box = {x: number; y: number; w: number; h: number};
export type Crop = [number, number, number, number]; // 源画面里的 x, y, w, h
export type CropKey = [number, Crop]; // [本镜头内的秒数, 裁切]

const cropAt = (t: number, keys: CropKey[], full: Crop): Crop => {
	if (!keys.length) return full;
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 0; i < keys.length - 1; i++) {
		const [t0, a] = keys[i], [t1, b] = keys[i + 1];
		if (t <= t1) {
			const p = sine(clamp((t - t0) / Math.max(1e-6, t1 - t0)));
			return a.map((v, k) => v + (b[k] - v) * p) as Crop;
		}
	}
	return keys[keys.length - 1][1];
};

/**
 * 录屏窗口。放在 <Sequence> 里，用 Sequence 内的时间。
 * - src：从源录屏第几秒开始；rate：倍速
 * - crops：推拉关键帧，例如 [[0,[0,0,2560,1440]],[0.8,[900,300,1200,675]]] = 0.8 秒推近到那块
 * - 推近时以要点的位置为中心、慢而丝滑（杰德的偏好：放大要放准、放画面中间）
 */
export const RecWindow: React.FC<{
	file: string; // public/ 下的路径
	src?: number;
	rate?: number;
	box: Box;
	crops?: CropKey[];
	srcW?: number;
	srcH?: number;
	radius?: number;
	frame?: boolean;
	glow?: string; // 外发光颜色，如 'rgba(37,244,238,0.30)'
	still?: string; // 静止画面：用一张截图代替视频（省解码）
	style?: React.CSSProperties;
	children?: React.ReactNode;
}> = ({file, src = 0, rate = 1, box, crops = [], srcW = 2560, srcH = 1440, radius = 18, frame = true, glow = 'transparent', still, style, children}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const [cx, cy, cw, ch] = cropAt(t, crops, [0, 0, srcW, srcH]);
	const s = Math.max(box.w / cw, box.h / ch);
	const ox = box.w / 2 - (cx + cw / 2) * s;
	const oy = box.h / 2 - (cy + ch / 2) * s;
	return (
		<div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: radius, overflow: 'hidden', background: '#fff', boxShadow: frame ? `0 30px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.14), 0 0 60px ${glow}` : undefined, ...style}}>
			<div style={{position: 'absolute', left: ox, top: oy, width: srcW * s, height: srcH * s}}>
				{still ? (
					<Img src={staticFile(still)} style={{width: '100%', height: '100%', display: 'block'}} />
				) : (
					<OffthreadVideo src={staticFile(file)} startFrom={Math.round(src * fps)} playbackRate={rate} muted style={{width: '100%', height: '100%', display: 'block'}} />
				)}
				{children ? <div style={{position: 'absolute', left: 0, top: 0, width: srcW, height: srcH, transform: `scale(${s})`, transformOrigin: '0 0'}}>{children}</div> : null}
			</div>
		</div>
	);
};

/** 高亮框（源坐标，放在 RecWindow 的 children 里）：从外往里收、带发光 */
export const HiBox: React.FC<{r: Crop; t0: number; t1?: number; color?: string; pad?: number; radius?: number; width?: number}> = ({r, t0, t1 = 1e9, color = '#FE2C55', pad = 10, radius = 14, width = 6}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const p = clamp((t - t0) / 0.35);
	const out = clamp((t - t1) / 0.12); // 换页就收（0.12 秒）
	if (p <= 0 || out >= 1) return null;
	const e = sine(p);
	const grow = (1 - e) * 26;
	return <div style={{position: 'absolute', left: r[0] - pad - grow, top: r[1] - pad - grow, width: r[2] + pad * 2 + grow * 2, height: r[3] + pad * 2 + grow * 2, border: `${width}px solid ${color}`, borderRadius: radius, opacity: e * (1 - out), boxShadow: `0 0 0 4px rgba(0,0,0,0.12), 0 0 30px ${color}`}} />;
};

/** 荧光笔下划线（源坐标） */
export const HiLine: React.FC<{r: Crop; t0: number; d?: number; color?: string}> = ({r, t0, d = 0.45, color = 'rgba(37,244,238,0.45)'}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const p = sine(clamp((t - t0) / d));
	if (p <= 0) return null;
	return <div style={{position: 'absolute', left: r[0], top: r[1], width: r[2] * p, height: r[3], background: color, borderRadius: 6, mixBlendMode: 'multiply'}} />;
};

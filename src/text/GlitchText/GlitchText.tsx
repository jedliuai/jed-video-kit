import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, hash01 as rnd, outExpo, sine} from '../../lib/anim';
import {MONO, SANS} from '../../lib/fonts';
import {DARK as C} from '../../themes/dark';

const F = {sans: SANS, mono: MONO};
// GlitchText：白字 + 青/红错位影的大标题，入场时横向切片抖动。
// 出自 20261204「抖音 CLI 和 skill」期（抖音暗场风格）。时间参数都是本 Sequence 内的秒数。


/**
 * 抖音式错位大字：白字 + 青 / 红错位影。t0 起入场：前 ~0.3 秒横向切片抖动、错位拉开，之后稳定在小错位。
 */
export const GlitchText: React.FC<{
	text: string;
	t0: number;
	size?: number;
	weight?: number;
	split?: number; // 稳定后的错位像素
	color?: string;
	style?: React.CSSProperties;
	seed?: string;
	letterSpacing?: number;
}> = ({text, t0, size = 120, weight = 900, split = 5, color = C.white, style, seed = 'g', letterSpacing = 0}) => {
	const f = useCurrentFrame();
	const {fps: FPS} = useVideoConfig();
	const t = f / FPS;
	const p = clamp((t - t0) / 0.32);
	if (t < t0) return null;
	const k = Math.floor(f / 2);
	const shaking = p < 1;
	const amp = shaking ? (1 - p) * 26 : 0;
	const dx = shaking ? (rnd(`${seed}x${k}`) - 0.5) * amp : 0;
	const sp = split + (shaking ? (1 - p) * 18 : 0) + Math.sin(t * 2.1) * 1.2;
	const base: React.CSSProperties = {
		fontFamily: F.sans, fontSize: size, fontWeight: weight, lineHeight: 1.05, whiteSpace: 'pre', letterSpacing,
	};
	const op = outExpo(clamp((t - t0) / 0.12));
	// 抖动期间把字切成 3 条横带分别偏移
	const bands = shaking ? 4 : 1;
	return (
		<div style={{position: 'relative', opacity: op, ...style}}>
			{Array.from({length: bands}).map((_, i) => {
				const y0 = (i / bands) * 100, y1 = ((i + 1) / bands) * 100;
				const bx = shaking ? (rnd(`${seed}b${i}${k}`) - 0.5) * amp * 1.6 : 0;
				const clip = bands > 1 ? `inset(${y0}% 0 ${100 - y1}% 0)` : undefined;
				return (
					<div key={i} style={{position: i === 0 ? 'relative' : 'absolute', left: 0, top: 0, clipPath: clip, transform: `translateX(${dx + bx}px)`}}>
						<div style={{...base, position: 'absolute', left: -sp, top: 0, color: C.cyan, mixBlendMode: 'screen'}}>{text}</div>
						<div style={{...base, position: 'absolute', left: sp, top: 0, color: C.red, mixBlendMode: 'screen'}}>{text}</div>
						<div style={{...base, position: 'relative', color}}>{text}</div>
					</div>
				);
			})}
		</div>
	);
};

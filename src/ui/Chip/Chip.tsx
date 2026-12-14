import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, hash01 as rnd, outExpo, sine} from '../../lib/anim';
import {MONO, SANS} from '../../lib/fonts';
import {DARK as C} from '../../themes/dark';

const F = {sans: SANS, mono: MONO};
// Chip：暗色药丸标签（编号 + 名称），带发光描边。
// 出自 20261204「抖音 CLI 和 skill」期（抖音暗场风格）。时间参数都是本 Sequence 内的秒数。


/** 小标签（药丸）：编号 + 名称 */
export const Chip: React.FC<{t0: number; t1?: number; text: string; num?: string; color?: string; style?: React.CSSProperties; size?: number}> = ({
	t0, t1 = 1e9, text, num, color = C.cyan, style, size = 34,
}) => {
	const f = useCurrentFrame();
	const {fps: FPS} = useVideoConfig();
	const t = f / FPS;
	const pin = outExpo(clamp((t - t0) / 0.4));
	const pout = sine(clamp((t - (t1 - 0.25)) / 0.25));
	if (t < t0 || pout >= 1) return null;
	return (
		<div
			style={{
				display: 'inline-flex', alignItems: 'center', gap: 14, padding: `${size * 0.32}px ${size * 0.7}px ${size * 0.32}px ${size * 0.36}px`,
				background: 'rgba(10,10,16,0.86)', border: `2px solid ${color}`, borderRadius: 999,
				boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 24px ${color}55`, backdropFilter: 'blur(8px)',
				transform: `translateY(${(1 - pin) * 24}px) scale(${0.9 + 0.1 * pin})`, opacity: pin * (1 - pout),
				fontFamily: F.sans, fontWeight: 800, fontSize: size, color: C.white, whiteSpace: 'nowrap',
				...style,
			}}
		>
			{num ? (
				<span style={{background: color, color: '#06060A', borderRadius: 999, padding: `2px ${size * 0.38}px`, fontFamily: F.mono, fontWeight: 700, fontSize: size * 0.8}}>{num}</span>
			) : null}
			<span>{text}</span>
		</div>
	);
};

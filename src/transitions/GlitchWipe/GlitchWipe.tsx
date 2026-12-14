import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, hash01 as rnd, outExpo, sine} from '../../lib/anim';
import {MONO, SANS} from '../../lib/fonts';
import {DARK as C} from '../../themes/dark';

const F = {sans: SANS, mono: MONO};
// GlitchWipe：抖音色横带擦过 + 白闪的硬切转场；Punch：切点后画面从 1.07 缩回 1 的冲击感。
// 出自 20261204「抖音 CLI 和 skill」期（抖音暗场风格）。时间参数都是本 Sequence 内的秒数。


/**
 * 转场：抖音色横带擦过 + 白闪。at 为切点（秒，本 Sequence 内时间），前后各 d 秒。
 * 用在硬切的切点上：切点前横带盖满，切点后横带让开。
 */
export const GlitchWipe: React.FC<{at: number; d?: number; seed?: string}> = ({at, d = 0.28, seed = 'w'}) => {
	const f = useCurrentFrame();
	const {fps: FPS} = useVideoConfig();
	const t = f / FPS;
	const {width: W, height: H} = useVideoConfig();
	const u = (t - at) / d; // -1..1
	if (u < -1 || u > 1) return null;
	const n = 9;
	return (
		<AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
			{Array.from({length: n}).map((_, i) => {
				const r = rnd(`${seed}${i}`);
				const h = H / n;
				const col = [C.cyan, C.red, '#0B0B10', C.white, '#0B0B10'][Math.floor(r * 5)];
				// u<0：从左边扫进来盖住；u>0：往右扫出去
				const delay = r * 0.35;
				const pin = clamp((u + 1 - delay) / (1 - delay));
				const pout = clamp((u - delay * 0.6) / (1 - delay * 0.6));
				const x0 = u < 0 ? -W + W * outExpo(pin) : W * sine(pout);
				return <div key={i} style={{position: 'absolute', left: x0, top: i * h - 1, width: W, height: h + 2, background: col, opacity: col === C.white ? 0.9 : 1}} />;
			})}
			<AbsoluteFill style={{background: C.white, opacity: Math.max(0, 0.35 - Math.abs(u) * 1.2)}} />
		</AbsoluteFill>
	);
};

/** 快切冲击：切点后 8 帧内从 1.07 缩回 1，配一层淡白闪。包住新镜头的内容。 */
export const Punch: React.FC<{at: number; children: React.ReactNode; amount?: number}> = ({at, children, amount = 0.07}) => {
	const f = useCurrentFrame();
	const {fps: FPS} = useVideoConfig();
	const t = f / FPS;
	const p = clamp((t - at) / 0.3);
	const s = 1 + amount * (1 - outExpo(p));
	const flash = t >= at ? Math.max(0, 0.22 * (1 - p * 3)) : 0;
	return (
		<AbsoluteFill style={{transform: `scale(${s})`}}>
			{children}
			<AbsoluteFill style={{background: '#fff', opacity: flash, pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};

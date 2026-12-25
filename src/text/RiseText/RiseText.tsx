import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {easeOutBack, outQuint} from '../../lib/anim';

// 出自 20261225「ChatGPT Team 免费领一个月」期。

/** 大字逐个从下沿升起来（像从地平线后面冒出来，不淡入）。字号、颜色跟着外层走 */
export const Rise: React.FC<{text: string; t0: number; step?: number; d?: number}> = ({text, t0, step = 0.032, d = 0.6}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	return (
		<span style={{display: 'inline-block', whiteSpace: 'pre', overflow: 'hidden', padding: '.08em 0 .14em', margin: '-.08em 0 -.14em'}}>
			{[...text].map((c, i) => (
				<span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - outQuint((t - t0 - i * step) / d)) * 118}%)`}}>{c}</span>
			))}
		</span>
	);
};

/** 数字滚轮：到了 times[i] 就滚到 vals[i]，落位时轻轻过冲一下。times[0] 写 -9 表示一开始就在 */
export const RollNumber: React.FC<{vals: string[]; times: number[]; size: number; width: number; align?: 'left' | 'center'; d?: number}> = ({vals, times, size, width, align = 'center', d = 0.36}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	let i = 0;
	times.forEach((q, k) => { if (t >= q) i = k; });
	const k = i ? easeOutBack((t - times[i]) / d, 1.2) : 1, h = size * 1.2;
	const mask = 'linear-gradient(transparent 4%, #000 19%, #000 85%, transparent 97%)';
	const cell = (v: string, y: number) => <span style={{position: 'absolute', left: 0, right: 0, top: 0, height: h, lineHeight: `${h}px`, textAlign: align, transform: `translateY(${y * h}px)`}}>{v}</span>;
	return (
		<span style={{display: 'inline-block', position: 'relative', overflow: 'hidden', width, height: h, fontSize: size, WebkitMaskImage: mask, maskImage: mask}}>
			{i > 0 && k < 0.999 && cell(vals[i - 1], -k)}
			{cell(vals[i], 1 - k)}
		</span>
	);
};

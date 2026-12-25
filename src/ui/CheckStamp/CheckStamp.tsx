import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeOutBack, outQuint} from '../../lib/anim';
import {FOREST as C} from '../../themes/forest';

// 出自 20261225「ChatGPT Team 免费领一个月」期。

/** 对勾：k 从 0 到 1，勾一笔画出来。round = 圆底，否则圆角方块 */
export const Check: React.FC<{size: number; k?: number; bg?: string; ink?: string; round?: boolean}> = ({size, k = 1, bg = C.green, ink = '#fff', round}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block', overflow: 'visible', flex: 'none'}}>
		{round ? <circle cx={50} cy={50} r={50} fill={bg} /> : <rect width={100} height={100} rx={20} fill={bg} />}
		<path d="M27 52 L44 69 L74 33" fill="none" stroke={ink} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(k)} />
	</svg>
);

/** 盖章式的「对了」：绿圆弹出来、勾画上去、外面荡开一圈。x / y 是左上角 */
export const CheckStamp: React.FC<{x: number; y: number; t0: number; t1?: number; size?: number}> = ({x, y, t0, t1 = 1e9, size = 120}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	if (t < t0 || t > t1) return null;
	const u = (t - t0) / 0.7, r = size * 0.92 * outQuint(u);
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: clamp((t1 - t) / 0.2)}}>
			<div style={{position: 'absolute', left: size / 2 - r, top: size / 2 - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `7px solid ${C.green}`, boxSizing: 'border-box', opacity: clamp(1 - u)}} />
			<div style={{transform: `scale(${easeOutBack((t - t0) / 0.42, 1.9)})`, filter: 'drop-shadow(0 12px 14px rgba(4,26,13,.32))'}}>
				<Check size={size} k={(t - t0 - 0.14) / 0.3} round />
			</div>
		</div>
	);
};

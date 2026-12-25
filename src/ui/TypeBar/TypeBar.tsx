import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, outQuint} from '../../lib/anim';
import {SANS} from '../../lib/fonts';
import {FOREST as C} from '../../themes/forest';

// 大号搜索条：把「在地址栏输入网址」这一步放大演一遍，手机上也看得清打了什么。
// 出自 20261225「ChatGPT Team 免费领一个月」期。
export const TypeBar: React.FC<{text: string; x: number; y: number; w: number; t0: number; t1?: number; typeDur?: number}> = ({text, x, y, w, t0, t1 = 1e9, typeDur = 1}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	if (t < t0 || t > t1) return null;
	const k = outQuint((t - t0) / 0.55), n = Math.floor(clamp((t - t0 - 0.25) / typeDur) * text.length + 1e-6);
	return (
		<div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: Math.min(clamp((t - t0) / 0.14), clamp((t1 - t) / 0.2)), transform: `translateY(${(1 - k) * 46}px) scale(${0.94 + 0.06 * k})`, background: '#fff', borderRadius: 70, padding: '22px 44px 26px', display: 'flex', alignItems: 'center', gap: 26, fontFamily: SANS, fontSize: 76, fontWeight: 900, color: C.ink, lineHeight: 1.15, boxShadow: `0 30px 60px -10px rgba(4,26,13,.5), 0 0 0 6px ${C.green}`}}>
			<svg width={54} height={54} viewBox="0 0 54 54" style={{flex: 'none'}}>
				<circle cx={23} cy={23} r={17} fill="none" stroke={C.green} strokeWidth={7} />
				<path d="M36 36 L49 49" stroke={C.green} strokeWidth={8} strokeLinecap="round" />
			</svg>
			<span style={{whiteSpace: 'pre'}}>
				{text.slice(0, n)}
				<span style={{display: 'inline-block', width: 7, height: 70, marginLeft: 6, verticalAlign: '-10px', background: C.focus, opacity: Math.floor(t * 2.6) % 2 && n >= text.length ? 0 : 1}} />
			</span>
		</div>
	);
};

import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, lerp, sine} from '../../lib/anim';
import {SLOPE, slashClip, slashPoints} from '../../lib/slash';
import {FOREST as C} from '../../themes/forest';

// 斜框转场：新画面沿着封面那条斜线从右往左揭开，旧画面同时往左让 150 px，像翻过一页。
// 出自 20261225「ChatGPT Team 免费领一个月」期。第一版 0.5 秒太急，0.75 秒、两头都柔才顺。
export const SlashWipe: React.FC<{
	at: number; // 从第几秒开始揭（本 Sequence 内）
	from: React.ReactNode; // 旧画面
	children: React.ReactNode; // 新画面
	d?: number;
	w?: number; // 默认整张画面；放在窗口里就传窗口内容区的宽高
	h?: number;
	push?: number;
}> = ({at, from, children, d = 0.75, w, h, push = 150}) => {
	const cfg = useVideoConfig();
	const t = useCurrentFrame() / cfg.fps;
	const W = w ?? cfg.width, H = h ?? cfg.height;
	const k = sine(clamp((t - at) / d));
	const far = W + 80, p = lerp(far, -H * SLOPE - 20, k);
	const slide = push * (1 - clamp(k / 0.62)) ** 2; // 新画面要赶在斜线走到左边之前落位，不然左边会露一条底色
	const layer: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden'};
	return (
		<div style={layer}>
			{k < 1 && <div style={{...layer, transform: k ? `translateX(${-push * k}px)` : undefined}}>{from}</div>}
			{k > 0 && (
				<div style={{...layer, clipPath: k < 1 ? slashClip(p, far + 900, H) : undefined}}>
					<div style={{...layer, transform: slide ? `translateX(${slide}px)` : undefined}}>{children}</div>
				</div>
			)}
			{k > 0 && k < 1 && (
				<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
					<polygon points={slashPoints(p - 54, p - 42, H)} fill={C.gold} />
					<polygon points={slashPoints(p - 26, p + 2, H)} fill={C.green} />
				</svg>
			)}
		</div>
	);
};

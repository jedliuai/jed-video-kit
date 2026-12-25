import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeOutBack, lerp, outQuint, sine} from '../../lib/anim';
import {SANS} from '../../lib/fonts';
import {SLOPE, slashClip, slashPoints} from '../../lib/slash';
import {FOREST as C} from '../../themes/forest';
import {Rise} from '../../text/RiseText/RiseText';

// 斜框章节卡：一整块深绿斜框从右边扫进来盖满，大字升起，停一下，再往左扫走，露出下一幕。
// 卡片自己不带底，直接盖在正片上；在它盖满的那段时间里换下面的画面，观众看不到切。
// 出自 20261225「ChatGPT Team 免费领一个月」期。

/** 默认节奏（秒，都从 t0 算起）：d 扫进或扫出要多久；cut 盖满了，这时换画面；hold 开始扫走；end 全部走完 */
export const SLASH_CARD = {d: 0.8, cut: 0.85, hold: 2.17, end: 3.01};

export const SlashChapterCard: React.FC<{
	n: number | 'done'; // 背景里的巨大数字；'done' = 一个大勾（收尾章用）
	label: string; // 小字：第 3 步
	title: string; // 大字：2–8 个字
	t0?: number;
	hold?: number; // 从 t0 起第几秒开始扫走
	d?: number;
	titleSize?: number;
}> = ({n, label, title, t0 = 0, hold = SLASH_CARD.hold, d = SLASH_CARD.d, titleSize = 172}) => {
	const {fps, width: W, height: H} = useVideoConfig();
	const t = useCurrentFrame() / fps - t0;
	if (t < 0 || t > hold + d + 0.04) return null;
	const far = W + 90, near = -H * SLOPE - 130;
	const p1 = lerp(far, near, sine(t / d)), b = sine((t - hold) / d), p2 = lerp(far + 40, near, b);
	const x = -b * 260 + (1 - outQuint((t - 0.25) / 1)) * 120; // 字比斜框慢半拍，进出都有一点拖
	const grid = 'rgba(251,246,234,.07)';
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<polygon points={slashPoints(p1 - 92, p1 - 78, H)} fill={C.gold} />
				<polygon points={slashPoints(p1 - 46, p1 + 2, H)} fill={C.greenLight} />
				<polygon points={slashPoints(p2 - 2, p2 + 40, H)} fill={C.greenLight} />
				<polygon points={slashPoints(p2 + 70, p2 + 84, H)} fill={C.gold} />
			</svg>
			<AbsoluteFill style={{clipPath: slashClip(p1, p2, H), background: C.green}}>
				<AbsoluteFill style={{backgroundImage: `linear-gradient(${grid} 1.5px, transparent 1.5px), linear-gradient(90deg, ${grid} 1.5px, transparent 1.5px)`, backgroundSize: '60px 60px'}} />
				<div style={{position: 'absolute', right: 40 - x * 0.7, top: -190, fontFamily: SANS, fontWeight: 900, fontSize: 1120, lineHeight: 1.2, color: C.greenDim}}>
					{n === 'done' ? (
						<svg width={840} height={840} viewBox="0 0 100 100" style={{marginTop: 290, marginRight: 60}}><path d="M14 54 L40 80 L88 24" fill="none" stroke={C.greenDim} strokeWidth={17} /></svg>
					) : n}
				</div>
				<div style={{position: 'absolute', left: 170 + x, top: 318, fontFamily: SANS, color: C.paper}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 26, fontSize: 68, fontWeight: 800, lineHeight: 1.2}}>
						<span style={{width: 56, height: 56, background: C.gold, transform: `scale(${easeOutBack((t - 0.42) / 0.4)})`}} />
						<Rise text={label} t0={t0 + 0.38} step={0.02} d={0.55} />
					</div>
					<div style={{fontSize: titleSize, fontWeight: 900, lineHeight: 1.24, letterSpacing: 2, marginTop: 10, whiteSpace: 'nowrap'}}><Rise text={title} t0={t0 + 0.44} step={0.022} /></div>
					<div style={{height: 16, background: C.gold, marginTop: 22, width: `${100 * clamp(outQuint((t - 0.6) / 0.7))}%`}} />
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

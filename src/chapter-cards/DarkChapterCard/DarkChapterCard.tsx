import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, inExpo, outExpo} from '../../lib/anim';
import {MONO, SANS} from '../../lib/fonts';
import {DARK as C} from '../../themes/dark';
import {DarkStage} from '../../backgrounds/DarkStage/DarkStage';
import {GlitchText} from '../../text/GlitchText/GlitchText';
import {GlitchWipe} from '../../transitions/GlitchWipe/GlitchWipe';

// 抖音暗场章节卡：巨大描边编号 + 错位大标题 + 一句说明 + 分段进度条 + 右侧自定义卡片。约 2.3 秒，口播停。
// 出自 20261204「抖音 CLI 和 skill」期（原版右侧是功能卡，这里改成 right 插槽，放什么都行）。
export const DarkChapterCard: React.FC<{
	n: number; // 第几章（0 = 准备 / 序章，显示 READY）
	total: number;
	title: string; // 2–7 字
	desc?: string;
	dur?: number; // 卡片时长（秒）
	right?: React.ReactNode; // 右侧放的东西（卡片、图标、截图）
	wipe?: boolean; // 进场带故障擦除
}> = ({n, total, title, desc = '', dur = 2.3, right, wipe = true}) => {
	const {fps} = useVideoConfig();
	const u = useCurrentFrame() / fps;
	const out = inExpo(clamp((u - (dur - 0.28)) / 0.28));
	const numIn = outExpo(clamp((u - 0.04) / 0.45));
	const descIn = outExpo(clamp((u - 0.38) / 0.4));
	const barIn = clamp((u - 0.45) / 0.5);
	const num = String(n).padStart(2, '0');
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: 1 - out, transform: `scale(${1 + 0.12 * out})`}}>
				<DarkStage glow={1.3} />
				<div style={{position: 'absolute', left: 120 + (1 - numIn) * -80, top: 120, fontFamily: MONO, fontWeight: 700, fontSize: 330, lineHeight: 1, color: 'transparent', WebkitTextStroke: `3px ${C.cyan}`, opacity: 0.85 * numIn, letterSpacing: -10}}>{num}</div>
				<div style={{position: 'absolute', left: 150, top: 470}}>
					<GlitchText text={title} t0={0.12} size={150} split={7} seed={`ch${n}`} />
				</div>
				<div style={{position: 'absolute', left: 156, top: 670, fontFamily: SANS, fontWeight: 600, fontSize: 44, color: C.mute, opacity: descIn, transform: `translateY(${(1 - descIn) * 16}px)`}}>{desc}</div>
				{n > 0 ? (
					<div style={{position: 'absolute', left: 156, top: 790, display: 'flex', alignItems: 'center', gap: 12}}>
						{Array.from({length: total}, (_, i) => i + 1).map((k) => {
							const q = outExpo(clamp(barIn * total - (k - 1) * 0.6));
							return <div key={k} style={{width: Math.min(96, 640 / total), height: 12, borderRadius: 6, transform: `scaleX(${q})`, transformOrigin: '0 50%', background: k < n ? 'rgba(255,255,255,0.6)' : k === n ? C.red : 'rgba(255,255,255,0.13)', boxShadow: k === n ? `0 0 18px ${C.red}` : undefined}} />;
						})}
						<div style={{marginLeft: 18, fontFamily: MONO, fontWeight: 700, fontSize: 40, color: C.white, opacity: barIn}}>
							{n}<span style={{color: C.dim}}> / {total}</span>
						</div>
					</div>
				) : (
					<div style={{position: 'absolute', left: 156, top: 780, fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.red, opacity: barIn, letterSpacing: 4}}>READY · 准备</div>
				)}
				{right && <div style={{position: 'absolute', left: 1250, top: 250, opacity: outExpo(clamp((u - 0.1) / 0.5))}}>{right}</div>}
			</AbsoluteFill>
			{wipe && <GlitchWipe at={0} d={0.26} seed={`cw${n}`} />}
		</AbsoluteFill>
	);
};

/** 渐变描边的暗色卡片底（放在 right 插槽里正合适） */
export const GlassCard: React.FC<{w: number; h: number; children?: React.ReactNode; radius?: number; glow?: number}> = ({w, h, children, radius = 26, glow = 0}) => (
	<div style={{width: w, height: h, borderRadius: radius, padding: 2, position: 'relative', background: `linear-gradient(150deg, ${C.cyan}cc, rgba(255,255,255,0.08) 38%, rgba(255,255,255,0.06) 62%, ${C.red}cc)`, boxShadow: `0 24px 60px rgba(0,0,0,0.55)${glow ? `, 0 0 ${40 * glow}px rgba(37,244,238,${0.35 * glow})` : ''}`}}>
		<div style={{width: '100%', height: '100%', borderRadius: radius - 2, background: 'linear-gradient(165deg, #1B1B27 0%, #101018 70%)', overflow: 'hidden', position: 'relative'}}>{children}</div>
	</div>
);

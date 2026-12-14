import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {easeOut, prog} from '../../lib/anim';
import {SERIF} from '../../lib/fonts';
import {PAPER as C} from '../../themes/paper';

// 宋体字幕（奶油纸风格）：深墨底条 + 陶土橙错位投影；逐字升起；关键词变橙 + 手绘下划线跟着念到它时画出来。
// 出自 jed-explainer-video / 20261202 ChatGPT 教程期。字幕 ≤ 18 字一条（规则 M4）。

export type CaptionChunk = {
	show: number; // 出现（秒）
	hide: number; // 消失（秒）
	chars: {c: string; t: number}[]; // 每个字开口的时间（有逐字时间戳就用真实的）
	hl: number[][]; // 关键词的字下标区间 [[起, 止)]，只用第一个
};

/** 进阶用法：直接喂逐字时间（来自 WhisperX 等的对齐结果） */
export const PaperCaptions: React.FC<{chunks: CaptionChunk[]; y?: number; fontSize?: number}> = ({chunks, y = 912, fontSize = 58}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const ch = chunks.find((c) => t >= c.show && t < c.hide);
	if (!ch) return null;
	const hl = ch.hl[0];
	const render = (a: number, b: number, key: string) =>
		ch.chars.slice(a, b).map((c, i) => {
			const k = easeOut(prog(t, c.t - 0.03, 0.2));
			return <span key={`${key}${i}`} style={{display: 'inline-block', transform: `translateY(${(1 - k) * 18}px)`, opacity: k, whiteSpace: 'pre'}}>{c.c}</span>;
		});
	const spans: React.ReactNode[] = [];
	if (hl) {
		const hlStart = ch.chars[hl[0]].t;
		spans.push(<span key="a">{render(0, hl[0], 'a')}</span>);
		const up = prog(t, hlStart + 0.05, Math.max(0.4, ch.chars[hl[1] - 1].t - hlStart + 0.15));
		spans.push(
			<span key="h" style={{position: 'relative', color: C.clayLight, display: 'inline-block'}}>
				{render(hl[0], hl[1], 'h')}
				<span style={{position: 'absolute', left: 0, bottom: -5, width: `${up * 100}%`, height: 5, borderRadius: 3, background: C.clayLight, transform: 'rotate(-0.4deg)', transformOrigin: 'left center'}} />
			</span>,
		);
		spans.push(<span key="b">{render(hl[1], ch.chars.length, 'b')}</span>);
	} else spans.push(<span key="all">{render(0, ch.chars.length, 'x')}</span>);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
			<div style={{fontFamily: SERIF, fontSize, fontWeight: 700, color: C.ivory, background: 'rgba(20,20,19,0.86)', padding: '14px 40px 18px', borderRadius: 24, letterSpacing: 2, lineHeight: 1.15, whiteSpace: 'nowrap', boxShadow: `7px 7px 0 ${C.clay}`}}>{spans}</div>
		</div>
	);
};

/**
 * 简单用法：给每条字幕的文字和起止时间，用 {关键词} 标出要变橙的词，逐字时间自动均分。
 * 例：captionsFrom([{text: '一句话让 {GPT-6.3} 做圣诞树', start: 0.5, end: 2.6}])
 */
export const captionsFrom = (items: {text: string; start: number; end: number; charStep?: number}[]): CaptionChunk[] =>
	items.map(({text, start, end, charStep}) => {
		const a = text.indexOf('{'), b = text.indexOf('}');
		const plain = text.replace(/[{}]/g, '');
		const step = charStep ?? Math.min(0.09, ((end - start) * 0.6) / Math.max(1, plain.length));
		return {
			show: start,
			hide: end,
			chars: [...plain].map((c, i) => ({c, t: start + i * step})),
			hl: a >= 0 && b > a ? [[a, b - 1]] : [],
		};
	});

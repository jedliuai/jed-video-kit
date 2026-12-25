import React from 'react';
import {clamp} from '../../lib/anim';
import {SANS} from '../../lib/fonts';
import {FOREST as C} from '../../themes/forest';

// 封面里那种窗口：深绿标题栏 + 三个白点；标题栏右边顺便放全片进度，不另占地方。
// 出自 20261225「ChatGPT Team 免费领一个月」期。

export type WinBox = {x: number; y: number; w: number; h: number};
/** 默认位置（1920×1080）：上下左右都留边，下面正好放一行 60px 的字幕 */
export const GREEN_WINDOW: WinBox = {x: 155, y: 40, w: 1610, h: 916};
export const GREEN_HEAD = 56;
/** 窗口里放内容的那一块（去掉标题栏），坐标是整张画面的 */
export const contentOf = (b: WinBox = GREEN_WINDOW, head = GREEN_HEAD): WinBox => ({x: b.x, y: b.y + head, w: b.w, h: b.h - head});

export const GreenWindow: React.FC<{
	title: string;
	tag?: string; // 标题前的金色小字，比如「第 3 步」
	meter?: {i: number; n: number; k: number}; // 进度：现在第 i 段（从 0 数）、共 n 段、这一段走了多少（0–1）
	box?: WinBox;
	head?: number;
	radius?: number;
	style?: React.CSSProperties;
	children?: React.ReactNode;
}> = ({title, tag, meter, box = GREEN_WINDOW, head = GREEN_HEAD, radius = 22, style, children}) => (
	<div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: radius, overflow: 'hidden', background: '#fff', boxShadow: C.shadow, ...style}}>
		<div style={{height: head, background: C.green, color: C.paper, display: 'flex', alignItems: 'center', padding: '0 28px', fontFamily: SANS, fontWeight: 800, fontSize: head / 2, whiteSpace: 'nowrap', boxSizing: 'border-box'}}>
			{[0, 1, 2].map((i) => <span key={i} style={{width: 15, height: 15, borderRadius: 8, background: C.paper, marginRight: 11}} />)}
			<span style={{marginLeft: 16, color: C.gold}}>{tag}</span>
			<span style={{marginLeft: tag ? 16 : 0}}>{title}</span>
			{meter && (
				<span style={{marginLeft: 'auto', display: 'flex', gap: 9}}>
					{Array.from({length: meter.n}, (_, i) => (
						<span key={i} style={{width: 62, height: 8, borderRadius: 4, background: C.headDim, overflow: 'hidden'}}>
							<span style={{display: 'block', width: `${100 * (i < meter.i ? 1 : i === meter.i ? clamp(meter.k) : 0)}%`, height: '100%', background: C.gold}} />
						</span>
					))}
				</span>
			)}
		</div>
		<div style={{position: 'absolute', left: 0, top: head, width: box.w, height: box.h - head, overflow: 'hidden', background: '#fff'}}>{children}</div>
	</div>
);

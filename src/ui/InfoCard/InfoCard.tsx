import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeOutBack, lerp, outQuint, smoother} from '../../lib/anim';
import {SANS} from '../../lib/fonts';
import {FOREST as C} from '../../themes/forest';
import {contentOf, WinBox} from '../../screen/GreenWindow/GreenWindow';

// 讲解卡：封面排版的缩小版（小方块 + 粗黑标题 + 粗横线），沿斜线展开。
// 口播说到哪一条，卡片才长出哪一行；别先弹出一张大半空白的卡。
// 出自 20261225「ChatGPT Team 免费领一个月」期。
export const InfoCard: React.FC<{
	x: number;
	y: number;
	title: string;
	rows: {text: string; t0: number}[]; // t0 = 口播说到这一条的时间
	t0: number;
	t1?: number;
	mark?: 'dot' | 'num'; // 每行前面放菱形小点还是数字
	veil?: number; // 从第几秒开始把后面的页面压淡；不给就不压
	veilBox?: WinBox; // 压哪一块，默认 GreenWindow 的内容区
}> = ({x, y, title, rows, t0, t1 = 1e9, mark = 'dot', veil, veilBox = contentOf()}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	if (t < Math.min(veil ?? t0, t0) || t > t1) return null;
	const o = clamp((t1 - t) / 0.2), P = lerp(-90, 104, smoother((t - t0) / 0.6));
	return (
		<>
			{veil !== undefined && <div style={{position: 'absolute', left: veilBox.x, top: veilBox.y, width: veilBox.w, height: veilBox.h, borderRadius: '0 0 22px 22px', background: `linear-gradient(${C.dim}, ${C.dim}), ${C.veil}`, opacity: Math.min(clamp((t - veil) / 0.2), o)}} />}
			<div style={{position: 'absolute', left: x, top: y, opacity: t < t0 ? 0 : o, transform: `translateY(${(1 - outQuint((t - t0) / 0.7)) * 34}px)`, filter: 'drop-shadow(0 26px 34px rgba(4,26,13,.40))'}}>
				<div style={{clipPath: `polygon(-5% 105%, ${P}% 105%, ${P + 90}% -5%, -5% -5%)`, background: C.paper, borderRadius: 20, padding: '32px 48px 38px 42px', fontFamily: SANS, color: C.ink}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 18, fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap'}}><span style={{width: 36, height: 36, background: C.green}} />{title}</div>
					<div style={{height: 9, background: C.green, margin: '16px 0 6px', width: `${100 * outQuint((t - t0 - 0.3) / 0.7)}%`}} />
					{rows.map((r, i) => (
						<div key={i} style={{height: 79 * smoother((t - r.t0 + 0.16) / 0.42)}}>
							<div style={{display: 'flex', alignItems: 'center', gap: 18, height: 59, paddingTop: 20, fontSize: 41, fontWeight: 800, whiteSpace: 'nowrap', opacity: clamp((t - r.t0) / 0.18), transform: `translateX(${(1 - outQuint((t - r.t0) / 0.5)) * -36}px)`}}>
								{mark === 'num' ? (
									<span style={{width: 44, height: 44, borderRadius: 9, background: C.green, color: C.paper, fontSize: 31, fontWeight: 900, lineHeight: '42px', textAlign: 'center', flex: 'none'}}>{i + 1}</span>
								) : (
									<span style={{width: 17, height: 17, background: C.green, flex: 'none', transform: `scale(${easeOutBack((t - r.t0) / 0.4)}) rotate(45deg)`, margin: '0 6px 0 9px'}} />
								)}
								{r.text}
							</div>
						</div>
					))}
				</div>
			</div>
		</>
	);
};

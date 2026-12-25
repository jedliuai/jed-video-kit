import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, outQuint} from '../../lib/anim';
import {SANS} from '../../lib/fonts';
import {FOREST as C} from '../../themes/forest';

// 粗黑体字幕：直接写在深绿底上，不加底条；关键词变金色，一条粗下划线划过去。整句一起出，不逐字蹦。
// 出自 20261225「ChatGPT Team 免费领一个月」期。
export const BoldCaptions: React.FC<{
	caps: {text: string; start: number; end: number}[]; // 用 {花括号} 标关键词，一条最多一处
	y?: number; // 字幕区上沿；默认正好在 GreenWindow 下面
	size?: number;
	color?: string;
	keyColor?: string;
	box?: string; // 压在浅色画面上时给一个底色
}> = ({caps, y = 962, size = 60, color = C.paper, keyColor = C.gold, box}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const c = caps.find((q) => t >= q.start && t < q.end);
	if (!c) return null;
	const k = outQuint((t - c.start) / 0.3);
	const a = c.text.indexOf('{'), b = c.text.indexOf('}'), has = a >= 0 && b > a;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, height: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', pointerEvents: 'none'}}>
			<div style={{fontFamily: SANS, fontSize: size, fontWeight: 900, letterSpacing: 1.5, lineHeight: 1.2, whiteSpace: 'pre', color, transform: `translateY(${(1 - k) * 20}px)`, opacity: clamp((t - c.start) / 0.1 + 0.2), ...(box ? {background: box, padding: '6px 34px 10px', borderRadius: 16} : {})}}>
				{!has ? c.text : (
					<>
						{c.text.slice(0, a)}
						<span style={{position: 'relative', color: keyColor}}>
							{c.text.slice(a + 1, b)}
							<i style={{position: 'absolute', left: 0, bottom: -9, height: 8, width: `${100 * outQuint((t - c.start - 0.14) / 0.6)}%`, background: keyColor}} />
						</span>
						{c.text.slice(b + 1)}
					</>
				)}
			</div>
		</div>
	);
};

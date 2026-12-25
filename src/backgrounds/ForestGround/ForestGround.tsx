import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {smoother} from '../../lib/anim';
import {SLOPE} from '../../lib/slash';
import {FOREST as C} from '../../themes/forest';

// 出自 20261225「ChatGPT Team 免费领一个月」期。
/**
 * 墨绿底：左上一束光 + 右边两层斜框 + 左下小三角 + 细方格，整片垫底。
 * 斜框一直极慢地漂；steps 里每到一个时间点（秒），斜框就往前推一截，观众能感觉到「又进了一章」。
 */
export const ForestGround: React.FC<{steps?: number[]}> = ({steps = []}) => {
	const {fps, width: W, height: H} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const go = steps.reduce((s, at) => s + smoother((t - at) / 1.5), 0);
	const a = W - 910 - go * 44 + Math.sin(t / 6) * 20;
	const b = W - 480 - go * 70 + Math.sin(t / 6 + 1.2) * 32;
	const c = 196 + Math.cos(t / 7) * 14;
	const tri = (x: number) => `${x},${H} ${W + 4},${H} ${W + 4},${H - (W + 4 - x) / SLOPE}`;
	return (
		<AbsoluteFill style={{background: C.ground}}>
			<AbsoluteFill style={{background: `radial-gradient(1400px 980px at 20% 6%, ${C.pool}, transparent 74%)`}} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<polygon points={tri(a)} fill={C.plane} />
				<polygon points={tri(b)} fill={C.plane2} />
				<polygon points={`0,${H - c} 0,${H} ${c * 0.96},${H}`} fill={C.green} />
			</svg>
			<AbsoluteFill style={{backgroundImage: `linear-gradient(${C.grid} 1.5px, transparent 1.5px), linear-gradient(90deg, ${C.grid} 1.5px, transparent 1.5px)`, backgroundSize: '60px 60px'}} />
		</AbsoluteFill>
	);
};

/** 一层不动的细颗粒，盖在最上层，大块纯色不会显得塑料。需要 public/grain.png */
export const StillGrain: React.FC<{opacity?: number}> = ({opacity = 0.12}) => (
	<AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, backgroundSize: '512px', mixBlendMode: 'overlay', opacity, pointerEvents: 'none'}} />
);

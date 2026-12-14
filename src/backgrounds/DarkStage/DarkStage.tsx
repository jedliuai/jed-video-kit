import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {DARK as C} from '../../themes/dark';

// 出自 20261204「抖音 CLI 和 skill」期。
/** 暗场背景：近黑渐变 + 缓慢漂移的青 / 红光团 + 点阵。全片垫底。glow 调光团亮度（章节卡用 1.3） */
export const DarkStage: React.FC<{glow?: number}> = ({glow = 1}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const ax = 380 + Math.sin(t * 0.21) * 120, ay = 260 + Math.cos(t * 0.17) * 80;
	const bx = 1560 + Math.cos(t * 0.19) * 140, by = 840 + Math.sin(t * 0.23) * 90;
	return (
		<AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
			<AbsoluteFill
				style={{
					background: `radial-gradient(900px 640px at ${ax}px ${ay}px, rgba(37,244,238,${0.13 * glow}), transparent 70%),
					radial-gradient(900px 640px at ${bx}px ${by}px, rgba(254,44,85,${0.13 * glow}), transparent 70%),
					radial-gradient(1400px 900px at 50% 45%, #12121B, ${C.bg} 75%)`,
				}}
			/>
			<AbsoluteFill
				style={{
					backgroundImage: 'radial-gradient(rgba(255,255,255,0.075) 1.3px, transparent 1.6px)',
					backgroundSize: '36px 36px',
					backgroundPosition: `${(t * 6) % 36}px ${(t * 3) % 36}px`,
					maskImage: 'radial-gradient(1100px 700px at 50% 50%, black, transparent 85%)',
					WebkitMaskImage: 'radial-gradient(1100px 700px at 50% 50%, black, transparent 85%)',
				}}
			/>
		</AbsoluteFill>
	);
};

/** 胶片颗粒 + 暗角，盖在最上层（字幕之下）。需要 public/grain.png */
export const Grain: React.FC<{opacity?: number; vignette?: boolean}> = ({opacity = 0.06, vignette = true}) => {
	const f = useCurrentFrame();
	const {width, height} = useVideoConfig();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{vignette && <AbsoluteFill style={{background: 'radial-gradient(1500px 1000px at 50% 50%, transparent 60%, rgba(0,0,0,0.45))'}} />}
			<Img src={staticFile('grain.png')} style={{position: 'absolute', left: -((f * 37) % 200), top: -((f * 53) % 200), width: width + 400, height: height + 400, opacity, mixBlendMode: 'overlay', objectFit: 'cover'}} />
		</AbsoluteFill>
	);
};

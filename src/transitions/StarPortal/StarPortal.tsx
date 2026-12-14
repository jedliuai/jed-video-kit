import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeIn, easeOut, prog, rng} from '../../lib/anim';

/**
 * 星光光门转场（出自 20261214 圣诞树期开头）
 * 一颗金色星光亮起 → 张开成一扇圆形光门，里面是加速的星流穿梭 → 中心星越来越亮 → 白闪 → （可选）白退去露出下一个镜头。
 *
 * 用法：叠在最上层。`start` 秒星光出现；`start + timing.end` 时画面全白，在这一刻切下一个镜头，
 * 下一个镜头放在本组件下面，设 `whiteOut` 让白色退去。
 * 下一个镜头开头如果正好有亮点（星星、灯），把 cx/cy 对准它，接得最顺。
 */
export type StarPortalTiming = {portal: number; bloom: number; end: number};
export const STAR_PORTAL_DEFAULT: StarPortalTiming = {portal: 0.42, bloom: 1.02, end: 1.47};

const STARS = (() => {
	const r = rng(2026);
	return Array.from({length: 1100}, () => {
		const a = r() * Math.PI * 2;
		const d = 0.04 + Math.pow(r(), 0.7);
		const tint = r();
		return {a, d, z0: r(), w: 0.6 + r() * 1.6, col: tint < 0.12 ? [255, 214, 150] : tint < 0.3 ? [170, 215, 255] : [235, 244, 255]};
	});
})();

/** 光门里的穿梭星流（canvas）。tau = 光门打开后的秒数；glow 0→1 中心星亮度 */
export const WarpCanvas: React.FC<{tau: number; radius: number; cx: number; cy: number; glow: number; width?: number; height?: number}> = ({tau, radius, cx, cy, glow, width = 1920, height = 1080}) => {
	const ref = useRef<HTMLCanvasElement>(null);
	const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
	useLayoutEffect(() => {
		const cv = ref.current;
		if (!cv) return;
		const ctx = cv.getContext('2d')!;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, width, height);
		if (radius <= 0.5) return;
		ctx.save();
		ctx.beginPath();
		ctx.arc(cx, cy, radius, 0, Math.PI * 2);
		ctx.clip();
		const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(radius, 900));
		bg.addColorStop(0, '#24506F');
		bg.addColorStop(0.45, '#163A55');
		bg.addColorStop(1, '#0B2236');
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, width, height);
		const Z = 0.22 * tau + 0.55 * tau ** 3;
		const v = 0.22 + 1.65 * tau * tau;
		ctx.globalCompositeOperation = 'lighter';
		ctx.lineCap = 'round';
		for (const s of STARS) {
			let z = 1 - ((s.z0 + Z) % 1);
			z = 0.03 + z * 0.97;
			const z2 = Math.min(1, z + 0.012 + v * 0.05);
			const r1 = (s.d / z) * 184, r2 = (s.d / z2) * 184;
			if (r2 > 1400) continue;
			const al = clamp((1 - z) * 1.25) * clamp(r1 / 40);
			if (al <= 0.01) continue;
			const ca = Math.cos(s.a), sa = Math.sin(s.a);
			ctx.strokeStyle = `rgba(${s.col[0]},${s.col[1]},${s.col[2]},${al.toFixed(3)})`;
			ctx.lineWidth = s.w * (0.5 + (1 - z) * 1.3);
			ctx.beginPath();
			ctx.moveTo(cx + ca * r2, cy + sa * r2);
			ctx.lineTo(cx + ca * r1, cy + sa * r1);
			ctx.stroke();
		}
		const g = 0.35 + glow * 1.4;
		const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60 + 260 * glow);
		core.addColorStop(0, `rgba(255,250,235,${clamp(g)})`);
		core.addColorStop(0.25, `rgba(255,236,190,${clamp(g * 0.55)})`);
		core.addColorStop(1, 'rgba(255,230,180,0)');
		ctx.fillStyle = core;
		ctx.fillRect(0, 0, width, height);
		const L = 70 + 420 * glow;
		for (const [dx, dy, len, wd] of [[1, 0, L, 3], [0, 1, L * 0.85, 3], [0.7, 0.7, L * 0.3, 1.6], [0.7, -0.7, L * 0.3, 1.6]] as number[][]) {
			const lg = ctx.createLinearGradient(cx - dx * len, cy - dy * len, cx + dx * len, cy + dy * len);
			lg.addColorStop(0, 'rgba(255,240,210,0)');
			lg.addColorStop(0.5, `rgba(255,250,240,${clamp(0.5 + glow)})`);
			lg.addColorStop(1, 'rgba(255,240,210,0)');
			ctx.strokeStyle = lg;
			ctx.lineWidth = wd + 4 * glow;
			ctx.beginPath();
			ctx.moveTo(cx - dx * len, cy - dy * len);
			ctx.lineTo(cx + dx * len, cy + dy * len);
			ctx.stroke();
		}
		ctx.restore();
		ctx.globalCompositeOperation = 'source-over';
		ctx.strokeStyle = 'rgba(150,205,240,0.85)';
		ctx.lineWidth = 2.5;
		ctx.shadowColor = 'rgba(120,200,255,0.9)';
		ctx.shadowBlur = 18;
		ctx.beginPath();
		ctx.arc(cx, cy, radius, 0, Math.PI * 2);
		ctx.stroke();
		ctx.shadowBlur = 0;
	});
	return <canvas ref={ref} width={width * dpr} height={height * dpr} style={{position: 'absolute', left: 0, top: 0, width, height}} />;
};

/** 金色星光（四道星芒 + 暗色瞳孔），k 0→1 是出现进度 */
export const Glint: React.FC<{x: number; y: number; k: number; spin: number; opacity?: number}> = ({x, y, k, spin, opacity = 1}) => (
	<div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity}}>
		<div style={{position: 'absolute', left: -260, top: -260, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,236,190,0.95) 0%, rgba(255,210,130,0.42) 18%, rgba(255,190,110,0.12) 40%, rgba(0,0,0,0) 66%)', transform: `scale(${0.3 + 0.7 * k})`, mixBlendMode: 'screen'}} />
		{[0, 90, 45, 135].map((a, i) => (
			<div key={a} style={{position: 'absolute', left: -(i < 2 ? 210 : 110) * k, top: i < 2 ? -2.5 : -1.5, width: 2 * (i < 2 ? 210 : 110) * k, height: i < 2 ? 5 : 3, borderRadius: 3, background: 'linear-gradient(90deg, rgba(255,230,170,0), rgba(255,250,235,1) 50%, rgba(255,230,170,0))', filter: 'drop-shadow(0 0 6px rgba(255,220,150,0.9))', transform: `rotate(${a + spin}deg)`, mixBlendMode: 'screen'}} />
		))}
		<div style={{position: 'absolute', left: -9, top: -9, width: 18, height: 18, borderRadius: 9, background: '#0A1A2A', boxShadow: `0 0 0 2px rgba(190,225,255,${0.8 * k}), 0 0 14px rgba(255,230,180,0.9)`, transform: `scale(${k})`}} />
	</div>
);

export const StarPortal: React.FC<{
	/** 星光出现的秒数（本 Sequence 内时间） */
	start: number;
	/** 光门中心（画面坐标） */
	cx?: number;
	cy?: number;
	timing?: Partial<StarPortalTiming>;
	/** 全白之后多少秒退白；0 = 停在全白（交给 FFmpeg 接下一段） */
	whiteOut?: number;
}> = ({start, cx = 960, cy = 450, timing, whiteOut = 0}) => {
	const {fps, width, height} = useVideoConfig();
	const t = useCurrentFrame() / fps - start;
	const T = {...STAR_PORTAL_DEFAULT, ...timing};
	if (t < 0) return null;
	const gK = easeOut(prog(t, 0, 0.45));
	const tau = Math.max(0, t - T.portal);
	const pk = prog(t, T.portal, 0.82);
	const radius = t < T.portal ? 0 : 6 + Math.hypot(width, height) * 0.58 * Math.pow(pk, 1.6);
	const glow = easeIn(prog(t, T.portal + 0.25, T.bloom - T.portal + 0.1));
	const bloom = easeIn(prog(t, T.bloom, T.end - T.bloom));
	const after = whiteOut > 0 ? 1 - prog(t, T.end, whiteOut) : 1;
	const portalVisible = t < T.end + 0.02;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{portalVisible && <Glint x={cx} y={cy} k={gK} spin={14 * t} opacity={1 - prog(t, T.portal + 0.15, 0.3)} />}
			{portalVisible && t >= T.portal && <WarpCanvas tau={tau} radius={radius} cx={cx} cy={cy} glow={glow} width={width} height={height} />}
			{bloom > 0 && (
				<AbsoluteFill style={{opacity: after}}>
					<AbsoluteFill style={{background: `radial-gradient(circle at ${(cx / width) * 100}% ${(cy / height) * 100}%, #FFFFFF 0%, #FFF8EA 30%, rgba(255,246,230,0) 70%)`, opacity: clamp(bloom * 2)}} />
					<AbsoluteFill style={{background: '#FFFFFF', opacity: clamp(bloom * 1.25 - 0.25)}} />
				</AbsoluteFill>
			)}
		</AbsoluteFill>
	);
};

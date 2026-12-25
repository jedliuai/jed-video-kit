import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, outQuint, smoother} from '../../lib/anim';
import {SANS} from '../../lib/fonts';
import {FOREST as C} from '../../themes/forest';
import {RollNumber} from '../../text/RiseText/RiseText';

// 两张数字卡：价格划掉再翻成新价；人数一个个减下去。关键数字要让它当场变，别直接给结果。
// 出自 20261225「ChatGPT Team 免费领一个月」期。

const card = (w: number): React.CSSProperties => ({position: 'absolute', width: w, boxSizing: 'border-box', background: C.paper, borderRadius: 20, fontFamily: SANS, color: C.ink, boxShadow: C.cardShadow});
const Bar: React.FC<{k: number; m: string}> = ({k, m}) => <div style={{height: 9, background: C.green, margin: m, width: `${100 * k}%`}} />;

/** 价格翻牌：旧价出现 → 一道金线划掉 → 数字滚成新价，标签跟着换 */
export const PriceFlipCard: React.FC<{
	x: number;
	y: number;
	before: {label: string; value: string};
	after: {label: string; value: string};
	unit?: string; // 数字前面的货币
	t0: number; // 出现
	strike: number; // 划掉
	flip: number; // 翻成新价
	t1?: number; // 消失
	w?: number;
}> = ({x, y, before, after, unit = 'US$', t0, strike, flip, t1 = 1e9, w = 500}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	if (t < t0 || t > t1) return null;
	const done = t >= flip, digits = Math.max(before.value.length, after.value.length) * 118;
	return (
		<div style={{...card(w), left: x, top: y, padding: '30px 42px 26px', opacity: Math.min(clamp((t - t0) / 0.14), clamp((t1 - t) / 0.2)), transform: `translateX(${(1 - outQuint((t - t0) / 0.6)) * 80}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 900}}>
				<span style={{width: 34, height: 34, background: C.green}} />
				<RollNumber vals={[before.label, after.label]} times={[-9, flip]} size={48} width={w - 134} align="left" />
			</div>
			<Bar k={outQuint((t - t0 - 0.2) / 0.6)} m="14px 0 0" />
			<div style={{position: 'relative', display: 'flex', alignItems: 'flex-end', fontWeight: 900, color: done ? C.green : C.ink, marginTop: 4}}>
				<span style={{fontSize: 84, lineHeight: 1.2, marginRight: 12, marginBottom: 17}}>{unit}</span>
				<RollNumber vals={[before.value, after.value]} times={[-9, flip]} size={190} width={digits} align="left" />
				{!done && <span style={{position: 'absolute', left: -8, top: 118, height: 15, borderRadius: 8, width: (unit.length * 53 + 24 + before.value.length * 118) * smoother((t - strike) / 0.3), background: C.focus, transform: 'rotate(-7deg)', transformOrigin: 'left center'}} />}
			</div>
		</div>
	);
};

/** 倒数卡：taps 里每到一个时间点，数字减一、小人走一个；减到最后变成绿色 */
export const CountDownCard: React.FC<{
	x: number;
	y: number;
	title: string;
	unit?: string;
	from: number; // 从几开始，也是小人的个数
	taps: number[]; // 每次减一的时间（跟着录屏里真实的点击走）
	t0: number;
	t1?: number;
	w?: number;
}> = ({x, y, title, unit = '个', from, taps, t0, t1 = 1e9, w = 372}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	if (t < t0 || t > t1) return null;
	const done = t > taps[taps.length - 1] + 0.12;
	return (
		<div style={{...card(w), left: x, top: y, padding: '30px 34px 34px', opacity: Math.min(clamp((t - t0) / 0.15), clamp((t1 - t) / 0.2)), transform: `translateX(${(1 - outQuint((t - t0) / 0.6)) * 70}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap'}}><span style={{width: 34, height: 34, background: C.green}} />{title}</div>
			<Bar k={outQuint((t - t0 - 0.15) / 0.6)} m="14px 0 0" />
			<div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'center', fontWeight: 900, color: done ? C.green : C.ink, marginLeft: 30}}>
				<RollNumber vals={[from, ...taps.map((_, i) => from - 1 - i)].map(String)} times={[-9, ...taps]} size={250} width={190} />
				<span style={{fontSize: 64, paddingBottom: 52}}>{unit}</span>
			</div>
			<div style={{display: 'flex', justifyContent: 'center', gap: 16, marginTop: -4}}>
				{Array.from({length: from}, (_, i) => {
					const tap = taps[from - 1 - i], u = tap === undefined ? 0 : clamp((t - tap) / 0.3); // 从右往左一个个走
					return (
						<svg key={i} width={42} height={52} viewBox="0 0 42 52" style={{opacity: 1 - 0.82 * u, transform: `translateY(${Math.sin(u * Math.PI) * -12}px)`}}>
							<circle cx={21} cy={13} r={11} fill={C.green} />
							<path d="M3 50 C3 34 11 28 21 28 C31 28 39 34 39 50 Z" fill={C.green} />
						</svg>
					);
				})}
			</div>
		</div>
	);
};

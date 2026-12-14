import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeOut, prog} from '../../lib/anim';
import {MONO} from '../../lib/fonts';
import {PAPER as C} from '../../themes/paper';
import {Arrow, CIRCLE, Card, Coin, Doc, Ink, Laptop, Phone, R, T, Wobble} from '../../illustrations/HandDrawn/HandDrawn';

// 出自 jed-explainer-video / 20261202 ChatGPT 教程期。

// 章节卡右半边的手绘小图。按 chapter.icon 取：power / chat / disk / agents / install / docs（默认）。
// 想加新图标：照下面的写法加一个 case（以 (1400,560) 为中心，线条用 <Ink>，p 是画线进度 0→1）。
const ChapIcon: React.FC<{icon: string; t: number}> = ({icon, t}) => {
	const p = prog(t, 0.3, 0.6), p2 = prog(t, 0.5, 0.6), p3 = prog(t, 0.7, 0.5);
	const g = (c: React.ReactNode) => <g transform="translate(1400 560)">{c}</g>;
	switch (icon) {
		case 'power':
			return g(<><Ink d={CIRCLE(0, 0, 250)} p={p} fill={C.oat} w={10} /><Ink d="M-110 -95 A150 150 0 1 0 110 -95" p={p2} w={26} c={C.clay} /><Ink d="M0 -190 V-20" p={p3} w={26} c={C.clay} /></>);
		case 'chat':
			return g(<><Ink d={R(-330, -230, 420, 280, 26)} p={p} fill={C.oat} w={9} /><Ink d="M-330 -160 H90" p={p} w={7} /><Ink d="M-170 -80 L-90 0 M-90 -80 L-170 0" p={p2} w={18} c={C.clay} /><Ink d="M-250 20 H10" p={p2} w={8} /><Arrow x1={110} y1={60} x2={230} y2={150} p={p3} w={11} /><Ink d={R(60, 130, 300, 160, 60)} p={p3} fill={C.sage} w={9} /><Ink d="M130 210 H290" p={p3} w={9} /></>);
		case 'disk':
			return g(<><Ink d={R(-300, -120, 600, 250, 34)} p={p} fill={C.oat} w={10} /><rect x={-260} y={-20} width={520 * (1 - 0.72 * easeOut(prog(t, 0.7, 0.7)))} height={62} rx={14} fill={C.clay} opacity={prog(t, 0.45, 0.2)} /><Ink d={R(-260, -20, 520, 62, 14)} p={p2} w={7} /><circle cx={235} cy={-70} r={14} fill={C.olive} opacity={p2} /><Ink d="M-250 -72 H-80" p={p2} w={9} /><Ink d="M150 -300 L60 -170 M20 -190 L100 -130 L60 -90 L-20 -150 Z" p={p3} w={10} fill={C.kraft} /></>);
		case 'agents':
			return g(<><Ink d={R(-330, -150, 270, 270, 46)} p={p} fill={C.oat} w={10} /><Ink d="M-250 -40 L-210 0 M-210 -40 L-250 0 M-170 -40 L-130 0 M-130 -40 L-170 0" p={p2} w={12} /><Ink d="M-250 70 Q-195 40 -140 70" p={p2} w={10} /><Ink d={R(70, -150, 270, 270, 46)} p={p2} fill={C.clay} w={10} /><circle cx={150} cy={-25} r={17} fill={C.ink} opacity={p3} /><circle cx={260} cy={-25} r={17} fill={C.ink} opacity={p3} /><Ink d="M150 55 Q205 100 260 55" p={p3} w={10} /><Ink d="M70 10 H-60" p={p3} w={12} dash="4 24" /></>);
		case 'install':
			return g(<><g transform="translate(-290 -40) scale(1.75)"><Laptop x={0} y={0} p={p} /></g><Ink d={`M0 ${-330 + 120 * easeOut(p3)} V${-190 + 120 * easeOut(p3)} M-60 ${-250 + 120 * easeOut(p3)} L0 ${-180 + 120 * easeOut(p3)} L60 ${-250 + 120 * easeOut(p3)}`} p={p2} w={24} c={C.clay} /><g transform="translate(140 -330)"><Doc x={0} y={0} p={p3} w={130} h={170} color={C.sage} /></g></>);
		case 'coin': // 选套餐：两枚硬币 + 一张价签
			return g(<><Coin cx={-170} cy={-60} r={170} p={p} label="$" /><Coin cx={150} cy={90} r={120} p={p2} label="¥" /><Ink d={R(40, -300, 300, 130, 30)} p={p3} fill={C.clay} w={9} /><Ink d={'M90 -235 H290'} p={p3} w={12} c={C.ivory} /></>);
		case 'card': // 充会员：卡 + 盖章式的对勾
			return g(<><g transform="translate(-320 -220) rotate(-6)"><Card x={0} y={0} p={p} w={520} h={330} /></g><Ink d={CIRCLE(210, 140, 120)} p={p2} fill={C.clay} w={9} /><Ink d={'M150 140 L195 185 L280 90'} p={p3} w={20} c={C.ivory} /></>);
		case 'phone': // 过验证：手机 + 锁
			return g(<><g transform="translate(-330 -300) scale(1.7)"><Phone x={0} y={0} p={p} /></g><Ink d={R(80, -40, 240, 190, 28)} p={p2} fill={C.kraft} w={9} /><Ink d={'M130 -40 V-110 A70 70 0 0 1 270 -110 V-40'} p={p2} w={14} /><Ink d={CIRCLE(200, 50, 22)} p={p3} fill={C.ink} w={4} /><Ink d={'M200 60 V110'} p={p3} w={12} /><Ink d={'M-300 -250 l-40 -40 M-260 -270 l-10 -55 M-320 -200 l-55 -10'} p={p3} w={10} c={C.clay} /></>);
		case 'film': // 出作品：一块屏幕 + 播放键 + 闪光
			return g(<><Ink d={R(-340, -230, 560, 360, 30)} p={p} fill={C.oat} w={10} /><Ink d="M-130 -110 L50 -50 L-130 10 Z" p={p2} fill={C.clay} w={9} /><Ink d="M-340 60 H220" p={p2} w={7} /><Ink d="M-300 100 H-60" p={p3} w={10} c={C.clay} /><Ink d="M240 -330 V-210 M180 -270 H300" p={p3} w={14} c={C.clay} /><Ink d="M300 -150 V-90 M270 -120 H330" p={p3} w={10} c={C.clay} /></>);
		default: // docs：三张叠起来的文档，兜底
			return g(<><g transform="translate(-260 -230) rotate(-8)"><Doc x={0} y={0} p={p} w={300} h={400} color={C.kraft} /></g><g transform="translate(-60 -250) rotate(4)"><Doc x={0} y={0} p={p2} w={300} h={400} color={C.sage} /></g><g transform="translate(120 -200) rotate(12)"><Doc x={0} y={0} p={p3} w={300} h={400} color={C.sky} /></g></>);
	}
};

// 章节卡：奶油底 + 燕麦色大圆角块 + 顶部 mono 标签 + 点线 + 超大陶土橙编号 + 大标题 + 手绘小图 + 页码/进度点
// 动效：t 是卡内秒数；整体内容晚 0.2 秒再动（骨架先到）。标题字号 190，建议标题 ≤ 5 个字（超过要降字号）。
export const PaperChapterCard: React.FC<{t: number; n: number; title: string; total: number; icon?: string; series?: string; unit?: string}> = ({t: t0, n, title, total, icon = 'docs', series = '', unit = '招'}) => {
	const t = Math.max(0, t0 - 0.2);
	const size = title.length > 5 ? Math.floor(190 * 5 / title.length) : 190;
	const num = String(n).padStart(2, '0');
	return (
		<AbsoluteFill style={{background: C.ivory}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0}}>
				<path d={R(50, 50, 1820, 980, 56)} fill={C.oat} opacity={0.38} />
				<T x={120} y={160} s={32} f={MONO} a="start" ls={4} c={C.slate} w={400} op={prog(t, 0, 0.2)}>{`[第 ${n} ${unit}] ········ ${series}`}</T>
				<Ink d={'M120 196 H1800'} p={prog(t, 0.05, 0.5)} dash="3 22" w={6} />
				<g transform={`translate(0 ${(1 - easeOut(prog(t, 0.05, 0.4))) * 60})`} opacity={prog(t, 0.05, 0.3)}>
					<T x={100} y={620} s={440} a="start" c={C.clay} w={900}>{num}</T>
				</g>
				<g opacity={prog(t, 0.2, 0.3)} transform={`translate(${(1 - easeOut(prog(t, 0.2, 0.35))) * -60} 0)`}>
					<T x={120} y={860} s={size} a="start" w={900}>{title}</T>
				</g>
				<Ink d={`M120 ${860 + size * 0.27} H${120 + size * title.length * 0.99}`} p={prog(t, 0.45, 0.4)} w={15} c={C.clay} />
				<Wobble id={`wch${n}`}><ChapIcon icon={icon} t={t} /></Wobble>
				<T x={1800} y={985} s={40} f={MONO} a="end" ls={3} c={C.slate} w={500}>{`${n} / ${total}`}</T>
				{Array.from({length: total}).map((_, i) => <circle key={i} cx={1440 + i * 36} cy={972} r={i < n ? 12 : 8} fill={i < n ? C.clay : C.oat} stroke={C.ink} strokeWidth={i < n ? 3 : 2} />)}
			</svg>
		</AbsoluteFill>
	);
};

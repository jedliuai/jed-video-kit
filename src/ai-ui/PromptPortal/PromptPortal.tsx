import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeIn, easeInOut as eIO, easeOut as eOut, easeOutBack, lerp, prog, rng} from '../../lib/anim';
import {UI_FONT} from '../../lib/fonts';
import {Glint, WarpCanvas} from '../../transitions/StarPortal/StarPortal';
import {Key, makeTimeline} from './timeline';

/**
 * PromptPortal：代码重绘的 ChatGPT / Codex 暗色输入界面开头（出自 20261214 圣诞树期，杰德原话「太帅了」）
 * 选模型 → 推理强度拉到 Ultra → 镜头推近打字 → 拉远点发送 → 气泡飞到右上、「正在创建聊天 → 正在思考」
 * → 推近「正在思考」→ 星光 → 光门穿梭 → 白闪（→ 可选退白露出成品）。
 * 画布 1920×1080；渲 4K 用 --scale=2（文字是矢量渲染，很锐）。
 */
export type PromptPortalProps = {
	lines: string[];
	chunks?: string[];
	typeDuration?: number;
	heading?: string;
	modelFrom?: string;
	modelTo?: string;
	models?: string[];
	levels?: string[];
	envLabel?: string;
	approvalLabel?: string;
	placeholder?: string;
	followUpPlaceholder?: string;
	statusCreating?: string;
	statusThinking?: string;
	footer?: string;
	/** 光门中心（屏幕坐标），对准下一个镜头开头的亮点 */
	portalX?: number;
	portalY?: number;
	/** 全白后退白的秒数；>0 时组件会多出这段时长，用来露出 children（成品画面） */
	whiteOut?: number;
	children?: React.ReactNode;
};

export const PROMPT_PORTAL_DEFAULTS = {
	heading: '我们要构建什么？',
	modelFrom: 'GPT-6.2 Sol',
	modelTo: 'GPT-6.3 Astra',
	models: ['GPT-6.3 Astra', 'GPT-6.2 Sol', 'GPT-6.2 Astra', 'GPT-6.1 Terra', 'GPT-6.1 Sol', 'GPT-6 Astra', 'GPT-6 Sol', 'GPT-6 Luna'],
	levels: ['轻度', '中', '高', 'Max', 'Ultra'],
	envLabel: '默认环境',
	approvalLabel: '请求批准',
	placeholder: '随心输入',
	followUpPlaceholder: '提出后续变更要求',
	statusCreating: '正在创建聊天',
	statusThinking: '正在思考',
	footer: 'ChatGPT 可能会出错。请核查重要信息。',
	portalX: 960,
	portalY: 450,
	whiteOut: 0,
};

/** 给 <Composition calculateMetadata> 用：总时长（秒） */
export const promptPortalDuration = (p: PromptPortalProps) => makeTimeline(p).duration + (p.whiteOut ?? 0);

const COL = {text: '#ECECEC', dim: '#9B9B9B', card: '#1E1E1E', strip: '#2F2F2F', pop: '#262626', line: '#363636', blue: '#0A84FF', blueText: '#6FB1FF', purple: '#A35BFF'};

const cursorAt = (keys: Key[], t: number, dragFrom: number) => {
	for (let i = 0; i < keys.length - 1; i++) {
		const [ta, xa, ya] = keys[i], [tb, xb, yb] = keys[i + 1];
		if (t < tb) {
			const k = eIO(clamp((t - ta) / (tb - ta)));
			const dx = xb - xa, dy = yb - ya, dist = Math.hypot(dx, dy);
			const arc = ta === dragFrom ? 0 : Math.sin(Math.PI * k) * dist * 0.07; // 手移动带一点弧度；拖滑块时不带
			const nx = dist ? -dy / dist : 0, ny = dist ? dx / dist : 0;
			return {x: xa + dx * k + nx * arc, y: ya + dy * k + ny * arc};
		}
	}
	const l = keys[keys.length - 1];
	return {x: l[1], y: l[2]};
};

// ---------------------------------------------------------------- 图标
const Logo: React.FC = () => {
	const pts: string[] = [];
	for (let i = 0; i <= 140; i++) {
		const a = (i / 140) * Math.PI * 2;
		const r = 54 * (1 + 0.085 * Math.cos(6 * a + 0.4));
		pts.push(`${(64 + Math.cos(a) * r).toFixed(2)},${(64 + Math.sin(a) * r).toFixed(2)}`);
	}
	return (
		<svg width={128} height={128} style={{position: 'absolute', left: 962 - 64, top: 208 - 64}}>
			<polygon points={pts.join(' ')} fill="none" stroke="#4E4E4E" strokeWidth={8} strokeLinejoin="round" />
			<path d="M40 50 L54 62 L40 74" fill="none" stroke="#4E4E4E" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
			<path d="M64 80 L88 80" fill="none" stroke="#4E4E4E" strokeWidth={8} strokeLinecap="round" />
		</svg>
	);
};
const CloudIcon: React.FC<{s?: number}> = ({s = 40}) => (
	<svg width={s} height={s} viewBox="0 0 24 24"><path d="M7 18 h10.5 a4 4 0 0 0 0.6 -7.95 A5.5 5.5 0 0 0 7.4 9.2 A4.4 4.4 0 0 0 7 18 Z M10 15 h4" fill="none" stroke="#BDBDBD" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Mic: React.FC = () => (
	<svg width={46} height={46} viewBox="0 0 24 24"><path d="M12 3.2 a3 3 0 0 1 3 3 v5.3 a3 3 0 0 1 -6 0 v-5.3 a3 3 0 0 1 3 -3 Z M6.2 11.2 a5.8 5.8 0 0 0 11.6 0 M12 17 v3.6" fill="none" stroke="#D6D6D6" strokeWidth={1.8} strokeLinecap="round" /></svg>
);
const Bolt: React.FC<{c: string}> = ({c}) => (
	<svg width={40} height={40} viewBox="0 0 24 24"><path d="M13 2.5 L4.5 13.5 H11 L10 21.5 L19.5 9.8 H13 Z" fill="none" stroke={c} strokeWidth={1.6} strokeLinejoin="round" /></svg>
);
/** 发蓝光的光标（黑芯白边），单独也能用 */
export const GlowCursor: React.FC<{x: number; y: number; press?: number; opacity?: number}> = ({x, y, press = 0, opacity = 1}) => (
	<svg width={80} height={80} viewBox="0 0 80 80" style={{position: 'absolute', left: x - 14, top: y - 12, opacity, transform: `scale(${1 - 0.14 * press})`, transformOrigin: '14px 12px', filter: 'drop-shadow(0 0 7px rgba(70,150,255,0.95)) drop-shadow(0 0 16px rgba(40,110,255,0.55))', overflow: 'visible'}}>
		<path d="M14 12 L14 58 L26 46.5 L35 66 L43.5 62.2 L34.6 43 L51 43 Z" fill="#0B0B0C" stroke="#FFFFFF" strokeWidth={3.6} strokeLinejoin="round" />
	</svg>
);
/** 推理强度拉到 Ultra 时滑条里的「星河」 */
const Galaxy: React.FC<{t: number; w: number; op: number}> = ({t, w, op}) => {
	const r = rng(11);
	const dots = Array.from({length: 26}, () => ({x: r(), y: 0.15 + r() * 0.7, s: 1.5 + r() * 2.6, ph: r() * 6.28, v: 0.03 + r() * 0.05}));
	return (
		<div style={{position: 'absolute', inset: 0, borderRadius: 31, overflow: 'hidden', opacity: op, background: 'linear-gradient(90deg, #5C86FF 0%, #6A55FF 30%, #7B34F5 60%, #5A1BD6 85%, #4515B8 100%)'}}>
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 40%, rgba(255,255,255,0.18), transparent 60%)'}} />
			{dots.map((d, i) => {
				const x = ((d.x + t * d.v) % 1) * w;
				const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 3 + d.ph));
				return <div key={i} style={{position: 'absolute', left: x, top: `${d.y * 100}%`, width: d.s, height: d.s, borderRadius: d.s, background: '#fff', opacity: tw, boxShadow: `0 0 ${d.s * 2}px rgba(255,255,255,0.9)`}} />;
			})}
		</div>
	);
};

// ---------------------------------------------------------------- 主体
export const PromptPortal: React.FC<PromptPortalProps> = (props) => {
	const p = {...PROMPT_PORTAL_DEFAULTS, ...props};
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const tl = useMemo(() => makeTimeline(p), [p.lines.join('\n'), (p.chunks ?? []).join('|'), p.typeDuration]);
	const T = tl.T;
	const LEVELS = p.levels;

	// ---- 状态
	const astra = t >= T.astraClick + 0.04;
	const model = astra ? p.modelTo : p.modelFrom;
	const dragK = eIO(prog(t, T.knobDown + 0.03, T.dragEnd - T.knobDown - 0.03));
	const lv = t < T.knobDown ? 1 : 1 + 3 * dragK;
	const lvName = LEVELS[Math.round(lv)];
	const ultraK = clamp((lv - 3.35) / 0.55);
	const pillLevel = t < T.knobDown ? LEVELS[1] : lvName;
	const popOpen = easeOutBack(prog(t, T.popIn, 0.2)) * (1 - easeIn(prog(t, T.popOut, 0.16)));
	const popOp = prog(t, T.popIn, 0.12) * (1 - prog(t, T.popOut, 0.14));
	const listK = t < T.listOut ? eOut(prog(t, T.listIn, 0.24)) : 1 - eIO(prog(t, T.listOut, 0.22));
	const z = eIO(prog(t, T.zoomIn, 0.62)) * (1 - eIO(prog(t, T.zoomOut, 0.55)));
	const sent = t >= T.send + 0.04;
	const sk = eIO(prog(t, T.send + 0.04, 0.62));
	const thinkK = eIO(prog(t, T.thinkZoom, 0.8));
	const restFade = 1 - prog(t, T.thinkZoom + 0.05, 0.4);

	// ---- 打字
	const typed = tl.typing.filter((s) => t >= s.at).map((s) => s.c).join('');
	const lastAt = [...tl.typing].reverse().find((s) => t >= s.at)?.at ?? 0;
	const hasText = typed.length > 0;

	// ---- 镜头：屏幕 = (页面 − P)·s + Q
	const thinkC = {x: 115 + p.statusThinking.length * 21, y: 497};
	let s = 1 + 0.4 * z;
	let P = {x: 960, y: lerp(540, 831, z)};
	let Q = {x: 960, y: lerp(540, 616, z)};
	if (t >= T.thinkZoom) {
		s = lerp(1, 3.3, thinkK) * (1 + 0.05 * prog(t, T.thinkZoom + 0.8, 1.2));
		P = {x: lerp(960, thinkC.x, thinkK), y: lerp(540, thinkC.y, thinkK)};
		Q = {x: lerp(960, p.portalX, thinkK), y: lerp(540, p.portalY, thinkK)};
	}
	const camT = `translate(${Q.x - P.x * s}px, ${Q.y - P.y * s}px) scale(${s})`;

	// ---- 输入框几何（页面坐标）：推近时变窄，像参考片那样整个框还在画面里
	const cw = lerp(lerp(1665, 1307, z), 1693, sk);
	const cl = lerp(960 - cw / 2, 115, sk);
	const ct = lerp(667, 738, sk);
	const ch = lerp(328, 265, sk);

	// ---- 光标
	const cur = cursorAt(tl.cursor, t, 1.96);
	const clicks = [T.pillClick, T.subClick, T.astraClick, T.send];
	const press = Math.max(0, ...clicks.map((c) => (t >= c - 0.05 && t < c + 0.1 ? Math.sin(((t - c + 0.05) / 0.15) * Math.PI) : 0)), t >= T.knobDown - 0.04 && t < T.dragEnd + 0.06 ? 1 : 0);
	const curOp = 1 - prog(t, T.send + 0.45, 0.4);

	const hoverRow = listK > 0.5 && cur.x > 880 && cur.x < 1548 ? Math.round((cur.y - 156) / 94.3) : -1;
	const checkRow = astra ? Math.max(0, p.models.indexOf(p.modelTo)) : Math.max(0, p.models.indexOf(p.modelFrom));
	const pillHover = (cur.x > 1190 && cur.x < 1560 && cur.y > 880 && cur.y < 990 && t < 0.5) || popOp > 0.05;

	// ---- 发送后的气泡（从输入框文字飞到右上）
	const bw = Math.max(...p.lines.map((l) => {
		let w = 0;
		for (const c of l) w += /[A-Za-z0-9.\-_+/#@ ]/.test(c) ? 0.58 : 1;
		return w * 42;
	}));
	const bk = eIO(prog(t, T.send + 0.02, 0.62));
	const bub = {x: lerp(cl + 46, 1808 - 42 - bw, bk), y: lerp(ct + 44, 136, bk), fs: lerp(40, 42, bk), px: lerp(0, 42, bk), py: lerp(0, 26, bk)};

	const st1 = prog(t, T.send + 0.3, 0.25) * (1 - prog(t, T.status2 - 0.08, 0.16));
	const st2 = prog(t, T.status2 - 0.08, 0.16);

	// ---- 星光 / 光门 / 白闪
	const gK = eOut(prog(t, T.glint, 0.45));
	const tau = Math.max(0, t - T.portal);
	const pk = prog(t, T.portal, 0.82);
	const radius = t < T.portal ? 0 : 6 + 1280 * Math.pow(pk, 1.6);
	const glow = easeIn(prog(t, T.portal + 0.25, T.bloom - T.portal + 0.1));
	const bloom = easeIn(prog(t, T.bloom, T.end - T.bloom));
	const after = p.whiteOut > 0 ? 1 - prog(t, T.end, p.whiteOut) : 1;
	const done = t >= T.end;

	return (
		<AbsoluteFill style={{background: '#000', fontFamily: UI_FONT, color: COL.text, overflow: 'hidden'}}>
			{done && p.children}
			{!done && (
				<>
					{/* ================= 页面（受镜头控制） ================= */}
					<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: camT, transformOrigin: '0 0'}}>
						<div style={{opacity: (1 - prog(t, T.send, 0.25)) * (1 - eIO(clamp(z * 1.6))), transform: `translateY(${-40 * sk}px)`}}>
							<Logo />
							<div style={{position: 'absolute', left: 0, width: 1920, top: 344, textAlign: 'center', fontSize: 70, fontWeight: 500, letterSpacing: 1}}>{p.heading}</div>
						</div>

						{/* 环境条 */}
						<div style={{position: 'absolute', left: cl + 34, top: ct - 126 + 30 * sk, width: cw - 68, height: 170, background: COL.strip, borderRadius: 44, opacity: (1 - prog(t, T.send, 0.2)) * restFade}}>
							<div style={{position: 'absolute', left: 38, top: 40, display: 'flex', alignItems: 'center', gap: 14, fontSize: 37, color: '#D8D8D8'}}>
								<CloudIcon s={42} />{p.envLabel}
							</div>
						</div>

						{/* 输入框 */}
						<div style={{position: 'absolute', left: cl, top: ct, width: cw, height: ch, background: COL.card, borderRadius: 62, boxShadow: '0 -1px 0 rgba(255,255,255,0.06), 0 18px 50px rgba(0,0,0,0.55)', opacity: restFade}}>
							{!sent && (
								<div style={{position: 'absolute', left: 46, top: 44, right: 60, fontSize: 40, lineHeight: 1.62, whiteSpace: 'pre-wrap', color: hasText ? COL.text : COL.dim}}>
									{hasText ? typed : t >= T.type0 - 0.25 ? '' : p.placeholder}
									{t >= T.type0 - 0.3 && <span style={{display: 'inline-block', width: 2.5, height: 46, marginLeft: 2, verticalAlign: -8, background: '#EDEDED', opacity: t - lastAt < 0.45 || Math.floor(t * 2.2) % 2 === 0 ? 1 : 0}} />}
								</div>
							)}
							{sent && (
								<div style={{position: 'absolute', left: 48, top: 48, fontSize: 40, color: COL.dim, opacity: prog(t, T.send + 0.25, 0.25)}}>
									{t < T.status2 ? p.statusCreating : p.followUpPlaceholder}
								</div>
							)}
							<div style={{position: 'absolute', left: 44, top: ch - 97, height: 64, display: 'flex', alignItems: 'center', gap: 56, fontSize: 40, color: COL.dim}}>
								<svg width={44} height={44} viewBox="0 0 24 24"><path d="M12 4 V20 M4 12 H20" stroke="#E6E6E6" strokeWidth={2} strokeLinecap="round" /></svg>
								<span>{p.approvalLabel}</span>
							</div>
							<div style={{position: 'absolute', right: 247, top: ch - 111, height: 92, display: 'flex', alignItems: 'center', gap: 12, padding: '0 36px', borderRadius: 46, background: pillHover ? '#2C2C2C' : 'rgba(44,44,44,0)', fontSize: 42, whiteSpace: 'nowrap'}}>
								<span>{model}</span>
								<span style={{color: pillLevel === LEVELS[LEVELS.length - 1] ? COL.purple : '#BDBDBD'}}>{pillLevel}</span>
							</div>
							<div style={{position: 'absolute', right: 160, top: ch - 88}}><Mic /></div>
							<div style={{position: 'absolute', right: 21, top: ch - 112, width: 94, height: 94, borderRadius: 47, background: sent ? '#F2F2F2' : hasText ? '#FFFFFF' : '#8E8E8E', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${t >= T.send - 0.04 && t < T.send + 0.14 ? 0.92 : 1})`}}>
								{sent ? (
									<div style={{width: 26, height: 26, borderRadius: 5, background: '#151515', opacity: prog(t, T.send + 0.1, 0.2)}} />
								) : (
									<svg width={46} height={46} viewBox="0 0 24 24"><path d="M12 19.5 V4.8 M5.6 11 L12 4.6 L18.4 11" fill="none" stroke="#141414" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" /></svg>
								)}
							</div>
						</div>

						{/* 推理强度弹窗 */}
						{popOp > 0.001 && (
							<div style={{position: 'absolute', left: 880, top: 603, width: 672, height: 263, borderRadius: 38, background: COL.pop, border: `1.5px solid ${COL.line}`, boxShadow: '0 24px 60px rgba(0,0,0,0.6)', opacity: popOp * (1 - listK), transform: `scale(${0.94 + 0.06 * popOpen})`, transformOrigin: '72% 100%'}}>
								<div style={{position: 'absolute', left: 26, top: 34}}><Bolt c="#A8A8A8" /></div>
								<div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontSize: 43, color: lvName === LEVELS[LEVELS.length - 1] ? COL.purple : COL.blueText, fontWeight: 500}}>{lvName}</div>
								<div style={{position: 'absolute', left: 0, right: 0, top: 88, textAlign: 'center', fontSize: 34, color: cur.y < 740 && cur.y > 690 && listK < 0.2 && t < T.subClick + 0.1 ? '#FFFFFF' : '#C4C4C4'}}>{model} ›</div>
								<div style={{position: 'absolute', left: 32, top: 167, width: 608, height: 62, borderRadius: 31, background: '#353535'}}>
									<div style={{position: 'absolute', left: 0, top: 0, height: 62, width: 34 + 135 * lv + 30, borderRadius: 31, background: COL.blue, overflow: 'hidden'}}>
										<Galaxy t={t} w={608} op={ultraK} />
									</div>
									{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 34 + 135 * i - 4, top: 27, width: 8, height: 8, borderRadius: 4, background: i <= lv ? 'rgba(255,255,255,0.45)' : '#6E6E6E'}} />)}
									<div style={{position: 'absolute', left: 34 + 135 * lv - 41, top: -10, width: 82, height: 82, borderRadius: 41, background: '#FFFFFF', boxShadow: '0 4px 14px rgba(0,0,0,0.45)', transform: `scale(${t >= T.knobDown && t < T.dragEnd + 0.05 ? 1.05 : 1})`}} />
								</div>
							</div>
						)}

						{/* 模型列表（从弹窗向上展开） */}
						{listK > 0.001 && (
							<div style={{position: 'absolute', left: 880, top: 25, width: 668, height: 837, borderRadius: 38, background: COL.pop, border: `1.5px solid ${COL.line}`, boxShadow: '0 24px 70px rgba(0,0,0,0.65)', clipPath: `inset(${lerp(578, 0, listK)}px 0 0 0 round 38px)`}}>
								<div style={{opacity: t < T.listOut ? clamp(listK * 1.4 - 0.2) : clamp(listK * 2.2 - 1.2)}}>
									<div style={{position: 'absolute', left: 32, top: 22, fontSize: 36, color: '#9A9A9A'}}>选择模型</div>
									{hoverRow >= 0 && hoverRow < p.models.length && <div style={{position: 'absolute', left: 13, top: 85 + hoverRow * 94.3, width: 628, height: 90, borderRadius: 22, background: '#3A3A3A'}} />}
									{p.models.slice(0, 8).map((m, i) => (
										<div key={m} style={{position: 'absolute', left: 38, top: 104 + i * 94.3, width: 600, fontSize: 40, color: '#EDEDED', display: 'flex', justifyContent: 'space-between'}}>
											<span>{m}</span>
											{i === checkRow && <span style={{color: '#CFCFCF', opacity: astra ? prog(t, T.astraClick + 0.04, 0.12) : 1}}>✓</span>}
										</div>
									))}
									<div style={{position: 'absolute', left: 656, top: 28, width: 5, height: 700, borderRadius: 3, background: '#4A4A4A'}} />
								</div>
							</div>
						)}

						{/* 发送后的对话页 */}
						{sent && (
							<>
								<div style={{position: 'absolute', left: bub.x - bub.px, top: bub.y - bub.py, padding: `${bub.py}px ${bub.px}px`, borderRadius: 60, background: `rgba(48,48,48,${bk})`, fontSize: bub.fs, lineHeight: 1.62, whiteSpace: 'pre', color: '#F2F2F2', opacity: restFade}}>
									{p.lines.join('\n')}
								</div>
								<div style={{position: 'absolute', left: 0, width: 1920, top: 670, textAlign: 'center', fontSize: 32, color: '#A8A8A8', opacity: prog(t, T.send + 0.35, 0.3) * restFade}}>{p.footer}</div>
								<div style={{position: 'absolute', left: 115, top: 470, fontSize: 42, whiteSpace: 'nowrap'}}>
									<span style={{position: 'absolute', left: 0, top: 0, opacity: st1, color: '#BDBDBD'}}>{p.statusCreating}</span>
									<span style={{position: 'absolute', left: 0, top: 0, opacity: st2 * (1 - prog(t, T.portal + 0.05, 0.3)), backgroundImage: `linear-gradient(90deg, #8A8A8A 0%, #8A8A8A ${((t * 90) % 160) - 40}%, #FFFFFF ${((t * 90) % 160) - 20}%, #8A8A8A ${(t * 90) % 160}%, #8A8A8A 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>{p.statusThinking}</span>
								</div>
							</>
						)}
					</div>

					{/* ================= 屏幕层 ================= */}
					{curOp > 0 && <GlowCursor x={cur.x} y={cur.y} press={press} opacity={curOp} />}
					{gK > 0 && <Glint x={p.portalX} y={p.portalY} k={gK} spin={14 * (t - T.glint)} opacity={1 - prog(t, T.portal + 0.15, 0.3)} />}
					{t >= T.portal && <WarpCanvas tau={tau} radius={radius} cx={p.portalX} cy={p.portalY} glow={glow} />}
				</>
			)}
			{bloom > 0 && (
				<AbsoluteFill style={{opacity: after}}>
					<AbsoluteFill style={{background: `radial-gradient(circle at ${(p.portalX / 1920) * 100}% ${(p.portalY / 1080) * 100}%, #FFFFFF 0%, #FFF8EA 30%, rgba(255,246,230,0) 70%)`, opacity: clamp(bloom * 2)}} />
					<AbsoluteFill style={{background: '#FFFFFF', opacity: clamp(bloom * 1.25 - 0.25)}} />
				</AbsoluteFill>
			)}
		</AbsoluteFill>
	);
};

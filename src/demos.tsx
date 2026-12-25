import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useLibraryFonts, SANS} from './lib/fonts';
import {PAPER} from './themes/paper';
import {DARK} from './themes/dark';
import {PromptPortal, PromptPortalProps} from './ai-ui/PromptPortal/PromptPortal';
import {StarPortal} from './transitions/StarPortal/StarPortal';
import {GlitchWipe, Punch} from './transitions/GlitchWipe/GlitchWipe';
import {GlitchText} from './text/GlitchText/GlitchText';
import {Chip} from './ui/Chip/Chip';
import {DarkStage, Grain} from './backgrounds/DarkStage/DarkStage';
import {HiBox, RecWindow} from './screen/RecWindow/RecWindow';
import {PaperCaptions, captionsFrom} from './captions/PaperCaptions/PaperCaptions';
import {PaperChapterCard} from './chapter-cards/PaperChapterCard/PaperChapterCard';
import {DarkChapterCard, GlassCard} from './chapter-cards/DarkChapterCard/DarkChapterCard';
import {Arrow, Book, Browser, Coin, Doc, Laptop, Person, Phone, Stamp, Wobble} from './illustrations/HandDrawn/HandDrawn';
import {prog} from './lib/anim';
import {FOREST} from './themes/forest';
import {ForestGround, StillGrain} from './backgrounds/ForestGround/ForestGround';
import {GreenWindow} from './screen/GreenWindow/GreenWindow';
import {Cam, ClickCursor, LiftOut, Rect, SpotRec} from './screen/SpotRec/SpotRec';
import {SlashWipe} from './transitions/SlashWipe/SlashWipe';
import {SLASH_CARD, SlashChapterCard} from './chapter-cards/SlashChapterCard/SlashChapterCard';
import {BoldCaptions} from './captions/BoldCaptions/BoldCaptions';
import {Rise, RollNumber} from './text/RiseText/RiseText';
import {InfoCard} from './ui/InfoCard/InfoCard';
import {CountDownCard, PriceFlipCard} from './ui/NumberCards/NumberCards';
import {CheckStamp} from './ui/CheckStamp/CheckStamp';
import {TypeBar} from './ui/TypeBar/TypeBar';
import {HookStep, WindowHook} from './openers/WindowHook/WindowHook';
import {Episode, ForestEpisode} from './templates/ForestEpisode/ForestEpisode';

// 每个组件一个演示，Studio 里按分类分文件夹。演示素材在 public/demo/。
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const Result: React.FC = () => <Img src={staticFile('demo/result.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;

export const PromptPortalDemo: React.FC<PromptPortalProps> = (p) => {
	useLibraryFonts();
	return (
		<PromptPortal {...p}>
			<Result />
		</PromptPortal>
	);
};

export const StarPortalDemo: React.FC = () => {
	useLibraryFonts();
	const t = useT();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{t < 0.4 + 1.47 ? (
				<AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', fontFamily: SANS, fontSize: 80, color: '#bbb', paddingBottom: 170}}>上一个镜头</AbsoluteFill>
			) : (
				<Result />
			)}
			<StarPortal start={0.4} cx={960} cy={450} whiteOut={0.6} />
		</AbsoluteFill>
	);
};

const Panel: React.FC<{text: string; bg: string; fg?: string}> = ({text, bg, fg = '#fff'}) => (
	<AbsoluteFill style={{background: bg, alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 140, color: fg}}>{text}</AbsoluteFill>
);
export const GlitchWipeDemo: React.FC = () => {
	useLibraryFonts();
	const t = useT();
	return (
		<AbsoluteFill>
			{t < 1 ? <Panel text="镜头 A" bg={DARK.bg2} /> : <Punch at={1}><Panel text="镜头 B" bg="#1A1030" /></Punch>}
			<GlitchWipe at={1} />
		</AbsoluteFill>
	);
};

export const GlitchTextDemo: React.FC = () => {
	useLibraryFonts();
	return (
		<AbsoluteFill>
			<DarkStage />
			<div style={{position: 'absolute', left: 160, top: 380}}>
				<GlitchText text="一句话出网页" t0={0.3} size={170} split={7} />
			</div>
			<Grain />
		</AbsoluteFill>
	);
};

export const ChipDemo: React.FC = () => {
	useLibraryFonts();
	return (
		<AbsoluteFill>
			<DarkStage />
			<div style={{position: 'absolute', left: 160, top: 300, display: 'flex', flexDirection: 'column', gap: 40, alignItems: 'flex-start'}}>
				<Chip t0={0.3} num="01" text="装 CLI" size={56} />
				<Chip t0={0.6} num="02" text="扫码登录" color={DARK.red} size={56} />
				<Chip t0={0.9} text="Ultra 模式" color={DARK.gold} size={56} />
			</div>
		</AbsoluteFill>
	);
};

export const DarkStageDemo: React.FC = () => (
	<AbsoluteFill>
		<DarkStage />
		<Grain />
	</AbsoluteFill>
);

export const RecWindowDemo: React.FC = () => {
	useLibraryFonts();
	return (
		<AbsoluteFill>
			<DarkStage />
			<RecWindow
				file=""
				still="demo/result.jpg"
				srcW={1920}
				srcH={1080}
				box={{x: 160, y: 120, w: 1600, h: 900}}
				crops={[[0.4, [0, 0, 1920, 1080]], [1.4, [640, 120, 640, 360]], [3.2, [640, 120, 640, 360]], [4.0, [0, 0, 1920, 1080]]]}
				glow="rgba(37,244,238,0.30)"
			>
				<HiBox r={[860, 160, 200, 140]} t0={1.6} t1={3.4} />
			</RecWindow>
		</AbsoluteFill>
	);
};

export const PaperCaptionsDemo: React.FC = () => {
	useLibraryFonts();
	const chunks = captionsFrom([
		{text: '圣诞快到了，给老外发个祝福', start: 0.2, end: 2.0},
		{text: '一句话让 {GPT-6.3} 做棵圣诞树', start: 2.0, end: 4.0},
	]);
	return (
		<AbsoluteFill style={{background: PAPER.ivory}}>
			<PaperCaptions chunks={chunks} />
		</AbsoluteFill>
	);
};

export const PaperChapterCardDemo: React.FC = () => {
	useLibraryFonts();
	const t = useT();
	return <PaperChapterCard t={t} n={2} total={6} title="选套餐" icon="coin" series="ChatGPT 从注册到干活" unit="步" />;
};

export const DarkChapterCardDemo: React.FC = () => {
	useLibraryFonts();
	return (
		<DarkChapterCard
			n={3}
			total={6}
			title="一键发布"
			desc="写好文案 · 自动上传 · 定时发"
			right={
				<GlassCard w={420} h={494} glow={1}>
					<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 56, color: '#fff'}}>右侧插槽</div>
				</GlassCard>
			}
		/>
	);
};

export const HandDrawnDemo: React.FC = () => {
	useLibraryFonts();
	const t = useT();
	const p = (i: number) => prog(t, 0.2 + i * 0.25, 0.7);
	return (
		<AbsoluteFill style={{background: PAPER.ivory}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Wobble id="hd">
					<Browser x={120} y={140} w={520} h={340} p={p(0)} />
					<Laptop x={760} y={180} p={p(1)} />
					<Phone x={1180} y={140} p={p(2)} />
					<Doc x={1480} y={150} p={p(3)} w={260} h={330} color={PAPER.sage} />
					<Coin cx={260} cy={760} r={130} p={p(4)} label="$" />
					<Book x={520} y={620} p={p(5)} />
					<Person cx={860} cy={760} p={p(6)} />
					<Stamp cx={1250} cy={760} text="已完成" p={p(7)} />
					<Arrow x1={1450} y1={760} x2={1720} y2={760} p={p(8)} />
				</Wobble>
			</svg>
		</AbsoluteFill>
	);
};

// ---- 墨绿风格（themes/forest.ts）。演示用的网页是假的（public/demo/page-a、page-b：人数 5 和人数 1 两个状态，2560×1440）
const A = 'demo/page-a.png', B = 'demo/page-b.png';
const QTY: Rect = [600, 664, 850, 104], SUM: Rect = [1584, 762, 792, 92]; // 「人数」那一行、「今日应付」那一行
const Green: React.FC<{children?: React.ReactNode}> = ({children}) => {
	useLibraryFonts();
	return (
		<AbsoluteFill>
			<ForestGround />
			{children}
		</AbsoluteFill>
	);
};
const Page: React.FC<{still?: string; cam?: [number, number, number]}> = ({still = B, cam = [1280, 684, 1]}) => <SpotRec cam={[[0, ...cam]]} segs={[{at: 0, dur: 60, still}]} />;

export const ForestGroundDemo: React.FC = () => (
	<AbsoluteFill>
		<ForestGround steps={[1]} />
		<StillGrain />
	</AbsoluteFill>
);

export const GreenWindowDemo: React.FC = () => {
	const t = useT();
	return (
		<Green>
			<GreenWindow tag="第 3 步" title="人数减到 1 个" meter={{i: 2, n: 5, k: t / 2.4}}>
				<Page />
			</GreenWindow>
		</Green>
	);
};

export const SpotRecDemo: React.FC = () => {
	const cam: Cam[] = [[0, 1280, 684, 1], [0.4, 1030, 690, 2.2], [3.9, 1980, 780, 2.2]];
	return (
		<Green>
			<GreenWindow tag="第 3 步" title="人数减到 1 个">
				<SpotRec cam={cam} segs={[{at: 0, dur: 3.5, still: A}, {at: 3.5, dur: 4, still: B}]} spots={[{r: QTY, t0: 1.4, t1: 3.8}, {r: SUM, t0: 4.8, t1: 9}]} />
			</GreenWindow>
			<ClickCursor x={1180} y={716} times={[2.4, 2.75, 3.1, 3.45]} cam={cam} />
		</Green>
	);
};

const AccountRow: React.FC = () => (
	<div style={{display: 'flex', alignItems: 'center', height: '100%', padding: '0 46px', boxSizing: 'border-box', fontFamily: SANS, color: FOREST.ink}}>
		<span style={{width: 150, height: 150, borderRadius: 75, background: '#3B7DD8', color: '#fff', fontSize: 72, fontWeight: 700, textAlign: 'center', lineHeight: '146px', marginRight: 40}}>访</span>
		<span style={{fontWeight: 900, lineHeight: 1.2}}>
			<span style={{display: 'block', fontSize: 78}}>访客</span>
			<span style={{fontSize: 64, background: `linear-gradient(transparent 55%, ${FOREST.gold} 55%, ${FOREST.gold} 92%, transparent 92%)`}}>免费版</span>
		</span>
		<span style={{marginLeft: 'auto', border: '5px solid #CDD4CF', borderRadius: 70, padding: '20px 52px 26px', fontSize: 62, fontWeight: 800, lineHeight: 1.1}}>升级</span>
	</div>
);
export const LiftOutDemo: React.FC = () => (
	<Green>
		<GreenWindow title="左下角的小字，拎到中间看">
			<Page cam={[640, 1026, 2]} />
		</GreenWindow>
		<LiftOut r={[16, 1258, 398, 92]} cam={[640, 1026, 2]} t0={0.5} t1={2.8}>
			<AccountRow />
		</LiftOut>
	</Green>
);

export const SlashWipeDemo: React.FC = () => (
	<Green>
		<GreenWindow title="斜框转场">
			<SlashWipe at={0.7} w={1610} h={860} from={<Page />}>
				<Result />
			</SlashWipe>
		</GreenWindow>
	</Green>
);

export const SlashChapterCardDemo: React.FC = () => {
	const t = useT();
	return (
		<Green>
			<GreenWindow title={t < 0.3 + SLASH_CARD.cut ? '上一章' : '人数减到 1 个'}>{t < 0.3 + SLASH_CARD.cut ? <Page still={A} /> : <Page cam={[1030, 690, 2]} />}</GreenWindow>
			<SlashChapterCard n={3} label="第 3 步" title="人数减到 1 个" t0={0.3} />
		</Green>
	);
};

export const BoldCaptionsDemo: React.FC = () => (
	<Green>
		<GreenWindow title="字幕放在窗口下面">
			<Page />
		</GreenWindow>
		<BoldCaptions caps={[{text: '点减号，给它减到 {1 个}', start: 0.2, end: 1.9}, {text: '今日应付变成 {0}，这就对了', start: 1.9, end: 3.8}]} />
	</Green>
);

export const RiseTextDemo: React.FC = () => (
	<Green>
		<div style={{position: 'absolute', left: 170, top: 300, fontFamily: SANS, fontWeight: 900, color: FOREST.paper}}>
			<div style={{fontSize: 130, lineHeight: 1.25}}><Rise text="大字从下沿升起来" t0={0.15} /></div>
			<div style={{fontSize: 190, lineHeight: 1.2, display: 'flex', color: FOREST.gold, marginTop: 30}}>
				$<RollNumber vals={['125', '100', '75', '50', '25', '0']} times={[-9, 1.1, 1.4, 1.7, 2, 2.3]} size={190} width={380} align="left" />
			</div>
		</div>
	</Green>
);

export const InfoCardDemo: React.FC = () => (
	<Green>
		<GreenWindow title="讲解卡">
			<Page />
		</GreenWindow>
		<InfoCard x={1060} y={300} title="订阅前看三样" mark="num" veil={0.3} t0={0.45} t1={3.6} rows={[{text: '人数是不是 1 个', t0: 0.9}, {text: '今日应付是不是 0', t0: 1.5}, {text: '下个月多少钱', t0: 2.1}]} />
	</Green>
);

export const NumberCardsDemo: React.FC = () => (
	<Green>
		<PriceFlipCard x={330} y={310} before={{label: '原价一个月', value: '25'}} after={{label: '第一个月', value: '0'}} t0={0.2} strike={1} flip={1.5} />
		<CountDownCard x={1120} y={230} title="席位" from={5} taps={[1, 1.4, 1.8, 2.2]} t0={0.4} />
	</Green>
);

export const CheckStampDemo: React.FC = () => (
	<Green>
		<GreenWindow title="对了就盖个章">
			<Page cam={[1980, 780, 2.2]} />
		</GreenWindow>
		<CheckStamp x={1570} y={505} t0={0.4} />
	</Green>
);

export const TypeBarDemo: React.FC = () => (
	<Green>
		<GreenWindow title="新标签页" />
		<TypeBar text="example.com" x={520} y={430} w={880} t0={0.3} />
	</Green>
);

const STEPS: HookStep[] = [
	{name: '打开网页', still: A, cam: [560, 300, 2.6]},
	{name: '选择套餐', still: A, cam: [1280, 684, 1]},
	{name: '人数减到 1', still: B, cam: [1240, 716, 3.4]},
	{name: '核对金额', still: B, cam: [1980, 800, 2.7]},
	{name: '看结果', still: B, cam: [215, 1300, 4.4]},
];
const HOOK = {top: '示例商店 新用户', big: ['0 元', '用 1 个月'] as [string, string], sub: '原价 25 美金一个月 · 4 步弄完', windowTitle: '示例商店', steps: STEPS, heading: '一共 4 步，跟着点就行', doneLast: true};
const HookPrice = <PriceFlipCard x={1196} y={420} before={{label: '原价一个月', value: '25'}} after={{label: '第一个月', value: '0'}} t0={3.1} strike={3.6} flip={4} t1={4.7} />;
export const WindowHookDemo: React.FC = () => (
	<Green>
		<WindowHook {...HOOK} flat={2.1} shrink={4.7} star={6.4} window={<Page still={A} />}>
			{HookPrice}
		</WindowHook>
	</Green>
);

const TAPS = [11.2, 11.55, 11.9, 12.25];
const EPISODE: Episode = {
	total: 17,
	hook: {...HOOK, flat: 2.1, shrink: 4.7, shot: {at: 0, end: 8, cam: [[0, 1280, 684, 1]], segs: [{at: 0, dur: 9, still: A}]}},
	chapters: [{in: 7.2, n: 3, label: '第 3 步', title: '人数减到 1 个'}],
	shots: [
		{at: 8.05, end: 13.6, cam: [[0, 1280, 684, 1], [9.9, 1180, 690, 2.2]], segs: [{at: 8.05, dur: 4.25, still: A}, {at: 12.3, dur: 2.2, still: B}], spots: [{r: QTY, t0: 10.8, t1: 13}], clicks: [{x: 1180, y: 716, times: TAPS}]},
		{at: 13.6, end: 17, wipe: true, cam: [[0, 1980, 780, 2.2]], segs: [{at: 13.6, dur: 4, still: B}], spots: [{r: SUM, t0: 14.6, t1: 99}]},
	],
	captions: [
		{text: '新用户第一个月 {0 元}', start: 0.3, end: 2.4},
		{text: '原价一个月 {25 美金}', start: 2.4, end: 4.8},
		{text: '一共 4 步，跟着点就行', start: 4.8, end: 7.2},
		{text: '人数默认是 {5 个}', start: 9.6, end: 11},
		{text: '点减号，减到 {1 个}', start: 11, end: 13.4},
		{text: '今日应付变成 {0}，这就对了', start: 13.9, end: 16.8},
	],
};
export const ForestEpisodeDemo: React.FC = () => {
	useLibraryFonts();
	return (
		<ForestEpisode data={EPISODE} hookExtra={HookPrice}>
			<CountDownCard x={1352} y={286} title="人数" from={5} taps={TAPS} t0={10.9} t1={13.5} />
			<CheckStamp x={1570} y={505} t0={15.1} />
		</ForestEpisode>
	);
};

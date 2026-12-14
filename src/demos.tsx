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

import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {lerp, smoother} from '../../lib/anim';
import {ForestGround, StillGrain} from '../../backgrounds/ForestGround/ForestGround';
import {BoldCaptions} from '../../captions/BoldCaptions/BoldCaptions';
import {SLASH_CARD, SlashChapterCard} from '../../chapter-cards/SlashChapterCard/SlashChapterCard';
import {WindowHook} from '../../openers/WindowHook/WindowHook';
import {contentOf, GreenWindow} from '../../screen/GreenWindow/GreenWindow';
import {Cam, ClickCursor, Mask, Seg, Spot, SpotRec, SPOT_VIEW, View} from '../../screen/SpotRec/SpotRec';
import {SlashWipe} from '../../transitions/SlashWipe/SlashWipe';

// 整期模板：墨绿风格的录屏教程。换一份数据就是新的一期。
// 顺序：片头（WindowHook）→ 每章一张斜框章节卡 → 绿色窗口里放录屏 → 底部字幕。
// 数据里所有时间都是成片的秒数；配音做好、有了逐字时间，直接照着填。
// 出自 20261225「ChatGPT Team 免费领一个月」期的 Main.tsx。

export type EpisodeShot = {
	at: number; // 成片第几秒开始
	end: number;
	cam: Cam[];
	segs: Seg[];
	spots?: Spot[];
	masks?: Mask[];
	ff?: [number, number][];
	clicks?: {x: number; y: number; times: number[]}[];
	wipe?: boolean; // 用斜框转场从上一个镜头揭进来（隔了很久、换了页面才用；平时直接切）
};
export type Episode = {
	total: number;
	hook: Omit<React.ComponentProps<typeof WindowHook>, 'window' | 'children' | 'view'> & {shot: EpisodeShot};
	chapters: {in: number; n: number | 'done'; label: string; title: string}[]; // in = 章节卡开始扫进来
	shots: EpisodeShot[];
	captions: React.ComponentProps<typeof BoldCaptions>['caps'];
};

const Shot: React.FC<{s: EpisodeShot; view: View}> = ({s, view}) => <SpotRec cam={s.cam} segs={s.segs} spots={s.spots} masks={s.masks} ff={s.ff} view={view} />;

export const ForestEpisode: React.FC<{
	data: Episode;
	view?: View;
	hookExtra?: React.ReactNode; // 片头窗口铺满时盖的卡片（PriceFlipCard …）
	children?: React.ReactNode; // 讲解卡、数字卡、打字条、对勾……盖在窗口上、章节卡下
}> = ({data, view = SPOT_VIEW, hookExtra, children}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps, area = contentOf(), X = 0.75;
	const cut = (i: number) => data.chapters[i].in + SLASH_CARD.cut;
	const ci = data.chapters.filter((_, i) => t >= cut(i)).length - 1, ch = data.chapters[ci];
	const start = ch ? cut(ci) : 0, stop = data.chapters[ci + 1] ? cut(ci + 1) : data.total;
	const si = data.shots.filter((s) => t >= s.at).length - 1, s = data.shots[si], prev = data.shots[si - 1];
	const u = ch ? smoother((t - ch.in - SLASH_CARD.hold + 0.1) / 1.1) : 1; // 斜框扫走时，窗口跟着往前落位
	const {shot, ...hook} = data.hook;
	return (
		<AbsoluteFill>
			<ForestGround steps={data.chapters.map((_, i) => cut(i))} />
			{!ch ? (
				<WindowHook {...hook} view={view} window={<Shot s={shot} view={view} />}>{hookExtra}</WindowHook>
			) : (
				<GreenWindow tag={ch.label} title={ch.title} meter={{i: ci, n: data.chapters.length, k: (t - start) / (stop - start)}} style={u < 1 ? {transform: `translateX(${(1 - u) * 150}px) scale(${lerp(1.05, 1, u)})`} : undefined}>
					{s && (s.wipe && prev && t < s.at + X ? <SlashWipe at={s.at} d={X} w={area.w} h={area.h} from={<Shot s={prev} view={view} />}><Shot s={s} view={view} /></SlashWipe> : <Shot s={s} view={view} />)}
				</GreenWindow>
			)}
			{children}
			{ch && data.shots.flatMap((q, i) => (q.clicks ?? []).map((c, j) => <ClickCursor key={`${i}-${j}`} {...c} cam={q.cam} view={view} />))}
			{data.chapters.map((c, i) => <SlashChapterCard key={i} n={c.n} label={c.label} title={c.title} t0={c.in} />)}
			<BoldCaptions caps={data.captions} />
			<StillGrain />
		</AbsoluteFill>
	);
};

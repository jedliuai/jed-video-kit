// PromptPortal 的时间表（纯 TS，不含 React）：画面和音效共用这一份，改一处两边同步。
// 基准节奏照「04 只想写棵圣诞树」开头逐帧量出来；打字时长按字数自动伸缩，后面的环节整体顺延。

export type PromptPortalOptions = {
	/** 输入框里打的字，一行一个元素（建议 1–2 行，每行 ≤ 24 字） */
	lines: string[];
	/** 手动指定输入法上屏的分块（含 '\n'）；不填就自动：中文两字一块、英文数字逐键、标点单独 */
	chunks?: string[];
	/** 打字时长（秒）；不填按字数算 */
	typeDuration?: number;
};

export type Key = [number, number, number]; // [秒, x, y]（屏幕坐标）

const BASE = {
	pillClick: 0.32, popIn: 0.34, subClick: 0.68, listIn: 0.7, astraClick: 1.48, listOut: 1.56, knobDown: 1.93, dragEnd: 2.7,
	popOut: 2.96, zoomIn: 3.05, type0: 3.5, type1: 6.05, zoomOut: 6.18, send: 6.86, status2: 7.5, thinkZoom: 7.82, glint: 8.28,
	portal: 8.7, bloom: 9.3, end: 9.75,
};
export type Times = typeof BASE;

const isAscii = (c: string) => /[A-Za-z0-9.\-_+/#@ ]/.test(c);
const isPunct = (c: string) => /[，。！？、：；,.!?;:]/.test(c);

export const autoChunks = (lines: string[]) => {
	const out: string[] = [];
	lines.forEach((line, li) => {
		if (li > 0) out.push('\n');
		let run = '';
		const flush = () => {
			for (let i = 0; i < run.length; ) {
				const left = run.length - i;
				const n = left === 3 ? 3 : Math.min(2, left);
				out.push(run.slice(i, i + n));
				i += n;
			}
			run = '';
		};
		for (const c of line) {
			if (isPunct(c) || isAscii(c)) {
				flush();
				out.push(c);
			} else run += c;
		}
		flush();
	});
	return out;
};

/** 估算一行在 fontSize 下的宽度（中文 1em，英文数字约 0.58em） */
export const textWidth = (s: string, fs: number) => [...s].reduce((a, c) => a + (isAscii(c) ? 0.58 : 1), 0) * fs;

const rng = (seed: number) => () => {
	seed |= 0;
	seed = (seed + 0x6d2b79f5) | 0;
	let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
	return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
};

export const makeTimeline = (o: PromptPortalOptions) => {
	const chunks = o.chunks ?? autoChunks(o.lines);
	const nChars = o.lines.join('').length;
	const typeDur = o.typeDuration ?? Math.min(4.5, Math.max(1.2, nChars * 0.064));
	const shift = typeDur - (BASE.type1 - BASE.type0);
	const T = {...BASE} as Times;
	(Object.keys(BASE) as (keyof Times)[]).forEach((k) => {
		if (BASE[k] > BASE.type0) T[k] = BASE[k] + shift;
	});

	// 输入法上屏时间：按块的「重量」分配，标点和换行多停一下
	const w = chunks.map((c) => (c === '\n' ? 1.6 : isPunct(c) ? 1.5 : isAscii(c) ? 0.55 : 0.9 + 0.25 * c.length));
	const sum = w.reduce((a, b) => a + b, 0);
	const r = rng(7);
	let acc = 0;
	const typing = chunks.map((c, i) => {
		const at = T.type0 + ((acc + w[i] * (0.35 + 0.3 * r())) / sum) * (T.type1 - T.type0);
		acc += w[i];
		return {c, at};
	});

	// 光标路径（屏幕坐标）。选模型阶段镜头不动，屏幕坐标 = 页面坐标
	const cursor: Key[] = [
		[0, 1188, 985], [0.06, 1188, 985], [0.3, 1372, 936],
		[0.42, 1372, 936], [0.64, 1262, 716],
		[0.76, 1262, 716], [1.04, 1196, 446],
		[1.12, 1196, 446], [1.42, 1160, 162],
		[1.6, 1160, 162], [1.9, 1086, 804],
		[1.96, 1086, 804], [2.7, 1488, 804],
		[2.8, 1488, 804], [3.02, 1612, 732],
		[3.1, 1612, 732], [3.6, 1692, 140],
		[T.zoomOut, 1692, 140], [T.zoomOut + 0.58, 1730, 934],
		[T.send + 0.12, 1730, 934], [T.send + 0.84, 1770, 1000],
	];

	// 音效事件（audio/ui_sfx.py 读这个）
	const sfx: {t: number; kind: string; gain?: number; dur?: number}[] = [
		{t: T.pillClick, kind: 'click'}, {t: T.popIn + 0.02, kind: 'pop'}, {t: T.subClick, kind: 'click'}, {t: T.astraClick, kind: 'click'},
		{t: T.knobDown, kind: 'grab'}, {t: T.dragEnd + 0.02, kind: 'release'}, {t: T.dragEnd - 0.12, kind: 'sparkle'},
		{t: T.zoomIn - 0.02, kind: 'zoom_in'}, {t: T.zoomOut, kind: 'zoom_out'},
		{t: T.send, kind: 'send'}, {t: T.glint, kind: 'glint'}, {t: T.portal, kind: 'riser', dur: T.end - T.portal + 0.05}, {t: T.end - 0.03, kind: 'bloom'},
	];
	// 滑块档位：lv = 1 + 3·easeInOut，越过 1.5 / 2.5 / 3.5 时咔一下
	const eio = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
	const d0 = T.knobDown + 0.03;
	let prev = 1;
	for (let i = 1; i <= 400; i++) {
		const lv = 1 + 3 * eio(i / 400);
		for (const th of [1.5, 2.5, 3.5]) if (prev < th && th <= lv) sfx.push({t: d0 + (T.dragEnd - d0) * (i / 400), kind: 'detent'});
		prev = lv;
	}
	typing.forEach((s) => {
		if (s.c === '\n') return;
		sfx.push({t: s.at, kind: 'key'});
		if (s.c.length >= 2) sfx.push({t: s.at - 0.07, kind: 'key', gain: -4});
	});
	sfx.sort((a, b) => a.t - b.t);

	return {T, chunks, typing, cursor, sfx, duration: T.end};
};

import {useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// 素材库自带字体（都是 SIL OFL 开源字体，在 public/fonts/）。渲染前等字体就绪，避免首帧用回退字体。
export const SERIF = '"Noto Serif SC", "Songti SC", serif';
export const SANS = '"Noto Sans SC", "Microsoft YaHei", sans-serif';
export const MONO = '"Cascadia Mono", Consolas, monospace';
/** Windows 系统界面字体（仿 ChatGPT / Codex 界面时用，不需要加载） */
export const UI_FONT = '"Segoe UI Variable Text", "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif';

let started = false;
export const useLibraryFonts = () => {
	const [h] = useState(() => (started || typeof document === 'undefined' ? null : delayRender('fonts')));
	if (h !== null && !started) {
		started = true;
		const defs: [string, string, string][] = [
			['Noto Serif SC', 'fonts/NotoSerifSC-VF.ttf', '200 900'],
			['Noto Sans SC', 'fonts/NotoSansSC-VF.ttf', '100 900'],
			['Cascadia Mono', 'fonts/CascadiaMono.ttf', '200 700'],
		];
		Promise.all(defs.map(([n, u, w]) => new FontFace(n, `url(${staticFile(u)})`, {weight: w}).load()))
			.then((fs) => {
				fs.forEach((ff) => (document as any).fonts.add(ff));
				continueRender(h);
			})
			.catch(() => continueRender(h));
	}
};

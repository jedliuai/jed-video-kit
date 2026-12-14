// 从 PromptPortal 的时间表导出音效事件 JSON，给 audio/ui_sfx.py 用。画面和音效共用同一份时间表，不用手抄时间。
// 用法：node scripts/export-sfx-events.mjs props.json > events.json
//   props.json 至少含 {"lines": ["第一行", "第二行"]}，可选 chunks / typeDuration / whiteOut
import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const props = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const out = await build({
	entryPoints: [path.join(root, 'src/ai-ui/PromptPortal/timeline.ts')],
	bundle: true, write: false, format: 'esm', platform: 'node',
});
const mod = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const tl = mod.makeTimeline(props);
process.stdout.write(JSON.stringify({duration: tl.duration + (props.whiteOut ?? 0), events: tl.sfx}, null, 1));

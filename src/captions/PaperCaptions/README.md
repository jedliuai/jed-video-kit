# PaperCaptions · 宋体字幕（奶油纸风格）

**出处**：jed-explainer-video 模板 / 20261202 ChatGPT 教程期

![预览](../../../docs/previews/PaperCaptions.gif)

## 是什么
深墨圆角底条 + 陶土橙错位投影，宋体逐字升起；关键词变橙，手绘下划线随念到它时画出来。

## 参数
- 简单用法：`captionsFrom([{text: '一句话让 {GPT-6.3} 做圣诞树', start: 0.5, end: 2.6}])`，花括号里是关键词，逐字时间自动均分。
- 进阶：直接喂 `CaptionChunk[]`（`show/hide/chars[{c,t}]/hl`），逐字时间来自 WhisperX 对齐。
- `y` 字幕纵向位置（默认 912），`fontSize` 默认 58。

## 注意
- 规则 M4：一条 ≤ 18 字，按意群断行，不在词中间断。

演示：`npx remotion studio` → 左侧 `captions/PaperCaptions`；代码在 `src/demos.tsx`。

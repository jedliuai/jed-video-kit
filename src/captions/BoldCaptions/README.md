# BoldCaptions · 粗黑体字幕

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/BoldCaptions.gif)

## 是什么
粗黑体直接写在深绿底上，不加底条；关键词变金色，一条粗下划线划过去。整句一起出。

## 参数
`caps`：`[{text: '点减号，减到 {1 个}', start, end}]`，花括号里是关键词，一条最多一处；`y` 默认 962（GreenWindow 正下方）；`size` 默认 60；`box` 压在浅色画面上时给个底色。

## 注意
- 一条 ≤ 18 字，按意群断行。
- 要逐字升起的宋体字幕，用 PaperCaptions。

演示：`npx remotion studio` → 左侧 `captions/BoldCaptions`；代码在 `src/demos.tsx`。

# GlitchText · 错位大标题

**出处**：20261204 抖音 CLI 和 skill 期

![预览](../../../docs/previews/GlitchText.gif)

## 是什么
白色超粗黑体大字，青/红错位残影，入场时横向切片抖动一下再稳住。章节标题、钩子大字都能用。

## 参数
`text` 文字；`t0` 入场秒数；`size` 字号；`split` 切片条数；`seed` 抖动随机种子。

## 注意
- 字数 ≤ 7 最好看；暗底上用。

演示：`npx remotion studio` → 左侧 `text/GlitchText`；代码在 `src/demos.tsx`。

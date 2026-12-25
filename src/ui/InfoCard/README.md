# InfoCard · 讲解卡

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/InfoCard.gif)

## 是什么
封面排版的缩小版：小方块 + 粗黑标题 + 粗横线，沿斜线展开。口播说到哪一条，卡片才长出哪一行。

## 参数
`x`、`y`、`title`、`rows`（`[{text, t0}]`，`t0` = 说到这一条的时间）、`t0`、`t1`；`mark`：`'dot'` 菱形小点或 `'num'` 数字；`veil` 从第几秒把后面的页面压淡，`veilBox` 压哪一块。

## 注意
- 每条 ≤ 12 字，最多 4 条。
- 放在页面空白处；盖住正在讲的地方就换位置，或者用 `veil` 压淡。

演示：`npx remotion studio` → 左侧 `ui/InfoCard`；代码在 `src/demos.tsx`。

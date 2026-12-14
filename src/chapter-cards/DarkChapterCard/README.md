# DarkChapterCard · 抖音暗场章节卡

**出处**：20261204 抖音 CLI 和 skill 期（已去掉对那期功能卡的依赖）

![预览](../../../docs/previews/DarkChapterCard.gif)

## 是什么
约 2.3 秒：故障擦除进场 → 巨大描边编号 → 错位大标题 → 一句说明 → 分段进度条（当前段红色发光）→ 右侧插槽放任意东西 → 放大淡出。

## 参数
`n`（0 = READY 序章）、`total`、`title`（2–7 字）、`desc`、`dur`、`right`（右侧插槽，推荐配同文件导出的 `GlassCard`）、`wipe`。

## 注意
- 配音效：进场 `impact`。

演示：`npx remotion studio` → 左侧 `chapter-cards/DarkChapterCard`；代码在 `src/demos.tsx`。

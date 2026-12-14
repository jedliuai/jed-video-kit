# DarkStage / Grain · 暗场背景与颗粒

**出处**：20261204 抖音 CLI 和 skill 期

![预览](../../../docs/previews/DarkStage.gif)

## 是什么
DarkStage：近黑底 + 缓慢漂移的青、红光团 + 点阵，整片垫底。Grain：胶片颗粒 + 暗角，盖在最上层。

## 参数
`DarkStage` 的 `glow` 调光团亮度（章节卡用 1.3）；`Grain` 的 `opacity`（默认 0.06）、`vignette`。

## 注意
- Grain 需要 `public/grain.png`（已带）。

演示：`npx remotion studio` → 左侧 `backgrounds/DarkStage`；代码在 `src/demos.tsx`。

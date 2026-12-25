# Rise / RollNumber · 升起的大字与数字滚轮

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/RiseText.gif)

## 是什么
Rise：大字一个个从下沿升起来，不淡入。RollNumber：到点就滚到下一个数，落位时轻轻过冲一下。

## 参数
`Rise`：`text`、`t0`、`step` 每个字隔多久、`d` 单个字多久。`RollNumber`：`vals` 和 `times` 一一对应（`times[0]` 写 -9 表示一开始就在）、`size`、`width`、`align`。

## 注意
- 字号、颜色跟着外层走。
- 关键数字要当场变：口播说到「变成 0」，画面上正好滚到 0。

演示：`npx remotion studio` → 左侧 `text/RiseText`；代码在 `src/demos.tsx`。

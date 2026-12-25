# PriceFlipCard / CountDownCard · 数字卡

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/NumberCards.gif)

## 是什么
PriceFlipCard：旧价出现 → 金线划掉 → 数字滚成新价，标签跟着换。CountDownCard：每点一次，数字减一、小人走一个，减到最后变绿。

## 参数
`PriceFlipCard`：`before` / `after`（`{label, value}`）、`unit` 货币、`t0` 出现、`strike` 划掉、`flip` 翻价、`t1` 消失。
`CountDownCard`：`title`、`unit`、`from` 从几开始、`taps` 每次减一的秒数、`t0`、`t1`。

## 注意
- `taps` 照录屏里真实的点击时间填，和 ClickCursor 用同一组。
- 价格要写清楚币种，和页面上一致。

演示：`npx remotion studio` → 左侧 `ui/NumberCards`；代码在 `src/demos.tsx`。

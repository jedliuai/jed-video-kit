# SlashChapterCard · 斜框章节卡

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/SlashChapterCard.gif)

## 是什么
一整块深绿斜框从右边扫进来盖满，大字从下沿升起，停一下，再往左扫走，露出下一幕。约 3 秒。卡片不带底，直接盖在正片上。

## 参数
`n` 背景里的巨大数字（`'done'` = 一个大勾）；`label` 小字；`title` 大字（2–8 个字）；`t0` 开始的秒数；`hold` 第几秒开始扫走；`d` 扫一次多久；`titleSize`。

`SLASH_CARD` 是默认节奏：`cut`（0.85 秒）时已经盖满，**在这一刻换下面的画面**，观众看不到切。

## 注意
- 口播在这里停一下，一张卡大约多出半秒。扫得慢、头尾都柔，是杰德的偏好。
- 音效：扫进、扫走各一个 `whoosh`。

演示：`npx remotion studio` → 左侧 `chapter-cards/SlashChapterCard`；代码在 `src/demos.tsx`。

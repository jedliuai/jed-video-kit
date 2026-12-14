# PaperChapterCard · 奶油纸章节卡

**出处**：jed-explainer-video 模板 / 20261202 ChatGPT 教程期

![预览](../../../docs/previews/PaperChapterCard.gif)

## 是什么
2.2 秒章节卡：手绘图标逐笔画出、大号编号、宋体标题、底部进度点。口播在这里停一下。

## 参数
`t` 当前秒数（Sequence 内，传 `useCurrentFrame()/fps`）；`n` 第几章；`total`；`title`；`icon`（power / chat / disk / agents / install / coin / card / phone / film / docs）；`series` 系列名；`unit`「招 / 步 / 章」。

## 注意
- 想加新图标：在文件里的 `ChapIcon` 加一个分支，画法从 HandDrawn 里找。

演示：`npx remotion studio` → 左侧 `chapter-cards/PaperChapterCard`；代码在 `src/demos.tsx`。

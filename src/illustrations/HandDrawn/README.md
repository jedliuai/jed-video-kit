# HandDrawn · 手绘插画件

**出处**：jed-explainer-video 模板（各期讲解卡、章节卡、钩子都在用）

![预览](../../../docs/previews/HandDrawn.gif)

## 是什么
粗黑圆头线逐笔画出 + 错位色块 + `Wobble` 轻微抖动滤镜。现成的有：Browser、Laptop、Phone、Doc、Book、Coin、Card、Key、Moon、Bubble、Hook、Arrow、Cross/Cross2、Stamp（盖章）、Person，以及底层的 `Ink`（任意 path 逐笔画）、`T`（文字）、`Pop`（弹出）、`R`/`CIRCLE`（路径工具）。

## 参数
每个件都有 `p`（0→1 画出进度），位置参数各自不同，看文件里的类型。整组放在 `<svg viewBox="0 0 1920 1080">` 里，外面包 `<Wobble id="唯一id">`。

## 注意
- 奶油纸风格专用；配色从 `themes/paper.ts` 取。
- 更多画法（文件夹、笔记本、机械臂、条形图、拼图、黑洞……）在 `html-engines/fable/engine-reference/art.js`，是 Canvas 写法，照着改成 SVG 即可。

演示：`npx remotion studio` → 左侧 `illustrations/HandDrawn`；代码在 `src/demos.tsx`。

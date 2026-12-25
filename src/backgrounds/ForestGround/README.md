# ForestGround / StillGrain · 墨绿底

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/ForestGround.gif)

## 是什么
ForestGround：深绿底 + 左上一束光 + 右边两层斜框 + 左下小三角 + 细方格，整片垫底。斜框一直极慢地漂；每进一章往前推一截。StillGrain：一层不动的细颗粒，盖在最上层，大块纯色不会显得塑料。

## 参数
`ForestGround` 的 `steps`：每一章开始的秒数；`StillGrain` 的 `opacity`（默认 0.12）。

## 注意
- 颜色全在 `themes/forest.ts`。斜框的角度在 `lib/slash.ts`，转场、章节卡、讲解卡都用它，别单独改一处。
- StillGrain 需要 `public/grain.png`（已带）。

演示：`npx remotion studio` → 左侧 `backgrounds/ForestGround`；代码在 `src/demos.tsx`。

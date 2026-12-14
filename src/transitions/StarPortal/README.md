# StarPortal · 星光光门转场

**出处**：20261214 圣诞树期（从 PromptPortal 拆出来，单独可用）

![预览](../../../docs/previews/StarPortal.gif)

## 是什么
一颗金色星光亮起 → 张开成圆形光门，里面是加速的星流穿梭 → 中心星越来越亮 → 白闪 →（可选）退白露出下一个镜头。适合「点了之后，见证结果」的那一下。

## 参数
| 参数 | 说明 |
|---|---|
| `start` | 星光出现的秒数（Sequence 内） |
| `cx` / `cy` | 光门中心，对准下一镜头开头的亮点最顺 |
| `timing` | `{portal, bloom, end}` 相对 start 的秒数，默认 0.42 / 1.02 / 1.47 |
| `whiteOut` | 全白后退白秒数，0 = 停在白 |
另导出 `WarpCanvas`（光门里的星流 canvas）和 `Glint`（四芒星光）可单独用。

## 注意
- 叠在最上层；`start + timing.end` 那一刻画面全白，在这一刻切下一个镜头（把下一镜头放组件下面）。
- 音效：events 里放 `glint`（start）、`riser`（start+portal，dur=end-portal）、`bloom`（start+end）。

演示：`npx remotion studio` → 左侧 `transitions/StarPortal`；代码在 `src/demos.tsx`。

# GlitchWipe / Punch · 抖音故障擦除与冲击

**出处**：20261204 抖音 CLI 和 skill 期

![预览](../../../docs/previews/GlitchWipe.gif)

## 是什么
GlitchWipe：抖音青/红/白横带从左擦入再从右擦出，中间一帧白闪，盖住硬切。Punch：切点后画面从 1.07 倍缩回 1，带一点冲击感。

## 参数
| 组件 | 参数 |
|---|---|
| `GlitchWipe` | `at` 切点秒数；`d` 半程时长（默认 0.28）；`seed` 换一个就换一种横带排列 |
| `Punch` | `at` 切点；`amount` 放大量（默认 0.07）；包住切点后的镜头 |

## 注意
- 适合暗场、快节奏；奶油纸风格的片子别用（会很突兀）。
- 音效配 `impact` 或 `whoosh`。

演示：`npx remotion studio` → 左侧 `transitions/GlitchWipe`；代码在 `src/demos.tsx`。

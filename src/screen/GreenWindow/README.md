# GreenWindow · 封面同款绿色窗口

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/GreenWindow.gif)

## 是什么
深绿标题栏、三个白点、圆角大窗口，和封面左下角那种窗口是同一个画法。标题栏右边是全片进度，一章一格。

## 参数
| 参数 | 说明 |
|---|---|
| `title` / `tag` | 标题；前面的金色小字（第 3 步） |
| `meter` | `{i, n, k}`：现在第 i 段（从 0 数）、共 n 段、这一段走了多少（0–1） |
| `box` | 位置，默认 `GREEN_WINDOW`（1610×916，下面留一行字幕） |
| `head` | 标题栏高，默认 56 |

`contentOf(box)` 算出内容区（去掉标题栏）在画面里的位置，转场、压淡、光标都用得上。

## 注意
- 录屏大多是白底，放在深绿上最亮；底色别换成浅色，窗口会浮不起来。

演示：`npx remotion studio` → 左侧 `screen/GreenWindow`；代码在 `src/demos.tsx`。

# WindowHook · 立窗片头

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/WindowHook.gif)

## 是什么
教程片头，一个窗口演完三件事：左边大标题、右边斜立着的真实录屏 → 窗口转正铺满，讲重点 → 缩成其中一张步骤卡，其它几张升上来，变成「一共几步」的总览。中间没有硬切。

## 参数
| 参数 | 说明 |
|---|---|
| `top` / `big` / `sub` | 三行字；`big` 是 `[金色部分, 其余]` |
| `window` | 窗口里的内容，通常是 `<SpotRec/>` |
| `steps` | 3–5 步：`{name, still, cam}`，缩略图直接从截图里取一块 |
| `flat` / `shrink` | 窗口开始转正、开始缩小的秒数 |
| `land` | 窗口缩进第几张卡（从 0 数，默认 1） |
| `heading` | 总览上面那句话 |
| `doneLast` / `star` | 最后一张打勾；右上角弹一颗星（提醒收藏） |
| `children` | 窗口铺满时盖的卡片，比如 PriceFlipCard |

## 注意
- `land` 那一步的缩略图要和缩小前窗口里的画面一样，缩进去才接得上。
- 前 5 秒别长时间静止：标题、窗口、价格卡一样接一样来。

演示：`npx remotion studio` → 左侧 `openers/WindowHook`；代码在 `src/demos.tsx`。

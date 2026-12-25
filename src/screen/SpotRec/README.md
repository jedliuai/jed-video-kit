# SpotRec / ClickCursor / LiftOut · 聚光录屏

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/SpotRec.gif)
![预览](../../../docs/previews/LiftOut.gif)

## 是什么
讲录屏的一整套，坐标全部写**源录屏的像素**，镜头怎么推都跟得住：
- **SpotRec**（放在 GreenWindow 里）：推镜、聚光框、打码、快进标。讲到哪里，周围就退成很淡的灰绿，那一块留白，金边沿着框走一圈。
- **ClickCursor**（放在窗口外层）：金色大光标提前 0.6 秒飞进来停住，点一次按一下、荡两圈。
- **LiftOut**（放在窗口外层）：把角落里的一小条界面拎到窗口中间放大，周围压淡。

## 参数
| SpotRec | 说明 |
|---|---|
| `cam` | 镜头 `[[秒, 中心x, 中心y, 倍数], …]`，到点后 0.95 秒慢起慢停推过去；倍数 1 = 铺满窗口宽 |
| `segs` | 素材段：`{at, dur, still}` 放截图，或 `{at, dur, file, src, rate}` 放录屏 |
| `spots` | 聚光框 `{r, t0, t1, link, fade}`；`link` = 从上一个框滑过来 |
| `masks` | 打码 `{r, t0, t1, color}`，盖一块和底色一样的颜色 |
| `ff` | 快进标 `[[起, 止], …]`，右下角出「等待已快进」 |
| `view` | 源录屏尺寸、裁掉的任务栏高度、窗口位置；默认 2560×1440、裁 72 px |

`ClickCursor`：`x`、`y`、`times`（每次点击的秒数）、`cam`（和 SpotRec 传同一份）。
`LiftOut`：`r` 原位置、`cam` 当时的镜头 `[x, y, 倍数]`、`t0`、`t1`、`width` 放大后多宽；`children` 里照原样重画那一条，或者给 `still` 直接放大截图。

## 注意
- SpotRec 和 ClickCursor 要放在同一个 Sequence 里，时间才对得上。
- **静止的画面用 `still` 截图**，不逐帧解录屏，渲染快很多。
- 快进段里只要有滚动，就别直接快进：滚动会被压成一帧，画面弹一下。把滚动前后接成一张长截图（`tall` 写多出来的高度），让镜头自己移下去。
- 马上换页的框给 `fade: 0`，不然框会留在新页面上一瞬间。
- 打码先看地址栏：订单编号、个人编号常常在网址里。
- LiftOut 用截图放大 2 倍以上会糊，重画最清楚。

演示：`npx remotion studio` → 左侧 `screen/SpotRec、screen/LiftOut`；代码在 `src/demos.tsx`。

# ForestEpisode · 墨绿风格整期模板

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/ForestEpisode.gif)

## 是什么
把墨绿风格的组件串成一期录屏教程：片头 → 每章一张斜框章节卡 → 绿色窗口放录屏 → 底部字幕。换一份数据就是新的一期。

## 参数
`data` 里所有时间都是**成片的秒数**：

| 字段 | 说明 |
|---|---|
| `total` | 全片多长 |
| `hook` | 片头，参数同 WindowHook，另加 `shot`（窗口里放的镜头） |
| `chapters` | `{in, n, label, title}`，`in` = 章节卡开始扫进来 |
| `shots` | `{at, end, cam, segs, spots, masks, ff, clicks, wipe}`，参数同 SpotRec |
| `captions` | 同 BoldCaptions |

`hookExtra` 放片头里的卡片；`children` 放讲解卡、数字卡、打字条、对勾。`view` 换录屏尺寸。

## 注意
- 顺序：先配音，拿到逐字时间，再填数据。镜头跟着口播走，别反过来。
- 每一章的第一个镜头从 `in + 0.85` 秒开始，那时章节卡正好盖满。
- 声音这里不管，另外合成。

演示：`npx remotion studio` → 左侧 `templates/ForestEpisode`；代码在 `src/demos.tsx`。

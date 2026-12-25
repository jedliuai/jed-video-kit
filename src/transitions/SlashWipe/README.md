# SlashWipe · 斜框转场

**出处**：20261225 ChatGPT Team 免费领一个月期

![预览](../../../docs/previews/SlashWipe.gif)

## 是什么
新画面沿着封面那条斜线从右往左揭开，旧画面同时往左让 150 px，边上一道绿、一道金。

## 参数
`at` 开始的秒数；`from` 旧画面；`children` 新画面；`d` 时长（默认 0.75）；`w` / `h` 默认整张画面，放在窗口里就传内容区的宽高（1610×860）；`push` 让开多少。

## 注意
- 0.75 秒是试出来的，0.5 秒太急。
- 隔了很久、换了页面才用；同一页里直接切或推镜。
- 音效配很轻的 `whoosh`。

演示：`npx remotion studio` → 左侧 `transitions/SlashWipe`；代码在 `src/demos.tsx`。

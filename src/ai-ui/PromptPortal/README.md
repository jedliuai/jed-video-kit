# PromptPortal · AI 输入界面开头

**出处**：20261214 圣诞树期开头（杰德：太帅了）

![预览](../../../docs/previews/PromptPortal.gif)

## 是什么
代码重绘的 ChatGPT/Codex 暗色输入界面：点模型药丸 → 弹出推理强度 → 展开模型列表选 GPT-6.3 Astra → 滑块拉到 Ultra（滑条变星河）→ 镜头推近打字（输入法分块上屏）→ 拉远点发送 → 气泡飞到右上、「正在创建聊天 → 正在思考」→ 推近「正在思考」→ 星光 → 光门穿梭 → 白闪 → 露出成品。

## 参数
| 参数 | 说明 |
|---|---|
| `lines` | 输入框里的字，一行一个，建议 1–2 行、每行 ≤ 24 字（**必填**） |
| `chunks` | 手动指定输入法分块；不填自动（中文两字一块、英文逐键、标点单独） |
| `typeDuration` | 打字秒数；不填按字数算（约 0.064 秒/字，1.2–4.5 秒），后面环节自动顺延 |
| `modelFrom` / `modelTo` / `models` / `levels` | 模型名与推理档位，默认 GPT-6.2 Sol → GPT-6.3 Astra，轻度…Ultra |
| `heading` `envLabel` `approvalLabel` `placeholder` `statusCreating` `statusThinking` `footer` | 界面上的各处文案 |
| `portalX` / `portalY` | 光门中心，**对准成品第一帧的亮点**（圣诞树期是树顶星星 960,450） |
| `whiteOut` | 白闪后退白的秒数；>0 时白色退去露出 `children`（成品截图/视频）；0 = 停在全白，交给 FFmpeg 接 |
| `children` | 白闪后露出的成品画面 |

## 注意
- 时长随字数变：用 `promptPortalDuration(props)` 算（Root 里 `calculateMetadata` 已经这么用）。
- 音效：`node scripts/export-sfx-events.mjs props.json > events.json` → `python audio/ui_sfx.py events.json sfx.wav`，画面和音效共用 `timeline.ts`，改时间不用两边对。
- 接成品：`bash scripts/concat-white-fade.sh intro.mp4 成品.mp4 sfx.wav 输出.mp4`（成品从白里淡入、原声延后到开头结束）。
- 4K：`npx remotion render src/index.ts PromptPortal out/x.mp4 --scale=2`，文字是矢量，很锐。
- 界面是代码重绘的演示，发布时 AI 内容声明里说明一下；不要写「官方」。

演示：`npx remotion studio` → 左侧 `ai-ui/PromptPortal`；代码在 `src/demos.tsx`。

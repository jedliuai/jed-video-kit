# 杰德Jed · 代码视频素材库

杰德Jed 的视频全部用代码剪（Remotion + FFmpeg + Python），不用剪映。这里收的是各期里**效果最好、可以直接复用**的片段：开头、转场、字幕、章节卡、录屏窗口、背景、插画件、音效合成。做新视频时先来这里翻，能拿来用的就别再从零造。

每个组件都已经**参数化**（文字、时间、颜色都能改），有自己的说明（README）和一个演示，在 Remotion Studio 里按分类列出来。

## 快速开始

```bash
npm install
npx remotion studio          # 打开后左侧按分类看所有演示，右侧可以直接改参数
npx remotion render src/index.ts PromptPortal out/PromptPortal.mp4 --scale=2   # 渲 4K
bash scripts/render-previews.sh   # 重新生成 docs/previews 里的预览 GIF
```

> `remotion.config.ts` 里写死了本机 Chrome 路径（`C:/Program Files/Google/Chrome/...`），换电脑先改这一行。

## 目录

| 分类 | 组件 | 一句话 | 出处 |
|---|---|---|---|
| **templates** 整期模板 | [ForestEpisode](src/templates/ForestEpisode/) | 墨绿风格的录屏教程，换一份数据就是新的一期 | 20261225 ChatGPT Team |
| **openers** 片头 | [WindowHook](src/openers/WindowHook/) | 大标题 + 斜立着的录屏窗口 → 转正讲重点 → 缩成「一共几步」的总览 | 20261225 ChatGPT Team |
| **ai-ui** AI 界面 | [PromptPortal](src/ai-ui/PromptPortal/) | 代码重绘的 ChatGPT 界面：选模型 → 拉到 Ultra → 打字 → 发送 → 光门穿梭 → 白闪出成品 | 20261214 圣诞树网站 |
| **transitions** 转场 | [StarPortal](src/transitions/StarPortal/) | 金色星光 → 圆形光门星流穿梭 → 白闪 | 20261214 圣诞树网站 |
| | [GlitchWipe / Punch](src/transitions/GlitchWipe/) | 抖音青红横带擦除 + 切点冲击缩放 | 20261204 抖音 CLI |
| | [SlashWipe](src/transitions/SlashWipe/) | 沿着封面那条斜线揭开新画面，绿边加一道金线 | 20261225 ChatGPT Team |
| **text** 文字 | [GlitchText](src/text/GlitchText/) | 青红错位的超粗大标题 | 20261204 抖音 CLI |
| | [Rise / RollNumber](src/text/RiseText/) | 大字从下沿升起；数字滚轮 | 20261225 ChatGPT Team |
| **ui** 小部件 | [Chip](src/ui/Chip/) | 暗色发光药丸标签 | 20261204 抖音 CLI |
| | [InfoCard](src/ui/InfoCard/) | 封面排版的讲解卡，说到哪条长出哪条 | 20261225 ChatGPT Team |
| | [PriceFlipCard / CountDownCard](src/ui/NumberCards/) | 旧价划掉翻成新价；人数一个个减下去 | 20261225 ChatGPT Team |
| | [CheckStamp](src/ui/CheckStamp/) | 盖章式的对勾 | 20261225 ChatGPT Team |
| | [TypeBar](src/ui/TypeBar/) | 大号输入条，演示打网址 | 20261225 ChatGPT Team |
| **backgrounds** 背景 | [DarkStage / Grain](src/backgrounds/DarkStage/) | 暗场漂移光团 + 点阵；胶片颗粒暗角 | 20261204 抖音 CLI |
| | [ForestGround / StillGrain](src/backgrounds/ForestGround/) | 墨绿方格底 + 两层慢慢漂的斜框；细颗粒 | 20261225 ChatGPT Team |
| **screen** 录屏 | [RecWindow / HiBox / HiLine](src/screen/RecWindow/) | 录屏窗口按关键帧推拉，高亮框跟着缩放 | 20261204 抖音 CLI |
| | [GreenWindow](src/screen/GreenWindow/) | 封面同款绿色窗口，标题栏里带全片进度 | 20261225 ChatGPT Team |
| | [SpotRec / ClickCursor / LiftOut](src/screen/SpotRec/) | 推镜 + 聚光框 + 打码；大光标点击；把角落的小字拎出来放大 | 20261225 ChatGPT Team |
| **captions** 字幕 | [PaperCaptions](src/captions/PaperCaptions/) | 宋体字幕、橙色错位投影、关键词手绘下划线 | 20261202 ChatGPT 教程 |
| | [BoldCaptions](src/captions/BoldCaptions/) | 粗黑体字幕，关键词变金色、划粗线 | 20261225 ChatGPT Team |
| **chapter-cards** 章节卡 | [PaperChapterCard](src/chapter-cards/PaperChapterCard/) | 奶油纸手绘章节卡 | 20261202 ChatGPT 教程 |
| | [DarkChapterCard](src/chapter-cards/DarkChapterCard/) | 抖音暗场章节卡，右侧插槽 | 20261204 抖音 CLI |
| | [SlashChapterCard](src/chapter-cards/SlashChapterCard/) | 整块斜框扫进来盖满、再扫走，底下悄悄换画面 | 20261225 ChatGPT Team |
| **illustrations** 插画 | [HandDrawn](src/illustrations/HandDrawn/) | 逐笔画出的手绘图标 15 种 | jed-explainer-video 模板 |
| **audio** 音效 | [ui_sfx.py](audio/ui_sfx.py) | 读事件表合成界面音效（点击、键盘、档位、星光、上升音、钟声） | 20261214 圣诞树网站 |
| **html-engines** HTML 引擎 | [fable](html-engines/fable/STYLE.md) | 「我是 Claude Fable 5.2」那期的 Canvas 转场 / 慢推 / 字幕层 + 整套手绘插画库 | 12 Anthropic 最新大模型 |

### 预览

| | | |
|---|---|---|
| ![](docs/previews/PromptPortal.gif) PromptPortal | ![](docs/previews/StarPortal.gif) StarPortal | ![](docs/previews/GlitchWipe.gif) GlitchWipe |
| ![](docs/previews/GlitchText.gif) GlitchText | ![](docs/previews/Chip.gif) Chip | ![](docs/previews/DarkStage.gif) DarkStage |
| ![](docs/previews/RecWindow.gif) RecWindow | ![](docs/previews/PaperCaptions.gif) PaperCaptions | ![](docs/previews/PaperChapterCard.gif) PaperChapterCard |
| ![](docs/previews/DarkChapterCard.gif) DarkChapterCard | ![](docs/previews/HandDrawn.gif) HandDrawn | |

**墨绿风格**（网页、价格和账号都是演示数据，只用来看效果）

| | | |
|---|---|---|
| ![](docs/previews/ForestEpisode.gif) ForestEpisode | ![](docs/previews/WindowHook.gif) WindowHook | ![](docs/previews/SlashChapterCard.gif) SlashChapterCard |
| ![](docs/previews/SpotRec.gif) SpotRec | ![](docs/previews/LiftOut.gif) LiftOut | ![](docs/previews/SlashWipe.gif) SlashWipe |
| ![](docs/previews/InfoCard.gif) InfoCard | ![](docs/previews/NumberCards.gif) NumberCards | ![](docs/previews/CheckStamp.gif) CheckStamp |
| ![](docs/previews/GreenWindow.gif) GreenWindow | ![](docs/previews/BoldCaptions.gif) BoldCaptions | ![](docs/previews/RiseText.gif) RiseText |
| ![](docs/previews/TypeBar.gif) TypeBar | ![](docs/previews/ForestGround.gif) ForestGround | |

## 三套风格

- **奶油纸**（`themes/paper.ts`）：象牙白底、墨黑、陶土橙强调、宋体、手绘线。讲解、口播用它，是账号的「底子」；录屏教程看下面的墨绿。
- **抖音暗场**（`themes/dark.ts`）：近黑底、青 #25F4EE / 红 #FE2C55、超粗黑体、故障效果。快节奏实测、CLI、工具类。
- **墨绿**（`themes/forest.ts`）：深绿底、方格、斜框、超粗黑体，和视频封面同一套语言；金色只表示「看这里」。录屏大多是白底，放在深绿上最亮，重点也最清楚，所以录屏教程优先用它。整期直接套 [ForestEpisode](src/templates/ForestEpisode/)。
- AI 界面（PromptPortal）另算：照 ChatGPT 暗色界面重绘，只当开头用。

## 怎么拿去用

1. **整个文件夹拷走**：比如把 `src/transitions/StarPortal/` 和它 import 的 `src/lib/`、`src/themes/` 拷进新一期的 Remotion 工程。每个组件只依赖 `lib/` 和 `themes/`（以及同库其他组件，看 import）。
2. **或者直接在这个库里做**：在 `src/` 下新建一期的合成，import 这里的组件。
3. 时间参数都是**本 Sequence 内的秒数**，帧率从 `useVideoConfig()` 取，30 / 60 fps 都能用。画布按 1920×1080 设计，4K 用 `--scale=2`。

## 工具脚本

| 脚本 | 用途 |
|---|---|
| `scripts/export-sfx-events.mjs` | 从 PromptPortal 的时间表导出音效事件 JSON |
| `audio/ui_sfx.py` | 按事件 JSON 合成音效轨（numpy + scipy + soundfile） |
| `scripts/concat-white-fade.sh` | 「白闪收尾的开头」+ 成品，成品从白里淡入、音轨对齐 |
| `scripts/render-previews.sh` | 重渲预览 GIF（只打包一次，三个同时渲） |
| `scripts/fable-fonts.sh` | 给 Fable 引擎准备字体（Sitka 只从本机拷，不进仓库） |

## 字体

`public/fonts/` 里的思源宋体、思源黑体、Cascadia Mono 都是 SIL OFL 开源字体，可以随仓库分发。Fable 引擎用到的 Sitka 是微软字体，**不进仓库**，用 `scripts/fable-fonts.sh` 从本机 `C:\Windows\Fonts` 拷。

## 往里加新东西的约定

- 一期视频里有「杰德说帅」或者明显能复用的片段，收工时拆出来放进对应分类：**一个组件一个文件夹**，里面放代码 + README（是什么、出处、参数、注意），并在 `src/demos.tsx` + `src/Root.tsx` 加一个演示，跑一下 `render-previews.sh` 出预览。
- 写死的文案、时间、坐标都改成参数，默认值保留那一期的样子。
- 只依赖 `lib/`、`themes/` 和库里其他组件，别 import 某一期工程里的东西。
- 仓库是公开的：演示用 `public/demo/` 里的假网页，别放真实录屏，也别带账号名、订单编号和优惠码。

---

<!-- jedliuai-footer -->
由 **[杰德Jed](https://jedliuai.com/)**（Jed Liu）维护 · 用 AI 重构工作、生活与创作。<br />
[全部开源项目](https://jedliuai.com/open-source/) · [GitHub](https://github.com/jedliuai) · [YouTube](https://www.youtube.com/@jedliuai)

#!/usr/bin/env bash
# 把每个组件的演示渲成小 GIF，放进 docs/previews/（README 里用）。
# 用法：bash scripts/render-previews.sh [组件ID ...]   不带参数 = 全部
set -euo pipefail
cd "$(dirname "$0")/.."
IDS=("$@")
if [ ${#IDS[@]} -eq 0 ]; then
  IDS=(PromptPortal StarPortal GlitchWipe GlitchText Chip DarkStage RecWindow PaperCaptions PaperChapterCard DarkChapterCard HandDrawn)
fi
mkdir -p out docs/previews
for id in "${IDS[@]}"; do
  echo "== $id"
  npx remotion render src/index.ts "$id" "out/$id.mp4" --scale=0.5 --log=error
  ffmpeg -v error -y -i "out/$id.mp4" -vf "fps=15,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer" "docs/previews/$id.gif"
done
ls -la docs/previews

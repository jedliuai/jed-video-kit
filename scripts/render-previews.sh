#!/usr/bin/env bash
# 把每个组件的演示渲成小 GIF，放进 docs/previews/（README 里用）。
# 用法：bash scripts/render-previews.sh [组件ID ...]   不带参数 = 全部
# 只打包一次，再同时渲几个；JOBS=1 可以改成一个一个来。
set -euo pipefail
cd "$(dirname "$0")/.."
IDS=("$@")
if [ ${#IDS[@]} -eq 0 ]; then
  IDS=(PromptPortal StarPortal GlitchWipe GlitchText Chip DarkStage RecWindow PaperCaptions PaperChapterCard DarkChapterCard HandDrawn
    ForestEpisode WindowHook SlashWipe RiseText InfoCard NumberCards CheckStamp TypeBar ForestGround GreenWindow SpotRec LiftOut BoldCaptions SlashChapterCard)
fi
mkdir -p out docs/previews
npx remotion bundle src/index.ts --out-dir=out/bundle --log=error
one() {
  npx remotion render out/bundle "$1" "out/$1.mp4" --scale=0.5 --concurrency=4 --log=error
  ffmpeg -v error -y -i "out/$1.mp4" -vf "fps=15,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer" "docs/previews/$1.gif"
  echo "好了 $1"
}
export -f one
printf '%s\n' "${IDS[@]}" | xargs -P "${JOBS:-3}" -I{} bash -c 'one "$1"' _ {}
ls -la docs/previews

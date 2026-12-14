#!/usr/bin/env bash
# 把「以白闪收尾的开头」和「成品视频」接起来：成品从白里淡入，开头音效轨 + 成品原声混在一起。
# 出自 20261214 圣诞树期（开头 9.75s + 圣诞树 4K60 原片）。
# 用法：bash scripts/concat-white-fade.sh 开头.mp4 成品.mp4 音效.wav 输出.mp4 [淡入秒数=0.6] [结尾淡出秒数=0.55]
set -euo pipefail
INTRO="$1"; MAIN="$2"; SFX="$3"; OUT="$4"; FIN="${5:-0.6}"; FOUT="${6:-0.55}"
FPS=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$MAIN")
DI=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$INTRO")
DM=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MAIN")
MS=$(python -c "print(round($DI*1000))")
VST=$(python -c "print(round($DM-$FOUT,3))")
AST=$(python -c "print(round($DI+$DM-$FOUT,3))")
ffmpeg -v error -stats -y -i "$INTRO" -i "$MAIN" -i "$SFX" -filter_complex "\
[0:v]fps=$FPS,format=yuv420p,setsar=1[v0];\
[1:v]fps=$FPS,format=yuv420p,setsar=1,fade=t=in:st=0:d=$FIN:color=white,fade=t=out:st=$VST:d=$FOUT[v1];\
[v0][v1]concat=n=2:v=1:a=0[v];\
[1:a]aresample=48000,afade=t=in:d=0.05,adelay=$MS|$MS,afade=t=out:st=$AST:d=$FOUT[ma];\
[2:a]aresample=48000[sa];[ma][sa]amix=inputs=2:normalize=0:duration=first[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -c:a aac -b:a 320k -movflags +faststart "$OUT"
echo "写出 $OUT"

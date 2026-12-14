#!/usr/bin/env bash
# 给 html-engines/fable 准备字体（字体不进 git）：OFL 字体从 public/fonts 拷，Sitka 从本机 Windows 字体目录拷（微软字体，不能上传）。
set -e
cd "$(dirname "$0")/.."
D=html-engines/fable/fonts; mkdir -p "$D"
cp public/fonts/NotoSerifSC-VF.ttf public/fonts/NotoSansSC-VF.ttf public/fonts/CascadiaMono.ttf "$D/"
for f in SitkaVF.ttf SitkaVF-Italic.ttf; do [ -f "/c/Windows/Fonts/$f" ] && cp "/c/Windows/Fonts/$f" "$D/" || echo "本机没有 $f，跳过"; done
ls "$D"

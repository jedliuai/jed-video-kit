// 封面「斜框」的几何：一条按固定角度往右上斜的带子。
// 墨绿风格的背景、转场、章节卡、讲解卡都用这一个角度，画面才像一套。角度量自杰德的封面。

/** 每往上 1 px，往右移多少 px */
export const SLOPE = 920 / 1050;
/** 斜带的四个角（SVG polygon 的 points）：底边从 p0 到 p1，h 是画面高 */
export const slashPoints = (p0: number, p1: number, h: number) => `${p0},${h} ${p1},${h} ${p1 + h * SLOPE},0 ${p0 + h * SLOPE},0`;
/** 同一条斜带，写成 CSS clip-path */
export const slashClip = (p0: number, p1: number, h: number) => `polygon(${p0}px ${h}px, ${p1}px ${h}px, ${p1 + h * SLOPE}px 0px, ${p0 + h * SLOPE}px 0px)`;

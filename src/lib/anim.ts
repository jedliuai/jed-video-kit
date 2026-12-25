// 动画通用小工具：所有组件共用。时间一律用「秒」，由组件自己 frame / fps 换算。

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** 0→1 进度：从 t0 开始、持续 d 秒（不带缓动） */
export const prog = (t: number, t0: number, d: number) => clamp((t - t0) / d);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---- 缓动
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIn = (x: number) => clamp(x) ** 3;
export const easeOutBack = (x: number, c1 = 1.4) => {
	const c3 = c1 + 1;
	return 1 + c3 * Math.pow(clamp(x) - 1, 3) + c1 * Math.pow(clamp(x) - 1, 2);
};
/** 正弦缓动（起止都柔） */
export const sine = (x: number) => -(Math.cos(Math.PI * clamp(x)) - 1) / 2;
/** 指数缓出（冲进来再稳住） */
export const outExpo = (x: number) => (clamp(x) === 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x)));
export const inExpo = (x: number) => (clamp(x) === 0 ? 0 : Math.pow(2, 10 * clamp(x) - 10));
/** 五次平滑（起止都很柔，比 sine 更沉；推镜、窗口飞行用） */
export const smoother = (x: number) => {
	const k = clamp(x);
	return k * k * k * (k * (6 * k - 15) + 10);
};
/** 五次缓出（大字、卡片进场用） */
export const outQuint = (x: number) => 1 - Math.pow(1 - clamp(x), 5);

/** 进出场包络：t0 进、t1 出，各 din / dout 秒 */
export const inOut = (t: number, t0: number, t1: number, din = 0.35, dout = 0.35, ease = sine) =>
	Math.min(ease(clamp((t - t0) / din)), 1 - ease(clamp((t - (t1 - dout)) / dout)));

/** 关键帧插值：[[秒, 值], ...]，段间缓动 */
export const kf = (t: number, keys: [number, number][], ease = sine) => {
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 0; i < keys.length - 1; i++) {
		const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
		if (t <= t1) return lerp(v0, v1, ease(clamp((t - t0) / Math.max(1e-6, t1 - t0))));
	}
	return keys[keys.length - 1][1];
};

/** 可复现的随机数（mulberry32），同一 seed 每帧结果一样，不会抖 */
export const rng = (seed: number) => () => {
	seed |= 0;
	seed = (seed + 0x6d2b79f5) | 0;
	let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
	return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
};
/** 字符串 seed → 0..1（给「每 2 帧换一次」这类抖动用） */
export const hash01 = (s: string) => {
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
	return ((h >>> 0) % 100000) / 100000;
};

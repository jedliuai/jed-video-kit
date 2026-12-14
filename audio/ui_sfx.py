"""界面音效合成器：读一份事件 JSON，用 numpy 合成一条 48k 立体声音效轨。
不依赖任何音效素材，音量已经按「垫在音乐/口播下面」调好（UI 声约 -24～-34 dB，上升音推到 -15 dB）。

用法：
    python audio/ui_sfx.py events.json out.wav [--tail 3]
events.json：{"duration": 9.75, "events": [{"t": 0.32, "kind": "click"}, {"t": 8.7, "kind": "riser", "dur": 1.1}, ...]}
PromptPortal 的事件用 scripts/export-sfx-events.mjs 导出；别的组件手写事件也行。

kind 一览：
  click    鼠标点击            pop      弹窗出现的轻音      grab / release  按住 / 松开滑块
  detent   滑块档位咔哒         sparkle  一小串星光          key       输入法按键（gain 可调）
  zoom_in / zoom_out  镜头推近 / 拉远的轻风声             send      点发送（点击 + 小嗖声）
  glint    星光「叮」           riser    上升音（需 dur）     bloom     白闪后的钟声尾巴
  whoosh   通用嗖声（可给 dur）  impact   低频冲击（切点用）
出自 20261214 圣诞树期开头。
"""
import argparse
import json
import math

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
rnd = np.random.default_rng(3)


def db(x):
    return 10 ** (x / 20)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype='band', fs=SR, output='sos'), x)


def hp(x, f):
    return sosfilt(butter(2, f, btype='high', fs=SR, output='sos'), x)


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def click(freq=2400, dur=0.05):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * tt) * env(n, 0.0008, 0.008)
            + hp(rnd.standard_normal(n), 3000) * env(n, 0.0004, 0.004) * 0.5
            + np.sin(2 * np.pi * 180 * tt) * env(n, 0.001, 0.012) * 0.6)


def keytap():
    n = int(0.06 * SR)
    tt = np.arange(n) / SR
    s = bp(rnd.standard_normal(n), 1200, 6000) * env(n, 0.0005, 0.006)
    s += np.sin(2 * np.pi * rnd.uniform(1500, 2300) * tt) * env(n, 0.0005, 0.005) * 0.4
    s += np.sin(2 * np.pi * rnd.uniform(140, 200) * tt) * env(n, 0.001, 0.01) * 0.5
    return s


def bell(freqs, dur, decay):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * tt + rnd.uniform(0, 6)) * (0.8 ** k) * np.exp(-tt / (decay * (1 - 0.12 * k))) for k, f in enumerate(freqs))
    return s * np.minimum(1, tt / 0.004)


def shimmer(dur, density=60, lo=3000, hi=7500, decay=0.25):
    n = int(dur * SR)
    s = np.zeros(n)
    for _ in range(int(density * dur)):
        st = int(rnd.uniform(0, dur * 0.8) * SR)
        g = bell([rnd.uniform(lo, hi)], 0.5, decay * rnd.uniform(0.4, 1.0)) * rnd.uniform(0.2, 1)
        s[st:st + len(g)] += g[: n - st]
    return s


def swoosh(dur, f0, f1, shape=1.0):
    n = int(dur * SR)
    noise = rnd.standard_normal(n + 4096)
    out = np.zeros(n)
    seg = 1024
    for i in range(0, n, seg):
        fc = f0 * (f1 / f0) ** (i / n)
        out[i:i + seg] = bp(noise[i:i + seg + 2048], fc * 0.6, min(fc * 1.6, 20000))[: len(out[i:i + seg])]
    return out * np.sin(np.pi * np.linspace(0, 1, n)) ** shape


def riser(dur):
    n = int(dur * SR)
    tt = np.linspace(0, 1, n)
    r = swoosh(dur, 300, 9000, 0.01) * tt ** 2.2
    sub = np.sin(2 * np.pi * np.cumsum(38 + 30 * tt) / SR) * tt ** 1.5 * 0.9
    r = r / (np.abs(r).max() + 1e-9) * 0.8 + sub * 0.5
    return [(r, -15, 0), (shimmer(dur, 70, 3500, 11000, 0.2) * tt ** 1.2, -24, 0)]


def impact():
    n = int(0.9 * SR)
    tt = np.arange(n) / SR
    return np.sin(2 * np.pi * (55 + 40 * np.exp(-tt * 18)) * tt) * env(n, 0.002, 0.25) + hp(rnd.standard_normal(n), 2000) * env(n, 0.001, 0.03) * 0.3


# kind → [(信号, 增益dB, 声像), ...]
def render(kind, ev):
    d = ev.get('dur')
    if kind == 'click':
        return [(click(), -24, 0.25)]
    if kind == 'pop':
        return [(click(1800, 0.06), -34, 0.25)]
    if kind == 'grab':
        return [(click(1600, 0.06), -30, 0.3)]
    if kind == 'release':
        return [(click(2800, 0.04), -30, 0.3)]
    if kind == 'detent':
        return [(click(2900, 0.04), -31, 0.3)]
    if kind == 'sparkle':
        return [(shimmer(0.9, 40, 4000, 9000, 0.18), -33, 0.35)]
    if kind == 'key':
        return [(keytap(), -27 + rnd.uniform(-2, 1), rnd.uniform(-0.2, 0.2))]
    if kind == 'zoom_in':
        return [(swoosh(0.7, 400, 1800, 1.5), -36, 0)]
    if kind == 'zoom_out':
        return [(swoosh(0.6, 1800, 500, 1.5), -38, 0)]
    if kind == 'send':
        return [(click(2000, 0.06), -22, 0.3), (swoosh(0.5, 900, 3500, 1.2), -33, 0.3)]
    if kind == 'glint':
        return [(bell([1318.5, 1975.5, 2637, 3951], 2.6, 0.9), -27, 0), (shimmer(1.2, 30, 5000, 10000, 0.3), -36, 0)]
    if kind == 'riser':
        return riser(d or 1.0)
    if kind == 'bloom':
        return [(bell([523.25, 659.25, 783.99, 1046.5, 1568], 3.0, 1.1), -23, 0), (shimmer(2.2, 45, 3000, 9000, 0.35), -27, 0)]
    if kind == 'whoosh':
        return [(swoosh(d or 0.6, 600, 4000, 1.2), -28, 0)]
    if kind == 'impact':
        return [(impact(), -20, 0)]
    raise ValueError(f'不认识的音效类型：{kind}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('events')
    ap.add_argument('out')
    ap.add_argument('--tail', type=float, default=3.0, help='结尾多留几秒给钟声尾巴')
    a = ap.parse_args()
    spec = json.load(open(a.events, encoding='utf-8'))
    n = int((spec['duration'] + a.tail) * SR)
    L, R = np.zeros(n), np.zeros(n)
    for ev in spec['events']:
        for sig, g, pan in render(ev['kind'], ev):
            i = int(ev['t'] * SR)
            if i >= n:
                continue
            sig = sig[: n - i] * db(g + ev.get('gain', 0))
            L[i:i + len(sig)] += sig * math.sqrt((1 - pan) / 2)
            R[i:i + len(sig)] += sig * math.sqrt((1 + pan) / 2)
    mix = np.stack([L, R], 1)
    peak = np.abs(mix).max()
    if peak > db(-1):
        mix *= db(-1) / peak
    sf.write(a.out, mix.astype(np.float32), SR)
    print('写出', a.out, f'{n / SR:.2f}s', f'峰值 {20 * math.log10(np.abs(mix).max() + 1e-12):.1f} dBFS', f'{len(spec["events"])} 个事件')


if __name__ == '__main__':
    main()

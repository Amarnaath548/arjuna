#!/usr/bin/env python3
"""Synthesise every sound effect and ambience, then mix them into sfx/sfx_mix.mp3.

All sounds are generated here from maths and seeded noise, so there are no downloaded
samples to license. Cues live in data/sfx_cues.json. The mix is lowered automatically
while the voiceover is speaking.

Needs: numpy, scipy, ffmpeg.   Run: python3 scripts/build_sfx.py
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
TAU = 2 * np.pi
CEIL_SPEECH, CEIL_PAUSE = -32.0, -19.0  # dBFS
rng = np.random.default_rng(1008)


# ---- building blocks -----------------------------------------------------------
def secs(d: float) -> np.ndarray:
    return np.arange(int(d * SR)) / SR


def noise(d: float) -> np.ndarray:
    return rng.standard_normal(int(d * SR))


def filt(x, kind, freq, order=2):
    sos = signal.butter(order, freq, btype=kind, fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def brown(d):
    x = filt(noise(d), "lowpass", 220)
    return x / (np.abs(x).max() + 1e-9)


def morph(x, curve):
    """Band-pass whose centre frequency follows `curve` (Hz, one value per sample)."""
    centres = np.geomspace(90, 9000, 14)
    out = np.zeros_like(x)
    for c in centres:
        weight = np.exp(-((np.log2(curve / c)) ** 2) / 0.35)
        if weight.max() > 0.01:
            out += weight * filt(x, "bandpass", [c * 0.75, min(c * 1.33, SR / 2 - 100)])
    return out


def fade(x, attack=0.01, release=0.05):
    n = len(x)
    env = np.ones(n)
    a, r = min(n, int(attack * SR)), min(n, int(release * SR))
    if a:
        env[:a] *= np.linspace(0, 1, a)
    if r:
        env[-r:] *= np.linspace(1, 0, r)
    return x * (env if x.ndim == 1 else env[:, None])


def stereo(x, pan=0.0):
    """pan -1..1, either a number or one value per sample."""
    a = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1)


def wide(x, delay_ms=11.0):
    d = int(delay_ms * SR / 1000)
    right = np.concatenate([np.zeros(d), x[:-d]]) if d else x
    return np.stack([x, right], axis=1)


def reverb(x, size=1.8, wet=0.35):
    t = secs(size)
    ir = np.stack([noise(size), noise(size)], axis=1) * np.exp(-t * 5.5 / size)[:, None]
    ir = filt(ir, "lowpass", 5200)
    ir /= np.sqrt((ir**2).sum(axis=0))
    if x.ndim == 1:
        x = stereo(x)
    tail = np.stack([signal.fftconvolve(x[:, i], ir[:, i]) for i in range(2)], axis=1)
    dry = np.concatenate([x, np.zeros((len(tail) - len(x), 2))])
    return dry * (1 - wet) + tail * wet


def add(target, piece, at):
    i = int(at * SR)
    if i >= len(target) or i + len(piece) <= 0:
        return
    j = min(len(target), i + len(piece))
    target[i:j] += piece[: j - i]


def bell_tone(freq, d, partials, decays, amps):
    t = secs(d)
    out = np.zeros_like(t)
    for p, dec, a in zip(partials, decays, amps):
        out += a * np.sin(TAU * freq * p * t + rng.random() * TAU) * np.exp(-t / dec)
    return fade(out, 0.004, 0.2)


# ---- one-shot and timed effects ------------------------------------------------
def whoosh(dur=1.3):
    p = secs(dur) / dur
    curve = 220 * (18 ** np.sin(np.pi * p * 0.9))
    env = np.sin(np.pi * p**0.7) ** 2
    return reverb(stereo(morph(noise(dur), curve) * env, np.linspace(-0.8, 0.8, len(p))), 1.2, 0.3)


def boom(dur=2.8):
    t = secs(dur)
    f = 30 + 75 * np.exp(-t * 6)
    body = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * 1.9)
    thud = filt(noise(dur), "lowpass", 420) * np.exp(-t * 9) * 1.6
    snap = filt(noise(dur), "highpass", 1800) * np.exp(-t * 60) * 0.35
    return reverb(wide(fade(np.tanh((body + thud + snap) * 1.4), 0.002, 0.4)), 2.4, 0.3)


def riser(dur=2.5):
    p = secs(dur) / dur
    air = morph(noise(dur), 250 * (28**p)) * p**2
    tone = np.sin(TAU * np.cumsum(110 * (6**p)) / SR) * p**3 * 0.25
    return fade(wide(air * 1.6 + tone), 0.05, 0.03)


def shimmer(dur=3.0):
    out = np.zeros((int(dur * SR), 2))
    scale = [1.0, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2.0]
    for k in range(34):
        f = 1108.7 * scale[rng.integers(len(scale))] * (2 if rng.random() < 0.3 else 1)
        grain = bell_tone(f, 0.9, [1, 2.01], [0.22, 0.1], [1, 0.3]) * (0.3 + 0.7 * rng.random())
        add(out, stereo(grain, rng.uniform(-0.9, 0.9)), (k / 34) ** 1.3 * (dur - 1.0))
    return reverb(out, 2.6, 0.5)


def chime(dur=2.0, note=7):
    f = 554.37 * 2 ** (note / 12)
    return reverb(stereo(bell_tone(f, dur, [1, 2.76, 5.4], [0.8, 0.3, 0.12], [1, 0.4, 0.2])), 2.0, 0.4)


def bell(dur=5.0):
    partials = [0.5, 1, 1.19, 1.5, 2.0, 2.66, 3.01, 4.17]
    decays = [3.2, 2.6, 2.0, 1.6, 1.3, 0.8, 0.6, 0.3]
    amps = [0.45, 1, 0.55, 0.35, 0.5, 0.25, 0.2, 0.15]
    x = bell_tone(392, dur, partials, decays, amps) + bell_tone(393.6, dur, partials, decays, amps) * 0.6
    return reverb(wide(x), 2.8, 0.35)


def conch(dur=3.4):
    t = secs(dur)
    f = 233 * (1 - 0.14 * np.exp(-t * 4.5)) * (1 + 0.006 * np.sin(TAU * 5.2 * t) * np.clip(t - 0.6, 0, 1))
    phase = TAU * np.cumsum(f) / SR
    x = sum(np.sin(phase * k) * a for k, a in zip(range(1, 9), [1, 0.75, 0.55, 0.3, 0.22, 0.12, 0.08, 0.05]))
    x += filt(noise(dur), "bandpass", [500, 1500]) * 0.22
    env = np.clip(t / 0.45, 0, 1) ** 1.5 * np.clip((dur - t) / 0.9, 0, 1)
    return reverb(wide(x * env), 2.8, 0.4)


def crack(dur=1.2):
    out = np.zeros(int(dur * SR))
    for k in range(14):
        n = int(rng.uniform(0.008, 0.05) * SR)
        click = rng.standard_normal(n) * np.exp(-np.arange(n) / (n / 5))
        add(out, click * rng.uniform(0.3, 1.0), (k / 14) ** 2 * 0.55 + rng.uniform(0, 0.02))
    return reverb(wide(filt(out, "bandpass", [180, 6500])), 1.5, 0.35)


def shatter(dur=1.8):
    out = np.zeros((int(dur * SR), 2))
    for _ in range(46):
        ping = bell_tone(rng.uniform(2200, 7800), 0.35, [1, 1.47], [0.06, 0.03], [1, 0.6])
        add(out, stereo(ping * rng.uniform(0.2, 0.8), rng.uniform(-1, 1)), rng.random() ** 2 * 0.7)
    burst = filt(noise(dur), "highpass", 2500) * np.exp(-secs(dur) * 11)
    return reverb(out + wide(burst), 1.6, 0.3)


def fireburst(dur=1.8):
    t = secs(dur)
    x = filt(noise(dur), "lowpass", 1400) * np.clip(t / 0.12, 0, 1) * np.exp(-t * 2.6)
    return reverb(wide(x), 1.2, 0.25)


def fire(dur=8.0):
    n = int(dur * SR)
    out = brown(dur) * 0.6 * (1 + 0.3 * np.sin(TAU * 0.7 * secs(dur)))
    out = wide(out)
    for _ in range(int(dur * 22)):
        m = int(rng.uniform(0.002, 0.014) * SR)
        click = rng.standard_normal(m) * np.exp(-np.arange(m) / (m / 4))
        add(out, stereo(filt(click, "highpass", 1200) * rng.random() ** 3 * 1.8, rng.uniform(-0.7, 0.7)), rng.random() * dur)
    return fade(out[:n], 0.8, 1.2)


def waves(dur=10.0):
    t = secs(dur)
    out = []
    for offset in (0.0, 2.3):
        swell = (0.5 + 0.5 * np.sin(TAU * t / 7.5 + offset)) ** 2.2
        low = filt(noise(dur), "lowpass", 520) * (0.25 + swell)
        hiss = filt(noise(dur), "bandpass", [1400, 5200]) * swell**2 * 0.22
        out.append(low + hiss)
    return fade(np.stack(out, axis=1), 1.5, 1.5)


def wind(dur=6.0):
    t = secs(dur)
    curve = 520 + 260 * np.sin(TAU * t * 0.19) + 130 * np.sin(TAU * t * 0.47 + 1)
    x = morph(noise(dur), curve) * (0.7 + 0.3 * np.sin(TAU * t * 0.31))
    return fade(wide(x, 23), min(1.2, dur / 3), min(1.6, dur / 3))


def water(dur=10.0):
    t = secs(dur)
    flow = filt(noise(dur), "bandpass", [450, 3200]) * (0.75 + 0.25 * np.sin(TAU * 3.1 * t) * np.sin(TAU * 0.43 * t))
    out = wide(flow * 0.4, 17)
    for _ in range(int(dur * 9)):
        d = rng.uniform(0.03, 0.09)
        f0 = rng.uniform(420, 1300)
        tt = secs(d)
        blip = np.sin(TAU * (f0 * tt + f0 * 3 * tt**2)) * np.sin(np.pi * tt / d) ** 2
        add(out, stereo(blip * rng.uniform(0.1, 0.45), rng.uniform(-0.8, 0.8)), rng.random() * dur)
    return fade(out, 1.5, 2.0)


def splash(dur=2.2):
    t = secs(dur)
    x = filt(noise(dur), "bandpass", [300, 6000]) * np.clip(t / 0.05, 0, 1) * np.exp(-t * 2.4)
    return reverb(wide(x), 1.6, 0.35)


def gallop(dur=12.0):
    out = np.zeros((int(dur * SR), 2))
    for horse in range(4):
        cycle = 0.42 + horse * 0.006
        at = horse * 0.07
        while at < dur - 0.3:
            for hit in (0.0, 0.085, 0.17):
                t = secs(0.12)
                thud = np.sin(TAU * (95 + horse * 9) * t) * np.exp(-t * 45) + filt(noise(0.12), "bandpass", [700, 2400]) * np.exp(-t * 70) * 0.5
                add(out, stereo(thud * rng.uniform(0.5, 1), -0.6 + horse * 0.4), at + hit)
            at += cycle
    out += wide(brown(dur) * 0.25)[: len(out)]
    return fade(reverb(out, 1.0, 0.18)[: int(dur * SR)], 0.8, 2.5)


def twang(dur=1.6):
    n = int(dur * SR)
    period = int(SR / 98)
    a = np.zeros(period + 2)
    a[0], a[period], a[period + 1] = 1, -0.498, -0.498
    excite = np.zeros(n)
    excite[:period] = rng.uniform(-1, 1, period)
    return reverb(wide(fade(signal.lfilter([1], a, excite), 0.002, 0.3)), 1.2, 0.25)


def arrows(dur=4.5):
    out = np.zeros((int(dur * SR), 2))
    for _ in range(int(dur * 13)):
        d = rng.uniform(0.14, 0.32)
        p = secs(d) / d
        zip_ = morph(noise(d), 4600 * (0.3 ** p)) * np.sin(np.pi * p) ** 2
        side = rng.uniform(-1, 1)
        add(out, stereo(zip_ * rng.uniform(0.3, 1), np.linspace(side, -side, len(p))), rng.random() * (dur - 0.4))
    return fade(out, 0.05, 0.6)


def hum(dur=8.0):
    t = secs(dur)
    x = sum(np.sin(TAU * f * t + i) * a for i, (f, a) in enumerate([(138.6, 1), (208, 0.6), (277.2, 0.5), (415.3, 0.3), (831, 0.12)]))
    x *= 0.75 + 0.25 * np.sin(TAU * 6.3 * t)
    return fade(wide(x), 1.0, 2.0)


def chakra(dur=10.0):
    t = secs(dur)
    spin = 9 + 5 * np.clip(t / 1.5, 0, 1)
    am = (0.5 + 0.5 * np.sin(TAU * np.cumsum(spin) / SR)) ** 2
    ring = sum(np.sin(TAU * f * t + i) * a for i, (f, a) in enumerate([(523, 1), (784, 0.7), (1176, 0.5), (1831, 0.3), (2793, 0.15)]))
    air = filt(noise(dur), "bandpass", [900, 4200])
    x = (ring * 0.22 + air * 0.8) * (0.25 + am)
    env = np.clip(t / 0.5, 0, 1) * np.exp(-t / (dur * 0.6)) * np.clip((dur - t) / 2.0, 0, 1)
    return reverb(stereo(x * env, 0.6 * np.sin(TAU * t * 0.35)), 2.0, 0.3)


def heartbeat(dur=8.0):
    out = np.zeros(int(dur * SR))
    at = 0.0
    while at < dur - 0.5:
        for delay, level in ((0.0, 1.0), (0.27, 0.65)):
            t = secs(0.3)
            add(out, np.sin(TAU * np.cumsum(46 + 40 * np.exp(-t * 30)) / SR) * np.exp(-t * 16) * level, at + delay)
        at += 1.15
    return fade(wide(out), 0.01, 1.0)


def thunder(dur=4.5):
    t = secs(dur)
    env = np.exp(-t * 0.9) * (1 + 0.8 * np.sin(TAU * 2.3 * t) * np.exp(-t))
    x = brown(dur) * env * 1.4 + filt(noise(dur), "bandpass", [200, 2500]) * np.exp(-t * 14) * 0.8
    return reverb(wide(fade(x, 0.005, 1.0), 29), 3.0, 0.4)


def damaru(dur=3.0):
    out = np.zeros((int(dur * SR), 2))
    at, gap, k = 0.0, 0.2, 0
    while at < dur - 0.3:
        t = secs(0.22)
        f = 190 if k % 2 == 0 else 265
        hit = np.sin(TAU * np.cumsum(f * (1 + 0.25 * np.exp(-t * 40))) / SR) * np.exp(-t * 20)
        hit += filt(noise(0.22), "bandpass", [900, 3500]) * np.exp(-t * 60) * 0.4
        add(out, stereo(hit, -0.25 if k % 2 == 0 else 0.25), at)
        at += gap
        gap = max(0.085, gap * 0.91)
        k += 1
    return reverb(out, 1.8, 0.3)


def ticks(dur=4.4):
    out = np.zeros(int(dur * SR))
    at, gap, k = 0.0, 0.22, 0
    while at < dur - 0.1:
        add(out, bell_tone(1900 if k % 2 == 0 else 1500, 0.09, [1, 2.4], [0.018, 0.008], [1, 0.5]), at)
        at += gap
        gap *= 1.16
        k += 1
    return reverb(wide(out), 2.4, 0.45)


def breath(dur=8.0):
    p = secs(dur) / dur
    inhale = np.where(p < 0.46, np.sin(np.pi * np.clip(p / 0.46, 0, 1)), 0)
    exhale = np.where(p > 0.52, np.sin(np.pi * np.clip((p - 0.52) / 0.48, 0, 1)), 0)
    curve = np.where(p < 0.5, 260 + 760 * p * 2, 900 - 650 * np.clip((p - 0.5) * 2, 0, 1))
    return reverb(wide(morph(noise(dur), curve) * (inhale**1.5 + exhale**1.5 * 0.8), 19), 2.5, 0.4)


def hiss(dur=3.0):
    p = secs(dur) / dur
    x = filt(noise(dur), "highpass", 3800) * np.sin(np.pi * p) ** 2 * 0.5 + brown(dur) * np.sin(np.pi * p) * 0.8
    return reverb(wide(x, 21), 1.8, 0.35)


# ---- ambience beds (long, quiet) -----------------------------------------------
def tanpura(dur):
    """Pa - Sa' - Sa' - Sa in C#, with the slowly opening buzz of the bridge (jivari)."""
    cycle = np.zeros((int(5.6 * SR) + int(5.0 * SR), 2))
    for i, (f, pan) in enumerate([(103.83, -0.35), (138.59, 0.2), (138.59, -0.1), (69.30, 0.3)]):
        t = secs(4.6)
        x = np.zeros_like(t)
        for k in range(1, 26):
            centre = 3 + 10 * np.clip(t / 2.2, 0, 1)
            bloom = 1 + 2.2 * np.exp(-((k - centre) ** 2) / 7)
            x += np.sin(TAU * f * k * t * (1 + 0.00012 * k) + rng.random() * TAU) * bloom / k**1.05 * np.exp(-t * (0.55 + k * 0.035))
        add(cycle, stereo(fade(x, 0.02, 0.6), pan), i * 1.4)
    step = int(5.6 * SR)
    out = np.zeros((int(dur * SR) + len(cycle), 2))
    for start in range(0, int(dur * SR), step):
        out[start : start + len(cycle)] += cycle
    return reverb(out[: int(dur * SR)], 2.2, 0.3)[: int(dur * SR)]


def drone(dur):
    t = secs(dur)
    left = np.zeros_like(t)
    right = np.zeros_like(t)
    for i, (f, a) in enumerate([(69.3, 1), (103.8, 0.55), (138.6, 0.4), (207.6, 0.18), (277.2, 0.1)]):
        lfo = 0.65 + 0.35 * np.sin(TAU * t * (0.031 + 0.017 * i) + i * 1.7)
        left += a * lfo * np.sin(TAU * f * t)
        right += a * lfo * np.sin(TAU * (f * 1.0035) * t + 0.8)
    air = filt(noise(dur), "bandpass", [2500, 6000]) * 0.03
    return np.stack([left + air, right + air], axis=1)


def choir(dur):
    t = secs(dur)
    out = np.zeros((len(t), 2))
    for i, f in enumerate([277.18, 415.3, 554.37]):
        for side, detune in ((0, 0.997), (1, 1.003)):
            vib = 1 + 0.004 * np.sin(TAU * (4.6 + 0.3 * i) * t + side * 2)
            phase = TAU * np.cumsum(f * detune * vib) / SR
            voice = sum(np.sin(phase * k) * a for k, a in zip(range(1, 7), [1, 0.62, 0.5, 0.16, 0.08, 0.05]))
            out[:, side] += voice * (0.6 + 0.4 * np.sin(TAU * t * (0.043 + 0.012 * i) + i))
    return reverb(out, 3.2, 0.55)[: len(t)]


def void(dur):
    t = secs(dur)
    low = (np.sin(TAU * 36.7 * t) + np.sin(TAU * 39.1 * t) * 0.8) * 0.5 + brown(dur) * 0.7
    air = filt(noise(dur), "bandpass", [240, 520]) * (0.12 + 0.1 * np.sin(TAU * t * 0.11))
    return np.stack([low + air, low + np.roll(air, SR // 3)], axis=1)


EFFECTS = {f.__name__: f for f in [
    whoosh, boom, riser, shimmer, chime, bell, conch, crack, shatter, fireburst, fire, wind, splash,
    gallop, twang, arrows, hum, chakra, heartbeat, thunder, damaru, ticks, breath, hiss]}
BEDS = {f.__name__: f for f in [tanpura, drone, choir, void, waves, water]}


def peak_norm(x):
    return x / (np.abs(x).max() + 1e-9)


def db(v):
    return 10 ** (v / 20)


def voice_envelope(chapters, total):
    """0..1 per sample: how strongly the narrator is speaking."""
    voice = np.zeros(total)
    for ch in chapters:
        raw = subprocess.check_output(
            ["ffmpeg", "-v", "error", "-i", str(ROOT / ch["audioSrc"]), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
        add(voice, np.frombuffer(raw, dtype=np.float32), ch["audioStart"])
    hop = SR // 100
    frames = np.sqrt(np.add.reduceat(voice**2, np.arange(0, total, hop)) / hop)
    level = np.clip(frames / 0.05, 0, 1)
    smoothed = np.empty_like(level)
    y = 0.0
    for i, v in enumerate(level):  # quick to duck, slow to come back
        y += (v - y) * (0.35 if v > y else 0.035)
        smoothed[i] = y
    return np.interp(np.arange(total), np.arange(len(smoothed)) * hop, smoothed)


def hold_under_voice(mix, speaking):
    """Turn loud passages down so the narrator always stays clearly on top.

    The ceiling is a short-term (200 ms) level: CEIL_SPEECH while the voice is
    speaking (it sits around -21 dBFS), CEIL_PAUSE in the gaps.
    """
    hop = SR // 100
    starts = np.arange(0, len(mix), hop)
    power = np.add.reduceat((mix**2).mean(axis=1), starts) / hop
    level = np.sqrt(uniform_filter1d(power, 20)) + 1e-9
    ceiling = db(CEIL_PAUSE + (CEIL_SPEECH - CEIL_PAUSE) * speaking[starts])
    gain = np.minimum(1.0, ceiling / level)
    gain = uniform_filter1d(minimum_filter1d(gain, 30), 30)
    return mix * np.interp(np.arange(len(mix)), starts, gain)[:, None]


def main() -> None:
    timeline = json.loads((ROOT / "data" / "timeline.json").read_text(encoding="utf-8"))
    cues = json.loads((ROOT / "data" / "sfx_cues.json").read_text(encoding="utf-8"))
    total = int(timeline["totalDuration"] * SR)
    beds = np.zeros((total, 2))
    events = np.zeros((total, 2))
    cache = {}

    for ch in timeline["chapters"]:
        for start, end, name, level in cues["beds"].get(ch["id"], []):
            x = BEDS[name](min(end, ch["duration"]) - start + 0.8)
            add(beds, fade(peak_norm(x), 1.6, 1.6) * db(level), ch["start"] + start)
        for cue in cues["events"].get(ch["id"], []):
            at, name, level = cue[:3]
            opts = cue[3] if len(cue) > 3 else {}
            key = (name, tuple(sorted(opts.items())))
            if key not in cache:
                cache[key] = peak_norm(EFFECTS[name](**opts))
            add(events, cache[key] * db(level), ch["start"] + at)
        print(f"{ch['id']} done")

    speaking = voice_envelope(timeline["chapters"], total)[:, None]
    mix = beds * (1 - 0.5 * speaking) + events * (1 - 0.35 * speaking)
    mix = filt(mix, "highpass", 28)
    mix = np.tanh(mix * 1.5 / 0.8) * 0.8
    mix = fade(hold_under_voice(mix, speaking[:, 0]), 0.05, 2.5)

    out = ROOT / "sfx" / "sfx_mix.mp3"
    out.parent.mkdir(exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-b:a", "160k", str(out)],
        input=mix.astype(np.float32).tobytes(), check=True)
    print(f"Wrote {out} ({len(mix) / SR:.1f}s, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS)")


if __name__ == "__main__":
    main()

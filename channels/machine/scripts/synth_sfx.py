#!/usr/bin/env python3
"""
Synthesize the four SFX stems for Episode 2 (the engine), timed to the real
ignition events. Run once to (re)generate public/sfx/*.wav.

  python3 scripts/synth_sfx.py

The math mirrors src/episode2/timeline.ts exactly (rev KEYS, PSI crank angle,
FIRE_OFF, cylState, ignition-on-angle-wrap) so each thump lands on the frame
the corresponding cylinder actually fires.

Stems (44.1 kHz mono, 50 s = 1500 frames @ 30 fps):
  ignition.wav   - low thump + click at every IGNITIONS frame
  exhaust.wav    - filtered noise hiss, amplitude follows rpm
  mechanical.wav - turbo whine whose pitch+level follow rpm, plus a tick per rev
  intake.wav     - subtle whoosh bed, amplitude follows rpm

No external assets. Remotion layers these over music/engine.mp3 via <Audio>.
"""
import math
import struct
import wave
import os
import numpy as np

SR = 44100
FPS = 30
DURATION = 1500  # frames
N = int(SR * DURATION / FPS)  # total samples

SLOW = 0.04
PSI0 = 300.0
FIRE_OFF = [0, 540, 180, 360]

KEYS = [
    (0, 0.5), (120, 0.5), (240, 0.6), (360, 0.65), (480, 0.7),
    (610, 0.95), (740, 1.2), (860, 1.5), (980, 1.9), (1090, 2.3),
    (1200, 2.8), (1310, 3.2), (1360, 4.0), (1400, 4.0),
    (1410, 1.4), (1440, 0.6), (1490, 0.5),
]


def interp(f, keys=KEYS):
    if f <= keys[0][0]:
        return keys[0][1]
    if f >= keys[-1][0]:
        return keys[-1][1]
    for i in range(1, len(keys)):
        x0, y0 = keys[i - 1]
        x1, y1 = keys[i]
        if f <= x1:
            t = (f - x0) / (x1 - x0)
            return y0 + (y1 - y0) * t
    return keys[-1][1]


def rev(f):
    return interp(f)


def rpm(f):
    return rev(f) * 60 / SLOW


def build_psi():
    out = np.zeros(DURATION)
    a = PSI0
    for f in range(DURATION):
        out[f] = a
        a += 12 * rev(f)
    return out


PSI = build_psi()


def cyl_angle(psi, i):
    return (psi - FIRE_OFF[i]) % 720


def ignitions():
    out = []
    for f in range(1, DURATION):
        for i in range(4):
            prev = cyl_angle(PSI[f - 1], i)
            cur = cyl_angle(PSI[f], i)
            if cur < prev:
                out.append((f, i + 1))
    return out


IGS = ignitions()
print(f"  {len(IGS)} ignitions across {DURATION} frames")


def write_wav(path, sig):
    sig = np.clip(sig, -1.0, 1.0)
    data = (sig * 32767).astype('<i2').tobytes()
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)
    print(f"  wrote {path}  ({os.path.getsize(path)} bytes, {len(sig)/SR:.1f}s)")


def frame_to_sample(f):
    return int(f * SR / FPS)


# --- ignition stem: thump + click at each ignition ---------------------------
def synth_ignition():
    sig = np.zeros(N, dtype=np.float32)
    sr = SR
    for f, cyl in IGS:
        s0 = frame_to_sample(f)
        dur = int(0.12 * sr)
        if s0 + dur > N:
            dur = N - s0
        t = np.arange(dur) / sr
        env = np.exp(-t * 22)
        # low thump (~75 Hz) + body (~140 Hz)
        thump = (np.sin(2 * math.pi * 75 * t) * 0.7 + np.sin(2 * math.pi * 140 * t) * 0.3)
        # click transient
        click = (np.random.rand(dur) * 2 - 1) * np.exp(-t * 200) * 0.5
        hit = (thump * env + click) * 0.6
        sig[s0:s0 + dur] += hit.astype(np.float32)
    # gentle limiter
    sig = np.tanh(sig * 0.9) * 0.9
    return sig


# --- rpm envelope (sampled) --------------------------------------------------
def rpm_env():
    out = np.zeros(N, dtype=np.float32)
    for f in range(DURATION):
        s0 = frame_to_sample(f)
        s1 = frame_to_sample(f + 1)
        out[s0:s1] = rpm(f)
    return out


RPM = rpm_env()
RPM_NORM = np.clip(RPM / 6000.0, 0.0, 1.0).astype(np.float32)


# --- exhaust stem: filtered noise hiss, level follows rpm --------------------
def synth_exhaust():
    noise = np.random.randn(N).astype(np.float32)
    # simple one-pole low-pass to make it less harsh (rumble + hish blend)
    y = np.zeros(N, dtype=np.float32)
    a = 0.05
    for i in range(1, N):
        y[i] = a * noise[i] + (1 - a) * y[i - 1]
    hiss = 0.6 * noise + 0.4 * y
    env = 0.05 + 0.6 * RPM_NORM
    sig = hiss * env
    sig = np.tanh(sig * 0.8) * 0.7
    return sig


# --- mechanical stem: turbo whine (pitch+level follow rpm) + tick per rev ----
def synth_mechanical():
    t = np.arange(N) / SR
    # whine frequency rises with rpm: ~300 Hz idle -> ~2200 Hz at peak
    freq = 300 + 1900 * RPM_NORM
    phase = np.cumsum(2 * math.pi * freq / SR)
    whine = np.sin(phase) * 0.5 + np.sin(2 * phase) * 0.2
    env = 0.05 + 0.5 * RPM_NORM
    base = whine * env
    # a tick each time the crank completes a rev: count rev-crossings of PSI
    ticks = np.zeros(N, dtype=np.float32)
    prev_deg = PSI[0]
    rev_count = 0
    for f in range(1, DURATION):
        deg = PSI[f]
        # a full 360 deg crossing
        if int(deg / 360) > int(prev_deg / 360):
            s0 = frame_to_sample(f)
            dur = int(0.02 * SR)
            if s0 + dur <= N:
                tt = np.arange(dur) / SR
                ticks[s0:s0 + dur] += (np.exp(-tt * 300) * 0.18).astype(np.float32)
        prev_deg = deg
    sig = base + ticks
    sig = np.tanh(sig * 0.9) * 0.6
    return sig


# --- intake stem: subtle whoosh, amplitude follows rpm -----------------------
def synth_intake():
    noise = np.random.randn(N).astype(np.float32)
    # band-limit-ish: difference of two one-poles
    y1 = np.zeros(N, dtype=np.float32)
    y2 = np.zeros(N, dtype=np.float32)
    a1, a2 = 0.02, 0.2
    for i in range(1, N):
        y1[i] = a1 * noise[i] + (1 - a1) * y1[i - 1]
        y2[i] = a2 * noise[i] + (1 - a2) * y2[i - 1]
    band = y2 - y1
    env = 0.02 + 0.18 * RPM_NORM
    # slow swell per intake stroke (4 cyl, each intake is 180 deg of 720 = 1/4 cycle)
    sig = band * env
    sig = np.tanh(sig * 1.2) * 0.4
    return sig


def main():
    out_dir = os.path.join(os.path.dirname(__file__), '..', 'public', 'sfx')
    os.makedirs(out_dir, exist_ok=True)
    print("Synthesizing SFX stems:")
    write_wav(os.path.join(out_dir, 'ignition.wav'), synth_ignition())
    write_wav(os.path.join(out_dir, 'exhaust.wav'), synth_exhaust())
    write_wav(os.path.join(out_dir, 'mechanical.wav'), synth_mechanical())
    write_wav(os.path.join(out_dir, 'intake.wav'), synth_intake())


if __name__ == '__main__':
    main()

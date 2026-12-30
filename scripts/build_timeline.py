#!/usr/bin/env python3
"""Parse Arjuna voiceover MP3 durations and SRT cues into a single timeline source of truth."""

from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOICE_DIR = ROOT / "voiceover"
DATA_DIR = ROOT / "data"
ASSET_DATA_DIR = ROOT / "assets" / "data"

CHAPTERS = [
    {
        "id": "ch1",
        "num": "01",
        "kicker": "PROLOGUE",
        "title_ta": "பிரம்மாண்டம் & ஏழு சுவர்கள்",
        "subtitle_ta": "பிரபஞ்ச ஓட்டைக் கடந்த ஒருவனின் கதை",
        "mp3": "arjuna'sjourneyCP1.mp3",
        "srt": "arjuna'sjourneyCP1.srt",
        "lead_in": 1.4,
        "tail": 1.2,
        "accent": "#e9be69",
    },
    {
        "id": "ch2",
        "num": "02",
        "kicker": "CHAPTER I",
        "title_ta": "அர்ஜுனனின் சபதம்",
        "subtitle_ta": "துவாரகை · காண்டீபம் · சரபஞ்சரம்",
        "mp3": "arjuna'sjourneyCP2.mp3",
        "srt": "arjuna'sjourneyCP2.srt",
        "lead_in": 2.0,
        "tail": 1.1,
        "accent": "#f08a4b",
    },
    {
        "id": "ch3",
        "num": "03",
        "kicker": "CHAPTER II",
        "title_ta": "காரிருளும் சுதர்சன சக்கரமும்",
        "subtitle_ta": "லோகாலோக மலைக்கு அப்பால்",
        "mp3": "arjuna'sjourneyCP3.mp3",
        "srt": "arjuna'sjourneyCP3.srt",
        "lead_in": 2.0,
        "tail": 1.1,
        "accent": "#ffd166",
    },
    {
        "id": "ch4",
        "num": "04",
        "kicker": "CHAPTER III",
        "title_ta": "காலத்தைக் கடந்த பேரொளி",
        "subtitle_ta": "ஐம்புலன்களும் பிரம்மஜோதியும்",
        "mp3": "arjuna'sjourneyCP4.mp3",
        "srt": "arjuna'sjourneyCP4.srt",
        "lead_in": 2.0,
        "tail": 1.1,
        "accent": "#f9e3a8",
    },
    {
        "id": "ch5",
        "num": "05",
        "kicker": "CHAPTER IV",
        "title_ta": "ஆதிசேஷனில் மகாவிஷ்ணு",
        "subtitle_ta": "பிரளயக் கடலும் சரணாகதியும்",
        "mp3": "arjuna'sjourneyCP5.mp3",
        "srt": "arjuna'sjourneyCP5.srt",
        "lead_in": 2.0,
        "tail": 1.1,
        "accent": "#7ecaf0",
    },
    {
        "id": "ch6",
        "num": "06",
        "kicker": "CHAPTER V",
        "title_ta": "துளையும் அன்னை கங்கையும்",
        "subtitle_ta": "எண்ணற்ற பிரம்மாண்டங்களும் திருவிக்கிரமனும்",
        "mp3": "arjuna'sjourneyCP6.mp3",
        "srt": "arjuna'sjourneyCP6.srt",
        "lead_in": 2.0,
        "tail": 1.1,
        "accent": "#8ee0f7",
    },
    {
        "id": "ch7",
        "num": "∞",
        "kicker": "EPILOGUE",
        "title_ta": "உள்ளிருக்கும் பேரொளி",
        "subtitle_ta": "சாந்தோக்ய உபநிஷத் · ஓம் நமோ நாராயணாய",
        "mp3": "arjuna'sjourneyCP7.mp3",
        "srt": "arjuna'sjourneyCP7.srt",
        "lead_in": 2.0,
        "tail": 3.0,
        "accent": "#f6c96c",
    },
]

TS_RE = re.compile(
    r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})"
)


def to_seconds(h: str, m: str, s: str, ms: str) -> float:
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000.0


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return round(float(out), 3)


def parse_srt(path: Path, lead_in: float) -> list[dict]:
    raw = path.read_text(encoding="utf-8-sig").replace("\r\n", "\n").strip()
    blocks = re.split(r"\n\s*\n", raw)
    cues = []
    for block in blocks:
        lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
        if len(lines) < 2:
            continue
        ts_idx = 0
        if not TS_RE.search(lines[0]) and len(lines) >= 3 and TS_RE.search(lines[1]):
            ts_idx = 1
        m = TS_RE.search(lines[ts_idx])
        if not m:
            continue
        start_raw = to_seconds(*m.groups()[:4])
        end_raw = to_seconds(*m.groups()[4:])
        text = " ".join(lines[ts_idx + 1 :]).strip()
        if not text:
            continue
        if end_raw <= start_raw:
            end_raw = start_raw + 0.5
        cues.append(
            {
                "index": len(cues) + 1,
                "startRaw": round(start_raw, 3),
                "endRaw": round(end_raw, 3),
                "start": round(start_raw + lead_in, 3),
                "end": round(end_raw + lead_in, 3),
                "text": text,
            }
        )
    return cues


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    ASSET_DATA_DIR.mkdir(parents=True, exist_ok=True)

    cursor = 0.0
    chapters_out = []
    total_cues = 0

    print(f"{'ID':<6} {'Start':>8} {'AudioStart':>11} {'VO Dur':>8} {'CompDur':>8} {'End':>8} {'Cues':>5}")
    print("-" * 64)

    for spec in CHAPTERS:
        mp3_path = VOICE_DIR / spec["mp3"]
        srt_path = VOICE_DIR / spec["srt"]
        if not mp3_path.exists():
            raise FileNotFoundError(mp3_path)
        if not srt_path.exists():
            raise FileNotFoundError(srt_path)

        vo_dur = probe_duration(mp3_path)
        lead_in = spec["lead_in"]
        tail = spec["tail"]
        comp_dur = round(lead_in + vo_dur + tail, 3)
        start = round(cursor, 3)
        audio_start = round(start + lead_in, 3)
        end = round(start + comp_dur, 3)

        cues = parse_srt(srt_path, lead_in)
        total_cues += len(cues)

        chapters_out.append(
            {
                **spec,
                "start": start,
                "end": end,
                "audioStart": audio_start,
                "audioDuration": vo_dur,
                "duration": comp_dur,
                "audioSrc": f"voiceover/{spec['mp3']}",
                "srtSrc": f"voiceover/{spec['srt']}",
                "cues": cues,
            }
        )

        print(
            f"{spec['id']:<6} {start:8.3f} {audio_start:11.3f} {vo_dur:8.3f} {comp_dur:8.3f} {end:8.3f} {len(cues):5d}"
        )
        cursor = end

    total_duration = round(cursor, 3)
    payload = {
        "title": "அர்ஜுனனின் பிரபஞ்சப் பயணம் — ஏழு ஆவரணங்களுக்கு அப்பால்",
        "width": 1920,
        "height": 1080,
        "fps": 30,
        "totalDuration": total_duration,
        "totalCues": total_cues,
        "chapters": chapters_out,
    }

    json_path = DATA_DIR / "timeline.json"
    json_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    js_path = ASSET_DATA_DIR / "timeline.js"
    js_path.write_text(
        "window.ARJUNA_TIMELINE = " + json.dumps(payload, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )

    print("-" * 64)
    print(f"TOTAL DURATION: {total_duration:.3f}s ({total_duration/60:.2f} min) | {total_cues} cues")
    print(f"Wrote: {json_path}")
    print(f"Wrote: {js_path}")


if __name__ == "__main__":
    main()

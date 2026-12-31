#!/usr/bin/env python3
"""Generate HyperFrames root index.html and hyperframes.json from data/timeline.json."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TIMELINE = json.loads((ROOT / "data" / "timeline.json").read_text(encoding="utf-8"))


def main() -> None:
    dur = TIMELINE["totalDuration"]
    chapters = TIMELINE["chapters"]

    audio_tags = []
    chapter_markers = []
    for ch in chapters:
        audio_tags.append(
            f'      <audio id="vo-{ch["id"]}" class="clip" '
            f'src="{ch["audioSrc"]}" '
            f'data-start="{ch["audioStart"]:.3f}" '
            f'data-duration="{ch["audioDuration"]:.3f}" '
            f'data-volume="1" '
            f'data-fade-in="0.08" '
            f'data-fade-out="0.12" '
            f'data-track-index="1"></audio>'
        )
        chapter_markers.append(
            f'      <div id="mark-{ch["id"]}" class="clip hf-marker" '
            f'data-start="{ch["start"]:.3f}" '
            f'data-duration="{ch["duration"]:.3f}" '
            f'data-track-index="0" '
            f'data-label="{ch["num"]} {ch["title_ta"]}"></div>'
        )

    # Optional BGM hook: drop bgm/bgm_mix.mp3 in later and re-run generate_index.py
    bgm_tag = ""
    if (ROOT / "bgm" / "bgm_mix.mp3").exists():
        bgm_tag = (
            f'\n      <audio id="bgm" class="clip" src="bgm/bgm_mix.mp3" data-start="0.000" '
            f'data-duration="{dur:.3f}" data-volume="1" data-track-index="2"></audio>'
        )
    else:
        bgm_tag = "\n      <!-- Optional BGM: add bgm/bgm_mix.mp3 and re-run scripts/generate_index.py -->"

    sfx_tag = ""
    if (ROOT / "sfx" / "sfx_mix.mp3").exists():
        sfx_tag = (
            f'\n      <audio id="sfx" class="clip" src="sfx/sfx_mix.mp3" data-start="0.000" '
            f'data-duration="{dur:.3f}" data-volume="1" data-track-index="3"></audio>'
        )

    # Pictures are listed in the page so they are loaded before the first frame is captured
    image_tags = [
        f'        <img id="shot-{p.stem}" data-shot="{p.stem}" src="assets/images/{p.name}" alt="" />'
        for p in sorted((ROOT / "assets" / "images").glob("*.webp"))
    ]

    html = f"""<!doctype html>
<html lang="ta">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>{TIMELINE["title"]}</title>
    <link rel="stylesheet" href="assets/fonts/fonts.css" />
    <link rel="stylesheet" href="assets/styles.css" />
    <script src="assets/vendor/gsap.min.js"></script>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="main"
      data-start="0"
      data-duration="{dur:.3f}"
      data-width="1920"
      data-height="1080"
      data-fps="30"
    >
      <!-- HyperFrames visual chapter markers -->
{chr(10).join(chapter_markers)}

      <!-- Voiceover audio clips synced to SRT timeline -->
{chr(10).join(audio_tags)}{bgm_tag}{sfx_tag}

      <!-- Story pictures (hidden; drawn onto the canvas by assets/cinema.js) -->
      <div id="shot-assets">
{chr(10).join(image_tags)}
      </div>

      <!-- Picture, camera and effects canvas -->
      <canvas id="stage-canvas" width="1920" height="1080" data-layout-allow-overflow></canvas>
      <div id="atmosphere-layer"></div>
      <div id="film-grain"></div>
      <div id="cinema-frame"></div>
      <div id="dim"></div>
      <div id="scrim"></div>
      <div id="scrim-top"></div>
      <div id="scrim-side"></div>

      <!-- Sharp HarfBuzz Tamil overlay layers (populated per scene by player.js) -->
      <div id="overlay-layer"></div>

      <!-- Persistent top-left chapter pill -->
      <div id="chapter-hud" data-layout-ignore>
        <div id="hud-num" class="hud-num" data-layout-ignore>01</div>
        <div class="hud-meta">
          <div id="hud-kicker" class="hud-kicker" data-layout-ignore>PROLOGUE</div>
          <div id="hud-title" class="hud-title" data-layout-ignore>பிரம்மாண்டம் &amp; ஏழு சுவர்கள்</div>
        </div>
      </div>

      <!-- Fullscreen chapter bumper card -->
      <div id="chapter-bumper">
        <div id="bumper-kicker" class="bumper-kicker" data-layout-ignore>CHAPTER I</div>
        <div class="bumper-rule"></div>
        <div id="bumper-title" class="bumper-title">அர்ஜுனனின் சபதம்</div>
        <div id="bumper-sub" class="bumper-sub">துவாரகை · காண்டீபம் · சரபஞ்சரம்</div>
      </div>

      <!-- Exact SRT lower-third subtitle band -->
      <div id="subtitle-wrap">
        <div id="subtitle-box"></div>
      </div>

      <!-- Bottom golden progress indicator -->
      <div id="progress-track">
        <div id="progress-fill"></div>
      </div>

      <!-- Dip-to-black chapter transition cover -->
      <div id="fade-cover"></div>
    </div>

    <script src="assets/data/timeline.js"></script>
    <script src="assets/engine.js"></script>
    <script src="assets/data/shots.js"></script>
    <script src="assets/cinema.js"></script>
    <script src="assets/scenes/ch1.js"></script>
    <script src="assets/scenes/ch2.js"></script>
    <script src="assets/scenes/ch3.js"></script>
    <script src="assets/scenes/ch4.js"></script>
    <script src="assets/scenes/ch5.js"></script>
    <script src="assets/scenes/ch6.js"></script>
    <script src="assets/scenes/ch7.js"></script>
    <script src="assets/player.js"></script>
  </body>
</html>
"""
    out = ROOT / "index.html"
    out.write_text(html, encoding="utf-8")

    print(f"Wrote {out} ({dur:.3f}s, {len(chapters)} chapters, {len(audio_tags)} audio clips)")


if __name__ == "__main__":
    main()

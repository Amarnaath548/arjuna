/* Chapter 7: உள்ளிருக்கும் பேரொளி (Chandogya Upanishad — The Light Within & Epilogue) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch7 = {
  html: `
    <div id="ch7-upanishad" class="ov-item ov-left" data-side="0.9">
      <div class="kicker" data-layout-ignore>CHANDOGYA UPANISHAD</div>
      <div class="big-label">அந்தப் பேரொளி… உங்கள் இதயத்திற்குள்</div>
      <div class="hero-sub">ஏழு சுவர்களுக்கு அப்பால் அர்ஜுனன் கண்ட அதே ஒளி</div>
    </div>

    <div id="ch7-mantra" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>EPILOGUE · சரணாகதி</div>
      <div class="hero-title gold" style="font-size:86px;">ஓம் நமோ நாராயணாய</div>
      <div class="rule-gold"></div>
      <div class="hero-sub">உங்கள் வாழ்வில் அருளும் அமைதியும் நிறைந்திருக்கட்டும்</div>
    </div>

    <div id="ch7-cta" class="ov-item ov-center" data-dim="0.55">
      <div class="quote-box">
        <div class="quote-text" style="font-size:40px;">இந்த பிரபஞ்சத்தின் எல்லைக்கு வெளியே<br/>கால் வைக்க உங்களுக்கு வாய்ப்பு கிடைத்தால்,<br/>முதலில் எதைப் பார்க்க விரும்புவீர்கள்?</div>
        <div class="quote-src" style="font-size:26px;">உங்கள் எண்ணங்களைக் கீழே கமெண்டில் பகிருங்கள் ↓</div>
      </div>
    </div>
  `,

  // Pictures, camera moves and effects come from data/shots.js (drawn by cinema.js).
  // This only adds the extra graphics and keeps the titles in sync.
  draw(ctx, lt, dur, ch, H, ui) {
    const { lerp, invLerp, easeOutCubic, windowEnv } = H;

    // Overlays
    ui.set('ch7-upanishad', windowEnv(lt, 14.5, 28.5, 0.8, 0.9));
    ui.set('ch7-mantra', windowEnv(lt, 41.8, 50.6, 0.7, 0.9), 0, 0, lerp(0.95, 1.0, easeOutCubic(invLerp(41.8, 43.4, lt))));
    ui.set('ch7-cta', windowEnv(lt, 52.2, 63.6, 0.8, 0.9));
  },
};

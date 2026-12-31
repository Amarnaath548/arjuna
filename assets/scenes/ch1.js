/* Chapter 1: பிரம்மாண்டம் & ஏழு சுவர்கள் (Brahmanda & The 7 Cosmic Walls) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch1 = {
  html: `
    <div id="ch1-title" class="ov-item ov-center" data-dim="0.5">
      <div class="kicker" data-layout-ignore>PROLOGUE · பிரபஞ்சத்தின் ரகசியம்</div>
      <div class="hero-title gold">அர்ஜுனனின்<br/>பிரபஞ்சப் பயணம்</div>
      <div class="rule-gold"></div>
      <div class="hero-sub">ஏழு ஆவரணங்களுக்கு அப்பால் சென்று திரும்பிய ஒரு மனிதன்</div>
    </div>

    <div id="ch1-egg-lbl" class="ov-item ov-left" data-side="0.9" style="width:720px;margin-top:-170px;">
      <div class="pill-tag">விஷ்ணு புராணம் · VISHNU PURANA</div>
      <div class="big-label" style="margin-top:14px;">பிரம்மாண்டம்</div>
      <div class="hero-sub" style="margin-top:6px;">பிரம்மாவின் மாபெரும் முட்டை — 14 லோகங்கள் உள்ளடக்கிய ஓடு</div>
    </div>

    <div id="ch1-walls-panel" class="ov-item ov-left" data-side="0.9" style="width:660px;margin-top:-325px;">
      <div class="kicker" data-layout-ignore>SRIMAD BHAGAVATAM · SKANDHA 6</div>
      <div class="big-label" style="font-size:48px;margin-top:6px;">ஏழு ஆவரணங்கள்</div>
      <div class="rule-left"></div>
      <div class="layer-list">
        <div id="ch1-w1" class="layer-row" style="border-left-color:#c99052;opacity:0;"><span class="layer-num">01</span>பூமி · மண் சுவர்</div>
        <div id="ch1-w2" class="layer-row" style="border-left-color:#4db2e8;opacity:0;"><span class="layer-num">02</span>நீர்</div>
        <div id="ch1-w3" class="layer-row" style="border-left-color:#f47a38;opacity:0;"><span class="layer-num">03</span>நெருப்பு</div>
        <div id="ch1-w4" class="layer-row" style="border-left-color:#8cdad4;opacity:0;"><span class="layer-num">04</span>காற்று</div>
        <div id="ch1-w5" class="layer-row" style="border-left-color:#6e7df0;opacity:0;"><span class="layer-num">05</span>ஆகாயம்</div>
        <div id="ch1-w6" class="layer-row" style="border-left-color:#c49bff;opacity:0;"><span class="layer-num">06</span>மஹத் தத்துவம் — பேரறிவு</div>
        <div id="ch1-w7" class="layer-row" style="border-left-color:#f8df94;opacity:0;"><span class="layer-num">07</span>அகங்காரம் — "நான்" உணர்வு</div>
      </div>
    </div>

    <div id="ch1-10x" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>COSMIC THICKNESS SCALE</div>
      <div class="stat-big" style="font-size:112px;margin-top:8px;">× 10</div>
      <div class="hero-sub">ஒவ்வொரு சுவரும் முந்தைய சுவரை விட பத்து மடங்கு தடிமனானது</div>
    </div>

    <div id="ch1-arjuna" class="ov-item ov-lower">
      <div class="kicker" data-layout-ignore>THE ONE WHO CROSSED</div>
      <div class="hero-title gold" style="font-size:110px;">அர்ஜுனன்</div>
      <div class="rule-gold"></div>
      <div class="hero-sub">தகர்க்க முடியாத ஏழு அடுக்குகளையும் கடந்தவன்</div>
    </div>
  `,

  // Pictures, camera moves and effects come from data/shots.js (drawn by cinema.js).
  // This only adds the extra graphics and keeps the titles in sync.
  draw(ctx, lt, dur, ch, H, ui) {
    const { clamp, lerp, invLerp, easeOutCubic, windowEnv } = H;

    // HTML Overlay synchronization
    ui.set('ch1-title', windowEnv(lt, 26.8, 37.2, 0.9, 0.9), 0, lerp(16, 0, easeOutCubic(invLerp(26.8, 28.4, lt))));
    ui.set('ch1-egg-lbl', windowEnv(lt, 45.5, 57.5, 0.8, 0.8), 0, lerp(-14, 0, easeOutCubic(invLerp(45.5, 47.0, lt))));

    const panelA = windowEnv(lt, 73.2, 107.6, 0.8, 0.7);
    ui.set('ch1-walls-panel', panelA, lerp(-28, 0, easeOutCubic(invLerp(73.2, 74.6, lt))), 0);
    const wTimes = [75.4, 78.6, 80.5, 82.8, 85.2, 96.4, 101.2];
    for (let i = 0; i < wTimes.length; i++) {
      const el = document.getElementById(`ch1-w${i + 1}`);
      if (el) {
        const wa = clamp(invLerp(wTimes[i] - 0.1, wTimes[i] + 0.55, lt));
        el.style.opacity = wa.toFixed(3);
        el.style.transform = `translateX(${lerp(-18, 0, easeOutCubic(wa)).toFixed(1)}px)`;
      }
    }

    ui.set('ch1-10x', windowEnv(lt, 108.0, 115.6, 0.65, 0.75), 0, 0, lerp(0.88, 1.02, easeOutCubic(invLerp(108.0, 110.2, lt))));
    ui.set('ch1-arjuna', windowEnv(lt, 120.5, 126.4, 0.6, 0.5), 0, 0, lerp(0.92, 1.0, easeOutCubic(invLerp(120.5, 122.2, lt))));
  },
};

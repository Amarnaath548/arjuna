/* Chapter 3: காரிருளும் சுதர்சன சக்கரமும் (Divine Chariot, Lokaloka Void & Sudarshana Chakra) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch3 = {
  html: `
    <div id="ch3-krishna" class="ov-item ov-lower" data-replaces-sub="1">
      <div class="quote-box">
        <div class="quote-text">“கலங்காதே பார்த்தா, என்னுடன் வா.<br/>உன் சபதத்தை நான் நிறைவேற்றித் தருகிறேன்”</div>
        <div class="quote-src">— பகவான் ஸ்ரீ கிருஷ்ணர்</div>
      </div>
    </div>

    <div id="ch3-horses" class="ov-item ov-lower">
      <div class="kicker" data-layout-ignore>FOUR DIVINE STEEDS</div>
      <div class="grid-4 grid-row">
        <div id="ch3-h1" class="horse-badge" style="opacity:0;"><span data-layout-ignore>STEED I</span>சைவ்யம்</div>
        <div id="ch3-h2" class="horse-badge" style="opacity:0;"><span data-layout-ignore>STEED II</span>சுக்ரீவம்</div>
        <div id="ch3-h3" class="horse-badge" style="opacity:0;"><span data-layout-ignore>STEED III</span>மேகபுஷ்பம்</div>
        <div id="ch3-h4" class="horse-badge" style="opacity:0;"><span data-layout-ignore>STEED IV</span>பலாஹகம்</div>
      </div>
    </div>

    <div id="ch3-loka" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>BOUNDARY OF LIGHT &amp; DARK</div>
      <div class="big-label">லோகாலோக மலை</div>
      <div class="hero-sub">ஏழு தீவுகள் · ஏழு சமுத்திரங்கள் கடந்து</div>
    </div>

    <div id="ch3-void" class="ov-item ov-top">
      <div class="hero-sub" style="font-size:36px;color:rgba(215,222,240,0.78);letter-spacing:0.06em;">சூரியன் இல்லை · சந்திரன் இல்லை · ஒரு நட்சத்திரம் கூட இல்லை</div>
    </div>

    <div id="ch3-cta" class="ov-item ov-lower">
      <div class="kicker" data-layout-ignore style="margin-bottom:20px;">SUPPORT THIS JOURNEY</div>
      <div class="cta-emblem">
        <div class="cta-action">👍 &nbsp;லைக் செய்யுங்கள்</div>
        <div class="cta-dot"></div>
        <div class="cta-action" style="color:#f6d070;">🔔 &nbsp;சப்ஸ்கிரைப்</div>
      </div>
    </div>

    <div id="ch3-chakra-lbl" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>THOUSAND SUNS BLAZING</div>
      <div class="hero-title gold" style="font-size:74px;">சுதர்சன சக்கரம்</div>
      <div class="hero-sub">காரிருளை இரண்டாகப் பிளந்த ஒளிப்பாதை</div>
    </div>

    <div id="ch3-reveal" class="ov-item ov-lower">
      <div class="pill-tag">அந்தக் காரிருள் தான்… பிரபஞ்சத்தின் ஏழு அடுக்குச் சுவர்கள்</div>
    </div>
  `,

  // Pictures, camera moves and effects come from data/shots.js (drawn by cinema.js).
  // This only adds the extra graphics and keeps the titles in sync.
  draw(ctx, lt, dur, ch, H, ui) {
    const { clamp, lerp, invLerp, easeOutCubic, windowEnv } = H;

    // Overlays
    ui.set('ch3-krishna', windowEnv(lt, 12.5, 18.4, 0.35, 0.4));
    ui.set('ch3-horses', windowEnv(lt, 21.8, 30.8, 0.5, 0.7));
    const hTimes = [22.4, 23.3, 24.3, 25.5];
    for (let i = 0; i < 4; i++) {
      const el = document.getElementById(`ch3-h${i + 1}`);
      if (el) {
        const ha = clamp(invLerp(hTimes[i] - 0.15, hTimes[i] + 0.45, lt));
        el.style.opacity = ha.toFixed(3);
        el.style.transform = `translateY(${lerp(14, 0, easeOutCubic(ha)).toFixed(1)}px)`;
      }
    }
    ui.set('ch3-loka', windowEnv(lt, 35.8, 44.2, 0.7, 0.8));
    ui.set('ch3-void', windowEnv(lt, 44.6, 54.0, 0.8, 0.8));
    ui.set('ch3-cta', windowEnv(lt, 60.2, 69.2, 0.7, 0.8), 0, 0, lerp(0.92, 1.0, easeOutCubic(invLerp(60.2, 61.8, lt))));
    ui.set('ch3-chakra-lbl', windowEnv(lt, 82.6, 93.8, 0.6, 0.8));
    ui.set('ch3-reveal', windowEnv(lt, 98.2, 108.8, 0.7, 0.7));
  },
};

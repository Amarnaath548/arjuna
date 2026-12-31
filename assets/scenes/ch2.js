/* Chapter 2: அர்ஜுனனின் சபதம் (Dwaraka, Sharapanjara Arrow Fortress & Fire Vow) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch2 = {
  html: `
    <div id="ch2-dwarka" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>SRIMAD BHAGAVATAM · SKANDHA 10</div>
      <div class="hero-title gold" style="font-size:66px;">புனித துவாரகை</div>
      <div class="hero-sub">பகவான் ஸ்ரீ கிருஷ்ணர் ஆட்சி செய்த தங்க நகரம்</div>
    </div>

    <div id="ch2-lost" class="ov-item ov-lower">
      <div class="pill-tag" style="color:#ffae7a;border-color:rgba(244,138,74,0.5);">8 குழந்தைகள் மறைந்தன · 9-ஆவது சோதனை</div>
    </div>

    <div id="ch2-vow" class="ov-item ov-lower" data-replaces-sub="1">
      <div class="quote-box">
        <div class="quote-text">“உன் குழந்தையை நான் காப்பாற்றுவேன்.<br/>தவறினால், இந்த அக்னியில் விழுந்து உயிரை மாய்த்துக் கொள்வேன்”</div>
        <div class="quote-src">— காண்டீபன் அர்ஜுனனின் சபதம்</div>
      </div>
    </div>

    <div id="ch2-fort-lbl" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>IMPENETRABLE FORTRESS</div>
      <div class="big-label">சரபஞ்சரம் — அம்புக் கோட்டை</div>
      <div class="hero-sub">காற்று கூட உள்ளே புக முடியாத கவசம்</div>
    </div>

    <div id="ch2-vanish-lbl" class="ov-item ov-top">
      <div class="pill-tag" style="color:#ffe29a;">ஒரு கீறல் கூட இல்லை… ஆனால் குழந்தை மாயமானது</div>
    </div>

    <div id="ch2-search-lbl" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>SEARCHING ALL 14 WORLDS</div>
      <div class="big-label">இந்திரலோகம் · யமலோகம் · 14 லோகங்கள்</div>
      <div class="hero-sub">எங்குமே அந்தக் குழந்தை இல்லை</div>
    </div>

    <div id="ch2-fire-lbl" class="ov-item ov-top">
      <div class="hero-title" style="color:#ffcf87;font-size:66px;">சபதத்தைக் காக்கும் அக்னிப் பிரவேசம்</div>
    </div>
  `,

  // Pictures, camera moves and effects come from data/shots.js (drawn by cinema.js).
  // This only adds the extra graphics and keeps the titles in sync.
  draw(ctx, lt, dur, ch, H, ui) {
    const { W, H: CH, TAU, invLerp, smooth, windowEnv } = H;

    // Eight child-lights fade one by one; the ninth keeps burning
    const sparksEnv = windowEnv(lt, 19.6, 31.0, 0.7, 0.9);
    if (sparksEnv > 0.01) {
      for (let i = 0; i < 9; i++) {
        const isNinth = i === 8;
        const gone = smooth(invLerp(20.6 + i * 0.9, 22.0 + i * 0.9, lt));
        const a = sparksEnv * (isNinth ? 1 : 1 - gone);
        if (a <= 0.02) continue;
        const x = W * 0.5 + (i - 4) * 100;
        const y = CH * 0.13 - (isNinth ? 0 : gone * 90);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        H.drawGlow(ctx, x, y, isNinth ? 90 : 54, isNinth ? '255,222,126' : '255,160,96', a * 0.95);
        ctx.fillStyle = isNinth ? '#fff8dc' : '#ffd8a8';
        ctx.beginPath();
        ctx.arc(x, y, isNinth ? 12 : 8, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }

    // Overlays
    ui.set('ch2-dwarka', windowEnv(lt, 6.2, 14.5, 0.7, 0.8));
    ui.set('ch2-lost', windowEnv(lt, 19.8, 30.8, 0.6, 0.7));
    ui.set('ch2-vow', windowEnv(lt, 43.0, 49.3, 0.35, 0.4));
    ui.set('ch2-fort-lbl', windowEnv(lt, 55.2, 66.2, 0.7, 0.7));
    ui.set('ch2-vanish-lbl', windowEnv(lt, 77.2, 82.0, 0.5, 0.6));
    ui.set('ch2-search-lbl', windowEnv(lt, 85.4, 94.8, 0.6, 0.7));
    ui.set('ch2-fire-lbl', windowEnv(lt, 98.2, 104.2, 0.6, 0.5));
  },
};

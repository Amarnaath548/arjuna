/* Chapter 4: காலத்தைக் கடந்த பேரொளி (Dissolving Five Senses, Time & The Brahmajyoti) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch4 = {
  html: `
    <div id="ch4-yogi" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>SRIMAD BHAGAVATAM · SKANDHA 2</div>
      <div class="big-label">ஐம்புலன்களைக் கரைத்தல்</div>
      <div class="sense-grid">
        <div id="ch4-s1" class="sense-chip" style="opacity:0;">வாசனை</div>
        <div id="ch4-s2" class="sense-chip" style="opacity:0;">சுவை</div>
        <div id="ch4-s3" class="sense-chip" style="opacity:0;">பார்வை</div>
        <div id="ch4-s4" class="sense-chip" style="opacity:0;">தொடு உணர்வு</div>
        <div id="ch4-s5" class="sense-chip" style="opacity:0;">சத்தம்</div>
        <div id="ch4-s6" class="sense-chip" style="opacity:0;border-color:#ffd87a;color:#ffd87a;">“நான்”</div>
      </div>
    </div>

    <div id="ch4-time" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>BEYOND TIME</div>
      <div class="big-label">காலத்திற்கும் அதிகாரம் இல்லாத தளம்</div>
    </div>

    <div id="ch4-paramatma" class="ov-item ov-lower">
      <div class="kicker" data-layout-ignore>WHY ARJUNA WAS SPARED</div>
      <div class="hero-title gold" style="font-size:64px;">சாட்சாத் பரமாத்மா</div>
      <div class="rule-gold"></div>
      <div class="hero-sub">அவன் தேரின் கடிவாளத்தைப் பிடித்திருந்தது பகவானே!</div>
    </div>

    <div id="ch4-jyoti" class="ov-item ov-lower">
      <div class="kicker" data-layout-ignore>BOUNDLESS EFFULGENCE</div>
      <div class="hero-title gold" style="font-size:88px;">பிரம்மஜோதி</div>
      <div class="hero-sub">ஆதியும் அந்தமும் இல்லாத பேரொளி</div>
    </div>
  `,

  // Pictures, camera moves and effects come from data/shots.js (drawn by cinema.js).
  // This only adds the extra graphics and keeps the titles in sync.
  draw(ctx, lt, dur, ch, H, ui) {
    const { W, H: CH, TAU, clamp, lerp, invLerp, smooth, easeOutCubic, windowEnv } = H;

    // A clock face that slows to a stop: time loses its hold
    const timeEnv = windowEnv(lt, 30.4, 35.8, 0.8, 0.9);
    if (timeEnv > 0.01) {
      const cx = W * 0.5;
      const cy = CH * 0.52;
      const slow = 1 - smooth(invLerp(30.8, 34.6, lt));
      const angle = lt * 1.6 * slow;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      H.drawOrbitalTicks(ctx, cx, cy, 340, 60, angle, 1, '#ffe2a0', timeEnv * 0.8, 5);
      ctx.globalAlpha = timeEnv * 0.75;
      ctx.strokeStyle = '#ffe2a0';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, 340, 0, TAU); ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle) * 270, cy + Math.sin(angle) * 270); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle * 0.25 - 1.2) * 180, cy + Math.sin(angle * 0.25 - 1.2) * 180); ctx.stroke();
      ctx.restore();
    }

    // Overlays
    ui.set('ch4-yogi', windowEnv(lt, 16.5, 29.8, 0.6, 0.8));
    const sTimes = [18.4, 20.0, 21.4, 22.4, 23.4, 27.0];
    for (let i = 0; i < 6; i++) {
      const el = document.getElementById(`ch4-s${i + 1}`);
      if (el) {
        const sa = clamp(invLerp(sTimes[i] - 0.15, sTimes[i] + 0.4, lt));
        const fadeOut = i < 5 ? 1 - 0.3 * smooth(invLerp(sTimes[i] + 0.9, sTimes[i] + 1.8, lt)) : 1;
        el.style.opacity = (sa * fadeOut).toFixed(3);
      }
    }
    ui.set('ch4-time', windowEnv(lt, 30.2, 35.8, 0.5, 0.6));
    ui.set('ch4-paramatma', windowEnv(lt, 39.2, 45.4, 0.6, 0.6));
    ui.set('ch4-jyoti', windowEnv(lt, 48.4, 62.2, 0.8, 0.7), 0, 0, lerp(0.94, 1.0, easeOutCubic(invLerp(48.4, 51.0, lt))));
  },
};

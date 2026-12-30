/* Chapter 1: பிரம்மாண்டம் & ஏழு சுவர்கள் (Brahmanda & The 7 Cosmic Walls) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch1 = {
  html: `
    <div id="ch1-title" class="ov-item ov-center" data-dim="0.25">
      <div class="kicker" data-layout-ignore>PROLOGUE · பிரபஞ்சத்தின் ரகசியம்</div>
      <div class="hero-title gold">அர்ஜுனனின்<br/>பிரபஞ்சப் பயணம்</div>
      <div class="rule-gold"></div>
      <div class="hero-sub">ஏழு ஆவரணங்களுக்கு அப்பால் சென்று திரும்பிய ஒரு மனிதன்</div>
    </div>

    <div id="ch1-egg-lbl" class="ov-item ov-top">
      <div class="pill-tag">விஷ்ணு புராணம் · VISHNU PURANA</div>
      <div class="big-label" style="margin-top:14px;">பிரம்மாண்டம்</div>
      <div class="hero-sub" style="margin-top:6px;">பிரம்மாவின் மாபெரும் முட்டை — 14 லோகங்கள் உள்ளடக்கிய ஓடு</div>
    </div>

    <div id="ch1-walls-panel" class="ov-item ov-left" style="width:660px;margin-top:-325px;">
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

    <div id="ch1-arjuna" class="ov-item ov-center" data-dim="0.22">
      <div class="kicker" data-layout-ignore>THE ONE WHO CROSSED</div>
      <div class="hero-title gold" style="font-size:110px;">அர்ஜுனன்</div>
      <div class="rule-gold"></div>
      <div class="hero-sub">தகர்க்க முடியாத ஏழு அடுக்குகளையும் கடந்தவன்</div>
    </div>
  `,

  draw(ctx, lt, dur, ch, H, ui) {
    const { W, H: CH, TAU, clamp, lerp, invLerp, smooth, easeOutCubic, easeInOutSine, windowEnv } = H;

    // Palette shifts subtly from deep indigo cosmos to warm gold reveal
    const endWarm = smooth(invLerp(112, 126, lt));
    H.fillCosmicBg(ctx,
      endWarm > 0.2 ? '#121226' : '#090e20',
      endWarm > 0.2 ? '#1e1930' : '#121c3a',
      '#03050c',
      Math.sin(lt * 0.25) * 40,
      Math.cos(lt * 0.18) * 24
    );

    H.drawNebula(ctx, W * 0.3, CH * 0.35, 520, 320, 0.3, '64,108,195', 0.16);
    H.drawNebula(ctx, W * 0.74, CH * 0.62, 480, 290, -0.4, '182,132,68', 0.11);
    H.drawStarfield(ctx, 'ch1-stars', lt, 0.82, 220, 0.7);
    H.drawMotes(ctx, 'ch1-motes', lt, '248,214,132', 0.48, 36, -1);

    // Subtle sacred orbital compass framing the egg
    const compassA = windowEnv(lt, 0.5, 115, 1.5, 1.2) * 0.22;
    H.drawOrbitalTicks(ctx, W * 0.5, CH * 0.48, 430, 72, lt, 0.025, '#f0c96d', compassA, 6);
    H.drawMandala(ctx, W * 0.5, CH * 0.48, 490, 12, lt, -0.015, '#e8be6c', compassA * 0.45);

    // Beat 1 & 2 (0 - 65s): Cosmic Egg + Tiny Hole + Sacred Beam + 14 Lokas
    if (lt < 76) {
      const eggEnter = easeOutCubic(invLerp(0.4, 3.8, lt));
      const eggFade = 1 - smooth(invLerp(65, 75, lt));
      const eggX = W * 0.5;
      const eggY = CH * 0.48;
      const rx = lerp(120, 295, eggEnter) * (1 + 0.015 * Math.sin(lt * 0.8));
      const ry = rx * 1.22;

      // Hole opens around lt 11.2..26
      const crackAmt = clamp(invLerp(10.8, 13.5, lt) * (1 - 0.5 * invLerp(30, 38, lt)));
      // Sacred light beam pouring down through the hole (lt 15..28)
      const beamA = windowEnv(lt, 14.5, 29.5, 1.4, 2.2);
      if (beamA > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const topY = eggY - ry;
        const g = ctx.createLinearGradient(eggX, topY, eggX, CH);
        g.addColorStop(0, `rgba(240,252,255,${(0.75 * beamA).toFixed(3)})`);
        g.addColorStop(0.45, `rgba(125,220,252,${(0.32 * beamA).toFixed(3)})`);
        g.addColorStop(1, 'rgba(125,220,252,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(eggX - 10, topY);
        ctx.lineTo(eggX + 10, topY);
        ctx.lineTo(eggX + 150, CH);
        ctx.lineTo(eggX - 150, CH);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      H.drawBrahmandaEgg(ctx, eggX, eggY, rx, ry, lt, {
        alpha: eggEnter * eggFade,
        crack: crackAmt,
        shellWidth: 6,
      });

      // 14 Lokas stacked gently inside egg during Vishnu Purana beat (38..62s)
      const lokasA = windowEnv(lt, 42, 62, 1.6, 1.8) * eggFade;
      if (lokasA > 0.01) {
        ctx.save();
        ctx.globalAlpha = lokasA;
        for (let i = 0; i < 14; i++) {
          const frac = (i / 13) * 2 - 1;
          const yy = eggY + frac * (ry * 0.72);
          const halfW = Math.sqrt(Math.max(0.05, 1 - (frac * 0.78) ** 2)) * rx * 0.78;
          const isMid = i === 6;
          ctx.strokeStyle = isMid ? '#ffd978' : 'rgba(160,214,255,0.52)';
          ctx.lineWidth = isMid ? 3 : 1.4;
          ctx.beginPath();
          ctx.ellipse(eggX, yy, halfW, halfW * 0.14, 0, 0, TAU);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Beat 3 (64 - 118s): The 7 Concentric Cosmic Walls (shifted right to balance left label list)
    const wallsEnv = windowEnv(lt, 64.5, 118.2, 1.2, 1.4);
    if (wallsEnv > 0.01) {
      const shiftRight = smooth(invLerp(73, 76, lt)) * (1 - smooth(invLerp(106.5, 108.5, lt)));
      const cx = lerp(W * 0.5, W * 0.67, shiftRight);
      const cy = CH * 0.48;
      const expand10x = smooth(invLerp(107.8, 114.2, lt));

      const wallSpecs = [
        { at: 75.4, col: '#c99052', rgb: '201,144,82', w: 12 },   // Earth
        { at: 78.6, col: '#4db2e8', rgb: '77,178,232', w: 14 },   // Water
        { at: 80.5, col: '#f47a38', rgb: '244,122,56', w: 17 },   // Fire
        { at: 82.8, col: '#8cdad4', rgb: '140,218,212', w: 20 },  // Air
        { at: 85.2, col: '#6e7df0', rgb: '110,125,240', w: 24 },  // Space
        { at: 96.4, col: '#c49bff', rgb: '196,155,255', w: 29 },  // Mahat
        { at: 101.2, col: '#f8df94', rgb: '248,223,148', w: 34 }, // Ahankara
      ];

      // Core universe sphere
      H.drawBrahmandaEgg(ctx, cx, cy, lerp(78, 52, expand10x), lerp(92, 62, expand10x), lt, {
        alpha: wallsEnv,
        shellWidth: 3.5,
      });

      let rAccum = lerp(96, 66, expand10x);
      for (let i = 0; i < wallSpecs.length; i++) {
        const ws = wallSpecs[i];
        const grow = easeOutCubic(invLerp(ws.at, ws.at + 1.8, lt));
        const baseStep = lerp(ws.w + 18, ws.w * Math.pow(1.42, i) * 0.72 + 18, expand10x);
        const rad = rAccum + baseStep * 0.5;
        rAccum += baseStep;

        const preAlpha = 0.14;
        const a = wallsEnv * lerp(preAlpha, 0.92, grow);
        const pulse = 1 + 0.012 * Math.sin(lt * (1.5 - i * 0.12) + i);

        ctx.save();
        ctx.strokeStyle = ws.col;
        ctx.globalAlpha = clamp(a * 0.34);
        ctx.lineWidth = lerp(ws.w * 0.85, baseStep * 0.68, expand10x);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rad * pulse, rad * pulse * 0.92, 0, 0, TAU);
        ctx.stroke();

        ctx.globalAlpha = clamp(a);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, (rad + baseStep * 0.25) * pulse, (rad + baseStep * 0.25) * pulse * 0.92, 0, 0, TAU);
        ctx.stroke();

        if (grow > 0.05 && grow < 0.99) {
          ctx.globalCompositeOperation = 'lighter';
          H.drawWaveRing(ctx, cx, cy, rad * pulse, 7 * (1 - grow), 8, lt, ws.col, (1 - grow) * 0.85, 3);
        }
        ctx.restore();
      }
    }

    // Beat 4 (115.6 - 126.5s): Reveal of Arjuna & Gandiva
    const arjA = windowEnv(lt, 115.6, 126.5, 1.1, 0.6);
    if (arjA > 0.01) {
      H.drawRadiantRays(ctx, W * 0.5, CH * 0.48, 20, 820, lt, '255,214,122', 0.18 * arjA, 0.05);
      H.drawGandivaBow(ctx, W * 0.5 - 32, CH * 0.48, 1.48, -0.35, 0.35 * arjA, arjA * 0.32, '255,210,115');
    }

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

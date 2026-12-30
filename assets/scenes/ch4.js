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

    <div id="ch4-paramatma" class="ov-item ov-center" data-dim="0.22">
      <div class="kicker" data-layout-ignore>WHY ARJUNA WAS SPARED</div>
      <div class="hero-title gold" style="font-size:64px;">சாட்சாத் பரமாத்மா</div>
      <div class="rule-gold"></div>
      <div class="hero-sub">அவன் தேரின் கடிவாளத்தைப் பிடித்திருந்தது பகவானே!</div>
    </div>

    <div id="ch4-jyoti" class="ov-item ov-center">
      <div class="kicker" data-layout-ignore style="color:#4a330e;text-shadow:none;">BOUNDLESS EFFULGENCE</div>
      <div class="hero-title" style="color:#2b1a04;font-size:88px;text-shadow:0 0 40px rgba(255,255,255,0.95);">பிரம்மஜோதி</div>
      <div class="hero-sub" style="color:#3e290a;text-shadow:none;">ஆதியும் அந்தமும் இல்லாத பேரொளி</div>
    </div>
  `,

  draw(ctx, lt, dur, ch, H, ui) {
    const { W, H: CH, TAU, clamp, lerp, invLerp, smooth, easeOutCubic, windowEnv } = H;

    const jyotiAmt = smooth(invLerp(45.5, 51.5, lt));

    // Background morphs from deep cosmic violet-indigo -> blazing white-gold Brahmajyoti!
    if (jyotiAmt < 0.99) {
      H.fillCosmicBg(ctx, '#0a0b1d', '#181838', '#04040c');
      H.drawStarfield(ctx, 'ch4-stars', lt, (1 - jyotiAmt) * 0.78, 180, 0.35);
    }

    // Beat 1 (2 - 30s): Yogi silhouette surrounded by 5 dissolving sense rings + ego ring
    const yogiEnv = windowEnv(lt, 2.0, 35.0, 0.9, 1.1);
    if (yogiEnv > 0.01) {
      const cx = W * 0.5;
      const cy = CH * 0.57;
      const dissolveTimes = [18.5, 20.0, 21.4, 22.4, 23.4];
      const senseCols = ['#8ce0b2', '#f7b267', '#7ad0ff', '#d4a6ff', '#f78cb8'];

      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI / 2 + (i / 5) * TAU;
        const dis = smooth(invLerp(dissolveTimes[i], dissolveTimes[i] + 1.8, lt));
        const rOrbit = 225 + dis * 70;
        const ox = cx + Math.cos(ang) * rOrbit;
        const oy = cy - 20 + Math.sin(ang) * rOrbit * 0.78;
        const a = yogiEnv * (1 - dis * 0.92);
        if (a > 0.02) {
          H.drawMandala(ctx, ox, oy, 38 + dis * 28, 8, lt, 0.35, senseCols[i], a * 0.85);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          H.drawGlow(ctx, ox, oy, 64, '255,232,175', a * 0.35);
          ctx.restore();
        }
      }

      // Ego ring ("I") shattering at lt 27.2
      const egoBreak = smooth(invLerp(27.0, 29.8, lt));
      const egoA = yogiEnv * (1 - egoBreak);
      if (egoA > 0.02) {
        H.drawWaveRing(ctx, cx, cy - 20, 145 + egoBreak * 160, 8 * egoBreak, 10, lt, '#ffd87a', egoA * 0.9, 3);
      }

      H.drawHumanMeditator(ctx, cx, cy, 1.05, lt, yogiEnv, 0.25 + egoBreak * 0.5);
    }

    // Beat 2 (29.8 - 36s): Cosmic Clock of Time slowing to a stop
    const timeEnv = windowEnv(lt, 29.5, 36.2, 0.8, 1.0);
    if (timeEnv > 0.01) {
      const cx = W * 0.5;
      const cy = CH * 0.52;
      const slow = 1 - smooth(invLerp(30.2, 34.4, lt));
      const angle = lt * 1.6 * slow;
      ctx.save();
      ctx.globalAlpha = timeEnv * (0.45 + 0.55 * slow);
      H.drawOrbitalTicks(ctx, cx, cy, 290, 60, angle, 1, '#f0c96d', timeEnv, 5);
      ctx.strokeStyle = '#f0c96d';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, 290, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 18, 0, TAU); ctx.stroke();
      // Hands slowing to stillness
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle) * 210, cy + Math.sin(angle) * 210); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle * 0.25 - 1.2) * 140, cy + Math.sin(angle * 0.25 - 1.2) * 140); ctx.stroke();
      ctx.restore();
    }

    // Beat 3 (35.6 - 45.8s): Golden Reins of Paramatma
    const reinsEnv = windowEnv(lt, 35.6, 46.2, 0.8, 0.9);
    if (reinsEnv > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = -2; i <= 2; i++) {
        ctx.strokeStyle = `rgba(255,218,128,${(0.55 * reinsEnv).toFixed(3)})`;
        ctx.lineWidth = i === 0 ? 5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(0, CH * 0.56 + i * 26);
        ctx.bezierCurveTo(
          W * 0.35, CH * 0.42 + i * 18 + Math.sin(lt * 2 + i) * 14,
          W * 0.65, CH * 0.64 + i * 12,
          W, CH * 0.48 + i * 22
        );
        ctx.stroke();
      }
      H.drawGlow(ctx, W * 0.5, CH * 0.5, 420, '255,220,130', 0.26 * reinsEnv);
      ctx.restore();
    }

    // Beat 4 (45.2 - 62.9s): BRAHMAJYOTI — Boundless Pearlescent Effulgence!
    if (jyotiAmt > 0.01) {
      const cx = W * 0.5;
      const cy = CH * 0.48;
      // Expanding curtain split revealing pure golden-white radiance
      const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 1300);
      g.addColorStop(0, `rgba(255,255,248,${jyotiAmt.toFixed(3)})`);
      g.addColorStop(0.42, `rgba(255,240,192,${jyotiAmt.toFixed(3)})`);
      g.addColorStop(0.78, `rgba(242,196,104,${(jyotiAmt * 0.96).toFixed(3)})`);
      g.addColorStop(1, `rgba(218,158,64,${(jyotiAmt * 0.92).toFixed(3)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, CH);

      H.drawRadiantRays(ctx, cx, cy, 24, 1350, lt, '255,252,235', 0.26 * jyotiAmt, 0.06);
      H.drawMandala(ctx, cx, cy, lerp(160, 560, jyotiAmt), 16, lt, 0.04, 'rgba(255,255,255,0.65)', 0.32 * jyotiAmt);
      H.drawMotes(ctx, 'ch4-light', lt * 1.6, '255,255,255', 0.8 * jyotiAmt, 60, -1);

      // Parting dark veil curtains sliding outward
      const open = easeOutCubic(invLerp(45.5, 48.2, lt));
      if (open < 0.99) {
        const wHalf = (W * 0.5) * (1 - open);
        ctx.fillStyle = '#04050d';
        ctx.fillRect(0, 0, wHalf, CH);
        ctx.fillRect(W - wHalf, 0, wHalf, CH);
      }
    }

    // Overlays
    ui.set('ch4-yogi', windowEnv(lt, 16.5, 29.8, 0.6, 0.8));
    const sTimes = [18.4, 20.0, 21.4, 22.4, 23.4, 27.0];
    for (let i = 0; i < 6; i++) {
      const el = document.getElementById(`ch4-s${i + 1}`);
      if (el) {
        const sa = clamp(invLerp(sTimes[i] - 0.15, sTimes[i] + 0.4, lt));
        const fadeOut = i < 5 ? 1 - 0.55 * smooth(invLerp(sTimes[i] + 0.9, sTimes[i] + 1.8, lt)) : 1;
        el.style.opacity = (sa * fadeOut).toFixed(3);
      }
    }
    ui.set('ch4-time', windowEnv(lt, 30.2, 35.8, 0.5, 0.6));
    ui.set('ch4-paramatma', windowEnv(lt, 39.2, 45.4, 0.6, 0.6));
    ui.set('ch4-jyoti', windowEnv(lt, 48.4, 62.2, 0.8, 0.7), 0, 0, lerp(0.94, 1.0, easeOutCubic(invLerp(48.4, 51.0, lt))));
  },
};

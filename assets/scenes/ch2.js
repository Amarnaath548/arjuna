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

    <div id="ch2-vow" class="ov-item ov-center" data-dim="0.28">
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

  draw(ctx, lt, dur, ch, H, ui) {
    const { W, H: CH, TAU, clamp, lerp, invLerp, smooth, easeOutCubic, windowEnv } = H;

    // Warm dusk indigo -> deep amber fire near the end
    const firePhase = smooth(invLerp(92, 98, lt));
    const nightPhase = smooth(invLerp(48, 56, lt)) * (1 - firePhase);
    H.fillCosmicBg(ctx,
      firePhase > 0.2 ? '#1e0b06' : nightPhase > 0.3 ? '#070a18' : '#12152a',
      firePhase > 0.2 ? '#3d1609' : nightPhase > 0.3 ? '#0f1632' : '#2a2232',
      '#040409'
    );
    H.drawStarfield(ctx, 'ch2-stars', lt, 0.72, 160, 0.45);
    H.drawMotes(ctx, 'ch2-ember', lt * 1.4, firePhase > 0.2 ? '255,148,66' : '246,204,116', 0.48 + firePhase * 0.32, 42, -1);

    // Beat 1 (2 - 31s): Golden Dwaraka Skyline + 8 vanishing child-sparks + 9th flame
    const dwarkaEnv = windowEnv(lt, 2.0, 32.0, 1.0, 1.5);
    if (dwarkaEnv > 0.01) {
      ctx.save();
      ctx.globalAlpha = dwarkaEnv;
      // Calm golden ocean reflection at bottom
      H.drawOceanWaves(ctx, CH * 0.68, 12, lt, '#162848', '255,212,126', 0.78 * dwarkaEnv, 4);

      // Layered golden temple gopuram skyline of Dwaraka
      const baseY = CH * 0.69;
      H.drawGlow(ctx, W * 0.5, baseY - 120, 620, '248,196,102', 0.28 * dwarkaEnv);

      // Connecting fortified palace wall + glowing archways
      ctx.fillStyle = '#090e1c';
      ctx.strokeStyle = 'rgba(240,198,108,0.42)';
      ctx.lineWidth = 2;
      ctx.fillRect(190, baseY - 56, W - 380, 56);
      ctx.strokeRect(190, baseY - 56, W - 380, 56);

      // Tiny glowing golden palace lamps along ramparts
      for (let lx = 240; lx <= W - 240; lx += 52) {
        H.drawGlow(ctx, lx, baseY - 28, 16, '255,216,120', 0.55 * dwarkaEnv);
        ctx.fillStyle = '#ffe59c';
        ctx.fillRect(lx - 2, baseY - 34, 4, 12);
      }

      // Tiered temple gopurams & spires
      const spires = [
        [280, 120, 4], [460, 175, 5], [645, 140, 4], [810, 225, 6],
        [960, 290, 7], [1110, 225, 6], [1275, 140, 4], [1460, 175, 5], [1640, 120, 4],
      ];
      for (const [sx, sh, tiers] of spires) {
        for (let t = 0; t < tiers; t++) {
          const frac = t / tiers;
          const tw = lerp(104, 30, frac);
          const th = sh / tiers;
          const ty = baseY - 52 - t * th;
          ctx.fillStyle = t % 2 === 0 ? '#0c1122' : '#12182d';
          ctx.strokeStyle = 'rgba(240,198,108,0.68)';
          ctx.lineWidth = 1.6;
          ctx.fillRect(sx - tw / 2, ty - th, tw, th);
          ctx.strokeRect(sx - tw / 2, ty - th, tw, th);
        }
        // Kalasha golden finial & crest dome
        const topY = baseY - 52 - sh;
        ctx.fillStyle = '#f2c868';
        ctx.beginPath();
        ctx.ellipse(sx, topY - 4, 18, 9, 0, Math.PI, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx, topY - 18, 5, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#ffe6a2';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, topY - 12);
        ctx.lineTo(sx, topY - 28);
        ctx.stroke();
      }

      // 8 tiny child-lights vanishing + 9th glowing steadily
      const sparksEnv = windowEnv(lt, 14.2, 31.0, 0.7, 0.9);
      if (sparksEnv > 0.01) {
        for (let i = 0; i < 9; i++) {
          const x = W * 0.5 + (i - 4) * 108;
          const isNinth = i === 8;
          const vanishAt = 15.2 + i * 0.9;
          const up = isNinth ? 0 : smooth(invLerp(vanishAt, vanishAt + 1.4, lt)) * 180;
          const a = sparksEnv * (isNinth ? 1 : (1 - smooth(invLerp(vanishAt, vanishAt + 1.4, lt))));
          const y = CH * 0.44 - up;
          if (a > 0.02) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            H.drawGlow(ctx, x, y, isNinth ? 96 : 58, isNinth ? '255,222,126' : '255,160,96', a * 0.85);
            ctx.fillStyle = isNinth ? '#fff8dc' : '#ffd8a8';
            ctx.beginPath();
            ctx.arc(x, y, isNinth ? 13 : 9, 0, TAU);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      ctx.restore();
    }

    // Beat 2 (31 - 50s): Gandiva Bow & Vow Aura
    const bowEnv = windowEnv(lt, 31.2, 50.8, 0.9, 1.0);
    if (bowEnv > 0.01) {
      const pull = smooth(invLerp(34.5, 42.0, lt)) * 0.85;
      H.drawRadiantRays(ctx, W * 0.5, CH * 0.48, 12, 620, lt, '255,180,92', 0.14 * bowEnv, 0.04);
      H.drawGandivaBow(ctx, W * 0.5 - 30, CH * 0.48, 1.25, -0.18, pull, bowEnv * 0.9, '255,186,90');
    }

    // Beat 3 (50.8 - 82s): Sharapanjara (Impenetrable Arrow Fortress) & Vanishing Child Spark
    const fortEnv = windowEnv(lt, 50.8, 82.0, 0.9, 1.1);
    if (fortEnv > 0.01) {
      const cx = W * 0.5;
      const cy = CH * 0.64;
      const domeR = 290;

      // Ground line
      ctx.strokeStyle = `rgba(240,201,109,${(0.32 * fortEnv).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 560, cy);
      ctx.lineTo(cx + 560, cy);
      ctx.stroke();

      // Warm glowing cradle light inside dome
      const rise = smooth(invLerp(71.8, 76.2, lt));
      const sparkY = cy - 72 - rise * 480;
      const sparkA = fortEnv * (1 - smooth(invLerp(75.2, 77.0, lt)));
      if (sparkA > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        H.drawGlow(ctx, cx, sparkY, 120, '255,222,135', sparkA * 0.88);
        ctx.fillStyle = '#fff9e6';
        ctx.beginPath();
        ctx.arc(cx, sparkY, 16, 0, TAU);
        ctx.fill();
        if (rise > 0.05) {
          const tg = ctx.createLinearGradient(cx, sparkY, cx, cy - 60);
          tg.addColorStop(0, `rgba(255,244,200,${(0.55 * sparkA).toFixed(3)})`);
          tg.addColorStop(1, 'rgba(255,220,130,0)');
          ctx.strokeStyle = tg;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(cx, sparkY);
          ctx.lineTo(cx, cy - 60);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Dense woven interlocking golden arrow fortress (Sharapanjara dome)
      const arrowCount = 34;
      for (let i = 0; i < arrowCount; i++) {
        const buildT = invLerp(53.0 + i * 0.22, 53.55 + i * 0.22, lt);
        if (buildT <= 0.01) continue;
        const p = easeOutCubic(buildT);
        const ang = Math.PI + (i / (arrowCount - 1)) * Math.PI;
        const sx = cx + Math.cos(ang) * (domeR + 280 * (1 - p));
        const sy = cy + Math.sin(ang) * (domeR + 280 * (1 - p));
        const ex1 = cx + Math.cos(ang + 0.24) * (domeR * 0.86);
        const ey1 = cy + Math.sin(ang + 0.24) * (domeR * 0.86);
        const ex2 = cx + Math.cos(ang - 0.24) * (domeR * 0.86);
        const ey2 = cy + Math.sin(ang - 0.24) * (domeR * 0.86);
        H.drawArrow(ctx, sx, sy, lerp(sx, ex1, p), lerp(sy, ey1, p), '#f8d275', fortEnv * 0.86, 2.3, 9);
        H.drawArrow(ctx, sx, sy, lerp(sx, ex2, p), lerp(sy, ey2, p), '#e6a846', fortEnv * 0.62, 1.8, 8);
      }

      // Soft inner golden protective barrier glow + woven ribs once built
      const weaveA = smooth(invLerp(57.5, 61.5, lt)) * fortEnv;
      if (weaveA > 0.01) {
        ctx.save();
        const dg = ctx.createRadialGradient(cx, cy, domeR * 0.2, cx, cy, domeR);
        dg.addColorStop(0, 'rgba(255,220,126,0.02)');
        dg.addColorStop(0.88, `rgba(255,212,110,${(0.14 * weaveA).toFixed(3)})`);
        dg.addColorStop(1, `rgba(255,232,162,${(0.42 * weaveA).toFixed(3)})`);
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(cx, cy, domeR, Math.PI, TAU);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = `rgba(255,226,154,${(0.62 * weaveA).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        for (let r = 1; r <= 5; r++) {
          const frac = r / 6;
          const yy = cy - frac * domeR;
          const rw = Math.sqrt(Math.max(0, 1 - frac * frac)) * domeR;
          ctx.beginPath();
          ctx.moveTo(cx - rw, yy);
          ctx.lineTo(cx + rw, yy);
          ctx.stroke();
        }
        // Subtle house doorway silhouette inside dome
        ctx.strokeStyle = `rgba(255,216,128,${(0.45 * weaveA).toFixed(3)})`;
        ctx.strokeRect(cx - 56, cy - 86, 112, 86);
        ctx.beginPath();
        ctx.moveTo(cx - 72, cy - 86);
        ctx.lineTo(cx, cy - 134);
        ctx.lineTo(cx + 72, cy - 86);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Beat 4 (82 - 96s): Searching 14 Worlds (empty orbital radar rings)
    const searchEnv = windowEnv(lt, 82.0, 96.2, 0.8, 0.9);
    if (searchEnv > 0.01) {
      const cx = W * 0.5;
      const cy = CH * 0.5;
      ctx.save();
      ctx.globalAlpha = searchEnv;
      for (let i = 1; i <= 7; i++) {
        ctx.strokeStyle = `rgba(140,196,245,${(0.18 + i * 0.05).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, i * 68, i * 38, 0, 0, TAU);
        ctx.stroke();
      }
      // Rotating golden search beam
      const a = lt * 2.4;
      const gx = cx + Math.cos(a) * 480;
      const gy = cy + Math.sin(a) * 265;
      ctx.globalCompositeOperation = 'lighter';
      H.drawArrow(ctx, cx, cy, gx, gy, '#ffd87e', searchEnv * 0.9, 3, 14);
      H.drawGlow(ctx, gx, gy, 80, '255,214,116', searchEnv * 0.7);
      ctx.restore();
    }

    // Beat 5 (95 - 104.7s): Sacred Fire Pyre
    const fireEnv = windowEnv(lt, 95.0, 104.7, 0.9, 0.5);
    if (fireEnv > 0.01) {
      H.drawFlame(ctx, W * 0.5, CH * 0.72, 2.3, lt, 1, fireEnv);
      H.drawFlame(ctx, W * 0.5 - 240, CH * 0.76, 1.4, lt * 1.1, 3, fireEnv * 0.85);
      H.drawFlame(ctx, W * 0.5 + 240, CH * 0.76, 1.4, lt * 0.95, 7, fireEnv * 0.85);
      // Hearth glow base
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      H.drawGlow(ctx, W * 0.5, CH * 0.76, 620, '255,112,32', 0.45 * fireEnv);
      ctx.restore();
    }

    // Overlays
    ui.set('ch2-dwarka', windowEnv(lt, 6.2, 14.5, 0.7, 0.8));
    ui.set('ch2-lost', windowEnv(lt, 19.8, 30.8, 0.6, 0.7));
    ui.set('ch2-vow', windowEnv(lt, 42.2, 50.6, 0.7, 0.7));
    ui.set('ch2-fort-lbl', windowEnv(lt, 55.2, 66.2, 0.7, 0.7));
    ui.set('ch2-vanish-lbl', windowEnv(lt, 77.2, 82.0, 0.5, 0.6));
    ui.set('ch2-search-lbl', windowEnv(lt, 85.4, 94.8, 0.6, 0.7));
    ui.set('ch2-fire-lbl', windowEnv(lt, 98.2, 104.2, 0.6, 0.5));
  },
};

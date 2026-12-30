/* Chapter 6: துளையும் அன்னை கங்கையும் (Multiverse of Eggs, Brahma Samhita & Mother Ganga) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch6 = {
  html: `
    <div id="ch6-multi" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>COUNTLESS UNIVERSES</div>
      <div class="hero-title gold" style="font-size:64px;">எண்ணற்ற பிரம்மாண்டங்கள்</div>
      <div class="hero-sub">மகாவிஷ்ணுவின் முன் தூசுகள் போல மிதக்கும் கோடிக்கணக்கான முட்டைகள்</div>
    </div>

    <div id="ch6-breath" class="ov-item ov-center" data-dim="0.22">
      <div class="kicker" data-layout-ignore>BRAHMA SAMHITA</div>
      <div class="stat-row">
        <div class="stat-block">
          <div class="stat-big" style="font-size:62px;">பிரம்மாவின் ஆயுள்</div>
          <div class="stat-lbl">பல லட்சம் கோடி மனித ஆண்டுகள்</div>
        </div>
        <div class="stat-big" style="font-size:70px;color:#fbf4e4;">=</div>
        <div class="stat-block">
          <div class="stat-big" style="font-size:62px;">ஒரு மூச்சு</div>
          <div class="stat-lbl">மகாவிஷ்ணுவின் ஒரு சுவாசம்</div>
        </div>
      </div>
    </div>

    <div id="ch6-vamana" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>SRIMAD BHAGAVATAM · SKANDHA 5</div>
      <div class="big-label">வாமன · திருவிக்கிரம அவதாரம்</div>
      <div class="hero-sub">இடது திருவடியின் பெருவிரல் நகம் பிரம்மாண்ட ஓட்டைத் துளைத்தது</div>
    </div>

    <div id="ch6-ganga" class="ov-item ov-top" style="top:64px;">
      <div class="kicker" data-layout-ignore>ORIGIN OF THE SACRED RIVER</div>
      <div class="hero-title cyan" style="font-size:84px;">அன்னை கங்கை</div>
      <div class="hero-sub" style="margin-top:8px;">பிரபஞ்சத்திற்கு வெளியிலிருந்து திருவடி வழியாக இறங்கிய புனித நீர்</div>
    </div>

    <div id="ch6-closing" class="ov-item ov-lower">
      <div class="pill-tag" style="color:#b8f0ff;border-color:rgba(132,220,248,0.5);">நாம் தொடுவது சாதாரண நதிநீர் அல்ல — மற்றொரு உலகத்தின் புனிதம்</div>
    </div>
  `,

  draw(ctx, lt, dur, ch, H, ui) {
    const { W, H: CH, TAU, clamp, lerp, invLerp, smooth, easeOutCubic, windowEnv } = H;

    const gangaPhase = smooth(invLerp(73, 82, lt));
    H.fillCosmicBg(ctx,
      gangaPhase > 0.3 ? '#071b2e' : '#080c1e',
      gangaPhase > 0.3 ? '#0e3554' : '#162040',
      '#02050c'
    );
    H.drawStarfield(ctx, 'ch6-stars', lt, 0.85, 220, 0.4);

    // Beat 1 (2 - 22s): Multiverse of countless floating Brahmanda eggs
    const multiEnv = windowEnv(lt, 1.5, 23.5, 1.2, 1.5);
    if (multiEnv > 0.01) {
      const r = H.rng('ch6-eggs');
      const count = 42;
      const pullOut = easeOutCubic(invLerp(2.0, 14.0, lt));
      for (let i = 0; i < count; i++) {
        const bx = r() * W;
        const by = r() * CH;
        const depth = 0.25 + r() * 0.9;
        const rad = lerp(180, 18 + depth * 54, pullOut * 0.72 + 0.28 * (1 - (i === 0 ? 1 : 0)));
        const dx = (bx + Math.sin(lt * 0.28 + i) * 32) % W;
        const dy = (by + Math.cos(lt * 0.22 + i * 1.3) * 18) % CH;
        const a = multiEnv * (0.28 + depth * 0.58);
        if (i === 0) {
          // Our egg centered slightly drifting out
          H.drawBrahmandaEgg(ctx, W * 0.5, CH * 0.5, lerp(230, 74, pullOut), lerp(280, 90, pullOut), lt, {
            alpha: multiEnv,
            shellWidth: lerp(5, 3, pullOut),
          });
        } else {
          H.drawBrahmandaEgg(ctx, dx, dy, rad * 0.82, rad, lt + i, {
            alpha: a * 0.7,
            shellWidth: 2,
            glowRgb: i % 3 === 0 ? '138,218,255' : '240,201,109',
          });
        }
      }
    }

    // Beat 2 (22.5 - 41s): Cosmic Breath Sine Wave (Brahma Samhita)
    const breathEnv = windowEnv(lt, 22.5, 41.2, 1.0, 1.0);
    if (breathEnv > 0.01) {
      const cy = CH * 0.52;
      const breathR = 160 + Math.sin(lt * 1.05) * 90;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      H.drawGlow(ctx, W * 0.5, cy, breathR * 2.2, '240,201,109', 0.24 * breathEnv);
      ctx.restore();
      H.drawWaveRing(ctx, W * 0.5, cy, breathR, 12, 8, lt, '#f0c96d', breathEnv * 0.55, 2.5);
      H.drawWaveRing(ctx, W * 0.5, cy, breathR * 1.38, 8, 12, -lt, '#7cd2f5', breathEnv * 0.35, 1.8);
    }

    // Beat 3 (44 - 75s): Callback to Egg Shell + Trivikrama Cosmic Foot Piercing the Top!
    const shellEnv = windowEnv(lt, 43.5, 112.5, 1.2, 0.8);
    if (shellEnv > 0.01) {
      const eggX = W * 0.5;
      const eggY = lerp(CH * 0.62, CH * 0.88, gangaPhase);
      const rx = 560;
      const ry = 380;

      // Breach opens as Trivikrama's raised toe-nail touches at lt 68.5s
      const breach = smooth(invLerp(68.0, 72.5, lt));

      H.drawBrahmandaEgg(ctx, eggX, eggY, rx, ry, lt, {
        alpha: shellEnv * (1 - gangaPhase * 0.45),
        crack: breach,
        shellWidth: 8,
        glowRgb: breach > 0.2 ? '138,226,255' : '240,201,109',
      });

      // Stylized rising golden cosmic stride arc (Trivikrama / Vamana) lt 57 - 76s
      const vamanaA = windowEnv(lt, 57.2, 76.2, 1.2, 1.6);
      if (vamanaA > 0.01) {
        const rise = easeOutCubic(invLerp(57.2, 69.2, lt));
        const tipY = lerp(CH * 0.92, eggY - ry + 6, rise);
        ctx.save();
        ctx.globalAlpha = vamanaA;
        // Majestic upward tapered golden beam/stride silhouette
        const fg = ctx.createLinearGradient(eggX - 180, CH, eggX, tipY);
        fg.addColorStop(0, 'rgba(240,192,96,0.12)');
        fg.addColorStop(0.65, 'rgba(248,214,126,0.52)');
        fg.addColorStop(1, 'rgba(255,250,230,0.95)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(eggX - 180, CH);
        ctx.quadraticCurveTo(eggX - 90, lerp(CH, tipY, 0.55), eggX - 24, tipY);
        ctx.lineTo(eggX + 24, tipY);
        ctx.quadraticCurveTo(eggX + 60, lerp(CH, tipY, 0.65), eggX + 90, CH);
        ctx.closePath();
        ctx.fill();

        // Luminous toenail flash at contact point
        ctx.globalCompositeOperation = 'lighter';
        H.drawGlow(ctx, eggX, tipY, 130 + 60 * breach, '255,248,220', 0.9 * vamanaA);
        ctx.restore();
      }

      // Beat 4 (73.5 - 112.5s): Sacred Ganga River pouring down through the breach -> Brahma lotus -> Shiva waves -> Earth!
      const riverA = smooth(invLerp(73.5, 78.5, lt));
      if (riverA > 0.01) {
        const topY = CH * 0.14;
        const pts = [
          [eggX, 0],
          [eggX, topY],
          [eggX - 55, CH * 0.34],
          [eggX + 85, CH * 0.50],
          [eggX - 120, CH * 0.68],
          [eggX + 160, CH * 0.84],
          [eggX + 380, CH + 20],
        ];
        H.drawWaterStream(ctx, pts, 30 * riverA, lt, '136,228,255', riverA * 0.92);

        // Brahma's lotus abhisheka glow midway
        H.drawLotus(ctx, eggX - 35, CH * 0.36, 72, 10, lt * 0.08, '248,214,132', riverA * 0.72, 1);

        // Flowing silver-blue earth waves at bottom
        H.drawOceanWaves(ctx, CH * 0.76, 16, lt * 1.2, '#0d4c73', '175,240,255', riverA * 0.88, 4);
      }
    }

    H.drawMotes(ctx, 'ch6-spark', lt * 1.4, gangaPhase > 0.3 ? '155,235,255' : '255,222,140', 0.58, 52, gangaPhase > 0.3 ? 1 : -1);

    // Overlays
    ui.set('ch6-multi', windowEnv(lt, 7.6, 20.8, 0.8, 0.9));
    ui.set('ch6-breath', windowEnv(lt, 24.5, 39.8, 0.8, 0.9));
    ui.set('ch6-vamana', windowEnv(lt, 57.6, 72.5, 0.8, 0.8));
    ui.set('ch6-ganga', windowEnv(lt, 95.8, 103.8, 0.6, 0.8), 0, 0, lerp(0.94, 1.0, easeOutCubic(invLerp(95.8, 97.6, lt))));
    ui.set('ch6-closing', windowEnv(lt, 104.2, 111.8, 0.7, 0.6));
  },
};

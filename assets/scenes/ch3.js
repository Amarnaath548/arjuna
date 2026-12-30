/* Chapter 3: காரிருளும் சுதர்சன சக்கரமும் (Divine Chariot, Lokaloka Void & Sudarshana Chakra) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch3 = {
  html: `
    <div id="ch3-krishna" class="ov-item ov-center" data-dim="0.22">
      <div class="quote-box">
        <div class="quote-text">“கலங்காதே பார்த்தா, என்னுடன் வா.<br/>உன் சபதத்தை நான் நிறைவேற்றித் தருகிறேன்”</div>
        <div class="quote-src">— பகவான் ஸ்ரீ கிருஷ்ணர்</div>
      </div>
    </div>

    <div id="ch3-horses" class="ov-item ov-top" style="top:96px;">
      <div class="kicker" data-layout-ignore>FOUR DIVINE STEEDS</div>
      <div class="grid-4" style="max-width:960px;">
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

    <div id="ch3-void" class="ov-item ov-center">
      <div class="hero-sub" style="font-size:36px;color:rgba(215,222,240,0.78);letter-spacing:0.06em;">சூரியன் இல்லை · சந்திரன் இல்லை · ஒரு நட்சத்திரம் கூட இல்லை</div>
    </div>

    <div id="ch3-cta" class="ov-item ov-center">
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

  draw(ctx, lt, dur, ch, H, ui) {
    const { W, H: CH, TAU, clamp, lerp, invLerp, smooth, easeOutCubic, easeInOutSine, windowEnv } = H;

    // Void blackout between lt 44..75
    const voidAmt = windowEnv(lt, 43.2, 76.5, 2.2, 0.8);
    // Golden blast from Sudarshana Chakra lt 76..109
    const chakraBlast = smooth(invLerp(76.2, 81.0, lt));

    const bgMid = voidAmt > 0.7 ? '#020206' : chakraBlast > 0.2 ? '#23170b' : '#142042';
    const bgTop = voidAmt > 0.7 ? '#010104' : chakraBlast > 0.2 ? '#120b06' : '#080e22';
    H.fillCosmicBg(ctx, bgTop, bgMid, '#010205');

    // Stars vanish completely inside the Lokaloka void
    const starAlpha = clamp((1 - voidAmt * 0.99) * 0.85);
    H.drawStarfield(ctx, 'ch3-stars', lt, starAlpha, 220, 1.8);

    // Beat 1 (2 - 19s): Calm radiant intervention beam
    const graceEnv = windowEnv(lt, 2.0, 19.2, 0.9, 1.0);
    if (graceEnv > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      H.drawRadiantRays(ctx, W * 0.5, CH * 0.48, 16, 800, lt, '156,214,255', 0.14 * graceEnv, 0.03);
      H.drawGlow(ctx, W * 0.5, CH * 0.48, 340, '255,222,140', 0.22 * graceEnv);
      ctx.restore();
    }

    // Beat 2 (19.5 - 43.5s): Chariot flying swiftly + 7 Islands/Oceans + Lokaloka Mountain
    const chariotEnv = windowEnv(lt, 19.2, 59.5, 0.8, 1.2);
    if (chariotEnv > 0.01) {
      const slowDown = smooth(invLerp(48.0, 56.0, lt));
      const speed = lerp(1.4, 0.08, slowDown);
      const cx = lerp(-200, W * 0.52, easeOutCubic(invLerp(19.2, 23.0, lt)));
      const cy = CH * 0.64 + Math.sin(lt * 1.1) * 14;

      // 7 concentric rings passing beneath (lt 30..39)
      const ringsA = windowEnv(lt, 30.2, 40.5, 0.8, 1.0);
      if (ringsA > 0.01) {
        ctx.save();
        ctx.globalAlpha = ringsA;
        for (let i = 1; i <= 7; i++) {
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(92,196,245,0.45)' : 'rgba(232,190,104,0.38)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(W * 0.5, CH * 0.85, i * 165, i * 30, 0, 0, TAU);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Lokaloka Mountain split (light on left, black void on right) lt 36..44
      const lokaA = windowEnv(lt, 36.2, 44.5, 1.0, 1.0);
      if (lokaA > 0.01) {
        ctx.save();
        ctx.globalAlpha = lokaA;
        ctx.fillStyle = '#070912';
        ctx.strokeStyle = 'rgba(255,204,116,0.7)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(W * 0.52, CH);
        ctx.lineTo(W * 0.62, CH * 0.34);
        ctx.lineTo(W * 0.68, CH * 0.24);
        ctx.lineTo(W * 0.78, CH * 0.42);
        ctx.lineTo(W, CH * 0.42);
        ctx.lineTo(W, CH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Warm glow on left slope only
        const lg = ctx.createLinearGradient(0, 0, W * 0.66, 0);
        lg.addColorStop(0, 'rgba(255,212,126,0.18)');
        lg.addColorStop(1, 'rgba(255,212,126,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, W * 0.66, CH);
        ctx.restore();
      }

      H.drawChariot(ctx, cx, cy, 1.05, lt, {
        alpha: chariotEnv * (1 - slowDown * 0.78),
        speed,
      });
    }

    // Beat 3 (75.5 - 109.6s): SUDARSHANA CHAKRA SLICING THE DARKNESS OPEN!
    const chakraEnv = windowEnv(lt, 75.5, 109.6, 0.5, 0.6);
    if (chakraEnv > 0.01) {
      const surge = easeOutCubic(invLerp(76.0, 82.0, lt));
      const corridor = easeOutCubic(invLerp(81.5, 92.5, lt));

      // Blazing horizontal light corridor splitting darkness left-to-right
      if (corridor > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const corH = lerp(24, 340, corridor);
        const cg = ctx.createLinearGradient(0, CH * 0.5 - corH, 0, CH * 0.5 + corH);
        cg.addColorStop(0, 'rgba(255,190,78,0)');
        cg.addColorStop(0.35, `rgba(255,204,96,${(0.36 * chakraEnv).toFixed(3)})`);
        cg.addColorStop(0.5, `rgba(255,250,224,${(0.75 * chakraEnv).toFixed(3)})`);
        cg.addColorStop(0.65, `rgba(255,204,96,${(0.36 * chakraEnv).toFixed(3)})`);
        cg.addColorStop(1, 'rgba(255,190,78,0)');
        ctx.fillStyle = cg;
        ctx.fillRect(0, CH * 0.5 - corH, W, corH * 2);
        ctx.restore();
      }

      // 7 Cosmic Walls revealed inside the sliced corridor (lt 96..109)
      const wallsReveal = smooth(invLerp(96.0, 100.5, lt));
      if (wallsReveal > 0.01) {
        ctx.save();
        ctx.globalAlpha = wallsReveal * 0.62;
        const colors = ['#c99052', '#4db2e8', '#f47a38', '#8cdad4', '#6e7df0', '#c49bff', '#f8df94'];
        for (let i = 0; i < 7; i++) {
          ctx.strokeStyle = colors[i];
          ctx.lineWidth = 6 + i * 2;
          ctx.beginPath();
          ctx.arc(W * 0.08, CH * 0.5, 420 + i * 115, -0.75, 0.75);
          ctx.stroke();
        }
        ctx.restore();
      }

      // The blazing spinning Sudarshana Chakra itself
      const cx = lerp(W * 0.25, W * 0.52, easeInOutSine(invLerp(76.0, 90.0, lt)));
      const rad = lerp(22, 165, surge) * (1 - 0.12 * wallsReveal);
      H.drawSudarshanaChakra(ctx, cx, CH * 0.5, rad, lt, chakraEnv, 3.2, 1.15);
      H.drawMotes(ctx, 'ch3-sparks', lt * 2.5, '255,214,120', 0.8 * chakraEnv, 55, -1);
    }

    // Overlays
    ui.set('ch3-krishna', windowEnv(lt, 11.4, 18.8, 0.65, 0.7));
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

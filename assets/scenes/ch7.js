/* Chapter 7: உள்ளிருக்கும் பேரொளி (Chandogya Upanishad — The Light Within & Epilogue) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch7 = {
  html: `
    <div id="ch7-upanishad" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>CHANDOGYA UPANISHAD</div>
      <div class="big-label">அந்தப் பேரொளி… உங்கள் இதயத்திற்குள்</div>
      <div class="hero-sub">ஏழு சுவர்களுக்கு அப்பால் அர்ஜுனன் கண்ட அதே ஒளி</div>
    </div>

    <div id="ch7-mantra" class="ov-item ov-center" data-dim="0.2">
      <div class="kicker" data-layout-ignore>EPILOGUE · சரணாகதி</div>
      <div class="hero-title gold" style="font-size:86px;">ஓம் நமோ நாராயணாய</div>
      <div class="rule-gold"></div>
      <div class="hero-sub">உங்கள் வாழ்வில் அருளும் அமைதியும் நிறைந்திருக்கட்டும்</div>
    </div>

    <div id="ch7-cta" class="ov-item ov-center" data-dim="0.25">
      <div class="quote-box">
        <div class="quote-text" style="font-size:40px;">இந்த பிரபஞ்சத்தின் எல்லைக்கு வெளியே<br/>கால் வைக்க உங்களுக்கு வாய்ப்பு கிடைத்தால்,<br/>முதலில் எதைப் பார்க்க விரும்புவீர்கள்?</div>
        <div class="quote-src" style="font-size:26px;">உங்கள் எண்ணங்களைக் கீழே கமெண்டில் பகிருங்கள் ↓</div>
      </div>
    </div>
  `,

  draw(ctx, lt, dur, ch, H, ui) {
    const { W, H: CH, TAU, clamp, lerp, invLerp, smooth, easeOutCubic, windowEnv } = H;

    H.fillCosmicBg(ctx, '#0c0d1f', '#1c1836', '#04040a');
    H.drawNebula(ctx, W * 0.5, CH * 0.48, 620, 420, 0, '248,196,104', 0.14);
    H.drawStarfield(ctx, 'ch7-stars', lt, 0.78, 190, 0.28);
    H.drawMotes(ctx, 'ch7-motes', lt * 0.9, '255,222,138', 0.62, 54, -1);

    // Beat 1 (2 - 40s): 7 Outer Cosmic Rings collapsing seamlessly into the Inner Heart Flame!
    const medEnv = windowEnv(lt, 1.5, 41.0, 1.2, 1.5);
    if (medEnv > 0.01) {
      const cx = W * 0.5;
      const cy = CH * 0.55;
      const collapse = smooth(invLerp(6.0, 21.0, lt));
      const colors = ['#c99052', '#4db2e8', '#f47a38', '#8cdad4', '#6e7df0', '#c49bff', '#f8df94'];

      for (let i = 0; i < 7; i++) {
        const rStart = 210 + i * 68;
        const rEnd = 24 + i * 16;
        const r = lerp(rStart, rEnd, collapse);
        const a = medEnv * lerp(0.45, 0.18, collapse);
        ctx.save();
        ctx.strokeStyle = colors[i];
        ctx.globalAlpha = clamp(a);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy - 12, r, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }

      // Gentle concentric heartbeat ripples radiating from the heart
      const beat = smooth(invLerp(16.0, 24.0, lt));
      if (beat > 0.05) {
        for (let k = 0; k < 3; k++) {
          const q = (lt * 0.42 + k / 3) % 1;
          ctx.save();
          ctx.strokeStyle = `rgba(255,224,142,${((1 - q) * 0.34 * beat * medEnv).toFixed(3)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, cy - 12, 30 + q * 340, 0, TAU);
          ctx.stroke();
          ctx.restore();
        }
      }

      H.drawHumanMeditator(ctx, cx, cy, 1.15, lt, medEnv, 0.35 + collapse * 0.65);
    }

    // Beat 2 (40.5 - 52s): Grand serene golden mandala for Om Namo Narayanaya
    const mantraEnv = windowEnv(lt, 40.5, 52.5, 1.0, 1.2);
    if (mantraEnv > 0.01) {
      H.drawRadiantRays(ctx, W * 0.5, CH * 0.48, 18, 860, lt, '255,224,148', 0.16 * mantraEnv, 0.025);
      H.drawMandala(ctx, W * 0.5, CH * 0.48, 390, 16, lt, 0.022, '#f4cf72', mantraEnv * 0.34);
      H.drawOrbitalTicks(ctx, W * 0.5, CH * 0.48, 430, 72, lt, -0.02, '#ffe59c', mantraEnv * 0.25, 6);
    }

    // Beat 3 (51 - 65.3s): Closing quiet cosmic egg horizon
    const outEnv = windowEnv(lt, 50.5, 65.3, 1.2, 0.8);
    if (outEnv > 0.01) {
      H.drawBrahmandaEgg(ctx, W * 0.5, CH * 1.18, 880, 420, lt, {
        alpha: outEnv * 0.55,
        crack: 0.45,
        shellWidth: 4,
      });
    }

    // Overlays
    ui.set('ch7-upanishad', windowEnv(lt, 14.5, 28.5, 0.8, 0.9));
    ui.set('ch7-mantra', windowEnv(lt, 41.8, 50.6, 0.7, 0.9), 0, 0, lerp(0.95, 1.0, easeOutCubic(invLerp(41.8, 43.4, lt))));
    ui.set('ch7-cta', windowEnv(lt, 52.2, 63.6, 0.8, 0.9));
  },
};

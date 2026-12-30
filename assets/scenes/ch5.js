/* Chapter 5: ஆதிசேஷனில் மகாவிஷ்ணு (Karanodaka Ocean, Adishesha & Surrender) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch5 = {
  html: `
    <div id="ch5-palace" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>BEYOND THE BRAHMAJYOTI</div>
      <div class="big-label">பிரளயக் கடலும் தெய்வீக மாளிகையும்</div>
    </div>

    <div id="ch5-govinda" class="ov-item ov-top" style="top:64px;">
      <div class="kicker" data-layout-ignore>SUPREME DARSHAN</div>
      <div class="hero-title gold" style="font-size:80px;">கோவிந்தா! நாராயணா!</div>
      <div class="hero-sub" style="margin-top:8px;">ஆதிசேஷன் மீது பள்ளிகொண்ட பகவான் மகாவிஷ்ணு</div>
    </div>

    <div id="ch5-children" class="ov-item ov-lower">
      <div class="pill-tag" style="color:#fff4c8;">அந்தணரின் குழந்தைகள் அனைத்தும் பாதுகாப்பாகப் புன்னகைத்தன</div>
    </div>

    <div id="ch5-speech" class="ov-item ov-center" data-dim="0.22">
      <div class="quote-box">
        <div class="quote-text">“நர நாராயணர்களாக அவதரித்த உங்களை<br/>நேரில் காணும் ஏக்கத்தாலேயே இவர்களை அழைத்து வந்தேன்”</div>
        <div class="quote-src">— பகவான் மகாவிஷ்ணு</div>
      </div>
    </div>

    <div id="ch5-surrender" class="ov-item ov-center" data-dim="0.18">
      <div class="kicker" data-layout-ignore>TRUE SURRENDER</div>
      <div class="hero-title gold" style="font-size:74px;">கர்வம் இல்லை — சரணாகதி மட்டுமே</div>
      <div class="rule-gold"></div>
      <div class="hero-sub">தந்தையிடம் குழந்தைகள் மீண்டும் சேர்ந்தன</div>
    </div>
  `,

  draw(ctx, lt, dur, ch, H, ui) {
    const { W, H: CH, TAU, clamp, lerp, invLerp, smooth, easeOutCubic, windowEnv } = H;

    // Deep royal sapphire cosmic ocean backdrop
    H.fillCosmicBg(ctx, '#06152c', '#0e2d54', '#020712');
    H.drawNebula(ctx, W * 0.5, CH * 0.42, 720, 360, 0, '88,168,240', 0.16);
    H.drawStarfield(ctx, 'ch5-stars', lt, 0.78, 210, 0.35);

    // Sudarshana Chakra briefly guiding in from Brahmajyoti (lt 1.5 - 8.5s)
    const leadChakra = windowEnv(lt, 1.0, 9.0, 0.5, 1.5);
    if (leadChakra > 0.01) {
      H.drawSudarshanaChakra(ctx, lerp(W * 0.15, W * 0.78, easeOutCubic(invLerp(1.0, 8.0, lt))), CH * 0.34, 72, lt, leadChakra * 0.75, 2.5, 0.9);
    }

    // Cosmic ocean waves across the lower stage
    H.drawOceanWaves(ctx, CH * 0.66, 15, lt, '#103c68', '145,224,255', 0.88, 5);

    // Luminous celestial palace pillared arches framing the sanctuary
    const palaceA = windowEnv(lt, 7.5, 82.0, 1.8, 1.8);
    if (palaceA > 0.01) {
      ctx.save();
      ctx.globalAlpha = palaceA * 0.48;
      ctx.strokeStyle = '#e8c474';
      ctx.lineWidth = 2.5;
      const archX = [260, 440, 1480, 1660];
      for (const x of archX) {
        ctx.beginPath();
        ctx.moveTo(x, CH * 0.72);
        ctx.lineTo(x, CH * 0.28);
        ctx.stroke();
        ctx.fillStyle = '#ffe59c';
        ctx.beginPath();
        ctx.arc(x, CH * 0.28, 7, 0, TAU);
        ctx.fill();
      }
      // Grand overarching sanctum curve
      ctx.beginPath();
      ctx.arc(W * 0.5, CH * 0.68, 620, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.restore();
    }

    // Grand Adishesha & Maha Vishnu center icon (lt 12 - 81s)
    const vishnuEnv = windowEnv(lt, 12.0, 81.5, 2.0, 1.8);
    if (vishnuEnv > 0.01) {
      const riseY = lerp(55, 0, easeOutCubic(invLerp(12.0, 18.0, lt)));
      H.drawAdisheshaAndVishnu(ctx, W * 0.5, CH * 0.65 + riseY, 1.03, lt, vishnuEnv);
    }

    // Arjuna's bow lowering and dissolving into golden dust (lt 39 - 49s)
    const bowFade = windowEnv(lt, 39.2, 49.0, 0.7, 2.2);
    if (bowFade > 0.01) {
      const melt = smooth(invLerp(42.5, 48.0, lt));
      H.drawGandivaBow(ctx, W * 0.22, CH * 0.54 + melt * 90, 0.85 * (1 - melt * 0.35), 0.35 + melt * 0.5, 0, bowFade * (1 - melt * 0.85), '255,214,126');
    }

    // Nine glowing child-souls playing peacefully beneath Vishnu's light (lt 50 - 65s)
    const childEnv = windowEnv(lt, 50.0, 65.5, 1.1, 1.4);
    if (childEnv > 0.01) {
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * TAU + lt * 0.35;
        const px = W * 0.5 + Math.cos(ang) * (250 + Math.sin(lt * 1.5 + i) * 32);
        const py = CH * 0.76 + Math.sin(ang) * 48 + Math.sin(lt * 2.4 + i * 1.7) * 14;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        H.drawGlow(ctx, px, py, 56, '255,232,148', 0.75 * childEnv);
        ctx.fillStyle = '#fff9e6';
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }

    // Twin Nara-Narayana flames hovering warmly (lt 65.8 - 77s)
    const twinEnv = windowEnv(lt, 65.8, 77.5, 0.8, 1.0);
    if (twinEnv > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      H.drawGlow(ctx, W * 0.44, CH * 0.52, 120, '255,214,128', 0.65 * twinEnv);
      H.drawGlow(ctx, W * 0.56, CH * 0.52, 120, '124,208,255', 0.65 * twinEnv);
      ctx.restore();
    }

    // Surrender lotus rising at the end (lt 80 - 90.5s)
    const surrEnv = windowEnv(lt, 80.5, 90.5, 1.0, 0.6);
    if (surrEnv > 0.01) {
      H.drawLotus(ctx, W * 0.5, CH * 0.52, 180, 14, lt * 0.05, '248,214,132', surrEnv * 0.55, 1);
    }

    H.drawMotes(ctx, 'ch5-gold', lt * 1.1, '255,224,150', 0.58, 52, -1);

    // Overlays
    ui.set('ch5-palace', windowEnv(lt, 7.6, 15.2, 0.7, 0.8));
    ui.set('ch5-govinda', windowEnv(lt, 31.4, 41.2, 0.6, 0.9), 0, 0, lerp(0.94, 1.0, easeOutCubic(invLerp(31.4, 33.2, lt))));
    ui.set('ch5-children', windowEnv(lt, 51.4, 59.8, 0.6, 0.8));
    ui.set('ch5-speech', windowEnv(lt, 65.8, 77.8, 0.7, 0.8));
    ui.set('ch5-surrender', windowEnv(lt, 83.2, 90.0, 0.7, 0.5));
  },
};

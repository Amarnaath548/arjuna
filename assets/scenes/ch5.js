/* Chapter 5: ஆதிசேஷனில் மகாவிஷ்ணு (Karanodaka Ocean, Adishesha & Surrender) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch5 = {
  html: `
    <div id="ch5-palace" class="ov-item ov-top">
      <div class="kicker" data-layout-ignore>BEYOND THE BRAHMAJYOTI</div>
      <div class="big-label">பிரளயக் கடலும் தெய்வீக மாளிகையும்</div>
    </div>

    <div id="ch5-govinda" class="ov-item ov-lower">
      <div class="kicker" data-layout-ignore>SUPREME DARSHAN</div>
      <div class="hero-title gold" style="font-size:80px;">கோவிந்தா! நாராயணா!</div>
      <div class="hero-sub" style="margin-top:8px;">ஆதிசேஷன் மீது பள்ளிகொண்ட பகவான் மகாவிஷ்ணு</div>
    </div>

    <div id="ch5-children" class="ov-item ov-lower">
      <div class="pill-tag" style="color:#fff4c8;">அந்தணரின் குழந்தைகள் அனைத்தும் பாதுகாப்பாகப் புன்னகைத்தன</div>
    </div>

    <div id="ch5-speech" class="ov-item ov-lower">
      <div class="quote-box">
        <div class="quote-text">“நர நாராயணர்களாக அவதரித்த உங்களை<br/>நேரில் காணும் ஏக்கத்தாலேயே இவர்களை அழைத்து வந்தேன்”</div>
        <div class="quote-src">— பகவான் மகாவிஷ்ணு</div>
      </div>
    </div>

    <div id="ch5-surrender" class="ov-item ov-lower">
      <div class="kicker" data-layout-ignore>TRUE SURRENDER</div>
      <div class="hero-title gold" style="font-size:74px;">கர்வம் இல்லை — சரணாகதி மட்டுமே</div>
      <div class="rule-gold"></div>
      <div class="hero-sub">தந்தையிடம் குழந்தைகள் மீண்டும் சேர்ந்தன</div>
    </div>
  `,

  // Pictures, camera moves and effects come from data/shots.js (drawn by cinema.js).
  // This only adds the extra graphics and keeps the titles in sync.
  draw(ctx, lt, dur, ch, H, ui) {
    const { lerp, invLerp, easeOutCubic, windowEnv } = H;

    // Overlays
    ui.set('ch5-palace', windowEnv(lt, 7.6, 15.2, 0.7, 0.8));
    ui.set('ch5-govinda', windowEnv(lt, 31.4, 41.2, 0.6, 0.9), 0, 0, lerp(0.94, 1.0, easeOutCubic(invLerp(31.4, 33.2, lt))));
    ui.set('ch5-children', windowEnv(lt, 51.4, 59.8, 0.6, 0.8));
    ui.set('ch5-speech', windowEnv(lt, 65.8, 77.8, 0.7, 0.8));
    ui.set('ch5-surrender', windowEnv(lt, 83.2, 90.0, 0.7, 0.5));
  },
};

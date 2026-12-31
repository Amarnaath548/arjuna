/* Chapter 6: துளையும் அன்னை கங்கையும் (Multiverse of Eggs, Brahma Samhita & Mother Ganga) */
window.ARJUNA_SCENES = window.ARJUNA_SCENES || {};

window.ARJUNA_SCENES.ch6 = {
  html: `
    <div id="ch6-multi" class="ov-item ov-lower">
      <div class="kicker" data-layout-ignore>COUNTLESS UNIVERSES</div>
      <div class="hero-title gold" style="font-size:64px;">எண்ணற்ற பிரம்மாண்டங்கள்</div>
      <div class="hero-sub">மகாவிஷ்ணுவின் முன் தூசுகள் போல மிதக்கும் கோடிக்கணக்கான முட்டைகள்</div>
    </div>

    <div id="ch6-breath" class="ov-item ov-lower">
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

    <div id="ch6-vamana" class="ov-item ov-left" data-side="0.85">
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

  // Pictures, camera moves and effects come from data/shots.js (drawn by cinema.js).
  // This only adds the extra graphics and keeps the titles in sync.
  draw(ctx, lt, dur, ch, H, ui) {
    const { lerp, invLerp, easeOutCubic, windowEnv } = H;

    // Overlays
    ui.set('ch6-multi', windowEnv(lt, 7.6, 20.8, 0.8, 0.9));
    ui.set('ch6-breath', windowEnv(lt, 24.5, 39.8, 0.8, 0.9));
    ui.set('ch6-vamana', windowEnv(lt, 57.6, 72.5, 0.8, 0.8));
    ui.set('ch6-ganga', windowEnv(lt, 95.8, 103.8, 0.6, 0.8), 0, 0, lerp(0.94, 1.0, easeOutCubic(invLerp(95.8, 97.6, lt))));
    ui.set('ch6-closing', windowEnv(lt, 104.2, 111.8, 0.7, 0.6));
  },
};

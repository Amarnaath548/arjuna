/* Root deterministic frame orchestrator for HyperFrames + GSAP seeking */
(function () {
  const DATA = window.ARJUNA_TIMELINE;
  const H = window.AH;
  const SCENES = window.ARJUNA_SCENES;

  const canvas = document.getElementById('stage-canvas');
  const ctx = canvas.getContext('2d');
  const overlayLayer = document.getElementById('overlay-layer');
  const subtitleBox = document.getElementById('subtitle-box');
  const progressFill = document.getElementById('progress-fill');
  const hud = document.getElementById('chapter-hud');
  const hudNum = document.getElementById('hud-num');
  const hudKicker = document.getElementById('hud-kicker');
  const hudTitle = document.getElementById('hud-title');
  const bumper = document.getElementById('chapter-bumper');
  const bumperKicker = document.getElementById('bumper-kicker');
  const bumperTitle = document.getElementById('bumper-title');
  const bumperSub = document.getElementById('bumper-sub');
  const fadeCover = document.getElementById('fade-cover');
  const scrim = document.getElementById('scrim');
  const dimLayer = document.getElementById('dim');
  const scrimTop = document.getElementById('scrim-top');
  const scrimSide = document.getElementById('scrim-side');
  const grain = document.getElementById('film-grain');

  // Pre-mount each chapter's HTML overlay inside its own container
  const sceneEls = {};
  for (const ch of DATA.chapters) {
    const wrap = document.createElement('div');
    wrap.id = `scene-${ch.id}`;
    wrap.style.cssText = 'position:absolute;inset:0;display:none;pointer-events:none;';
    const mod = SCENES[ch.id];
    if (mod && mod.html) wrap.innerHTML = mod.html;
    overlayLayer.appendChild(wrap);
    sceneEls[ch.id] = wrap;
  }

  // Element cache for fast updates
  const elCache = {};
  function getEl(id) {
    if (elCache[id] !== undefined) return elCache[id];
    const el = document.getElementById(id);
    elCache[id] = el || null;
    return elCache[id];
  }

  const ui = {
    set(id, opacity, tx = 0, ty = 0, scale = 1, txIsPct = false, tyIsPct = false) {
      const el = getEl(id);
      if (!el) return;
      const o = H.clamp(opacity, 0, 1);
      if (o <= 0.004) {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        return;
      }
      el.style.visibility = 'visible';
      el.style.opacity = o.toFixed(3);
      const sx = txIsPct ? `${tx}%` : `${tx.toFixed(1)}px`;
      const sy = tyIsPct ? `${ty}%` : `${ty.toFixed(1)}px`;
      el.style.transform = `translate(${sx}, ${sy}) scale(${scale.toFixed(3)})`;
    },
  };

  function findChapter(t) {
    const list = DATA.chapters;
    for (let i = 0; i < list.length; i++) {
      const ch = list[i];
      if (t >= ch.start && t < ch.end) return ch;
    }
    return list[list.length - 1];
  }

  function findActiveCue(cues, lt) {
    let lo = 0;
    let hi = cues.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const c = cues[mid];
      if (lt < c.start) hi = mid - 1;
      else if (lt > c.end) lo = mid + 1;
      else return c;
    }
    return null;
  }

  function shadeBehindText(sceneEl) {
    let low = 0;
    let top = 0;
    let side = 0;
    let dim = 0;
    let quoteUp = false;
    for (const el of sceneEl.querySelectorAll('.ov-item')) {
      const o = parseFloat(el.style.opacity) || 0;
      if (el.classList.contains('ov-lower')) low = Math.max(low, o);
      if (el.classList.contains('ov-top')) top = Math.max(top, o);
      if (el.dataset.side) side = Math.max(side, o * Number(el.dataset.side));
      if (el.dataset.dim) dim = Math.max(dim, o * Number(el.dataset.dim));
      if (el.dataset.replacesSub && o > 0.5) quoteUp = true;
    }
    // keep a soft shade behind the subtitles even when no title is up
    scrim.style.opacity = Math.max(0.55, low).toFixed(3);
    scrimTop.style.opacity = top.toFixed(3);
    scrimSide.style.opacity = side.toFixed(3);
    dimLayer.style.opacity = dim.toFixed(3);
    return quoteUp;
  }

  let currentChapterId = null;
  let lastTime = 0;

  function renderFrame(tRaw) {
    lastTime = tRaw;
    const t = H.clamp(tRaw, 0, DATA.totalDuration);
    const ch = findChapter(t);
    const lt = H.clamp(t - ch.start, 0, ch.duration);

    if (currentChapterId !== ch.id) {
      for (const id in sceneEls) {
        sceneEls[id].style.display = id === ch.id ? 'block' : 'none';
      }
      hudNum.textContent = ch.num;
      hudKicker.textContent = ch.kicker;
      hudTitle.textContent = ch.title_ta;
      bumperKicker.textContent = `${ch.kicker} · ${ch.num}`;
      bumperTitle.textContent = ch.title_ta;
      bumperSub.textContent = ch.subtitle_ta;
      currentChapterId = ch.id;
    }

    // Clear & draw deterministic Canvas 2D frame
    ctx.clearRect(0, 0, H.W, H.H);
    window.CINE.render(ctx, ch.id, lt, ch.duration);
    const sceneMod = SCENES[ch.id];
    if (sceneMod && sceneMod.draw) {
      sceneMod.draw(ctx, lt, ch.duration, ch, H, ui);
    }
    const quoteUp = shadeBehindText(sceneEls[ch.id]);
    const frame = Math.floor(t * 30);
    grain.style.backgroundPosition = `${(frame * 7) % 6}px ${(frame * 5) % 6}px`;

    // Fullscreen chapter bumper during lead-in (chapters 2..7)
    const showBumper = ch.id !== 'ch1';
    if (showBumper && lt < 2.25) {
      const ba = H.windowEnv(lt, 0.05, 2.2, 0.35, 0.55);
      bumper.style.opacity = ba.toFixed(3);
      bumper.style.visibility = ba > 0.005 ? 'visible' : 'hidden';
      const bs = H.lerp(0.96, 1.0, H.smooth(H.invLerp(0.0, 0.75, lt)));
      bumper.style.transform = `scale(${bs.toFixed(3)})`;
    } else {
      bumper.style.opacity = '0';
      bumper.style.visibility = 'hidden';
    }

    // Top-left Chapter HUD pill
    const hudStart = showBumper ? 2.2 : 1.2;
    const hudAlpha = H.windowEnv(lt, hudStart, ch.duration - 0.8, 0.6, 0.6);
    hud.style.opacity = hudAlpha.toFixed(3);
    hud.style.visibility = hudAlpha > 0.005 ? 'visible' : 'hidden';

    // Exact SRT subtitle cue rendering
    const cue = findActiveCue(ch.cues, lt);
    // a quote card that shows the spoken words takes the subtitle's place
    if (cue && !quoteUp) {
      const ca = H.windowEnv(lt, cue.start, cue.end, 0.12, 0.12);
      if (subtitleBox.textContent !== cue.text) {
        subtitleBox.textContent = cue.text;
      }
      subtitleBox.style.opacity = ca.toFixed(3);
      subtitleBox.style.visibility = ca > 0.005 ? 'visible' : 'hidden';
      const ty = (1 - ca) * 10;
      subtitleBox.style.transform = `translateY(${ty.toFixed(1)}px)`;
    } else {
      subtitleBox.style.opacity = '0';
      subtitleBox.style.visibility = 'hidden';
    }

    // Subtle dip-to-black seam between chapters
    let dip = 0;
    if (ch.id !== 'ch1' && lt < 0.45) {
      dip = Math.max(dip, 1 - H.smooth(lt / 0.45));
    }
    if (ch.id !== 'ch7' && lt > ch.duration - 0.55) {
      dip = Math.max(dip, H.smooth((lt - (ch.duration - 0.55)) / 0.55));
    }
    fadeCover.style.opacity = dip.toFixed(3);

    // Bottom golden progress bar
    progressFill.style.width = `${((t / DATA.totalDuration) * 100).toFixed(3)}%`;
  }

  window.renderArjunaFrame = renderFrame;
  window.addEventListener('load', () => renderFrame(lastTime));

  // Bind deterministic paused GSAP timeline for HyperFrames seeking & render
  const clock = { t: 0 };
  const tl = gsap.timeline({ paused: true });
  tl.to(clock, {
    t: DATA.totalDuration,
    duration: DATA.totalDuration,
    ease: 'none',
    onUpdate: () => renderFrame(clock.t),
  }, 0);

  window.__timelines = window.__timelines || {};
  window.__timelines['main'] = tl;

  // Initial synchronous render of frame 0
  tl.seek(0);
  renderFrame(0);
})();

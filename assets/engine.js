/*
 * Deterministic procedural motion-graphics & sacred cosmology engine.
 * Every function derives pixels purely from explicit time arguments (no Math.random, no Date.now).
 */
(function () {
  const W = 1920;
  const H = 1080;
  const TAU = Math.PI * 2;

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a));
  const smooth = (t) => {
    const c = clamp(t);
    return c * c * (3 - 2 * c);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeInCubic = (t) => Math.pow(clamp(t), 3);
  const easeInOutCubic = (t) => {
    const c = clamp(t);
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  };
  const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;
  const easeOutBack = (t) => {
    const c = clamp(t);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
  };

  function windowEnv(t, start, end, fadeIn = 0.5, fadeOut = 0.5) {
    if (t <= start || t >= end) return 0;
    const a = fadeIn > 0 ? smooth((t - start) / fadeIn) : 1;
    const b = fadeOut > 0 ? smooth((end - t) / fadeOut) : 1;
    return Math.min(a, b);
  }

  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function rng(seed) {
    let s = typeof seed === 'string' ? hashStr(seed) : (seed >>> 0);
    if (!s) s = 1337;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // ---- Background & Atmosphere ----
  function fillCosmicBg(ctx, cTop, cMid, cBot, shiftX = 0, shiftY = 0) {
    const g = ctx.createRadialGradient(
      W * 0.5 + shiftX, H * 0.44 + shiftY, 60,
      W * 0.5 + shiftX * 0.4, H * 0.5 + shiftY * 0.4, 1280
    );
    g.addColorStop(0, cMid);
    g.addColorStop(0.58, cTop);
    g.addColorStop(1, cBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function drawGlow(ctx, x, y, r, rgb, a) {
    if (a <= 0.002 || r <= 1) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${clamp(a).toFixed(3)})`);
    g.addColorStop(0.42, `rgba(${rgb},${clamp(a * 0.42).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function drawNebula(ctx, x, y, rx, ry, rot, rgb, a) {
    if (a <= 0.002) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1, ry / rx);
    drawGlow(ctx, 0, 0, rx, rgb, a);
    ctx.restore();
  }

  const starCache = {};
  function getStars(seed, count) {
    const key = `${seed}:${count}`;
    if (!starCache[key]) {
      const r = rng(seed);
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push({
          x: r() * W,
          y: r() * H,
          rad: 0.6 + Math.pow(r(), 2.2) * 2.5,
          phase: r() * TAU,
          spd: 0.6 + r() * 2.2,
          drift: 2 + r() * 10,
          hue: r() < 0.2 ? '255,222,165' : r() < 0.42 ? '168,220,255' : '255,250,240',
        });
      }
      starCache[key] = arr;
    }
    return starCache[key];
  }

  function drawStarfield(ctx, seed, lt, alpha = 0.85, count = 190, drift = 1) {
    if (alpha <= 0.003) return;
    const stars = getStars(seed, count);
    ctx.save();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(lt * s.spd + s.phase));
      const x = (s.x + lt * s.drift * drift * 0.6) % W;
      const y = s.y;
      ctx.fillStyle = `rgba(${s.hue},${(alpha * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, s.rad, 0, TAU);
      ctx.fill();
      if (s.rad > 2.2 && tw > 0.72) {
        ctx.strokeStyle = `rgba(${s.hue},${(alpha * tw * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1;
        const arm = s.rad * 3.8;
        ctx.beginPath();
        ctx.moveTo(x - arm, y); ctx.lineTo(x + arm, y);
        ctx.moveTo(x, y - arm); ctx.lineTo(x, y + arm);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  const moteCache = {};
  function getMotes(seed, count) {
    const key = `${seed}:${count}`;
    if (!moteCache[key]) {
      const r = rng(seed);
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push({
          x: r(),
          y: r(),
          rad: 1.2 + Math.pow(r(), 1.8) * 3.6,
          spd: 0.015 + r() * 0.045,
          sway: 14 + r() * 44,
          phase: r() * TAU,
        });
      }
      moteCache[key] = arr;
    }
    return moteCache[key];
  }

  function drawMotes(ctx, seed, lt, rgb = '255,218,136', alpha = 0.65, count = 48, dir = -1) {
    if (alpha <= 0.003) return;
    const arr = getMotes(seed, count);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < arr.length; i++) {
      const m = arr[i];
      const prog = ((m.y + dir * lt * m.spd) % 1 + 1) % 1;
      const x = m.x * W + Math.sin(lt * 0.9 + m.phase) * m.sway;
      const y = prog * H;
      const env = Math.sin(prog * Math.PI);
      const a = alpha * env * (0.55 + 0.45 * Math.sin(lt * 2.1 + m.phase));
      ctx.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, m.rad, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRadiantRays(ctx, cx, cy, count, radius, lt, rgb = '255,226,158', alpha = 0.14, rotSpeed = 0.04) {
    if (alpha <= 0.002) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lt * rotSpeed);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * TAU;
      const w = (TAU / count) * (0.28 + 0.12 * Math.sin(i * 3.1 + lt * 0.7));
      const len = radius * (0.85 + 0.18 * Math.sin(i * 2.3 + lt * 1.1));
      const g = ctx.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len);
      g.addColorStop(0, `rgba(${rgb},${alpha.toFixed(3)})`);
      g.addColorStop(0.65, `rgba(${rgb},${(alpha * 0.25).toFixed(3)})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang - w * 0.5) * len, Math.sin(ang - w * 0.5) * len);
      ctx.lineTo(Math.cos(ang + w * 0.5) * len, Math.sin(ang + w * 0.5) * len);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- Sacred Geometry ----
  function drawOrbitalTicks(ctx, cx, cy, r, count, lt, rotSpeed, color, alpha, longEvery = 6) {
    if (alpha <= 0.003 || r <= 2) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lt * rotSpeed);
    ctx.strokeStyle = color;
    ctx.globalAlpha = clamp(alpha);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU;
      const isLong = i % longEvery === 0;
      const len = isLong ? 14 : 6;
      ctx.lineWidth = isLong ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - len), Math.sin(a) * (r - len));
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMandala(ctx, cx, cy, r, petals, lt, rotSpeed, strokeCol = '#f0c96d', alpha = 0.28) {
    if (alpha <= 0.003 || r <= 2) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lt * rotSpeed);
    ctx.strokeStyle = strokeCol;
    ctx.globalAlpha = clamp(alpha);
    ctx.lineWidth = 1.4;

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, TAU);
    ctx.stroke();

    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * TAU;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(r * 0.24, 0);
      ctx.quadraticCurveTo(r * 0.56, -r * 0.14, r * 0.88, 0);
      ctx.quadraticCurveTo(r * 0.56, r * 0.14, r * 0.24, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Dual star squares
    for (let k = 0; k < 2; k++) {
      ctx.save();
      ctx.rotate(k * Math.PI * 0.25);
      const s = r * 0.52;
      ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawLotus(ctx, cx, cy, r, petals = 12, rot = 0, rgb = '244,205,120', alpha = 0.85, openAmt = 1) {
    if (alpha <= 0.003 || r <= 2) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    for (let layer = 0; layer < 2; layer++) {
      const count = petals;
      const lr = layer === 0 ? r : r * 0.72;
      const off = layer === 0 ? 0 : Math.PI / count;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU + off;
        ctx.save();
        ctx.rotate(a);
        const spread = lerp(0.14, 0.28, openAmt);
        const g = ctx.createLinearGradient(0, 0, lr, 0);
        g.addColorStop(0, `rgba(${rgb},${(alpha * 0.12).toFixed(3)})`);
        g.addColorStop(0.7, `rgba(${rgb},${(alpha * (layer === 0 ? 0.34 : 0.48)).toFixed(3)})`);
        g.addColorStop(1, `rgba(255,248,226,${(alpha * 0.85).toFixed(3)})`);
        ctx.fillStyle = g;
        ctx.strokeStyle = `rgba(${rgb},${(alpha * 0.8).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(lr * 0.55, -lr * spread, lr, 0);
        ctx.quadraticCurveTo(lr * 0.55, lr * spread, 0, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
    drawGlow(ctx, 0, 0, r * 0.55, rgb, alpha * 0.55);
    ctx.restore();
  }

  function drawWaveRing(ctx, cx, cy, r, amp, freq, lt, color, alpha, width = 2) {
    if (alpha <= 0.003 || r <= 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = clamp(alpha);
    ctx.lineWidth = width;
    ctx.beginPath();
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const dr = Math.sin(a * freq + lt * 1.8) * amp + Math.cos(a * (freq * 0.5) - lt * 1.1) * amp * 0.5;
      const px = cx + Math.cos(a) * (r + dr);
      const py = cy + Math.sin(a) * (r + dr);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // ---- Cosmological Icons ----
  function drawBrahmandaEgg(ctx, cx, cy, rx, ry, lt, opts = {}) {
    const alpha = opts.alpha ?? 1;
    if (alpha <= 0.003 || rx <= 2) return;
    const crack = opts.crack ?? 0;
    const glowRgb = opts.glowRgb || '240,201,109';
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = clamp(alpha);

    // Outer halo
    drawGlow(ctx, 0, 0, Math.max(rx, ry) * 1.85, glowRgb, 0.24 * alpha);

    // Egg interior
    const innerG = ctx.createRadialGradient(0, -ry * 0.12, rx * 0.08, 0, 0, Math.max(rx, ry));
    innerG.addColorStop(0, opts.coreColor || 'rgba(42, 62, 118, 0.85)');
    innerG.addColorStop(0.55, opts.midColor || 'rgba(13, 21, 48, 0.92)');
    innerG.addColorStop(0.9, 'rgba(6, 9, 22, 0.98)');
    innerG.addColorStop(1, `rgba(${glowRgb},0.55)`);
    ctx.fillStyle = innerG;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.fill();

    // Subtle latitude/longitude cosmic meridians inside
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.clip();

    ctx.strokeStyle = `rgba(${glowRgb},0.16)`;
    ctx.lineWidth = 1.2;
    for (let i = -3; i <= 3; i++) {
      const yy = (i / 4) * ry;
      const rw = Math.sqrt(Math.max(0, 1 - (yy / ry) ** 2)) * rx;
      ctx.beginPath();
      ctx.ellipse(0, yy, rw, rw * 0.14, 0, 0, TAU);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const rot = (i / 4) * Math.PI + lt * 0.06;
      const mrx = Math.abs(Math.cos(rot)) * rx;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(2, mrx), ry, 0, 0, TAU);
      ctx.stroke();
    }

    // Internal tiny swirling galaxy / star cluster
    const gal = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * 0.52);
    gal.addColorStop(0, 'rgba(255,244,205,0.65)');
    gal.addColorStop(0.35, 'rgba(132,216,252,0.28)');
    gal.addColorStop(1, 'rgba(132,216,252,0)');
    ctx.fillStyle = gal;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.52, ry * 0.22, Math.sin(lt * 0.2) * 0.2, 0, TAU);
    ctx.fill();

    ctx.restore();

    // Ornate golden shell rim
    const rim = ctx.createLinearGradient(-rx, -ry, rx, ry);
    rim.addColorStop(0, '#fff1c1');
    rim.addColorStop(0.35, '#e8b95c');
    rim.addColorStop(0.7, '#9e6b21');
    rim.addColorStop(1, '#ffe49e');
    ctx.strokeStyle = rim;
    ctx.lineWidth = opts.shellWidth ?? 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.stroke();

    // Breach / crack at the top of the shell
    if (crack > 0.01) {
      const yTop = -ry;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawGlow(ctx, 0, yTop, rx * 0.45 * crack, '150,235,255', 0.9 * crack);
      drawGlow(ctx, 0, yTop, rx * 0.22 * crack, '255,252,235', 1.0 * crack);
      ctx.strokeStyle = `rgba(220,248,255,${crack.toFixed(3)})`;
      ctx.lineWidth = 3;
      const spread = rx * 0.16 * crack;
      ctx.beginPath();
      ctx.moveTo(0, yTop - 4);
      ctx.lineTo(-spread * 0.4, yTop + spread * 0.5);
      ctx.lineTo(-spread * 0.9, yTop + spread * 0.95);
      ctx.moveTo(0, yTop - 4);
      ctx.lineTo(spread * 0.35, yTop + spread * 0.45);
      ctx.lineTo(spread * 0.85, yTop + spread * 0.85);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawSudarshanaChakra(ctx, cx, cy, r, lt, alpha = 1, spinSpeed = 2.4, heat = 1) {
    if (alpha <= 0.003 || r <= 2) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = clamp(alpha);

    // Massive golden flare halo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    drawGlow(ctx, 0, 0, r * 2.8, '255,195,88', 0.42 * heat);
    drawGlow(ctx, 0, 0, r * 1.5, '255,238,180', 0.65 * heat);
    drawRadiantRays(ctx, 0, 0, 16, r * 2.9, lt, '255,220,130', 0.2 * heat, 0.35);
    ctx.restore();

    // Outer serrated flame-blades (108-style stylized 24 blades)
    ctx.save();
    ctx.rotate(lt * spinSpeed);
    const blades = 24;
    ctx.beginPath();
    for (let i = 0; i < blades; i++) {
      const a0 = (i / blades) * TAU;
      const aTip = a0 + (TAU / blades) * 0.38;
      const aIn = a0 + (TAU / blades) * 0.72;
      const rIn = r * 0.82;
      const rOut = r * 1.08;
      if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      ctx.quadraticCurveTo(
        Math.cos(aTip - 0.08) * r * 0.98, Math.sin(aTip - 0.08) * r * 0.98,
        Math.cos(aTip) * rOut, Math.sin(aTip) * rOut
      );
      ctx.lineTo(Math.cos(aIn) * rIn, Math.sin(aIn) * rIn);
    }
    ctx.closePath();
    const bg = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.08);
    bg.addColorStop(0, '#fff9df');
    bg.addColorStop(0.55, '#ffd46a');
    bg.addColorStop(0.88, '#f08a2a');
    bg.addColorStop(1, '#fff0b2');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rings & 12 spokes
    ctx.strokeStyle = '#5a2e04';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#fff4c8';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU); ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ctx.strokeStyle = '#fff2be';
      ctx.lineWidth = r * 0.032;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.28);
      ctx.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
      ctx.stroke();
    }
    ctx.restore();

    // Counter-rotating sacred Shatkona (6-point star)
    ctx.save();
    ctx.rotate(-lt * spinSpeed * 0.55);
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + k * Math.PI / 3;
        const px = Math.cos(a) * r * 0.52;
        const py = Math.sin(a) * r * 0.52;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = '#fff8dc';
      ctx.lineWidth = Math.max(2, r * 0.025);
      ctx.stroke();
    }
    ctx.restore();

    // White-hot hub
    const hub = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.26);
    hub.addColorStop(0, '#ffffff');
    hub.addColorStop(0.55, '#ffe79e');
    hub.addColorStop(1, '#f4a236');
    ctx.fillStyle = hub;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawGandivaBow(ctx, cx, cy, scale = 1, rot = 0, pull = 0, alpha = 1, glowRgb = '245,204,112') {
    if (alpha <= 0.003) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.globalAlpha = clamp(alpha);

    drawGlow(ctx, 20, 0, 220, glowRgb, 0.25 * alpha);

    // Ornate recurve bow limbs
    ctx.strokeStyle = '#f8d57e';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -185);
    ctx.bezierCurveTo(-18, -145, 72, -108, 62, -32);
    ctx.bezierCurveTo(58, -12, 48, -6, 48, 0);
    ctx.bezierCurveTo(48, 6, 58, 12, 62, 32);
    ctx.bezierCurveTo(72, 108, -18, 145, 0, 185);
    ctx.stroke();

    // Bright highlight spine
    ctx.strokeStyle = '#fff5d4';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Decorative grip
    ctx.fillStyle = '#c8872a';
    ctx.fillRect(42, -22, 14, 44);
    ctx.strokeStyle = '#fff1be';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, -22, 14, 44);

    // Bowstring
    const pullX = -pull * 110;
    ctx.strokeStyle = 'rgba(255,248,225,0.92)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -185);
    ctx.lineTo(pullX, 0);
    ctx.lineTo(0, 185);
    ctx.stroke();

    // Optional radiant arrow nocked
    if (pull > 0.05) {
      drawArrow(ctx, pullX, 0, pullX + 260, 0, '#ffe89c', alpha, 4, 18);
    }

    // Golden tips
    ctx.fillStyle = '#fff2be';
    ctx.beginPath(); ctx.arc(0, -185, 6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 185, 6, 0, TAU); ctx.fill();

    ctx.restore();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color = '#f6d278', alpha = 1, width = 3, headSize = 14) {
    if (alpha <= 0.003) return;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Arrowhead
    ctx.save();
    ctx.translate(x2, y2);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(headSize * 0.4, 0);
    ctx.lineTo(-headSize, -headSize * 0.42);
    ctx.lineTo(-headSize * 0.65, 0);
    ctx.lineTo(-headSize, headSize * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Fletching
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(ang);
    ctx.lineWidth = Math.max(1.5, width * 0.6);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-10, -7);
    ctx.moveTo(0, 0); ctx.lineTo(-10, 7);
    ctx.moveTo(8, 0); ctx.lineTo(-2, -6);
    ctx.moveTo(8, 0); ctx.lineTo(-2, 6);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawFlame(ctx, cx, cy, scale = 1, lt = 0, seed = 1, alpha = 1) {
    if (alpha <= 0.003) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Hearth altar base (sacrificial kunda)
    ctx.fillStyle = '#1b0d06';
    ctx.strokeStyle = 'rgba(240,180,92,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-140, 22);
    ctx.lineTo(140, 22);
    ctx.lineTo(116, -2);
    ctx.lineTo(-116, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing coal bed
    const cg = ctx.createRadialGradient(0, 0, 10, 0, 0, 120);
    cg.addColorStop(0, `rgba(255,212,110,${(0.95 * alpha).toFixed(3)})`);
    cg.addColorStop(0.55, `rgba(255,104,24,${(0.75 * alpha).toFixed(3)})`);
    cg.addColorStop(1, 'rgba(120,24,4,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, 0, 118, 18, 0, 0, TAU);
    ctx.fill();

    // Organic billowing layered flame tongues
    ctx.globalCompositeOperation = 'lighter';
    drawGlow(ctx, 0, -85, 290, '255,112,28', 0.42 * alpha);

    const tongues = 13;
    for (let i = 0; i < tongues; i++) {
      const f = i / (tongues - 1) - 0.5;
      const arch = 1 - Math.pow(Math.abs(f) * 1.9, 1.3);
      const sway1 = Math.sin(lt * (4.2 + (i % 4) * 1.1) + i * 1.7 + seed) * 26;
      const sway2 = Math.cos(lt * (6.1 + (i % 3) * 1.5) + i * 2.3 + seed) * 16;
      const h = (70 + 185 * Math.max(0.1, arch)) * (0.86 + 0.16 * Math.sin(lt * 7.8 + i * 2.1 + seed));
      const w = 36 + Math.max(0, arch) * 34;
      const x = f * 185;
      const g = ctx.createLinearGradient(x, 6, x + sway1, -h);
      g.addColorStop(0, `rgba(255,250,208,${(0.78 * alpha).toFixed(3)})`);
      g.addColorStop(0.28, `rgba(255,182,62,${(0.68 * alpha).toFixed(3)})`);
      g.addColorStop(0.68, `rgba(232,68,20,${(0.42 * alpha).toFixed(3)})`);
      g.addColorStop(1, 'rgba(140,18,6,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.52, 4);
      ctx.bezierCurveTo(
        x - w * 0.65, -h * 0.34,
        x - w * 0.18 + sway2, -h * 0.72,
        x + sway1, -h
      );
      ctx.bezierCurveTo(
        x + w * 0.32 + sway2, -h * 0.62,
        x + w * 0.62, -h * 0.3,
        x + w * 0.52, 4
      );
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawChariot(ctx, cx, cy, scale = 1, lt = 0, opts = {}) {
    const alpha = opts.alpha ?? 1;
    const speed = opts.speed ?? 1;
    const bob = Math.sin(lt * 7.5 * speed) * 4 * (speed > 0.1 ? 1 : 0.25);
    if (alpha <= 0.003) return;
    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.scale(scale, scale);
    ctx.globalAlpha = clamp(alpha);

    const gold = opts.color || '#f4cb70';
    const aura = opts.auraRgb || '255,214,125';

    // Trailing wind ribbons
    if (speed > 0.15) {
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const y = -90 + i * 28;
        const len = 160 + (i % 3) * 90 + Math.sin(lt * 10 + i) * 35;
        const g = ctx.createLinearGradient(-180 - len, y, -160, y);
        g.addColorStop(0, `rgba(${aura},0)`);
        g.addColorStop(1, `rgba(${aura},${(0.28 * speed).toFixed(3)})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-180 - len, y + Math.sin(lt * 9 + i) * 6);
        ctx.lineTo(-150, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawGlow(ctx, 20, -40, 260, aura, 0.26 * alpha);

    // Four stylized white luminous steeds running ahead
    for (let h = 0; h < 4; h++) {
      const hx = 170 + h * 46;
      const hy = -6 + (h % 2) * 14 - Math.floor(h / 2) * 8;
      const stride = Math.sin(lt * 10.5 * speed + h * 1.45) * (speed > 0.1 ? 1 : 0.12);
      ctx.save();
      ctx.translate(hx, hy);
      ctx.fillStyle = h === 3 ? '#fffaf0' : `rgba(248,244,234,${(0.72 + h * 0.08).toFixed(2)})`;
      ctx.strokeStyle = 'rgba(244,203,112,0.55)';
      ctx.lineWidth = 1.6;
      // Body
      ctx.beginPath();
      ctx.ellipse(0, -18, 42, 18, -0.08, 0, TAU);
      ctx.fill();
      ctx.stroke();
      // Neck & head
      ctx.beginPath();
      ctx.moveTo(26, -28);
      ctx.quadraticCurveTo(46, -54, 62, -62);
      ctx.quadraticCurveTo(78, -56, 76, -42);
      ctx.quadraticCurveTo(58, -42, 42, -16);
      ctx.closePath();
      ctx.fill();
      // Legs (front & back galloping)
      ctx.strokeStyle = '#fff9ee';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(24, -6); ctx.lineTo(38 + stride * 18, 28 - Math.abs(stride) * 10);
      ctx.moveTo(14, -6); ctx.lineTo(20 - stride * 16, 30);
      ctx.moveTo(-26, -8); ctx.lineTo(-42 - stride * 18, 28 - Math.abs(stride) * 8);
      ctx.moveTo(-18, -8); ctx.lineTo(-24 + stride * 16, 30);
      ctx.stroke();
      // Flowing tail
      ctx.strokeStyle = 'rgba(255,244,210,0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-40, -24);
      ctx.quadraticCurveTo(-70, -28 + stride * 10, -86, -8 + stride * 12);
      ctx.stroke();
      ctx.restore();
    }

    // Golden reins
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(45, -72);
    ctx.quadraticCurveTo(130, -36, 290, -52);
    ctx.moveTo(45, -70);
    ctx.quadraticCurveTo(125, -24, 240, -44);
    ctx.stroke();

    // Chariot body
    ctx.fillStyle = '#241a0d';
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-125, 0);
    ctx.lineTo(75, 0);
    ctx.quadraticCurveTo(118, -22, 108, -74);
    ctx.lineTo(66, -74);
    ctx.quadraticCurveTo(40, -44, -20, -44);
    ctx.lineTo(-115, -64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Canopy pillars & dome
    ctx.strokeStyle = gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-98, -60); ctx.lineTo(-98, -162);
    ctx.moveTo(22, -46); ctx.lineTo(22, -162);
    ctx.stroke();

    ctx.fillStyle = '#33220c';
    ctx.beginPath();
    ctx.moveTo(-122, -158);
    ctx.quadraticCurveTo(-38, -216, 46, -158);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Spire & fluttering flag (Hanuman-dhvaja silhouette glow)
    ctx.beginPath();
    ctx.moveTo(-38, -188); ctx.lineTo(-38, -244);
    ctx.stroke();
    ctx.fillStyle = '#f28b42';
    ctx.beginPath();
    ctx.moveTo(-38, -242);
    const wave = Math.sin(lt * 8.5 * Math.max(0.4, speed)) * 10;
    ctx.quadraticCurveTo(-86, -238 + wave, -138, -222 - wave);
    ctx.lineTo(-122, -206);
    ctx.quadraticCurveTo(-80, -214 + wave * 0.6, -38, -206);
    ctx.closePath();
    ctx.fill();

    // Krishna (front charioteer silhouette in luminous sapphire-gold)
    ctx.fillStyle = '#2c6ea8';
    ctx.strokeStyle = '#ffdf88';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(38, -104, 13, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, -52); ctx.quadraticCurveTo(38, -92, 54, -52);
    ctx.closePath(); ctx.fill();
    // Peacock feather glint
    ctx.strokeStyle = '#6fe6ff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(36, -116); ctx.quadraticCurveTo(26, -136, 18, -132); ctx.stroke();

    // Arjuna (behind Krishna holding Gandiva arc)
    ctx.fillStyle = '#f0e2c2';
    ctx.beginPath(); ctx.arc(-40, -108, 13, 0, TAU); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-58, -50); ctx.quadraticCurveTo(-40, -96, -22, -50);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-16, -86, 46, -1.1, 1.1);
    ctx.stroke();

    // Spinning spoked golden wheel
    ctx.save();
    ctx.translate(-30, 8);
    ctx.rotate(lt * 7 * speed);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 48, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); ctx.stroke();
    }
    ctx.fillStyle = '#fff1c4';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawOceanWaves(ctx, yBase, amp, lt, color = '#123e68', highlight = '140,224,255', alpha = 0.85, rows = 5) {
    if (alpha <= 0.003) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    for (let r = 0; r < rows; r++) {
      const frac = r / Math.max(1, rows - 1);
      const y0 = yBase + frac * (H - yBase + 40);
      const a = amp * (0.65 + frac * 0.8);
      const spd = (1.1 + r * 0.35) * (r % 2 === 0 ? 1 : -0.8);
      const g = ctx.createLinearGradient(0, y0 - a * 2, 0, H);
      g.addColorStop(0, color);
      g.addColorStop(1, '#040a18');
      ctx.fillStyle = g;
      ctx.globalAlpha = clamp(alpha * (0.35 + frac * 0.52));
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 24) {
        const wy = y0 + Math.sin(x * 0.0045 + lt * spd + r * 1.4) * a +
                   Math.cos(x * 0.011 - lt * spd * 0.7 + r) * a * 0.4;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Crest shimmer
      ctx.strokeStyle = `rgba(${highlight},${(0.32 * (1 - frac * 0.5)).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 24) {
        const wy = y0 + Math.sin(x * 0.0045 + lt * spd + r * 1.4) * a +
                   Math.cos(x * 0.011 - lt * spd * 0.7 + r) * a * 0.4;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAdisheshaAndVishnu(ctx, cx, cy, scale = 1, lt = 0, alpha = 1) {
    if (alpha <= 0.003) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = clamp(alpha);

    const breathe = Math.sin(lt * 0.9) * 5;

    // Divine golden-sapphire back-halo
    drawGlow(ctx, -20, -40, 480, '255,222,138', 0.25 * alpha);
    drawGlow(ctx, -20, -40, 320, '118,204,255', 0.28 * alpha);
    drawRadiantRays(ctx, -180, -90, 18, 620, lt, '255,232,168', 0.1 * alpha, 0.02);

    // Coiled Adishesha bed resting on ocean
    for (let i = 0; i < 4; i++) {
      const y = 78 + i * 24;
      const rx = 310 - i * 18;
      const g = ctx.createLinearGradient(-rx, y, rx, y);
      g.addColorStop(0, '#443c32');
      g.addColorStop(0.5, '#f2e8d2');
      g.addColorStop(1, '#584c36');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#e8c166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, y, rx, 20, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }

    // Fan of majestic serpent hoods behind Maha Vishnu's head (left side)
    ctx.save();
    ctx.translate(-220, -48 + breathe * 0.6);
    const hoods = 11;
    for (let i = 0; i < hoods; i++) {
      const f = i / (hoods - 1) - 0.5;
      const ang = f * 1.78;
      const dist = 175 - Math.abs(f) * 32;
      ctx.save();
      ctx.rotate(ang);
      const hg = ctx.createLinearGradient(0, 60, 0, -dist);
      hg.addColorStop(0, '#c8b68e');
      hg.addColorStop(0.65, '#f6ebd4');
      hg.addColorStop(1, '#fff8ea');
      ctx.fillStyle = hg;
      ctx.strokeStyle = '#d4a348';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-16, 62);
      ctx.quadraticCurveTo(-34, -dist * 0.5, -22, -dist + 22);
      ctx.quadraticCurveTo(0, -dist - 22, 22, -dist + 22);
      ctx.quadraticCurveTo(34, -dist * 0.5, 16, 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle ventral markings
      ctx.strokeStyle = 'rgba(182,138,56,0.38)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -dist + 22);
      ctx.lineTo(0, 12);
      ctx.stroke();
      // Jewel crown on each hood
      ctx.fillStyle = i % 2 === 0 ? '#ffd86b' : '#7ae3ff';
      ctx.beginPath();
      ctx.arc(0, -dist + 4, 6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Stylized luminous silhouette of reclining Maha Vishnu
    ctx.save();
    ctx.translate(0, breathe);

    // Subtle upper arms holding Panchajanya conch & Sudarshana glow
    ctx.save();
    ctx.strokeStyle = 'rgba(255,222,136,0.72)';
    ctx.lineWidth = 2;
    drawSudarshanaChakra(ctx, -182, -168, 28, lt, alpha * 0.85, 2.2, 0.8);
    // Stylized conch aura on right upper side
    drawGlow(ctx, -40, -110, 48, '240,248,255', 0.35 * alpha);
    ctx.fillStyle = '#f5f2ea';
    ctx.beginPath();
    ctx.ellipse(-40, -110, 12, 20, -0.35, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Pitambara golden silk drape
    const silk = ctx.createLinearGradient(-120, 10, 260, 72);
    silk.addColorStop(0, '#ffe48e');
    silk.addColorStop(0.5, '#f2b138');
    silk.addColorStop(1, '#c97f1d');
    ctx.fillStyle = silk;
    ctx.beginPath();
    ctx.moveTo(-60, 8);
    ctx.quadraticCurveTo(95, -22, 245, 32);
    ctx.quadraticCurveTo(220, 72, 160, 68);
    ctx.lineTo(-70, 64);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Torso & head (blue cloud-hued: Nilamegha Shyamala)
    const body = ctx.createLinearGradient(-220, -40, 20, 60);
    body.addColorStop(0, '#4ca2db');
    body.addColorStop(0.55, '#1d568f');
    body.addColorStop(1, '#0e325c');
    ctx.fillStyle = body;
    ctx.strokeStyle = 'rgba(170,228,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-190, 20);
    ctx.quadraticCurveTo(-150, -34, -65, -24);
    ctx.quadraticCurveTo(-15, -18, 0, 22);
    ctx.lineTo(-10, 62);
    ctx.lineTo(-190, 62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head + Kirita golden crown
    ctx.fillStyle = '#2d76b5';
    ctx.beginPath();
    ctx.arc(-216, -8, 28, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f4cb6a';
    ctx.strokeStyle = '#fff3c8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-244, -18);
    ctx.lineTo(-278, -56);
    ctx.lineTo(-248, -48);
    ctx.lineTo(-266, -84);
    ctx.lineTo(-218, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Kaustubha gem blazing on chest
    const kPulse = 0.8 + 0.25 * Math.sin(lt * 3.1);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    drawGlow(ctx, -124, 6, 90 * kPulse, '255,214,130', 0.9);
    drawGlow(ctx, -124, 6, 38 * kPulse, '255,140,180', 0.9);
    ctx.restore();
    ctx.fillStyle = '#fff5f8';
    ctx.beginPath();
    ctx.moveTo(-124, -8); ctx.lineTo(-114, 6); ctx.lineTo(-124, 20); ctx.lineTo(-134, 6);
    ctx.closePath();
    ctx.fill();

    // Lotus emerging gently near navel
    drawLotus(ctx, -10, -28, 34, 8, -Math.PI / 2, '248,200,150', 0.85, 0.9);

    // Golden garland arc
    ctx.strokeStyle = '#ffd978';
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(-190, 6);
    ctx.quadraticCurveTo(-80, 52, 8, 22);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
    ctx.restore();
  }

  function drawWaterStream(ctx, pts, width, lt, rgb = '136,226,255', alpha = 0.85) {
    if (alpha <= 0.003 || pts.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const buildPath = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const cur = pts[i];
        const mx = (prev[0] + cur[0]) * 0.5;
        const my = (prev[1] + cur[1]) * 0.5;
        ctx.quadraticCurveTo(prev[0], prev[1], mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last[0], last[1]);
    };

    // Soft outer glow
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    buildPath();
    ctx.strokeStyle = `rgba(${rgb},${(0.28 * alpha).toFixed(3)})`;
    ctx.lineWidth = width * 2.4;
    ctx.stroke();

    buildPath();
    ctx.strokeStyle = `rgba(${rgb},${(0.68 * alpha).toFixed(3)})`;
    ctx.lineWidth = width;
    ctx.stroke();

    // Animated rushing streaks
    buildPath();
    ctx.strokeStyle = `rgba(240,252,255,${(0.9 * alpha).toFixed(3)})`;
    ctx.lineWidth = Math.max(2, width * 0.32);
    ctx.setLineDash([28, 42]);
    ctx.lineDashOffset = -lt * 190;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.restore();
  }

  function drawHumanMeditator(ctx, cx, cy, scale = 1, lt = 0, alpha = 1, heartGlow = 0) {
    if (alpha <= 0.003) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = clamp(alpha);

    const col = 'rgba(246, 224, 174, 0.85)';
    ctx.fillStyle = '#0e1426';
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;

    // Head
    ctx.beginPath();
    ctx.arc(0, -112, 34, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Torso & crossed lotus-pose legs
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.quadraticCurveTo(48, -68, 66, -12);
    ctx.quadraticCurveTo(78, 32, 118, 66);
    ctx.quadraticCurveTo(132, 86, 110, 102);
    ctx.lineTo(-110, 102);
    ctx.quadraticCurveTo(-132, 86, -118, 66);
    ctx.quadraticCurveTo(-78, 32, -66, -12);
    ctx.quadraticCurveTo(-48, -68, 0, -76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner heart light
    if (heartGlow > 0.01) {
      const pulse = 0.85 + 0.15 * Math.sin(lt * 2.2);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawGlow(ctx, 0, -12, 220 * heartGlow * pulse, '255,212,118', 0.75 * heartGlow);
      drawGlow(ctx, 0, -12, 70 * heartGlow * pulse, '255,252,232', 1.0 * heartGlow);
      drawRadiantRays(ctx, 0, -12, 12, 260 * heartGlow, lt, '255,228,150', 0.35 * heartGlow, 0.08);
      ctx.restore();
    }

    ctx.restore();
  }

  // Expose globally
  window.AH = {
    W, H, TAU,
    clamp, lerp, invLerp, smooth,
    easeOutCubic, easeInCubic, easeInOutCubic, easeInOutSine, easeOutBack,
    windowEnv, hash, rng,
    fillCosmicBg, drawGlow, drawNebula, drawStarfield, drawMotes, drawRadiantRays,
    drawOrbitalTicks, drawMandala, drawLotus, drawWaveRing,
    drawBrahmandaEgg, drawSudarshanaChakra, drawGandivaBow, drawArrow, drawFlame,
    drawChariot, drawOceanWaves, drawAdisheshaAndVishnu, drawWaterStream, drawHumanMeditator,
  };
})();

/*
 * Image renderer: camera moves, transitions and effects for the shots in data/shots.js.
 * Deterministic like engine.js: every pixel depends only on the time passed in
 * (no Math.random, no Date.now), so HyperFrames can seek to any frame.
 */
(function () {
  const H = window.AH;
  const SHOTS = window.ARJUNA_SHOTS;
  const { W, H: VH, TAU, clamp, lerp, invLerp, smooth, easeOutCubic, easeInOutSine, rng } = H;

  const TRANSITION = { fade: 0.9, flash: 0.45, punch: 0.6, wipe: 0.9, iris: 1.1, dark: 1.2, cut: 0 };

  // ---- Images ----------------------------------------------------------------
  const images = {};
  function getImage(n) {
    if (!images[n]) images[n] = document.getElementById('shot-' + String(n).padStart(2, '0'));
    const el = images[n];
    return el && el.complete && el.naturalWidth ? el : null;
  }
  const cropOf = (n, el) => SHOTS.crop[n] || [0, 0, el.naturalWidth, el.naturalHeight];

  // A tiny blurred copy of each picture, screened back on top as a soft bloom.
  const blooms = {};
  function getBloom(n, el) {
    if (!blooms[n]) {
      const [cx, cy, cw, ch] = cropOf(n, el);
      const c = document.createElement('canvas');
      c.width = 96; c.height = 54;
      const g = c.getContext('2d');
      g.filter = 'blur(2px) brightness(0.9) contrast(1.5)';
      g.drawImage(el, cx, cy, cw, ch, 0, 0, 96, 54);
      blooms[n] = c;
    }
    return blooms[n];
  }

  function cameraAt(shot, end, lt, el) {
    const p = (lt - shot.at) / Math.max(0.5, end - shot.at);
    const c = clamp(p, -0.1, 1.15);
    const e = 0.55 * c + 0.45 * easeInOutSine(c);
    let z = lerp(shot.from[0], shot.to[0], e);
    if (shot.breathe) z += 0.035 * Math.sin((lt - shot.at) * 1.35);
    const fx = lerp(shot.from[1], shot.to[1], e);
    const fy = lerp(shot.from[2], shot.to[2], e);
    const [cx, cy, cw, ch] = cropOf(shot.img, el);
    const s = Math.max(W / cw, VH / ch) * Math.max(1, z);
    const vw = W / s;
    const vh = VH / s;
    const sx = cx + clamp(fx * cw - vw / 2, 0, cw - vw);
    const sy = cy + clamp(fy * ch - vh / 2, 0, ch - vh);
    return {
      sx, sy, vw, vh, s,
      // picture coordinate (0..1) -> screen pixel, so effects stick to the artwork
      pt: (u, v) => [(cx + u * cw - sx) * s, (cy + v * ch - sy) * s],
    };
  }

  function paintShot(ctx, shot, end, lt, alpha, extraZoom, bloomAmt) {
    const el = getImage(shot.img);
    if (!el || alpha <= 0.003) return null;
    const cam = cameraAt(shot, end, lt, el);
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    if (extraZoom !== 1) {
      ctx.translate(W / 2, VH / 2);
      ctx.scale(extraZoom, extraZoom);
      ctx.translate(-W / 2, -VH / 2);
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(el, cam.sx, cam.sy, cam.vw, cam.vh, 0, 0, W, VH);
    if (bloomAmt > 0.01) {
      const [cx, cy, cw, ch] = cropOf(shot.img, el);
      const b = getBloom(shot.img, el);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(alpha * bloomAmt);
      ctx.drawImage(
        b,
        ((cam.sx - cx) / cw) * b.width, ((cam.sy - cy) / ch) * b.height,
        (cam.vw / cw) * b.width, (cam.vh / ch) * b.height,
        0, 0, W, VH
      );
    }
    ctx.restore();
    return cam;
  }

  // 'iris' transition: the next picture opens from the centre behind a wide soft edge.
  let revealLayer = null;
  function paintReveal(ctx, shot, end, lt, radius, bloomAmt) {
    if (!revealLayer) {
      revealLayer = document.createElement('canvas');
      revealLayer.width = W;
      revealLayer.height = VH;
    }
    const g = revealLayer.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, VH);
    const cam = paintShot(g, shot, end, lt, 1, 1, bloomAmt);
    const mask = g.createRadialGradient(W / 2, VH / 2, Math.max(0, radius - 420), W / 2, VH / 2, radius + 1);
    mask.addColorStop(0, '#000');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = mask;
    g.fillRect(0, 0, W, VH);
    ctx.drawImage(revealLayer, 0, 0);
    return cam;
  }

  // ---- Sprites ---------------------------------------------------------------
  const sprites = {};
  function sprite(rgb) {
    if (!sprites[rgb]) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.18, `rgba(${rgb},0.95)`);
      grad.addColorStop(0.45, `rgba(${rgb},0.28)`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      sprites[rgb] = c;
    }
    return sprites[rgb];
  }
  function dot(ctx, rgb, x, y, r, a) {
    if (a <= 0.01 || r <= 0.2) return;
    ctx.globalAlpha = clamp(a);
    ctx.drawImage(sprite(rgb), x - r, y - r, r * 2, r * 2);
  }

  const seeds = {};
  function field(key, n) {
    const id = `${key}:${n}`;
    if (!seeds[id]) {
      const r = rng(id);
      for (let i = 0; i < 8; i++) r();
      seeds[id] = Array.from({ length: n }, () => [r(), r(), r(), r(), r()]);
    }
    return seeds[id];
  }
  const wrap = (v) => ((v % 1) + 1) % 1;

  // ---- Effects ---------------------------------------------------------------
  // Each effect receives (ctx, t, strength, camera, args from the shot list).
  const FX = {
    embers(ctx, t, k, cam, [rgb = '255,160,70']) {
      for (const [a, b, c, d, e] of field('embers', 90)) {
        const p = wrap(b - t * (0.05 + c * 0.11));
        const x = a * W + Math.sin(t * (0.8 + d) + e * TAU) * (20 + d * 50);
        const y = p * (VH + 80) - 40;
        const flick = 0.6 + 0.4 * Math.sin(t * (7 + e * 9) + a * 20);
        dot(ctx, rgb, x, y, 3 + c * c * 13, k * flick * Math.sin(p * Math.PI) * 0.95);
      }
    },
    gold(ctx, t, k) {
      for (const [a, b, c, d, e] of field('gold', 80)) {
        const x = wrap(a + t * (c - 0.5) * 0.012) * W + Math.sin(t * 0.5 + e * TAU) * 18;
        const y = wrap(b - t * (0.006 + d * 0.014)) * VH;
        const tw = 0.5 + 0.5 * Math.sin(t * (1.2 + d * 2.5) + e * TAU);
        dot(ctx, '255,214,130', x, y, 2 + c * c * 9, k * (0.2 + 0.7 * tw));
      }
    },
    stars(ctx, t, k) {
      ctx.strokeStyle = 'rgb(225,240,255)';
      ctx.lineWidth = 1.4;
      for (const [a, b, c, d, e] of field('glint', 26)) {
        const tw = Math.pow(Math.max(0, Math.sin(t * (0.9 + c * 1.6) + e * TAU)), 6);
        if (tw < 0.04) continue;
        const x = a * W;
        const y = b * VH * 0.82;
        const arm = 6 + d * 22 * tw;
        dot(ctx, '200,225,255', x, y, 5 + d * 9, k * tw);
        ctx.globalAlpha = clamp(k * tw * 0.8);
        ctx.beginPath();
        ctx.moveTo(x - arm, y); ctx.lineTo(x + arm, y);
        ctx.moveTo(x, y - arm); ctx.lineTo(x, y + arm);
        ctx.stroke();
      }
    },
    fireflies(ctx, t, k, cam, [rgb = '255,225,140']) {
      for (const [a, b, c, d, e] of field('fly', 46)) {
        const x = a * W + Math.sin(t * (0.3 + c * 0.6) + e * TAU) * 70;
        const y = VH * (0.25 + b * 0.72) + Math.cos(t * (0.4 + d * 0.5) + a * TAU) * 44;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + d) + e * 9));
        dot(ctx, rgb, x, y, 5 + c * 11, k * tw * 0.9);
      }
    },
    rays(ctx, t, k, cam, [u = 0.5, v = 0]) {
      const [x, y] = cam.pt(u, v);
      for (const [a, b, c, d, e] of field('rays', 9)) {
        const ang = Math.PI / 2 + (a - 0.5) * 2.1 + Math.sin(t * (0.12 + b * 0.2) + e * TAU) * 0.11;
        const spread = 0.025 + c * 0.055;
        const len = 900 + d * 700;
        const al = k * (0.05 + 0.07 * (0.5 + 0.5 * Math.sin(t * (0.5 + b) + e * TAU)));
        const g = ctx.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        g.addColorStop(0, `rgba(255,236,190,${al.toFixed(3)})`);
        g.addColorStop(1, 'rgba(255,236,190,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang - spread) * len, y + Math.sin(ang - spread) * len);
        ctx.lineTo(x + Math.cos(ang + spread) * len, y + Math.sin(ang + spread) * len);
        ctx.fill();
      }
    },
    glow(ctx, t, k, cam, [u, v, r = 0.2, rgb = '255,220,140']) {
      const [x, y] = cam.pt(u, v);
      const pulse = 0.75 + 0.25 * Math.sin(t * 2.2);
      ctx.globalAlpha = 1;
      H.drawGlow(ctx, x, y, r * W * (0.9 + 0.1 * pulse), rgb, 0.34 * k * pulse);
    },
    flicker(ctx, t, k, cam, [u, v, r = 0.25]) {
      const [x, y] = cam.pt(u, v);
      const f = 0.72 + 0.16 * Math.sin(t * 11.3) + 0.12 * Math.sin(t * 23.7 + 1.3);
      ctx.globalAlpha = 1;
      H.drawGlow(ctx, x, y, r * W * (0.92 + 0.08 * f), '255,140,50', 0.42 * k * f);
      for (const [a, b, c, d, e] of field('spark', 22)) {
        const p = wrap(b + t * (0.35 + c * 0.5));
        const sx = x + (a - 0.5) * r * W * 0.5 + Math.sin(t * 3 + e * TAU) * 14 * p;
        const sy = y - p * r * W * (0.6 + d);
        dot(ctx, '255,180,80', sx, sy, 2 + c * 5, k * (1 - p));
      }
    },
    heart(ctx, t, k, cam, [u, v, r = 0.14]) {
      const [x, y] = cam.pt(u, v);
      const beat = (t % 1.15) / 1.15;
      const thump = Math.exp(-beat * 9) + 0.7 * Math.exp(-Math.pow((beat - 0.26) * 11, 2));
      ctx.globalAlpha = 1;
      H.drawGlow(ctx, x, y, r * W * (1 + thump * 0.35), '255,214,130', k * (0.28 + 0.4 * thump));
    },
    rings(ctx, t, k, cam, [u = 0.5, v = 0.5]) {
      const [x, y] = cam.pt(u, v);
      ctx.strokeStyle = 'rgb(255,226,160)';
      for (let i = 0; i < 3; i++) {
        const q = wrap(t * 0.26 + i / 3);
        ctx.globalAlpha = clamp(k * (1 - q) * Math.min(1, q * 5) * 0.5);
        ctx.lineWidth = 1 + 4 * (1 - q);
        ctx.beginPath();
        ctx.arc(x, y, 60 + q * 820, 0, TAU);
        ctx.stroke();
      }
    },
    spin(ctx, t, k, cam, [u, v, r = 0.22]) {
      const [x, y] = cam.pt(u, v);
      const R = r * W;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgb(255,232,170)';
      for (const [a, b, c, d, e] of field('spin', 34)) {
        const ang = a * TAU + t * (2.6 + b * 4);
        const rad = R * (0.45 + c * 0.85);
        ctx.globalAlpha = clamp(k * (0.12 + d * 0.38));
        ctx.lineWidth = 1 + e * 3.5;
        ctx.beginPath();
        ctx.ellipse(x, y, rad, rad * 0.78, -0.35, ang, ang + 0.25 + d * 0.6);
        ctx.stroke();
      }
    },
    speed(ctx, t, k, cam, [u = 0.5, v = 0.5]) {
      const [x, y] = cam.pt(u, v);
      ctx.strokeStyle = 'rgb(255,238,205)';
      for (const [a, b, c, d, e] of field('speed', 70)) {
        const p = wrap(b + t * (0.7 + c * 1.1));
        const ang = a * TAU;
        const r0 = 180 + p * p * 1150;
        const r1 = r0 + 60 + d * 220 * p;
        ctx.globalAlpha = clamp(k * p * (0.2 + e * 0.35));
        ctx.lineWidth = 0.6 + d * 2.4;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0);
        ctx.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1);
        ctx.stroke();
      }
    },
    streaks(ctx, t, k) {
      ctx.strokeStyle = 'rgb(215,235,255)';
      for (const [a, b, c, d, e] of field('wind', 46)) {
        const p = wrap(a - t * (0.55 + c * 0.9));
        const x = p * (W + 600) - 300;
        const y = b * VH * 0.9 + Math.sin(t * 2 + e * TAU) * 10;
        ctx.globalAlpha = clamp(k * (0.1 + d * 0.26) * Math.sin(p * Math.PI));
        ctx.lineWidth = 1 + d * 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 90 + c * 230, y - 6);
        ctx.stroke();
      }
    },
    swirl(ctx, t, k, cam, [u = 0.5, v = 0.6]) {
      const [x, y] = cam.pt(u, v);
      for (const [a, b, c, d, e] of field('swirl', 110)) {
        const p = wrap(b + t * (0.12 + c * 0.16));
        const ang = a * TAU + t * 1.7 + p * 9;
        const rad = 40 + (1 - p) * 230 * (0.4 + d);
        dot(ctx, '255,238,200', x + Math.cos(ang) * rad, y - p * 720 + Math.sin(ang) * rad * 0.24,
          2 + e * 8, k * Math.sin(p * Math.PI));
      }
    },
    mist(ctx, t, k, cam, [rgb = '255,225,180']) {
      for (const [a, b, c, d, e] of field('mist', 11)) {
        const x = wrap(a + t * (0.006 + c * 0.012)) * (W + 800) - 400;
        const y = VH * (0.72 + b * 0.32) + Math.sin(t * 0.3 + e * TAU) * 24;
        const r = 220 + d * 260;
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, 0.42);
        H.drawGlow(ctx, 0, 0, r, rgb, 0.13 * k);
        ctx.restore();
      }
    },
    water(ctx, t, k) {
      for (const [a, b, c, d, e] of field('water', 80)) {
        const tw = Math.pow(Math.max(0, Math.sin(t * (1.6 + c * 2.4) + e * TAU)), 4);
        const x = wrap(a + t * 0.008) * W;
        const y = VH * (0.68 + b * 0.3);
        ctx.globalAlpha = clamp(k * tw * 0.75);
        ctx.drawImage(sprite('160,230,255'), x - 10 - d * 16, y - 2, 20 + d * 32, 4);
      }
    },
    droplets(ctx, t, k, cam, [u = 0.5, v = 0.3]) {
      const [x, y] = cam.pt(u, v);
      for (const [a, b, c, d, e] of field('drops', 120)) {
        const p = wrap(b + t * (0.5 + c * 0.6));
        const px = x + (a - 0.5) * (120 + p * p * 900);
        const py = y + p * p * (VH - y + 80) - (d * 90) * Math.sin(p * Math.PI);
        dot(ctx, '190,235,255', px, py, 2 + e * 6, k * (1 - p * 0.7));
      }
    },
    bolts(ctx, t, k, cam, [u = 0.5, v = 0.5]) {
      const slot = Math.floor(t * 7);
      const r = rng(`bolt${slot}`);
      for (let i = 0; i < 6; i++) r();
      if (r() > 0.42) return;
      const [x, y] = cam.pt(u, v);
      const ang = r() * TAU;
      let px = x + Math.cos(ang) * 120;
      let py = y + Math.sin(ang) * 120;
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let i = 0; i < 9; i++) {
        px += Math.cos(ang) * 46 + (r() - 0.5) * 66;
        py += Math.sin(ang) * 46 + (r() - 0.5) * 66;
        ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgb(190,215,255)';
      ctx.globalAlpha = clamp(0.3 * k);
      ctx.lineWidth = 11;
      ctx.stroke();
      ctx.strokeStyle = 'rgb(255,250,235)';
      ctx.globalAlpha = clamp(0.85 * k);
      ctx.lineWidth = 2.4;
      ctx.stroke();
    },
    // Dark fragments of the split darkness drifting outwards
    shardfield(ctx, t, k) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgb(6,6,12)';
      for (const [a, b, c, d, e] of field('dark', 40)) {
        const p = wrap(b + t * (0.14 + c * 0.2));
        const ang = a * TAU;
        const rad = 240 + p * 1000;
        const size = 3 + d * 20 * p;
        ctx.globalAlpha = clamp(k * Math.sin(p * Math.PI) * 0.85);
        ctx.save();
        ctx.translate(W * 0.62 + Math.cos(ang) * rad, VH * 0.5 + Math.sin(ang) * rad * 0.7);
        ctx.rotate(t * (e - 0.5) * 4);
        ctx.beginPath();
        ctx.moveTo(-size, -size * 0.3); ctx.lineTo(size * 0.7, -size * 0.7); ctx.lineTo(size * 0.2, size);
        ctx.fill();
        ctx.restore();
      }
    },
  };

  // ---- Impacts ---------------------------------------------------------------
  // Flash that is brightest at (x, y) and falls off smoothly, so it never leaves
  // a hard edge against the shading behind titles and subtitles.
  function softFlash(ctx, x, y, a, rgb) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, 1700);
    g.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`);
    g.addColorStop(0.45, `rgba(${rgb},${(a * 0.6).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb},${(a * 0.15).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(-40, -40, W + 80, VH + 80);
  }

  function drawHits(ctx, shots, lt, camAt) {
    for (const shot of shots) {
      for (const [at, type, u = 0.5, v = 0.5] of shot.hits || []) {
        const age = lt - at;
        if (age < 0 || age > 1.6) continue;
        const [x, y] = camAt.pt(u, v);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (type === 'flash' || type === 'boom') {
          softFlash(ctx, x, y, Math.exp(-age * 8) * 0.24, '255,226,170');
          H.drawGlow(ctx, x, y, 560, '255,214,140', Math.exp(-age * 3.4) * 0.18);
        }
        if (type === 'shock' || type === 'boom') {
          const q = easeOutCubic(age / 1.3);
          if (q < 1) {
            ctx.strokeStyle = `rgba(255,236,196,${((1 - q) * 0.65 * clamp(age * 5)).toFixed(3)})`;
            ctx.lineWidth = 3 + 16 * (1 - q);
            ctx.beginPath();
            ctx.ellipse(x, y, 40 + q * 1300, (40 + q * 1300) * 0.72, 0, 0, TAU);
            ctx.stroke();
          }
        }
        if (type === 'shards') {
          ctx.strokeStyle = 'rgb(255,226,190)';
          ctx.fillStyle = 'rgba(255,214,170,0.35)';
          for (const [a, b, c, d, e] of field('glass', 54)) {
            const ang = a * TAU;
            const rad = 40 + easeOutCubic(age / 1.4) * (220 + b * 900);
            const size = 10 + c * 46;
            ctx.save();
            ctx.globalAlpha = clamp(1 - age / 1.5);
            ctx.translate(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad + age * age * 140 * d);
            ctx.rotate(e * TAU + age * (e - 0.5) * 7);
            ctx.beginPath();
            ctx.moveTo(0, -size); ctx.lineTo(size * 0.35, size * 0.4); ctx.lineTo(-size * 0.3, size * 0.25);
            ctx.closePath();
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
      }
    }
  }

  function shakeAt(shots, lt) {
    let amp = 0;
    for (const shot of shots) {
      for (const [at, type] of shot.hits || []) {
        const age = lt - at;
        if (age < 0 || age > 1.4) continue;
        if (type === 'boom' || type === 'shake') amp = Math.max(amp, Math.exp(-age * 3.4) * 22);
      }
    }
    return [amp * Math.sin(lt * 71), amp * Math.sin(lt * 53 + 1.7)];
  }

  function paintEffects(ctx, shot, lt, cam, k) {
    for (const [name, ...args] of shot.fx || []) {
      const fn = FX[name];
      if (!fn) continue;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      fn(ctx, lt, k, cam, args);
      ctx.restore();
    }
  }

  // ---- Frame -----------------------------------------------------------------
  function render(ctx, chapterId, lt, duration) {
    const shots = SHOTS[chapterId];
    if (!shots) return;
    let i = shots.length - 1;
    while (i > 0 && lt < shots[i].at) i--;
    const shot = shots[i];
    const end = i + 1 < shots.length ? shots[i + 1].at : duration;
    const kind = i === 0 ? 'cut' : shot.in || 'fade';
    const td = TRANSITION[kind];
    const p = td > 0 ? clamp((lt - shot.at) / td) : 1;
    const e = smooth(p);

    // soft bloom that swells on impacts
    let pulse = 0;
    for (const s of shots) {
      for (const [at] of s.hits || []) {
        const age = lt - at;
        if (age >= 0 && age < 2) pulse = Math.max(pulse, Math.exp(-age * 2.4));
      }
    }
    const bloom = 0.1 + 0.03 * Math.sin(lt * 0.9) + pulse * 0.16;

    const [dx, dy] = shakeAt(shots, lt);
    ctx.save();
    ctx.fillStyle = '#03040a';
    ctx.fillRect(0, 0, W, VH);
    if (dx || dy) {
      const k = 1 + (Math.abs(dx) + Math.abs(dy)) / 500 + 0.012;
      ctx.translate(W / 2 + dx, VH / 2 + dy);
      ctx.scale(k, k);
      ctx.translate(-W / 2, -VH / 2);
    }

    const prev = p < 1 ? shots[i - 1] : null;
    let cam = null;
    if (prev) {
      if (kind === 'dark') {
        if (p < 0.5) paintShot(ctx, prev, shot.at, lt, 1 - smooth(p * 2), 1, bloom);
      } else {
        const push = kind === 'punch' ? 1 + e * 0.08 : 1;
        paintShot(ctx, prev, shot.at, lt, 1, push, bloom);
      }
    }

    if (!prev) {
      cam = paintShot(ctx, shot, end, lt, 1, 1, bloom);
    } else if (kind === 'dark') {
      cam = paintShot(ctx, shot, end, lt, smooth(p * 2 - 1), 1, bloom);
    } else if (kind === 'wipe') {
      const edge = e * (W + 500) - 250;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(edge + 140, 0); ctx.lineTo(edge - 140, VH); ctx.lineTo(0, VH);
      ctx.clip();
      cam = paintShot(ctx, shot, end, lt, 1, 1, bloom);
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(edge, VH / 2);
      ctx.rotate(Math.atan2(280, VH));
      const g = ctx.createLinearGradient(-160, 0, 160, 0);
      g.addColorStop(0, 'rgba(255,214,140,0)');
      g.addColorStop(0.5, `rgba(255,244,214,${(0.85 * Math.sin(p * Math.PI)).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-160, -VH, 320, VH * 2);
      ctx.restore();
    } else if (kind === 'iris') {
      cam = paintReveal(ctx, shot, end, lt, e * 1540, bloom);
    } else {
      const zoomIn = kind === 'punch' ? 1 + (1 - easeOutCubic(p)) * 0.18 : 1;
      cam = paintShot(ctx, shot, end, lt, e, zoomIn, bloom);
    }

    if (cam) {
      // effects fade in with their shot and out just before the next transition
      const k = Math.min(e, 1 - 0.6 * smooth(invLerp(end - 0.5, end, lt)));
      paintEffects(ctx, shot, lt, cam, k);
      drawHits(ctx, shots, lt, cam);
    }
    if (kind === 'flash' && p < 1) {
      softFlash(ctx, W / 2, VH / 2, 0.36 * (1 - e), '255,232,185');
    }
    ctx.restore();
  }

  window.CINE = { render };
})();

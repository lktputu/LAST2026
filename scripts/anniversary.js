/**
 * 4th Anniversary Experience (Middle Door — anniversary/)
 * - 100% file://-safe (no fetch(), no getImageData() on external images, zero CDN JS)
 * - 5 Stages: Gift Box -> 3D Rose Petal Vortex & Pink Particle Text -> Parchment Story
 *             -> Passkey Keypad / Rose Wreath Loader -> 12-Photo Secret Wall + Love Letter
 */

(() => {
  'use strict';

  // Editable Passkey (default: 3112 — anniversary date 31/12)
  const PASSKEY = '3112';

  // Exact 4 pink-particle morphing phrases requested by user, each held for 3000ms
  const PARTICLE_PHRASES = [
    { lines: ['HAPPY', 'ANNIVERSARY'], subtitle: 'Chúc mừng ngày kỷ niệm 4 năm của tụi mình' },
    { lines: ['4 NĂM', 'LUÔN NÈ'], subtitle: 'Từ những ngày đầu tiên cho đến hôm nay' },
    { lines: ['THƯƠNG EM', 'NHẤT'], subtitle: 'Và chẳng ai thay thế được vị trí của em' },
    { lines: ['LOVE YOU'], subtitle: 'Mãi bên nhau thật lâu em nhé' },
  ];
  const PHRASE_MORPH_MS = 1200;
  const PHRASE_HOLD_MS = 3000;
  const PHRASE_DISPERSE_MS = 620;

  const PHOTO_EXTS = ['jpg', 'jpeg', 'png', 'webp'];
  const PHOTO_BASE = '../pictures/anniversary/';

  // --- Stage Switcher ---
  const stages = {
    gift: document.getElementById('stage-gift'),
    cinema: document.getElementById('stage-cinema'),
    story: document.getElementById('stage-story'),
    passkey: document.getElementById('stage-passkey'),
    secret: document.getElementById('stage-secret'),
  };

  let currentStage = 'gift';

  function showStage(name) {
    currentStage = name;
    Object.keys(stages).forEach((key) => {
      if (stages[key]) {
        stages[key].classList.toggle('is-active', key === name);
      }
    });
    document.body.classList.remove(
      'is-stage-gift',
      'is-stage-cinema',
      'is-stage-story',
      'is-stage-passkey',
      'is-stage-secret'
    );
    document.body.classList.add(`is-stage-${name}`);

    if (name === 'story' || name === 'secret') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (name === 'story') {
      triggerStoryReveals();
    }
    if (name === 'secret') {
      triggerLetterWriterCheck();
    }
  }

  // --- 1. Editorial Placeholder & 12-Photo Auto-Prober (file://-safe) ---
  function makePlaceholderDataUri(slotStr) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 440">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f7ece0" />
            <stop offset="100%" stop-color="#e8d4c2" />
          </linearGradient>
        </defs>
        <rect width="360" height="440" fill="url(#bg)" />
        <rect x="18" y="18" width="324" height="404" fill="none" stroke="rgba(130,86,62,0.22)" stroke-width="1.5" stroke-dasharray="6 6" />
        <text x="180" y="196" text-anchor="middle" font-family="Georgia, serif" font-size="44" fill="rgba(128,62,64,0.45)">#${slotStr}</text>
        <text x="180" y="238" text-anchor="middle" font-family="sans-serif" font-size="13" fill="rgba(104,74,58,0.56)">pictures/anniversary/${slotStr}.jpg</text>
      </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function resolveAnniPhoto(slotStr, onFound) {
    const num = String(parseInt(slotStr, 10));
    const stems = slotStr === num ? [slotStr] : [slotStr, num];
    const candidates = [];
    stems.forEach((stem) => {
      PHOTO_EXTS.forEach((ext) => candidates.push(`${PHOTO_BASE}${stem}.${ext}`));
    });

    let idx = 0;
    const tryNext = () => {
      if (idx >= candidates.length) {
        onFound(makePlaceholderDataUri(slotStr), false);
        return;
      }
      const url = candidates[idx];
      idx += 1;
      const probe = new Image();
      probe.onload = () => onFound(url, true, probe.naturalWidth, probe.naturalHeight);
      probe.onerror = tryNext;
      probe.src = url;
    };
    tryNext();
  }

  function hydrateGalleryPhotos() {
    const imgs = document.querySelectorAll('img[data-anni-photo]');
    const lightbox = document.getElementById('anni-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.getElementById('lightbox-close');

    imgs.forEach((img) => {
      const slot = img.getAttribute('data-anni-photo');
      if (!slot) return;
      img.src = makePlaceholderDataUri(slot);
      resolveAnniPhoto(slot, (src, isReal, natW, natH) => {
        img.src = src;
        if (isReal) {
          img.dataset.hasReal = '1';
          if (natW > 0 && natH > 0) {
            const box = img.closest('.anni-pol-img');
            if (box) {
              box.style.aspectRatio = `${natW} / ${natH}`;
            }
          }
        }
      });

      const fig = img.closest('.anni-pol');
      if (fig && lightbox && lightboxImg) {
        fig.addEventListener('click', () => {
          lightboxImg.src = img.currentSrc || img.src;
          lightbox.hidden = false;
        });
      }
    });

    if (lightbox && lightboxClose) {
      const closeBox = () => {
        lightbox.hidden = true;
      };
      lightboxClose.addEventListener('click', closeBox);
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeBox();
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !lightbox.hidden) closeBox();
      });
    }
  }

  // --- 2. Stage 2: 8s Real Velvet Rose Petals -> Center-to-Fullscreen Uniform Pink Particle Burst -> Morphing Text ---
  function startCinemaSequence(onComplete) {
    const canvas = document.getElementById('anni-cinema-canvas');
    const subtitleEl = document.getElementById('cinema-subtitle');
    if (!canvas) {
      onComplete();
      return;
    }

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = window.innerWidth;
    let h = window.innerHeight;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Preload photorealistic 2x2 velvet rose petal sprite sheet + pre-blurred depth-of-field copy
    const petalSheet = new Image();
    let petalSheetReady = false;
    let petalBlurCanvas = null;
    petalSheet.onload = () => {
      petalSheetReady = true;
      try {
        const bc = document.createElement('canvas');
        bc.width = 512;
        bc.height = 512;
        const bctx = bc.getContext('2d');
        if (bctx && 'filter' in bctx) {
          bctx.filter = 'blur(5px)';
          bctx.drawImage(petalSheet, 0, 0, 512, 512);
          petalBlurCanvas = bc;
        }
      } catch (_) {
        petalBlurCanvas = null;
      }
    };
    petalSheet.src = '../assets/sprites/anni-petals-sheet.png';

    // Subtle tiny starfield on pure black backdrop (matching anni_rose_ref.jpg)
    const stars = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.55 + Math.random() * 1.15,
      a: 0.14 + Math.random() * 0.42,
      tw: 0.8 + Math.random() * 2.1,
      ph: Math.random() * Math.PI * 2,
    }));

    const PETAL_DURATION_MS = 8000;   // Full 8s matching reference video
    const PETAL_FADE_MS = 900;        // Clean tail overlap into dense pink particle burst
    const EXPLODE_DURATION_MS = 1350; // Center -> dense ruby-pink cloud -> uniform fullscreen
    const EXPLODE_PAUSE_MS = 600;     // Calm fullscreen sparkle pause before text morph

    // 1. Center crimson rose bud (0.0s - 0.95s, Frames 1-2)
    const budPetals = Array.from({ length: 14 }, (_, i) => {
      const layer = i / 14;
      return {
        ang: (i * 2.39996), // golden angle packing
        rad: 4 + layer * 16,
        size: 16 + layer * 22,
        rotOffset: i * 1.1,
        quad: i % 4,
      };
    });

    // 2. Dramatic lens fly-through burst (0.95s - 1.75s, Frame 3)
    const flyPetals = Array.from({ length: 18 }, (_, i) => {
      const ang = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spread = 12 + Math.random() * 44;
      return {
        x: Math.cos(ang) * spread,
        y: Math.sin(ang) * spread,
        z: 170 + Math.random() * 55,
        zSpeed: 175 + Math.random() * 120,
        driftX: Math.cos(ang) * (35 + Math.random() * 85),
        driftY: Math.sin(ang) * (35 + Math.random() * 75),
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 2.6,
        size: 56 + Math.random() * 38,
        quad: i % 4,
        delay: Math.random() * 0.14,
      };
    });

    // 3. True 3D perspective Z-tunnel pool (1.1s - 8.0s, Frames 4-11)
    const TUNNEL_COUNT = 118;
    function spawnTunnelPetal(initialZ) {
      const ang = Math.random() * Math.PI * 2;
      const rCore = 14 + Math.pow(Math.random(), 0.72) * 161; // 14..175 tight core
      return {
        x: Math.cos(ang) * rCore,
        y: Math.sin(ang) * rCore * 0.88,
        z: initialZ !== undefined ? initialZ : (680 + Math.random() * 500),
        zSpeed: 165 + Math.random() * 170,
        driftR: 18 + Math.random() * 56,
        ang,
        swirl: (Math.random() < 0.5 ? -1 : 1) * (0.14 + Math.random() * 0.28),
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 2.2,
        flutterFreq: 1.4 + Math.random() * 2.2,
        flutterPh: Math.random() * Math.PI * 2,
        sizeFactor: 0.72 + Math.random() * 0.56,
        quad: Math.floor(Math.random() * 4),
      };
    }

    const tunnelPetals = Array.from({ length: TUNNEL_COUNT }, (_, i) =>
      spawnTunnelPetal(90 + (i / TUNNEL_COUNT) * 1090)
    );

    function drawPetalSprite(quad, px, py, halfSize, rot, flutterY, alpha, useBlur) {
      if (alpha <= 0.015 || halfSize <= 0.8) return;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.scale(1, flutterY);
      ctx.globalAlpha = Math.min(1, alpha);

      if (petalSheetReady) {
        const src = useBlur && petalBlurCanvas ? petalBlurCanvas : petalSheet;
        const sw = src.width * 0.5 || src.naturalWidth * 0.5;
        const sh = src.height * 0.5 || src.naturalHeight * 0.5;
        const sx = (quad % 2) * sw;
        const sy = Math.floor(quad / 2) * sh;
        ctx.drawImage(src, sx, sy, sw, sh, -halfSize, -halfSize, halfSize * 2, halfSize * 2);
      } else {
        const g = ctx.createRadialGradient(0, halfSize * 0.4, halfSize * 0.08, 0, 0, halfSize);
        g.addColorStop(0, '#f3d0d8');
        g.addColorStop(0.28, '#cf244a');
        g.addColorStop(1, '#5e0b1f');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, halfSize * 0.75);
        ctx.bezierCurveTo(-halfSize * 0.85, halfSize * 0.3, -halfSize * 0.85, -halfSize * 0.6, 0, -halfSize * 0.8);
        ctx.bezierCurveTo(halfSize * 0.85, -halfSize * 0.6, halfSize * 0.85, halfSize * 0.3, 0, halfSize * 0.75);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 2,600 uniform fine glowing rose-pink particles (Frames 12-14)
    const PARTICLE_COUNT = 2600;
    const PINK_PALETTE = ['#e02259', '#f24276', '#ff6996', '#c81a4e'];
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: w * 0.5,
      y: h * 0.48,
      sx: w * 0.5,
      sy: h * 0.48,
      tx: Math.random() * w,
      ty: Math.random() * h,
      exX: Math.random() * w,
      exY: Math.random() * h,
      exDelay: Math.random() * 0.18,
      r: 1.45 + Math.random() * 0.45,
      col: PINK_PALETTE[Math.floor(Math.random() * PINK_PALETTE.length)],
      ph: Math.random() * Math.PI * 2,
      jit: 0.32 + Math.random() * 0.7,
    }));

    const offCanvas = document.createElement('canvas');
    const octx = offCanvas.getContext('2d');

    function samplePhraseTargets(lines) {
      const cw = Math.max(320, Math.min(1100, Math.round(w * 0.88)));
      const ch = Math.max(220, Math.min(460, Math.round(h * 0.54)));
      offCanvas.width = cw;
      offCanvas.height = ch;

      octx.clearRect(0, 0, cw, ch);
      octx.fillStyle = '#ffffff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';

      const maxLineLen = Math.max(...lines.map((l) => l.length));
      const fontSize = Math.max(
        38,
        Math.min(
          lines.length === 1
            ? Math.round(cw / Math.max(5.5, maxLineLen * 0.72))
            : Math.round(cw / Math.max(6.2, maxLineLen * 0.72)),
          lines.length === 1 ? Math.round(ch * 0.44) : Math.round(ch * 0.31),
          118
        )
      );
      octx.font = `800 ${fontSize}px "Be Vietnam Pro", Arial, sans-serif`;

      const lineH = fontSize * 1.28;
      const startY = ch * 0.5 - ((lines.length - 1) * lineH) * 0.5;
      lines.forEach((line, idx) => {
        octx.fillText(line, cw * 0.5, startY + idx * lineH);
      });

      const data = octx.getImageData(0, 0, cw, ch).data;
      const step = w < 640 ? 4 : 5;
      const pts = [];
      const offsetX = (w - cw) * 0.5;
      const offsetY = (h - ch) * 0.47;

      for (let y = 0; y < ch; y += step) {
        for (let x = 0; x < cw; x += step) {
          if (data[(y * cw + x) * 4 + 3] > 140) {
            pts.push({
              x: offsetX + x + (Math.random() - 0.5) * 1.3,
              y: offsetY + y + (Math.random() - 0.5) * 1.3,
            });
          }
        }
      }

      if (pts.length === 0) return;
      for (let i = pts.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pts[i];
        pts[i] = pts[j];
        pts[j] = tmp;
      }

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.sx = p.x;
        p.sy = p.y;
        const tPt = pts[i % pts.length];
        p.tx = tPt.x;
        p.ty = tPt.y;
      }
    }

    function setSubtitle(text) {
      if (!subtitleEl) return;
      if (!text) {
        subtitleEl.classList.remove('is-visible');
        return;
      }
      subtitleEl.textContent = text;
      subtitleEl.classList.add('is-visible');
    }

    const startTs = performance.now();
    let lastTs = startTs;
    let activePhraseIdx = -1;
    let phraseStartTs = 0;
    let phase = 'petals'; // 'petals' -> 'explode' -> 'explodePause' -> 'morph' -> 'hold' -> 'disperse'
    let phaseTs = startTs;
    let finished = false;

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }
    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function frame(ts) {
      if (finished) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const elapsed = ts - startTs;
      const tSec = elapsed / 1000;
      const cx = w * 0.5;
      const cy = h * 0.48;
      const focal = Math.min(w, h) * 0.44;

      // Pure black backdrop matching anni_rose_ref.jpg
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      // Subtle tiny stars
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const a = s.a * (0.65 + 0.35 * Math.sin(tSec * s.tw + s.ph));
        ctx.fillStyle = `rgba(255, 232, 238, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // -------------------------------------------------------------
      // PHASE 2A (0.0s - 8.9s): Bud -> Lens Fly-Through -> 3D Z-Tunnel
      // -------------------------------------------------------------
      if (elapsed < PETAL_DURATION_MS + PETAL_FADE_MS) {
        const globalFade = elapsed > PETAL_DURATION_MS
          ? Math.max(0, 1 - (elapsed - PETAL_DURATION_MS) / PETAL_FADE_MS)
          : 1;

        // 0.0s - 0.95s: Compact rotating crimson rose bud at center
        if (tSec < 1.15) {
          const bloomT = Math.min(1, tSec / 0.95);
          const budAlpha = tSec < 0.9 ? Math.min(1, tSec / 0.25) : Math.max(0, 1 - (tSec - 0.9) / 0.25);
          const grow = 0.72 + easeOutCubic(bloomT) * 0.85;
          for (let i = 0; i < budPetals.length; i += 1) {
            const bp = budPetals[i];
            const ang = bp.ang + tSec * 0.65;
            const px = cx + Math.cos(ang) * bp.rad * grow;
            const py = cy + Math.sin(ang) * bp.rad * grow;
            drawPetalSprite(bp.quad, px, py, bp.size * grow * 0.88, ang + bp.rotOffset, 0.88, budAlpha * 0.96, false);
          }
        }

        // 1.1s - 8.0s: Continuous true 3D perspective Z-tunnel (sorted far -> near)
        if (tSec >= 0.95) {
          const tunnelFadeIn = Math.min(1, (tSec - 0.95) / 0.45);
          // Organic rhythmic surge waves (~1.6s opening surge, ~6.8s lush climax surge)
          const waveSurge = 1 + 0.34 * Math.sin(tSec * 2.1 - 0.9)
            + (tSec > 6.6 ? 0.28 * Math.min(1, (tSec - 6.6) / 0.7) : 0);

          for (let i = 0; i < tunnelPetals.length; i += 1) {
            const p = tunnelPetals[i];
            p.z -= p.zSpeed * waveSurge * dt;
            p.ang += p.swirl * dt;
            p.x += Math.cos(p.ang) * p.driftR * dt;
            p.y += Math.sin(p.ang) * p.driftR * 0.88 * dt;
            p.rot += p.spin * dt;

            if (p.z < 15) {
              if (elapsed < PETAL_DURATION_MS - 450) {
                tunnelPetals[i] = spawnTunnelPetal(720 + Math.random() * 460);
              } else {
                p.z = -999; // retire off-camera
              }
            }
          }

          tunnelPetals.sort((a, b) => b.z - a.z);

          for (let i = 0; i < tunnelPetals.length; i += 1) {
            const p = tunnelPetals[i];
            if (p.z < 15) continue;
            const proj = focal / p.z;
            const px = cx + p.x * proj;
            const py = cy + p.y * proj;
            const halfSize = proj * 46 * p.sizeFactor;
            if (px < -halfSize * 1.4 || px > w + halfSize * 1.4 || py < -halfSize * 1.4 || py > h + halfSize * 1.4) {
              continue;
            }
            const farAlpha = p.z > 880 ? Math.max(0, 1 - (p.z - 880) / 300) : 1;
            const nearAlpha = p.z < 55 ? Math.max(0, (p.z - 15) / 40) : 1;
            const flutter = 0.68 + 0.32 * Math.sin(tSec * p.flutterFreq + p.flutterPh);
            const useBlur = p.z < 145;
            drawPetalSprite(p.quad, px, py, halfSize, p.rot, flutter, farAlpha * nearAlpha * tunnelFadeIn * globalFade, useBlur);
          }
        }

        // 0.95s - 1.75s: Dramatic close-up lens fly-through burst (Frame 3)
        if (tSec >= 0.92 && tSec <= 1.9) {
          for (let i = 0; i < flyPetals.length; i += 1) {
            const fp = flyPetals[i];
            const lt = tSec - 0.92 - fp.delay;
            if (lt <= 0) continue;
            const z = fp.z - fp.zSpeed * lt;
            if (z < 14) continue;
            const proj = focal / z;
            const px = cx + (fp.x + fp.driftX * lt) * proj;
            const py = cy + (fp.y + fp.driftY * lt) * proj;
            const halfSize = proj * fp.size * 1.45;
            const alpha = Math.min(1, lt / 0.14) * (z < 46 ? Math.max(0, (z - 14) / 32) : 1) * globalFade;
            drawPetalSprite(fp.quad, px, py, halfSize, fp.rot + fp.spin * lt, 0.92, alpha, true);
          }
        }
      }

      // Transition at 8.0s -> dense ruby-pink explosion -> uniform fullscreen starfield
      if (phase === 'petals' && elapsed >= PETAL_DURATION_MS) {
        phase = 'explode';
        phaseTs = ts;
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.x = cx;
          p.y = cy;
          p.exX = Math.random() * w;
          p.exY = Math.random() * h;
        }
      }

      if (phase !== 'petals') {
        let alphaParticles = 1;

        if (phase === 'explode') {
          const tAll = Math.min(1, (ts - phaseTs) / EXPLODE_DURATION_MS);
          alphaParticles = Math.min(1, (ts - phaseTs) / 260);
          for (let i = 0; i < particles.length; i += 1) {
            const p = particles[i];
            const localT = Math.max(0, Math.min(1, (tAll - p.exDelay) / (1 - p.exDelay)));
            const e = easeOutCubic(localT);
            p.x = cx + (p.exX - cx) * e;
            p.y = cy + (p.exY - cy) * e;
          }
          if (tAll >= 1) {
            phase = 'explodePause';
            phaseTs = ts;
          }
        } else if (phase === 'explodePause') {
          for (let i = 0; i < particles.length; i += 1) {
            const p = particles[i];
            p.x = p.exX + Math.sin(ts * 0.002 + p.ph) * 2.0;
            p.y = p.exY + Math.cos(ts * 0.002 + p.ph) * 2.0;
          }
          if (ts - phaseTs >= EXPLODE_PAUSE_MS) {
            activePhraseIdx = 0;
            phase = 'morph';
            phraseStartTs = ts;
            samplePhraseTargets(PARTICLE_PHRASES[0].lines);
            setSubtitle(PARTICLE_PHRASES[0].subtitle);
          }
        } else if (phase === 'morph') {
          const pElapsed = ts - phraseStartTs;
          const t = Math.min(1, pElapsed / PHRASE_MORPH_MS);
          const e = easeInOutCubic(t);
          for (let i = 0; i < particles.length; i += 1) {
            const p = particles[i];
            p.x = p.sx + (p.tx - p.sx) * e + Math.sin(ts * 0.004 + p.ph) * (1 - e) * 14;
            p.y = p.sy + (p.ty - p.sy) * e + Math.cos(ts * 0.004 + p.ph) * (1 - e) * 14;
          }
          if (t >= 1) {
            phase = 'hold';
            phraseStartTs = ts;
          }
        } else if (phase === 'hold') {
          const pElapsed = ts - phraseStartTs;
          for (let i = 0; i < particles.length; i += 1) {
            const p = particles[i];
            p.x = p.tx + Math.sin(ts * 0.0024 + p.ph) * p.jit;
            p.y = p.ty + Math.cos(ts * 0.0021 + p.ph) * p.jit;
          }
          if (pElapsed >= PHRASE_HOLD_MS) {
            phase = 'disperse';
            phraseStartTs = ts;
            setSubtitle('');
            for (let i = 0; i < particles.length; i += 1) {
              const p = particles[i];
              p.sx = p.x;
              p.sy = p.y;
              const ang = Math.atan2(p.y - h * 0.47, p.x - cx) + (Math.random() - 0.5) * 0.9;
              const push = activePhraseIdx === PARTICLE_PHRASES.length - 1
                ? 260 + Math.random() * 420
                : 120 + Math.random() * 260;
              p.tx = p.x + Math.cos(ang) * push;
              p.ty = p.y + Math.sin(ang) * push;
            }
          }
        } else if (phase === 'disperse') {
          const pElapsed = ts - phraseStartTs;
          const t = Math.min(1, pElapsed / PHRASE_DISPERSE_MS);
          const e = t * t;
          for (let i = 0; i < particles.length; i += 1) {
            const p = particles[i];
            p.x = p.sx + (p.tx - p.sx) * e;
            p.y = p.sy + (p.ty - p.sy) * e;
          }
          if (activePhraseIdx === PARTICLE_PHRASES.length - 1) {
            alphaParticles = Math.max(0, 1 - t);
          }
          if (t >= 1) {
            if (activePhraseIdx < PARTICLE_PHRASES.length - 1) {
              activePhraseIdx += 1;
              phase = 'morph';
              phraseStartTs = ts;
              samplePhraseTargets(PARTICLE_PHRASES[activePhraseIdx].lines);
              setSubtitle(PARTICLE_PHRASES[activePhraseIdx].subtitle);
            } else {
              finished = true;
              window.removeEventListener('resize', resize);
              onComplete();
              return;
            }
          }
        }

        // Render uniform fine ruby-pink dots (Frames 12-16)
        ctx.save();
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const tw = 0.8 + 0.2 * Math.sin(ts * 0.004 + p.ph);
          ctx.globalAlpha = alphaParticles * tw;
          ctx.fillStyle = p.col;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  // --- 3. Headless Background Audio (starts on gift click) ---
  function startAnniAudio() {
    let bgm = document.getElementById('anni-bgm');
    if (!bgm) {
      bgm = document.createElement('audio');
      bgm.id = 'anni-bgm';
      bgm.src = '../audio/' + encodeURIComponent('YÊU EM CỨ ĐỂ ANH.mp3');
      bgm.preload = 'auto';
      bgm.playsInline = true;
      document.body.appendChild(bgm);
    }
    bgm.loop = true;
    bgm.volume = 0.78;
    const p = bgm.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        const fallbackSrc = '../audio/' + encodeURIComponent('YÊU EM CỨ ĐỂ ANH.mp3');
        if (bgm.getAttribute('src') !== fallbackSrc) {
          bgm.src = fallbackSrc;
          bgm.play().catch(() => {});
        }
      });
    }
  }

  // --- 4. Stage 1: Gift Box Opening ---
  function initGiftOpening() {
    const wrap = document.getElementById('gift-center-wrap');
    const btn = document.getElementById('gift-open-btn');
    const target = wrap || btn;
    if (!target) return;
    let opened = false;

    const handleOpen = () => {
      if (opened) return;
      opened = true;
      startAnniAudio();
      if (stages.gift) stages.gift.classList.add('is-opening');

      window.setTimeout(() => {
        showStage('cinema');
        startCinemaSequence(() => {
          showStage('story');
        });
      }, 950);
    };

    target.addEventListener('click', handleOpen);
  }

  // --- 4. Stage 3: Parchment Scroll Reveals ---
  let revealObserver = null;

  function triggerStoryReveals() {
    const els = document.querySelectorAll('#stage-story .reveal-soft');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      }, { threshold: 0.16 });
    }
    els.forEach((el) => revealObserver.observe(el));
    // Ensure hero reveals immediately when entering stage
    const hero = document.querySelector('#stage-story .story-hero');
    if (hero) {
      window.setTimeout(() => hero.classList.add('is-visible'), 120);
    }
  }

  // --- 5. Stage 4: Passkey Keypad -> Rose Wreath Loader -> Unlocked -> Secret Wall ---
  function initPasskeyFlow() {
    const openBtn = document.getElementById('open-passkey-btn');
    const closeBtn = document.getElementById('passkey-close-btn');
    const secretBackBtn = document.getElementById('secret-back-btn');
    const viewPad = document.getElementById('passkey-view-pad');
    const viewLoading = document.getElementById('passkey-view-loading');
    const viewUnlocked = document.getElementById('passkey-view-unlocked');
    const dotsWrap = document.getElementById('passkey-dots');
    const dots = Array.from(document.querySelectorAll('#passkey-dots .pk-dot'));
    const keys = Array.from(document.querySelectorAll('.pk-key'));
    const wrongModal = document.getElementById('passkey-wrong-modal');
    const wrongOkBtn = document.getElementById('passkey-wrong-ok');

    let input = '';
    let busy = false;

    function hideWrongModal() {
      if (wrongModal) wrongModal.hidden = true;
      input = '';
      updateDots();
      busy = false;
    }

    function showWrongModal() {
      if (wrongModal) {
        wrongModal.hidden = false;
      } else {
        window.setTimeout(() => {
          input = '';
          updateDots();
          busy = false;
        }, 520);
      }
    }

    if (wrongOkBtn) {
      wrongOkBtn.addEventListener('click', hideWrongModal);
    }
    if (wrongModal) {
      wrongModal.addEventListener('click', (e) => {
        if (e.target === wrongModal) hideWrongModal();
      });
    }

    function setSubview(target) {
      [viewPad, viewLoading, viewUnlocked].forEach((v) => {
        if (v) v.classList.toggle('is-active', v === target);
      });
    }

    function updateDots() {
      dots.forEach((dot, idx) => {
        dot.classList.toggle('is-filled', idx < input.length);
      });
    }

    function resetPad() {
      input = '';
      busy = false;
      updateDots();
      setSubview(viewPad);
    }

    function handleDigit(d) {
      if (busy || input.length >= 4) return;
      input += d;
      updateDots();

      if (input.length === 4) {
        if (input === PASSKEY) {
          busy = true;
          window.setTimeout(() => {
            setSubview(viewLoading);
            window.setTimeout(() => {
              setSubview(viewUnlocked);
              window.setTimeout(() => {
                showStage('secret');
                window.setTimeout(resetPad, 500);
              }, 1050);
            }, 1600);
          }, 260);
        } else {
          busy = true;
          if (dotsWrap) {
            dotsWrap.classList.remove('is-error');
            void dotsWrap.offsetWidth;
            dotsWrap.classList.add('is-error');
          }
          window.setTimeout(() => {
            showWrongModal();
          }, 340);
        }
      }
    }

    function handleClear() {
      if (busy) return;
      input = '';
      updateDots();
    }

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        resetPad();
        showStage('passkey');
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        resetPad();
        showStage('story');
      });
    }

    if (secretBackBtn) {
      secretBackBtn.addEventListener('click', () => {
        showStage('story');
      });
    }

    keys.forEach((key) => {
      key.addEventListener('click', () => {
        const digit = key.getAttribute('data-digit');
        const action = key.getAttribute('data-action');
        if (digit !== null) handleDigit(digit);
        if (action === 'clear') handleClear();
      });
    });

    window.addEventListener('keydown', (e) => {
      if (wrongModal && !wrongModal.hidden) {
        if (e.key === 'Escape' || e.key === 'Enter') hideWrongModal();
        return;
      }
      if (currentStage !== 'passkey' || busy) return;
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        input = input.slice(0, -1);
        updateDots();
      } else if (e.key === 'Escape') {
        resetPad();
        showStage('story');
      }
    });
  }

  // --- 6. Stage 5: Live Handwriting Character Reveal for Love Letter (Image 11) ---
  let letterChars = [];
  let letterStarted = false;
  let letterObserver = null;
  let letterCaret = null;

  function prepareLetterSpans() {
    const card = document.querySelector('.love-letter-card');
    if (!card) return;
    letterChars = [];
    const paras = Array.from(card.querySelectorAll('p'));

    paras.forEach((p, pIdx) => {
      const nodes = Array.from(p.childNodes);
      p.textContent = '';

      nodes.forEach((node) => {
        if (node.nodeType === 1 && node.tagName === 'BR') {
          p.appendChild(document.createElement('br'));
          if (letterChars.length > 0) {
            letterChars[letterChars.length - 1].extraDelay = 280;
          }
          return;
        }
        const text = node.textContent || '';
        const tokens = text.split(/(\s+)/);
        tokens.forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) {
            const sp = document.createElement('span');
            sp.className = 'letter-char';
            sp.textContent = ' ';
            p.appendChild(sp);
            letterChars.push({ el: sp, extraDelay: 0 });
          } else {
            const word = document.createElement('span');
            word.className = 'letter-word';
            for (const ch of tok) {
              const span = document.createElement('span');
              span.className = 'letter-char';
              span.textContent = ch;
              word.appendChild(span);
              let extra = 0;
              if (ch === ',') extra = 140;
              else if (ch === '.' || ch === '!' || ch === '?') extra = 260;
              else if (ch === '—') extra = 200;
              letterChars.push({ el: span, extraDelay: extra });
            }
            p.appendChild(word);
          }
        });
      });

      if (pIdx < paras.length - 1 && letterChars.length > 0) {
        letterChars[letterChars.length - 1].extraDelay = 380;
      }
    });

    letterCaret = document.createElement('span');
    letterCaret.className = 'letter-caret';
    letterCaret.setAttribute('aria-hidden', 'true');
  }

  function startLetterWriting() {
    if (letterStarted || letterChars.length === 0) return;
    letterStarted = true;
    let idx = 0;

    const writeNext = () => {
      if (idx >= letterChars.length) {
        if (letterCaret && letterCaret.parentNode) {
          letterCaret.parentNode.removeChild(letterCaret);
        }
        return;
      }
      const item = letterChars[idx];
      item.el.classList.add('is-written');
      if (letterCaret && item.el.parentNode) {
        item.el.parentNode.insertBefore(letterCaret, item.el.nextSibling);
      }
      idx += 1;
      const delay = 30 + item.extraDelay;
      window.setTimeout(writeNext, delay);
    };
    writeNext();
  }

  function triggerLetterWriterCheck() {
    const card = document.querySelector('.love-letter-card');
    if (!card || letterStarted) return;
    if (!('IntersectionObserver' in window)) {
      startLetterWriting();
      return;
    }
    if (!letterObserver) {
      letterObserver = new IntersectionObserver((entries) => {
        if (currentStage === 'secret' && entries.some((e) => e.isIntersecting)) {
          startLetterWriting();
          letterObserver.disconnect();
        }
      }, { threshold: 0.16 });
    }
    letterObserver.observe(card);
  }

  // --- Boot ---
  window.addEventListener('DOMContentLoaded', () => {
    if (window.PortalTransition && typeof window.PortalTransition.initDestination === 'function') {
      window.PortalTransition.initDestination();
    }
    hydrateGalleryPhotos();
    prepareLetterSpans();
    initGiftOpening();
    initPasskeyFlow();
  });
})();

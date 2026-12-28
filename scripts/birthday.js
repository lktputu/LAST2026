/**
 * Page 3 Controller: Single-Scroll 21st Birthday Experience (birthday/index.html)
 * Matches video_tongthe.mp4 & reference screenshots 1.1 - 1.4, 2 - 11
 * - 100% file://-safe (no fetch(), no getImageData() on local images, zero external JS deps)
 * - 44 photo slots in ../pictures/birthday/ (01..44, auto-probes .jpg/.jpeg/.png/.webp)
 */
(() => {
  const PHOTO_DIR = '../pictures/birthday/';
  const PHOTO_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];
  const PHOTO_CACHE = new Map();

  // Warm editorial palette for numbered placeholder cards until real photos are added
  const PLACEHOLDER_PALETTES = [
    ['#f6dfd3', '#e5b8a8', '#6b473a'],
    ['#f4d9e1', '#e0aec0', '#6d3f50'],
    ['#ece4d4', '#d4c3a6', '#5e4e3a'],
    ['#dde5ea', '#b6cad6', '#3d515e'],
    ['#f5e6cc', '#e2c595', '#68502b'],
  ];

  // Live birthday chat messages typed sequentially inside the glowing iPhone mockup (Section 8)
  const CHAT_MESSAGES = [
    'Chúc mừng sinh nhật tuổi 21 của em bé yêu của anh ♥',
    'Cảm ơn em đã luôn dịu dàng, rạng rỡ và mang lại thật nhiều bình yên cho cuộc sống của anh suốt thời gian qua.',
    'Mong tuổi mới của em thật nhiều sức khỏe, may mắn và mọi ước mơ đẹp nhất đều sẽ thành sự thật.',
    'Yêu em thật nhiều. Hôm nay là ngày đặc biệt của riêng em đó, cười thật tươi nhé!',
  ];

  // --- 1. Smart 44-Photo Loader (file://-safe, probes padded "01" & unpadded "1") ---
  function makePlaceholderDataUri(slotStr) {
    const idx = Math.max(0, (parseInt(slotStr, 10) || 1) - 1);
    const [bg1, bg2, fg] = PLACEHOLDER_PALETTES[idx % PLACEHOLDER_PALETTES.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#g)"/>
      <circle cx="200" cy="176" r="46" fill="rgba(255,255,255,0.45)"/>
      <path d="M200 198 C200 198 176 180 176 164 C176 154 184 148 192 148 C196 148 199 151 200 154 C201 151 204 148 208 148 C216 148 224 154 224 164 C224 180 200 198 200 198 Z" fill="${fg}" opacity="0.55"/>
      <text x="200" y="256" text-anchor="middle" font-family="Georgia, serif" font-size="38" font-weight="600" fill="${fg}" opacity="0.88">#${slotStr}</text>
      <text x="200" y="286" text-anchor="middle" font-family="sans-serif" font-size="14" letter-spacing="2" fill="${fg}" opacity="0.62">pictures/birthday/${slotStr}.jpg</text>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function resolveBirthdayPhoto(rawSlot, onResolved) {
    const num = parseInt(rawSlot, 10) || 1;
    const padded = String(num).padStart(2, '0');
    const unpadded = String(num);

    if (PHOTO_CACHE.has(padded)) {
      onResolved(PHOTO_CACHE.get(padded));
      return;
    }

    const candidates = [];
    for (const ext of PHOTO_EXTS) candidates.push(`${PHOTO_DIR}${padded}${ext}`);
    if (unpadded !== padded) {
      for (const ext of PHOTO_EXTS) candidates.push(`${PHOTO_DIR}${unpadded}${ext}`);
    }

    let i = 0;
    const tryNext = () => {
      if (i >= candidates.length) {
        const ph = makePlaceholderDataUri(padded);
        PHOTO_CACHE.set(padded, ph);
        onResolved(ph);
        return;
      }
      const url = candidates[i++];
      const probe = new Image();
      probe.onload = () => {
        PHOTO_CACHE.set(padded, url);
        onResolved(url);
      };
      probe.onerror = tryNext;
      probe.src = url;
    };
    tryNext();
  }

  function hydrateAllPhotoSlots() {
    const imgs = document.querySelectorAll('img[data-photo]');
    const grouped = new Map();
    imgs.forEach((img) => {
      const slot = img.getAttribute('data-photo');
      if (!grouped.has(slot)) grouped.set(slot, []);
      grouped.get(slot).push(img);
    });
    grouped.forEach((els, slot) => {
      resolveBirthdayPhoto(slot, (src) => {
        els.forEach((el) => {
          el.src = src;
        });
      });
    });
  }

  // --- 2. Continuous Looping Audio Player (no UI pill — autoplays at 3.5s from page entry) ---
  function initBirthdayAudio() {
    const audioEl =
      document.getElementById('bday-bgm') ||
      new Audio('../audio/Happy%20Birthday%20to%20You.mp3');
    audioEl.loop = true;
    audioEl.preload = 'auto';
    audioEl.volume = 0.85;
    if (!audioEl.src) {
      audioEl.src = '../audio/Happy%20Birthday%20to%20You.mp3';
    }
    audioEl.load();

    let wanted = false;
    let unlockArmed = false;
    let canplayArmed = false;

    const armGestureUnlock = () => {
      if (unlockArmed) return;
      unlockArmed = true;
      const unlock = () => {
        if (audioEl.paused || audioEl.muted) {
          audioEl.muted = false;
          audioEl.volume = 0.85;
          audioEl.play().catch(() => {});
        }
        cleanup();
      };
      const cleanup = () => {
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('click', unlock, true);
        window.removeEventListener('touchstart', unlock, true);
        window.removeEventListener('wheel', unlock, true);
        window.removeEventListener('keydown', unlock, true);
        unlockArmed = false;
      };
      window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
      window.addEventListener('click', unlock, { capture: true, passive: true });
      window.addEventListener('touchstart', unlock, { capture: true, passive: true });
      window.addEventListener('wheel', unlock, { capture: true, passive: true });
      window.addEventListener('keydown', unlock, { capture: true, passive: true });
    };

    const retryOnCanPlay = () => {
      if (canplayArmed || audioEl.readyState >= 3) return;
      canplayArmed = true;
      audioEl.addEventListener(
        'canplay',
        () => {
          canplayArmed = false;
          if (wanted && audioEl.paused) {
            start();
          }
        },
        { once: true }
      );
    };

    function start() {
      wanted = true;
      if (!audioEl.paused && !audioEl.muted) return;

      // Attempt 1: direct unmuted autoplay
      audioEl.muted = false;
      audioEl.volume = 0.85;
      const p = audioEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          if (err && err.name === 'NotAllowedError') {
            // Attempt 2: muted autoplay trick -> immediate unmute
            audioEl.muted = true;
            const pMuted = audioEl.play();
            if (pMuted && typeof pMuted.then === 'function') {
              pMuted
                .then(() => {
                  audioEl.muted = false;
                  audioEl.volume = 0.85;
                  if (audioEl.paused || audioEl.muted) {
                    armGestureUnlock();
                  }
                })
                .catch(() => {
                  audioEl.muted = false;
                  retryOnCanPlay();
                  armGestureUnlock();
                });
            } else {
              audioEl.muted = false;
              armGestureUnlock();
            }
          } else {
            retryOnCanPlay();
            armGestureUnlock();
          }
        });
      }
    }

    return { start };
  }

  // --- 3. Red Velvet Curtain + Flip Countdown -> Cinema 20 -> Fire Dissolve -> 21 Celebration ---
  function initCinemaOpening(audioCtrl) {
    const overlay = document.getElementById('curtain-overlay');
    const s2 = document.getElementById('cd-s2');
    const odoWrap = document.getElementById('age-odometer-wrap');
    const odoTens = document.getElementById('odo-tens');
    const odoOnes = document.getElementById('odo-ones');
    const secCinema = document.getElementById('sec-cinema');
    const fireCanvas = document.getElementById('fire-age-canvas');
    const scrollHint = document.getElementById('scroll-down-hint');

    let opened = false;
    let countdownTimer = null;
    let secsLeft = 3;

    // Populate 3D glossy white balloon-shaped "Happy Birthday" wave (~1 char-width spacing) + 3 props
    const bubbleScatter = document.getElementById('bubble-scatter-layer');
    const balloonItems = [];
    const waveItems = [];
    let floatStarted = false;
    let floatRunning = false;
    let floatVisible = true;
    let waveDone = false;
    let floatRafId = 0;
    let lastFloatTs = 0;
    let elapsedFloat = 0;
    let vpW = window.innerWidth;
    let vpH = window.innerHeight;

    const clampNum = (v, minV, maxV) => Math.max(minV, Math.min(maxV, v));
    const computeBalloonSize = (cfg, w) => clampNum(w * cfg.vw, cfg.minPx, cfg.maxPx);

    function createBalloonLetterSvg(ch, idx) {
      const curl = idx % 2 === 0
        ? 'M40,80 C44,87 36,92 41,98 C43,100 39,102 40,104'
        : 'M40,80 C36,87 44,92 39,98 C37,100 41,102 40,104';
      return `
        <svg viewBox="0 0 80 104" aria-hidden="true">
          <path d="${curl}" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.3" stroke-linecap="round" />
          <polygon points="37,77 43,77 40,82" fill="#d9d3c8" opacity="0.92" />
          <text
            x="40"
            y="48"
            text-anchor="middle"
            dominant-baseline="central"
            font-family="'Be Vietnam Pro','Fredoka','Arial Rounded MT Bold',sans-serif"
            font-weight="900"
            font-size="56"
            fill="url(#balloonLetterFill)"
            stroke="#f6f3ec"
            stroke-width="11"
            stroke-linejoin="round"
            stroke-linecap="round"
            paint-order="stroke fill"
            filter="url(#balloonLetter3D)"
          >${ch}</text>
        </svg>`;
    }

    if (bubbleScatter) {
      bubbleScatter.innerHTML = '';

      const letters = [
        // Row 1: "Happy"
        { ch: 'H', xPct: 22.0, waveY: 0, rot: -8, scale: 1.03 },
        { ch: 'a', xPct: 36.0, waveY: 26, rot: 7, scale: 0.96 },
        { ch: 'p', xPct: 50.0, waveY: 8, rot: -6, scale: 1.0 },
        { ch: 'p', xPct: 64.0, waveY: 30, rot: 8, scale: 0.97 },
        { ch: 'y', xPct: 78.0, waveY: 10, rot: -7, scale: 1.02 },
        // Row 2: "Birthday" (below Row 1)
        { ch: 'B', xPct: 11.5, waveY: 172, rot: -7, scale: 1.01 },
        { ch: 'i', xPct: 22.5, waveY: 196, rot: 6, scale: 0.95 },
        { ch: 'r', xPct: 33.5, waveY: 176, rot: -5, scale: 0.97 },
        { ch: 't', xPct: 44.5, waveY: 200, rot: 7, scale: 0.97 },
        { ch: 'h', xPct: 55.5, waveY: 178, rot: -6, scale: 1.0 },
        { ch: 'd', xPct: 66.5, waveY: 202, rot: 5, scale: 0.98 },
        { ch: 'a', xPct: 77.5, waveY: 182, rot: -8, scale: 0.96 },
        { ch: 'y', xPct: 88.5, waveY: 198, rot: 9, scale: 1.01 },
      ];

      letters.forEach((item, idx) => {
        const span = document.createElement('span');
        span.className = 'bubble-char-3d';
        span.style.setProperty('--c-w', 'clamp(88px, 8.6vw, 134px)');
        span.innerHTML = createBalloonLetterSvg(item.ch, idx);
        bubbleScatter.appendChild(span);

        waveItems.push({
          el: span,
          xPct: item.xPct,
          waveY: item.waveY,
          y: vpH + 90 + item.waveY,
          baseRot: item.rot,
          scale: item.scale,
          swayAmp: 7 + (idx % 3) * 3,
          swayFreq: 0.85 + (idx % 4) * 0.14,
          phase: idx * 0.62,
          bobAmp: 6,
          bobFreq: 1.4,
          bobPhase: idx * 0.78,
        });
      });

      const props = [
        // 1. Tilted pastel party popper cone between Row 1 and Row 2
        {
          xPct: 29.0,
          waveY: 108,
          w: 'clamp(34px, 4.0vw, 58px)',
          rot: -16,
          svg: `
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <defs>
                <linearGradient id="ppCone" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#ffd97d" />
                  <stop offset="52%" stop-color="#f79f4d" />
                  <stop offset="100%" stop-color="#c9651c" />
                </linearGradient>
                <linearGradient id="ppRim" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#7fd8ff" />
                  <stop offset="100%" stop-color="#3fa3e0" />
                </linearGradient>
              </defs>
              <g>
                <polygon points="16,66 36,28 56,48" fill="url(#ppCone)" stroke="#f8e8b8" stroke-width="1.2" stroke-linejoin="round" />
                <path d="M22,55 L42,35 M27,60 L49,40" stroke="#7fd8ff" stroke-width="3.2" stroke-linecap="round" opacity="0.88" />
                <path d="M19,59 L39,31" stroke="#ff6fa8" stroke-width="2.6" stroke-linecap="round" opacity="0.85" />
                <ellipse cx="46" cy="38" rx="14" ry="7.5" transform="rotate(45 46 38)" fill="url(#ppRim)" stroke="#fff4d6" stroke-width="1.4" />
                <path d="M48,30 C52,18 62,20 66,10" fill="none" stroke="#ff6495" stroke-width="3" stroke-linecap="round" />
                <path d="M52,35 C64,28 64,38 74,30" fill="none" stroke="#53c8ff" stroke-width="2.8" stroke-linecap="round" />
                <path d="M41,28 C36,16 46,12 42,4" fill="none" stroke="#ffd84d" stroke-width="2.8" stroke-linecap="round" />
                <circle cx="58" cy="14" r="2.6" fill="#ff7db6" />
                <circle cx="67" cy="24" r="2.2" fill="#ffe169" />
                <circle cx="48" cy="12" r="2.2" fill="#6fe3b5" />
              </g>
            </svg>`,
        },
        // 2. 3D cream-gold birthday cake centered between Row 1 and Row 2
        {
          xPct: 50.0,
          waveY: 114,
          w: 'clamp(34px, 4.0vw, 58px)',
          rot: -3,
          svg: `
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <defs>
                <linearGradient id="cakeBody" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#f2cd8c" />
                  <stop offset="38%" stop-color="#d8a258" />
                  <stop offset="100%" stop-color="#9e6b32" />
                </linearGradient>
                <linearGradient id="cakeFrost" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#fffdf8" />
                  <stop offset="100%" stop-color="#f3e0c2" />
                </linearGradient>
                <radialGradient id="flameGlow" cx="50%" cy="55%" r="55%">
                  <stop offset="0%" stop-color="#fff8c4" stop-opacity="0.95" />
                  <stop offset="50%" stop-color="#ffb13b" stop-opacity="0.5" />
                  <stop offset="100%" stop-color="#ff7a00" stop-opacity="0" />
                </radialGradient>
              </defs>
              <g>
                <ellipse cx="40" cy="64" rx="28" ry="6" fill="rgba(0,0,0,0.22)" />
                <rect x="16" y="40" width="48" height="23" rx="6" fill="url(#cakeBody)" />
                <path d="M16,42 Q22,50 28,43 Q34,51 40,44 Q46,51 52,43 Q58,50 64,42 L64,37 Q40,32 16,37 Z" fill="url(#cakeFrost)" />
                <ellipse cx="40" cy="37" rx="24" ry="7" fill="url(#cakeFrost)" stroke="#ffe8c4" stroke-width="0.9" />
                <rect x="16" y="51" width="48" height="3.2" fill="#ffecc7" opacity="0.65" />
                <rect x="37" y="19" width="6" height="17" rx="2.5" fill="#fff5e6" stroke="#f0cba0" stroke-width="0.8" />
                <path d="M37,25 L43,23 M37,31 L43,29" stroke="#ff7fa8" stroke-width="1.8" stroke-linecap="round" />
                <circle cx="40" cy="12" r="10" fill="url(#flameGlow)" />
                <path d="M40,5 C44,10 43.8,16 40,17.5 C36.2,16 36,10 40,5 Z" fill="#ffb83d" />
                <path d="M40,9 C42,12 42,15.5 40,16.5 C38,15.5 38,12 40,9 Z" fill="#fffad6" />
              </g>
            </svg>`,
        },
        // 3. Cute pink mini-balloon charm between Row 1 and Row 2
        {
          xPct: 71.0,
          waveY: 110,
          w: 'clamp(24px, 2.8vw, 42px)',
          rot: 9,
          svg: `
            <svg viewBox="0 0 60 80" aria-hidden="true">
              <defs>
                <radialGradient id="miniPink" cx="34%" cy="28%" r="72%">
                  <stop offset="0%" stop-color="#ffd9e8" />
                  <stop offset="42%" stop-color="#ff6b9d" />
                  <stop offset="100%" stop-color="#a82d5e" />
                </radialGradient>
              </defs>
              <g>
                <path d="M30,44 C36,52 24,58 31,66 C35,71 28,74 29,77" fill="none" stroke="#365c96" stroke-width="2.8" stroke-linecap="round" />
                <polygon points="26,42 34,42 30,47" fill="#a82d5e" />
                <ellipse cx="30" cy="24" rx="17" ry="19" fill="url(#miniPink)" />
                <ellipse cx="22" cy="17" rx="4.2" ry="6.6" transform="rotate(-24 22 17)" fill="rgba(255,255,255,0.62)" />
              </g>
            </svg>`,
        },
      ];

      props.forEach((p, idx) => {
        const div = document.createElement('div');
        div.className = 'bday-prop-3d';
        div.style.setProperty('--p-w', p.w);
        div.innerHTML = p.svg;
        bubbleScatter.appendChild(div);

        waveItems.push({
          el: div,
          xPct: p.xPct,
          waveY: p.waveY,
          y: vpH + 90 + p.waveY,
          baseRot: p.rot,
          scale: 1,
          swayAmp: 9 + idx * 1.5,
          swayFreq: 0.92 + idx * 0.12,
          phase: 1.8 + idx * 1.1,
          bobAmp: 6,
          bobFreq: 1.35,
          bobPhase: 2.1 + idx * 0.9,
        });
      });
    }

    // Populate 12 smaller well-proportioned glossy latex balloons across 3 depth layers
    function addBalloon(layerEl, cfg, idx) {
      const sizePx = computeBalloonSize(cfg, vpW);
      const stringH = cfg.string === false ? 0 : clampNum(vpH * 0.14, 72, 138);
      const el = document.createElement('span');
      el.className = 'bday-balloon';
      el.style.setProperty('--b-size', `${sizePx.toFixed(1)}px`);
      el.style.setProperty('--b-hi', cfg.hi);
      el.style.setProperty('--b-col', cfg.col);
      el.style.setProperty('--b-dark', cfg.dark);
      el.style.setProperty('--b-op', `${cfg.op}`);
      el.style.setProperty('--b-blur', `${cfg.blur}px`);
      el.style.setProperty('--b-str-dur', `${(3.6 + (idx % 4) * 0.45).toFixed(2)}s`);
      el.style.setProperty('--b-str-delay', `${(-(idx * 0.65)).toFixed(2)}s`);

      const gloss = document.createElement('span');
      gloss.className = 'bday-balloon-gloss';
      el.appendChild(gloss);

      if (cfg.string !== false) {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('class', 'bday-balloon-string');
        s.setAttribute('viewBox', '0 0 40 160');
        s.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', cfg.strPath || 'M20,0 C24,42 15,86 22,126 C24,142 19,152 20,160');
        s.appendChild(path);
        el.appendChild(s);
      }

      layerEl.appendChild(el);

      balloonItems.push({
        el,
        cfg,
        size: sizePx,
        stringH,
        baseXPct: cfg.xPct,
        baseX: (cfg.xPct / 100) * vpW,
        y: vpH + sizePx * 0.72 + cfg.startOffset * vpH,
        speed: cfg.speed,
        baseRot: cfg.rot,
        amp1: cfg.sway,
        amp2: cfg.sway * 0.36,
        freq1: 0.68 + (idx % 4) * 0.14,
        freq2: 1.42 + (idx % 3) * 0.2,
        phase: idx * 1.17,
        phase2: idx * 2.03 + 0.5,
        done: false,
      });
    }

    const backLayer = document.getElementById('balloon-layer-back');
    const midLayer = document.getElementById('balloon-layer-mid');
    const frontLayer = document.getElementById('balloon-layer-front');

    if (backLayer) {
      backLayer.innerHTML = '';
      [
        { xPct: 48.5, vw: 0.066, minPx: 52, maxPx: 92, hi: '#9de5ff', col: '#22a6e3', dark: '#0d5e8d', op: 0.88, blur: 0.7, rot: -6, sway: 16, speed: 58, startOffset: 0.08, strPath: 'M20,0 C16,46 25,92 18,160' },
        { xPct: 60.5, vw: 0.062, minPx: 50, maxPx: 88, hi: '#ffab88', col: '#e85535', dark: '#9c2614', op: 0.88, blur: 0.7, rot: 4, sway: 15, speed: 64, startOffset: 0.34, strPath: 'M20,0 C23,50 16,96 22,160' },
        { xPct: 72.5, vw: 0.070, minPx: 56, maxPx: 98, hi: '#f2c8e2', col: '#c87ead', dark: '#7c4068', op: 0.88, blur: 0.7, rot: 7, sway: 18, speed: 56, startOffset: 0.62, strPath: 'M20,0 C17,44 24,95 19,160' },
        { xPct: 29.0, vw: 0.064, minPx: 52, maxPx: 90, hi: '#ffe88a', col: '#e8ac18', dark: '#9c6806', op: 0.88, blur: 0.7, rot: 8, sway: 14, speed: 68, startOffset: 0.88, strPath: 'M20,0 C25,40 16,96 21,160' },
      ].forEach((cfg, idx) => addBalloon(backLayer, cfg, idx));
    }

    if (midLayer) {
      midLayer.innerHTML = '';
      [
        { xPct: 16.5, vw: 0.078, minPx: 62, maxPx: 110, hi: '#8dff9b', col: '#18b845', dark: '#0a6d26', op: 0.90, blur: 0, rot: -5, sway: 20, speed: 80, startOffset: 0.04, strPath: 'M20,0 C15,44 26,90 19,160' },
        { xPct: 56.5, vw: 0.086, minPx: 68, maxPx: 120, hi: '#ffa07a', col: '#e85130', dark: '#98230f', op: 0.90, blur: 0, rot: -3, sway: 22, speed: 76, startOffset: 0.24, strPath: 'M20,0 C22,52 17,98 21,160' },
        { xPct: 38.5, vw: 0.082, minPx: 64, maxPx: 114, hi: '#fff1a6', col: '#f5bf29', dark: '#b57b0c', op: 0.90, blur: 0, rot: 4, sway: 19, speed: 88, startOffset: 0.48, strPath: 'M20,0 C16,42 25,94 20,160' },
        { xPct: 81.0, vw: 0.080, minPx: 62, maxPx: 112, hi: '#7be8ff', col: '#12a9cf', dark: '#08607e', op: 0.90, blur: 0, rot: 5, sway: 21, speed: 84, startOffset: 0.72, strPath: 'M20,0 C24,48 16,96 22,160' },
        { xPct: 68.5, vw: 0.076, minPx: 60, maxPx: 108, hi: '#ffd4ec', col: '#e87cb4', dark: '#a23b72', op: 0.90, blur: 0, rot: -6, sway: 18, speed: 92, startOffset: 0.96, strPath: 'M20,0 C18,46 24,92 19,160' },
      ].forEach((cfg, idx) => addBalloon(midLayer, cfg, idx + 4));
    }

    if (frontLayer) {
      frontLayer.innerHTML = '';
      [
        { xPct: 22.0, vw: 0.102, minPx: 78, maxPx: 146, hi: '#ffd4ec', col: '#e08ec0', dark: '#9e5384', op: 0.90, blur: 3.0, rot: -10, sway: 24, speed: 116, startOffset: 0.18, string: false },
        { xPct: 90.0, vw: 0.092, minPx: 72, maxPx: 132, hi: '#8fff8a', col: '#24b838', dark: '#0d6b1e', op: 0.90, blur: 2.6, rot: 11, sway: 22, speed: 104, startOffset: 0.56, string: false },
        { xPct: 66.0, vw: 0.086, minPx: 68, maxPx: 124, hi: '#9de5ff', col: '#20b2e6', dark: '#0b688d', op: 0.90, blur: 2.2, rot: -8, sway: 20, speed: 124, startOffset: 0.92, string: false },
      ].forEach((cfg, idx) => addBalloon(frontLayer, cfg, idx + 9));
    }

    function stepCelebrationFloat(ts) {
      if (!floatVisible || !floatRunning) {
        floatRafId = 0;
        return;
      }
      if (!lastFloatTs) lastFloatTs = ts;
      const dt = Math.min((ts - lastFloatTs) / 1000, 0.05);
      lastFloatTs = ts;
      elapsedFloat += dt;

      // 1. One-shot bottom-to-top colorful helium balloons (no loop — stop after clearing top)
      let allBalloonsDone = true;
      for (let i = 0; i < balloonItems.length; i += 1) {
        const b = balloonItems[i];
        if (b.done) continue;
        allBalloonsDone = false;
        b.y -= b.speed * dt;
        const x =
          b.baseX +
          Math.sin(elapsedFloat * b.freq1 + b.phase) * b.amp1 +
          Math.sin(elapsedFloat * b.freq2 + b.phase2) * b.amp2;
        const rot = b.baseRot + Math.cos(elapsedFloat * b.freq1 + b.phase) * 5.2;
        b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;

        if (b.y < -(b.size * 1.3 + b.stringH + 30)) {
          b.done = true;
          b.el.style.visibility = 'hidden';
        }
      }

      // 2. One-shot bottom-to-top 3D balloon-shaped "Happy / Birthday" 2-line wave + 3 festive props
      if (!waveDone) {
        const waveSpeed = 70;
        let maxWaveY = -Infinity;
        for (let i = 0; i < waveItems.length; i += 1) {
          const wItem = waveItems[i];
          wItem.y -= waveSpeed * dt;
          if (wItem.y > maxWaveY) maxWaveY = wItem.y;

          const baseX = (wItem.xPct / 100) * vpW;
          const x = baseX + Math.sin(elapsedFloat * wItem.swayFreq + wItem.phase) * wItem.swayAmp;
          const bob = Math.sin(elapsedFloat * wItem.bobFreq + wItem.bobPhase) * wItem.bobAmp;
          const rot = wItem.baseRot + Math.cos(elapsedFloat * wItem.swayFreq + wItem.phase) * 4.5;
          wItem.el.style.transform = `translate3d(${x.toFixed(1)}px, ${(wItem.y + bob).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${wItem.scale})`;
        }

        if (maxWaveY < -200) {
          waveDone = true;
          for (let i = 0; i < waveItems.length; i += 1) {
            waveItems[i].el.style.visibility = 'hidden';
          }
        }
      }

      if (allBalloonsDone && waveDone) {
        floatRunning = false;
        floatRafId = 0;
        return;
      }

      floatRafId = requestAnimationFrame(stepCelebrationFloat);
    }

    function startCelebrationFloatEngine() {
      if (floatStarted) return;
      floatStarted = true;
      floatRunning = true;
      lastFloatTs = 0;
      if (!floatRafId && floatVisible) {
        floatRafId = requestAnimationFrame(stepCelebrationFloat);
      }

      if (secCinema && 'IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries) => {
          const entry = entries[0];
          floatVisible = Boolean(entry && entry.isIntersecting);
          if (floatVisible && floatRunning && !floatRafId) {
            lastFloatTs = 0;
            floatRafId = requestAnimationFrame(stepCelebrationFloat);
          }
        }, { threshold: 0.02 });
        obs.observe(secCinema);
      }
    }

    window.addEventListener('resize', () => {
      vpW = window.innerWidth;
      vpH = window.innerHeight;
      for (let i = 0; i < balloonItems.length; i += 1) {
        const b = balloonItems[i];
        b.size = computeBalloonSize(b.cfg, vpW);
        b.stringH = b.cfg.string === false ? 0 : clampNum(vpH * 0.14, 72, 138);
        b.baseX = (b.baseXPct / 100) * vpW;
        b.el.style.setProperty('--b-size', `${b.size.toFixed(1)}px`);
      }
    });

    if (scrollHint) {
      scrollHint.addEventListener('click', () => {
        const next = document.getElementById('sec-ribbon');
        if (next) next.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Organic 2D Fractal-Noise Burning Fire Dissolve of "20" -> reveal "21" (Matches Image 2)
    function runFireDissolve(onComplete) {
      if (!fireCanvas) {
        onComplete();
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      fireCanvas.width = Math.round(w * dpr);
      fireCanvas.height = Math.round(h * dpr);
      const ctx = fireCanvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Compact offscreen pixel buffer (purely generated locally — 100% file://-safe!)
      const BW = 280;
      const BH = 160;
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = BW;
      maskCanvas.height = BH;
      const mctx = maskCanvas.getContext('2d');
      mctx.fillStyle = '#ffffff';
      mctx.font = '800 124px "Be Vietnam Pro", sans-serif';
      mctx.textAlign = 'center';
      mctx.textBaseline = 'middle';
      mctx.fillText('20', BW * 0.5, BH * 0.52);

      const maskData = mctx.getImageData(0, 0, BW, BH).data;

      // Precompute smooth multi-octave 2D value noise for organic jagged edges & burnt-through holes
      const hash2 = (ix, iy) => {
        const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
        return n - Math.floor(n);
      };
      const smoothNoise = (x, y) => {
        const ix = Math.floor(x);
        const iy = Math.floor(y);
        const fx = x - ix;
        const fy = y - iy;
        const ux = fx * fx * (3 - 2 * fx);
        const uy = fy * fy * (3 - 2 * fy);
        const a = hash2(ix, iy);
        const b = hash2(ix + 1, iy);
        const c = hash2(ix, iy + 1);
        const d = hash2(ix + 1, iy + 1);
        return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
      };
      const fbm = (x, y) => (
        0.54 * smoothNoise(x, y) +
        0.28 * smoothNoise(x * 2.08 + 13.7, y * 2.08 + 7.1) +
        0.18 * smoothNoise(x * 4.25 + 29.3, y * 4.25 + 19.4)
      );

      const noiseGrid = new Float32Array(BW * BH);
      const alphaGrid = new Uint8Array(BW * BH);
      for (let y = 0; y < BH; y += 1) {
        for (let x = 0; x < BW; x += 1) {
          const i = y * BW + x;
          alphaGrid[i] = maskData[i * 4 + 3];
          noiseGrid[i] = fbm(x * 0.052, y * 0.052);
        }
      }

      const burnCanvas = document.createElement('canvas');
      burnCanvas.width = BW;
      burnCanvas.height = BH;
      const bctx = burnCanvas.getContext('2d');
      const burnImg = bctx.createImageData(BW, BH);
      const bp = burnImg.data;

      // Display rect matching giant "20" font scale & center
      const drawW = Math.min(w * 0.68, 520);
      const drawH = drawW * (BH / BW);
      const drawX = (w - drawW) * 0.5;
      const drawY = h * 0.48 - drawH * 0.5;

      if (odoWrap) odoWrap.classList.add('is-hidden');

      const embers = [];
      const burnDur = 2350;
      const startTs = performance.now();

      function frame(ts) {
        const p = Math.min(1, (ts - startTs) / burnDur);
        const easedP = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const burnThreshold = -0.18 + easedP * 1.56;

        let activeSpawn = 0;
        for (let y = 0; y < BH; y += 1) {
          const yNorm = y / BH; // 0 = top, 1 = bottom
          const rowOff = y * BW;
          for (let x = 0; x < BW; x += 1) {
            const idx = rowOff + x;
            const srcA = alphaGrid[idx];
            const p4 = idx * 4;
            if (srcA === 0) {
              bp[p4 + 3] = 0;
              continue;
            }
            const edge = (1 - yNorm) * 0.62 + noiseGrid[idx] * 0.56 - burnThreshold;
            if (edge <= 0) {
              bp[p4 + 3] = 0; // burnt completely away (organic holes inside digits!)
            } else if (edge < 0.075) {
              // Dark charred crust transitioning into glowing deep red-ember
              const t = edge / 0.075;
              bp[p4] = Math.round(38 + t * 175);
              bp[p4 + 1] = Math.round(6 + t * 34);
              bp[p4 + 2] = Math.round(2 + t * 6);
              bp[p4 + 3] = Math.round(srcA * Math.min(1, t * 1.65));
              if (activeSpawn < 7 && Math.random() < 0.008) {
                activeSpawn += 1;
                embers.push({
                  x: drawX + (x / BW) * drawW,
                  y: drawY + (y / BH) * drawH,
                  vx: (Math.random() - 0.5) * 1.5,
                  vy: Math.random() < 0.55 ? 1.1 + Math.random() * 2.8 : -0.6 - Math.random() * 1.6,
                  len: 2.5 + Math.random() * 4.5,
                  r: 0.9 + Math.random() * 1.3,
                  life: 1.0,
                  decay: 0.018 + Math.random() * 0.025,
                  col: Math.random() < 0.5 ? '#ffe399' : '#ff7b24',
                });
              }
            } else if (edge < 0.19) {
              // Intense incandescent molten orange
              const t = (edge - 0.075) / 0.115;
              bp[p4] = Math.round(213 + t * 42);
              bp[p4 + 1] = Math.round(68 + t * 116);
              bp[p4 + 2] = Math.round(10 + t * 50);
              bp[p4 + 3] = srcA;
            } else if (edge < 0.34) {
              // Heated cream-gold transition
              const t = (edge - 0.19) / 0.15;
              bp[p4] = 255;
              bp[p4 + 1] = Math.round(184 + t * 68);
              bp[p4 + 2] = Math.round(60 + t * 185);
              bp[p4 + 3] = srcA;
            } else {
              // Surviving crisp glowing white upper surface
              bp[p4] = 255;
              bp[p4 + 1] = 255;
              bp[p4 + 2] = 252;
              bp[p4 + 3] = srcA;
            }
          }
        }
        bctx.putImageData(burnImg, 0, 0);

        ctx.clearRect(0, 0, w, h);

        // 1. Warm diffuse fire glow halo behind burning "20"
        if (p < 0.99) {
          ctx.save();
          ctx.globalAlpha = 0.55;
          ctx.filter = 'blur(12px)';
          ctx.drawImage(burnCanvas, drawX, drawY, drawW, drawH);
          ctx.filter = 'none';
          ctx.globalAlpha = 1;
          ctx.drawImage(burnCanvas, drawX, drawY, drawW, drawH);
          ctx.restore();
        }

        // 2. Fine streaking hot ember sparks falling/drifting off burning holes & rim
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = embers.length - 1; i >= 0; i -= 1) {
          const e = embers[i];
          e.x += e.vx + Math.sin(ts * 0.01 + i) * 0.22;
          e.y += e.vy;
          e.life -= e.decay;
          if (e.life <= 0) {
            embers.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = e.life;
          ctx.strokeStyle = e.col;
          ctx.lineWidth = e.r;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#ff5e12';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x - e.vx * 1.4, e.y - e.vy * 1.4 - (e.vy > 0 ? e.len * 0.6 : -e.len * 0.4));
          ctx.stroke();
        }
        ctx.restore();

        if (p < 1 || embers.length > 0) {
          requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, w, h);
          onComplete();
        }
      }

      requestAnimationFrame(frame);
    }

    function startOdometer() {
      let current = 0;
      const tick = () => {
        if (odoTens) odoTens.textContent = String(Math.floor(current / 10));
        if (odoOnes) odoOnes.textContent = String(current % 10);
        if (current < 20) {
          current += 1;
          const delay = current < 15 ? 55 : 95 + (current - 15) * 28;
          window.setTimeout(tick, delay);
        } else {
          // Pause briefly on "20", then ignite fire dissolve -> reveal "21"
          window.setTimeout(() => {
            runFireDissolve(() => {
              if (secCinema) secCinema.classList.add('is-celebrating');
              startCelebrationFloatEngine();
            });
          }, 720);
        }
      };
      tick();
    }

    function openCurtain() {
      if (opened) return;
      opened = true;
      if (countdownTimer) clearInterval(countdownTimer);
      if (overlay) overlay.classList.add('is-opened');
      document.body.classList.remove('is-curtain-locked');

      window.setTimeout(() => {
        startOdometer();
      }, 650);

      window.setTimeout(() => {
        if (overlay) overlay.classList.add('is-gone');
      }, 1750);
    }

    function startCountdown() {
      countdownTimer = window.setInterval(() => {
        secsLeft -= 1;
        if (s2) {
          s2.classList.remove('is-flipping');
          void s2.offsetWidth;
          s2.textContent = String(Math.max(0, secsLeft));
          s2.classList.add('is-flipping');
        }
        if (secsLeft <= 0) {
          clearInterval(countdownTimer);
          window.setTimeout(openCurtain, 350);
        }
      }, 1000);
    }

    return { startCountdown };
  }

  // --- 4. Section 2: "Happy Birthday Sweety" Looping Ribbon Gallery (14 Photos: 02..15) ---
  function initRibbonGallery() {
    const stage = document.getElementById('ribbon-stage');
    const cards = Array.from(document.querySelectorAll('#ribbon-track .ribbon-card'));
    if (!stage || cards.length === 0) return;

    // Parametric loop-de-loop spline matching Image 3 (normalized [0..1])
    function sampleLoopPath(t) {
      // Smooth cubic-style curve entering from right, making a graceful upper loop, sweeping out bottom-left
      const s = t; // 0..1
      if (s < 0.34) {
        // Right sweep into bottom of loop
        const u = s / 0.34;
        return {
          x: 1.04 - 0.56 * u,
          y: 0.34 + 0.41 * Math.sin(u * Math.PI * 0.52),
        };
      } else if (s < 0.72) {
        // Graceful circular loop in center
        const u = (s - 0.34) / 0.38;
        const ang = Math.PI * 0.5 + u * Math.PI * 1.98;
        return {
          x: 0.46 + Math.cos(ang) * 0.145,
          y: 0.45 + Math.sin(ang) * 0.28,
        };
      }
      // Exit sweep bottom-left
      const u = (s - 0.72) / 0.28;
      return {
        x: 0.46 - 0.52 * u,
        y: 0.73 + 0.12 * Math.sin(u * Math.PI * 0.5),
      };
    }

    let phase = 0;
    let paused = false;
    let lastTs = performance.now();

    stage.addEventListener('pointerenter', () => { paused = true; });
    stage.addEventListener('pointerleave', () => { paused = false; });

    function frame(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!paused) phase = (phase + dt * 0.036) % 1;

      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const n = cards.length;

      for (let i = 0; i < n; i += 1) {
        const t = (i / n + phase) % 1;
        const p = sampleLoopPath(t);
        const p2 = sampleLoopPath((t + 0.01) % 1);
        const dx = (p2.x - p.x) * w;
        const dy = (p2.y - p.y) * h;
        let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (deg > 90) deg -= 180;
        if (deg < -90) deg += 180;

        // Soft fade at entry/exit ends
        const edgeFade = Math.min(1, t / 0.08, (1 - t) / 0.08);
        const card = cards[i];
        const cw = card.offsetWidth * 0.5;
        const ch = card.offsetHeight * 0.5;
        card.style.opacity = edgeFade.toFixed(2);
        card.style.zIndex = String(10 + Math.round(p.y * 10));
        card.style.transform = `translate3d(${(p.x * w - cw).toFixed(1)}px, ${(p.y * h - ch).toFixed(1)}px, 0) rotate(${(deg * 0.45).toFixed(1)}deg)`;
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  // --- 5. Scroll Reveal for Polaroids ---
  function initScrollReveals() {
    const els = document.querySelectorAll('.reveal-up');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    els.forEach((el, idx) => {
      el.style.transitionDelay = `${(idx % 4) * 90}ms`;
      io.observe(el);
    });
  }

  // --- 6. Section 4: Interactive 3D Page-Flipping VOGUE Magazine (click directly on page) ---
  function initVogueMagazine() {
    const book = document.getElementById('vogue-book');
    const sheets = Array.from(document.querySelectorAll('#vogue-book .book-sheet'));
    if (!book || sheets.length === 0) return;

    const total = sheets.length;
    let current = 0;

    function render() {
      book.classList.toggle('is-open', current > 0 && current < total);
      book.classList.toggle('is-closed-back', current === total);

      sheets.forEach((sh, i) => {
        const flipped = i < current;
        sh.classList.toggle('is-flipped', flipped);
        sh.style.zIndex = flipped ? String(i + 1) : String(total - i + 10);
      });
    }

    const goNext = () => {
      if (current < total) {
        current += 1;
        render();
      }
    };

    const goPrev = () => {
      if (current > 0) {
        current -= 1;
        render();
      }
    };

    sheets.forEach((sh, i) => {
      sh.addEventListener('click', () => {
        if (i < current) goPrev();
        else goNext();
      });
    });

    render();
  }

  // --- 7. Section 5: Scroll Zoom-Out Hero -> 3-Column 7-Photo Bento Gallery (Image 6) ---
  function initScrollZoomGallery() {
    const section = document.getElementById('sec-zoom-gallery');
    const scaler = document.getElementById('zoom-grid-scaler');
    if (!section || !scaler) return;

    const update = () => {
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
      const raw = -rect.top / maxScroll;
      const p = Math.max(0, Math.min(1, raw));
      const eased = 1 - Math.pow(1 - p, 2.0);
      const scale = 1.58 - 0.58 * eased;
      scaler.style.transform = `scale(${scale.toFixed(3)})`;
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  // --- 8. Section 6: Interactive Soft-Brush Portrait Reveal (file://-safe, NO getImageData) ---
  function initBrushReveal() {
    const section = document.getElementById('sec-brush');
    const canvas = document.getElementById('brush-reveal-canvas');
    const btnAll = document.getElementById('brush-reveal-all-btn');
    const btnReset = document.getElementById('brush-reset-btn');
    if (!section || !canvas) return;

    const ctx = canvas.getContext('2d');
    const maskCanvas = document.createElement('canvas');
    const mctx = maskCanvas.getContext('2d');

    let portraitImg = null;
    let hasInteracted = false;
    let revealAll = false;
    let w = 0;
    let h = 0;

    resolveBirthdayPhoto('42', (src) => {
      const img = new Image();
      img.onload = () => { portraitImg = img; };
      img.src = src;
    });

    function resize() {
      const rect = section.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = w;
      canvas.height = h;
      maskCanvas.width = w;
      maskCanvas.height = h;
      if (revealAll) fillMaskAll();
    }

    function fillMaskAll() {
      mctx.clearRect(0, 0, w, h);
      mctx.fillStyle = '#ffffff';
      mctx.fillRect(0, 0, w, h);
    }

    function stampBrush(x, y, radius) {
      const g = mctx.createRadialGradient(x, y, radius * 0.1, x, y, radius);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.55, 'rgba(255,255,255,0.52)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      mctx.fillStyle = g;
      mctx.beginPath();
      mctx.arc(x, y, radius, 0, Math.PI * 2);
      mctx.fill();
    }

    const onMove = (e) => {
      hasInteracted = true;
      revealAll = false;
      const rect = section.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      stampBrush(x, y, Math.min(w, h) * 0.14);
    };

    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerdown', onMove, { passive: true });

    if (btnAll) {
      btnAll.addEventListener('click', (e) => {
        e.stopPropagation();
        revealAll = true;
        hasInteracted = true;
        fillMaskAll();
      });
    }
    if (btnReset) {
      btnReset.addEventListener('click', (e) => {
        e.stopPropagation();
        revealAll = false;
        hasInteracted = false;
        mctx.clearRect(0, 0, w, h);
      });
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    function frame(ts) {
      if (!hasInteracted && w > 0 && h > 0) {
        // Gentle idle watercolor preview orb drifting across the center
        mctx.globalCompositeOperation = 'destination-out';
        mctx.fillStyle = 'rgba(0,0,0,0.03)';
        mctx.fillRect(0, 0, w, h);
        mctx.globalCompositeOperation = 'source-over';
        const ox = w * 0.5 + Math.sin(ts * 0.0008) * Math.min(w * 0.18, 150);
        const oy = h * 0.48 + Math.cos(ts * 0.0011) * Math.min(h * 0.12, 90);
        stampBrush(ox, oy, Math.min(w, h) * 0.17);
      }

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(maskCanvas, 0, 0);

      if (portraitImg) {
        ctx.globalCompositeOperation = 'source-in';
        const imgAspect = portraitImg.naturalWidth / Math.max(1, portraitImg.naturalHeight);
        const boxAspect = w / Math.max(1, h);
        let dw, dh, dx, dy;
        if (imgAspect > boxAspect) {
          dh = h;
          dw = h * imgAspect;
          dx = (w - dw) * 0.5;
          dy = 0;
        } else {
          dw = w;
          dh = w / imgAspect;
          dx = 0;
          dy = (h - dh) * 0.25;
        }
        ctx.drawImage(portraitImg, dx, dy, dw, dh);
      }
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  // --- 9. Section 7: Glowing iPhone Live Birthday Chat ---
  function initPhoneChat() {
    const secPhone = document.getElementById('sec-phone');
    const bodyEl = document.getElementById('phone-chat-body');
    const typingEl = document.getElementById('phone-typing-text');
    const replayBtn = document.getElementById('phone-replay-btn');
    const topBtn = document.getElementById('bday-replay-top-btn');
    if (!secPhone || !bodyEl || !typingEl) return;

    let started = false;
    let timer = null;

    function resetChat() {
      if (timer) clearTimeout(timer);
      bodyEl.innerHTML = '<div class="chat-timestamp">TODAY · 00:00 AM</div>';
      typingEl.textContent = '';
      started = false;
    }

    function runSequence(msgIdx = 0) {
      if (msgIdx >= CHAT_MESSAGES.length) {
        typingEl.textContent = '';
        return;
      }
      const msg = CHAT_MESSAGES[msgIdx];
      let charIdx = 0;

      const typeNext = () => {
        if (charIdx <= msg.length) {
          typingEl.textContent = msg.slice(0, charIdx);
          charIdx += 1;
          timer = window.setTimeout(typeNext, 24 + Math.random() * 26);
        } else {
          timer = window.setTimeout(() => {
            typingEl.textContent = '';
            const bubble = document.createElement('div');
            bubble.className = 'chat-bubble';
            bubble.textContent = msg;
            bodyEl.appendChild(bubble);
            bodyEl.scrollTop = bodyEl.scrollHeight;
            timer = window.setTimeout(() => runSequence(msgIdx + 1), 620);
          }, 360);
        }
      };

      typeNext();
    }

    const trigger = () => {
      if (started) return;
      started = true;
      runSequence(0);
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) trigger();
        });
      }, { threshold: 0.4 });
      io.observe(secPhone);
    } else {
      trigger();
    }

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        resetChat();
        trigger();
      });
    }

    if (topBtn) {
      topBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // --- Boot Sequence ---
  window.addEventListener('DOMContentLoaded', () => {
    hydrateAllPhotoSlots();
    const audioCtrl = initBirthdayAudio();
    const opening = initCinemaOpening(audioCtrl);

    window.setTimeout(() => {
      audioCtrl.start();
    }, 3500);

    initRibbonGallery();
    initScrollReveals();
    initVogueMagazine();
    initScrollZoomGallery();
    initBrushReveal();
    initPhoneChat();

    window.PortalTransition.initDestination(() => {
      opening.startCountdown();
    });
  });
})();

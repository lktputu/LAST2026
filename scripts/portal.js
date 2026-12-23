/**
 * Page 1 Controller:
 * 1. Video 1 Painterly Rose-Cascade Opening Animation -> backdrop clears & opaque roses part left/right
 * 2. Ambient breathing painterly roses & soft fairy-light bokeh
 * 3. GMT+7 Countdowns with proportional SVG pixel-matrix LED digits (zero overflow)
 *    & sequential pixel-art heart / gift-box replacement at 00:00:00
 * 4. Strict Lock Rule + Center-Focus Zoom, Inward 3D Door Swing & White Flash Transition
 */
(() => {
  const TARGETS = {
    anniversary: {
      timestamp: Date.parse('2026-12-31T15:00:00+07:00'),
      doorId: 'door-anniversary',
      displayId: 'anniversary-display',
      url: 'anniversary/index.html',
      unlockIconType: 'heart',
    },
    birthday: {
      timestamp: Date.parse('2027-01-01T00:00:00+07:00'),
      doorId: 'door-birthday',
      displayId: 'birthday-display',
      url: 'birthday/index.html',
      unlockIconType: 'gift',
    },
  };

  const ROSE_SOURCES = [
    'assets/sprites/rose-pink.png',
    'assets/sprites/rose-white.png',
    'assets/sprites/rose-peach.png',
    'assets/sprites/rose-dusty.png',
  ];

  // Crisp 5x7 electronic pixel-matrix glyphs (Birthday clock — Image 2)
  const PIXEL_DIGITS = {
    0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
    3: ['01110', '10001', '00001', '00110', '00001', '10001', '01110'],
    4: ['10010', '10010', '10010', '11111', '00010', '00010', '00010'],
    5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    6: ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
    7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    9: ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  };

  // Classic beveled 7-segment LED bars (Anniversary clock — Image 1)
  const SEVEN_SEG_MAP = {
    0: 'abcdef',
    1: 'bc',
    2: 'abdeg',
    3: 'abcdg',
    4: 'bcfg',
    5: 'acdfg',
    6: 'acdefg',
    7: 'abc',
    8: 'abcdefg',
    9: 'abcdfg',
  };

  const SEVEN_SEG_PATHS = {
    a: 'M 2.1,1.0 L 7.9,1.0 L 8.6,1.7 L 7.6,2.7 L 2.4,2.7 L 1.4,1.7 Z',
    b: 'M 8.8,1.9 L 9.5,2.6 L 9.5,7.1 L 8.6,7.8 L 7.7,6.9 L 7.7,2.9 Z',
    c: 'M 8.6,8.2 L 9.5,8.9 L 9.5,13.4 L 8.8,14.1 L 7.7,13.1 L 7.7,9.1 Z',
    d: 'M 2.4,13.3 L 7.6,13.3 L 8.6,14.3 L 7.9,15.0 L 2.1,15.0 L 1.4,14.3 Z',
    e: 'M 1.4,8.2 L 2.3,9.1 L 2.3,13.1 L 1.2,14.1 L 0.5,13.4 L 0.5,8.9 Z',
    f: 'M 1.2,1.9 L 2.3,2.9 L 2.3,6.9 L 1.4,7.8 L 0.5,7.1 L 0.5,2.6 Z',
    g: 'M 2.2,7.2 L 7.8,7.2 L 8.5,8.0 L 7.8,8.8 L 2.2,8.8 L 1.5,8.0 Z',
  };

  const DIGIT_UNLOCK_STAGGER_MS = 180;
  const BLOOM_DONE_MS = 3700;
  const PART_START_MS = 4000;
  const PART_DUR_MS = 1450;

  const unlockStates = {
    christmas: true,
    anniversary: false,
    birthday: false,
  };

  // --- 7-Segment LED SVG Generators (Middle Anniversary Door — Image 1) ---
  function createSevenSegDigitSvg(char) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 10 16');
    svg.setAttribute('class', 'seven-seg-svg');

    const active = SEVEN_SEG_MAP[char] || SEVEN_SEG_MAP[0];
    Object.entries(SEVEN_SEG_PATHS).forEach(([seg, d]) => {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', d);
      path.setAttribute(
        'fill',
        active.includes(seg) ? '#ffd8cc' : 'rgba(255, 188, 172, 0.06)'
      );
      svg.appendChild(path);
    });
    return svg;
  }

  function createSevenSegColonSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 3 16');
    svg.setAttribute('class', 'seven-seg-svg');

    [4.6, 11.4].forEach((cy) => {
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', '0.75');
      rect.setAttribute('y', String(cy - 0.9));
      rect.setAttribute('width', '1.5');
      rect.setAttribute('height', '1.8');
      rect.setAttribute('rx', '0.4');
      rect.setAttribute('fill', '#ffcfc0');
      svg.appendChild(rect);
    });
    return svg;
  }

  // --- Pixel-Matrix SVG Digit & Colon Generators (Right Birthday Door — Image 2) ---
  function createPixelDigitSvg(char) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 6 9');
    svg.setAttribute('class', 'pixel-digit-svg');
    svg.setAttribute('shape-rendering', 'crispEdges');

    const rows = PIXEL_DIGITS[char] || PIXEL_DIGITS[0];
    for (let y = 0; y < rows.length; y += 1) {
      const row = rows[y];
      for (let x = 0; x < row.length; x += 1) {
        const rect = document.createElementNS(ns, 'rect');
        rect.setAttribute('x', String(x + 0.5));
        rect.setAttribute('y', String(y + 1));
        rect.setAttribute('width', '0.88');
        rect.setAttribute('height', '0.88');
        rect.setAttribute('rx', '0.14');
        if (row[x] === '1') {
          rect.setAttribute('fill', '#fff0f6');
        } else {
          rect.setAttribute('fill', 'rgba(255, 190, 210, 0.06)');
        }
        svg.appendChild(rect);
      }
    }
    return svg;
  }

  function createPixelColonSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 2 9');
    svg.setAttribute('class', 'pixel-colon-svg');
    svg.setAttribute('shape-rendering', 'crispEdges');

    [2.5, 5.5].forEach((py) => {
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', '0.5');
      rect.setAttribute('y', String(py));
      rect.setAttribute('width', '1');
      rect.setAttribute('height', '1');
      rect.setAttribute('rx', '0.16');
      rect.setAttribute('fill', '#ffe2ee');
      svg.appendChild(rect);
    });
    return svg;
  }

  // --- Pixel-Art Unlock SVG Generators (8x8 crisp pixel grids matching digit size) ---
  function createPixelHeartSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('class', 'pixel-unlock-icon');
    svg.setAttribute('shape-rendering', 'crispEdges');

    const pixels = [
      '01100110',
      '12211221',
      '12322221',
      '12222221',
      '01222210',
      '00122100',
      '00011000',
      '00000000',
    ];
    const palette = {
      1: '#ff6ca2',
      2: '#ffa3c6',
      3: '#ffe6f0',
    };

    pixels.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        const key = row[x];
        if (key === '0') continue;
        const rect = document.createElementNS(ns, 'rect');
        rect.setAttribute('x', String(x));
        rect.setAttribute('y', String(y));
        rect.setAttribute('width', '1');
        rect.setAttribute('height', '1');
        rect.setAttribute('fill', palette[key]);
        svg.appendChild(rect);
      }
    });
    return svg;
  }

  function createPixelGiftSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('class', 'pixel-unlock-icon');
    svg.setAttribute('shape-rendering', 'crispEdges');

    const pixels = [
      '03000030',
      '00333300',
      '11133111',
      '12233221',
      '02233220',
      '02333320',
      '02233220',
      '01133110',
    ];
    const palette = {
      1: '#ff85ad',
      2: '#ffc2d6',
      3: '#ffe07d',
    };

    pixels.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        const key = row[x];
        if (key === '0') continue;
        const rect = document.createElementNS(ns, 'rect');
        rect.setAttribute('x', String(x));
        rect.setAttribute('y', String(y));
        rect.setAttribute('width', '1');
        rect.setAttribute('height', '1');
        rect.setAttribute('fill', palette[key]);
        svg.appendChild(rect);
      }
    });
    return svg;
  }

  function loadImages(sources) {
    return Promise.all(
      sources.map(
        (src) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = src;
          })
      )
    );
  }

  // --- Video 1 Painterly Rose Curtain Intro (Opaque split & slide left/right) ---
  async function runVideo1Intro() {
    const curtain = document.getElementById('intro-curtain');
    const backdrop = document.getElementById('intro-backdrop');
    const canvas = document.getElementById('intro-rose-canvas');
    if (!curtain || !canvas) return;

    const loaded = (await loadImages(ROSE_SOURCES)).filter(Boolean);
    if (loaded.length === 0) {
      curtain.classList.add('is-hidden');
      return;
    }

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Dense overlapping painterly rose tapestry with zero gaps at full bloom
    const cell = Math.max(74, Math.min(112, w / 10.5));
    const cols = Math.ceil(w / cell) + 3;
    const rows = Math.ceil(h / (cell * 0.68)) + 4;
    const roses = [];

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const jitterX = (Math.random() - 0.5) * cell * 0.58;
        const jitterY = (Math.random() - 0.5) * cell * 0.48;
        const x = (c - 0.6) * cell + jitterX;
        const y = (r - 0.6) * (cell * 0.68) + jitterY;
        const baseDelay = (r / rows) * 2650 + Math.random() * 440;
        const img = loaded[Math.floor(Math.random() * loaded.length)];
        roses.push({
          x,
          y,
          side: x < w * 0.5 ? -1 : 1,
          parallax: 0.92 + Math.random() * 0.18,
          img,
          size: cell * (1.42 + Math.random() * 0.48),
          rot: (Math.random() - 0.5) * 0.85,
          delay: baseDelay,
          dur: 600 + Math.random() * 200,
          breathePhase: Math.random() * Math.PI * 2,
        });
      }
    }

    roses.sort((a, b) => a.delay - b.delay);

    let startTs = null;
    let rafId = null;
    let bgCleared = false;

    function easeOutBack(t) {
      const c1 = 1.32;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function render(ts) {
      if (!startTs) startTs = ts;
      const elapsed = ts - startTs;

      // Once roses fill the entire viewport, clear cream backdrop so live portal sits behind
      if (!bgCleared && elapsed >= BLOOM_DONE_MS) {
        bgCleared = true;
        if (backdrop) backdrop.classList.add('is-cleared');
        curtain.classList.add('is-parting');
      }

      const partT =
        elapsed >= PART_START_MS
          ? Math.min(1, (elapsed - PART_START_MS) / PART_DUR_MS)
          : 0;
      const partEase = easeInOutCubic(partT);
      const curW = window.innerWidth;

      ctx.clearRect(0, 0, curW, window.innerHeight);

      for (let i = 0; i < roses.length; i += 1) {
        const item = roses[i];
        if (elapsed < item.delay) continue;
        const p = Math.min(1, (elapsed - item.delay) / item.dur);
        const scale = easeOutBack(p) * (1 + Math.sin(elapsed * 0.002 + item.breathePhase) * 0.025);
        // Keep roses fully opaque as they part left and right (never fade out!)
        const alpha = p >= 1 ? 1 : Math.min(1, p * 2.4);
        const aspect = item.img.naturalHeight / item.img.naturalWidth || 1;
        const drawW = item.size * scale;
        const drawH = drawW * aspect;

        const shiftX = item.side * partEase * (curW * 0.64) * item.parallax;
        const partRot = item.side * partEase * 0.12;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(item.x + shiftX, item.y);
        ctx.rotate(item.rot + (1 - p) * 0.28 + partRot);
        ctx.drawImage(item.img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      }

      if (elapsed < PART_START_MS + PART_DUR_MS + 80) {
        rafId = requestAnimationFrame(render);
      } else {
        curtain.classList.add('is-hidden');
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      }
    }

    rafId = requestAnimationFrame(render);
  }

  // --- Image 1 Ambient Breathing Painterly Rose Clusters ---
  function buildRoseGarden() {
    const container = document.getElementById('rose-garden-layer');
    if (!container) return;

    const spots = [
      // Top canopy
      [4, 6, 118], [13, 4, 96], [23, 7, 102], [35, 5, 92], [50, 5, 108],
      [65, 5, 94], [77, 7, 102], [87, 4, 98], [96, 6, 116],
      // Left lush border
      [3, 24, 112], [6, 42, 98], [3, 60, 116], [7, 78, 102], [4, 93, 120],
      // Right lush border
      [97, 24, 112], [94, 42, 96], [97, 60, 116], [93, 78, 102], [96, 93, 118],
      // Inter-door vertical foliage clusters
      [33.8, 22, 84], [34.2, 54, 72], [33.8, 86, 92],
      [66.2, 22, 84], [65.8, 54, 72], [66.2, 86, 92],
      // Bottom perimeter
      [17, 96, 98], [50, 96, 94], [83, 96, 98],
      // Outer left wing (visible when camera centers the Left Christmas door)
      [-5, 16, 108], [-11, 36, 114], [-6, 56, 104], [-13, 76, 116],
      [-7, 92, 110], [-20, 26, 106], [-22, 64, 112],
      // Outer right wing (visible when camera centers the Right Birthday door)
      [105, 16, 108], [111, 36, 114], [106, 56, 104], [113, 76, 116],
      [107, 92, 110], [120, 26, 106], [122, 64, 112],
    ];

    const frag = document.createDocumentFragment();
    spots.forEach(([x, y, size], idx) => {
      const el = document.createElement('div');
      el.className = 'garden-rose';
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      el.style.width = `clamp(${Math.round(size * 0.55)}px, ${(size / 14).toFixed(2)}vw, ${size}px)`;
      el.style.setProperty('--rose-rot', `${((idx * 41) % 44) - 22}deg`);
      el.style.setProperty('--breathe-dur', `${(5.6 + (idx % 5) * 0.72).toFixed(2)}s`);
      el.style.setProperty('--breathe-delay', `${-((idx * 0.68) % 6).toFixed(2)}s`);

      const img = document.createElement('img');
      img.src = ROSE_SOURCES[idx % ROSE_SOURCES.length];
      img.alt = '';
      img.draggable = false;
      el.appendChild(img);
      frag.appendChild(el);
    });

    container.appendChild(frag);
  }

  // --- Soft Fairy-Light Bokeh Canvas ---
  function startPortalBokeh() {
    const canvas = document.getElementById('portal-bokeh-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particles = Array.from({ length: 44 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.6 + Math.random() * 3.8,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.08 - Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.4 ? '255, 232, 185' : '255, 195, 218',
    }));

    function tick(ts) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = window.innerHeight + 12;
          p.x = Math.random() * window.innerWidth;
        }
        if (p.x < -12) p.x = window.innerWidth + 12;
        if (p.x > window.innerWidth + 12) p.x = -12;

        const alpha = 0.22 + 0.48 * (0.5 + 0.5 * Math.sin(ts * 0.002 + p.phase));
        ctx.fillStyle = `rgba(${p.hue}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // --- Countdown Clocks & Pixel-Art Unlock Sequencers ---
  function formatTimeParts(msRemaining) {
    const clamped = Math.max(0, msRemaining);
    const totalSec = Math.floor(clamped / 1000);
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    const hStr = hours >= 100 ? String(hours).padStart(3, '0') : String(hours).padStart(2, '0');
    const mStr = String(mins).padStart(2, '0');
    const sStr = String(secs).padStart(2, '0');

    return {
      isZero: clamped === 0,
      tokens: [...hStr, ':', ...mStr, ':', ...sStr],
    };
  }

  function renderClockDisplay(displayEl, tokens) {
    const isSevenSeg = displayEl.id === 'anniversary-display';

    if (displayEl.dataset.len !== String(tokens.length)) {
      displayEl.innerHTML = '';
      displayEl.dataset.len = String(tokens.length);

      tokens.forEach((tok) => {
        if (tok === ':') {
          const colon = document.createElement('span');
          colon.className = 'clock-colon';
          colon.appendChild(isSevenSeg ? createSevenSegColonSvg() : createPixelColonSvg());
          displayEl.appendChild(colon);
        } else {
          const slot = document.createElement('span');
          slot.className = 'clock-slot';
          slot.dataset.val = tok;
          slot.appendChild(isSevenSeg ? createSevenSegDigitSvg(tok) : createPixelDigitSvg(tok));
          displayEl.appendChild(slot);
        }
      });
      return;
    }

    const children = displayEl.children;
    tokens.forEach((tok, idx) => {
      if (tok === ':') return;
      const slot = children[idx];
      if (slot && slot.dataset.val !== tok) {
        slot.dataset.val = tok;
        slot.innerHTML = '';
        slot.appendChild(isSevenSeg ? createSevenSegDigitSvg(tok) : createPixelDigitSvg(tok));
      }
    });
  }

  function playSequentialUnlock(key, config) {
    if (unlockStates[key]) return;
    unlockStates[key] = true;

    const displayEl = document.getElementById(config.displayId);
    const doorEl = document.getElementById(config.doorId);
    if (!displayEl || !doorEl) return;

    renderClockDisplay(displayEl, ['0', '0', ':', '0', '0', ':', '0', '0']);
    const digitSlots = Array.from(displayEl.querySelectorAll('.clock-slot'));

    digitSlots.forEach((slot, idx) => {
      window.setTimeout(() => {
        slot.innerHTML = '';
        slot.dataset.val = 'icon';
        const icon =
          config.unlockIconType === 'heart' ? createPixelHeartSvg() : createPixelGiftSvg();
        slot.appendChild(icon);
      }, idx * DIGIT_UNLOCK_STAGGER_MS);
    });

    doorEl.classList.add('is-unlocked');
  }

  function initCountdowns() {
    const updateAll = () => {
      const now = Date.now();
      let anyRunning = false;

      Object.entries(TARGETS).forEach(([key, config]) => {
        if (unlockStates[key]) return;
        const displayEl = document.getElementById(config.displayId);
        if (!displayEl) return;

        const remaining = config.timestamp - now;
        if (remaining <= 0) {
          playSequentialUnlock(key, config);
        } else {
          anyRunning = true;
          const { tokens } = formatTimeParts(remaining);
          renderClockDisplay(displayEl, tokens);
        }
      });

      return anyRunning;
    };

    if (updateAll()) {
      const timerId = window.setInterval(() => {
        const stillLocked = updateAll();
        if (!stillLocked) {
          window.clearInterval(timerId);
        }
      }, 250);
    }
  }

  // --- Door Click & Portal Transition ---
  function initDoorInteractions() {
    const stageEl = document.getElementById('portal-stage');
    const xmasDoor = document.getElementById('door-christmas');
    const anniDoor = document.getElementById('door-anniversary');
    const bdayDoor = document.getElementById('door-birthday');

    if (xmasDoor) {
      xmasDoor.addEventListener('click', () => {
        window.PortalTransition.triggerDoorExit({
          stageEl,
          doorEl: xmasDoor,
          targetUrl: 'christmas/index.html',
          extraSessionFlags: { christmasAutoPlay: '1' },
        });
      });
    }

    if (anniDoor) {
      anniDoor.addEventListener('click', () => {
        if (!unlockStates.anniversary) return;
        window.PortalTransition.triggerDoorExit({
          stageEl,
          doorEl: anniDoor,
          targetUrl: TARGETS.anniversary.url,
        });
      });
    }

    if (bdayDoor) {
      bdayDoor.addEventListener('click', () => {
        if (!unlockStates.birthday) return;
        window.PortalTransition.triggerDoorExit({
          stageEl,
          doorEl: bdayDoor,
          targetUrl: TARGETS.birthday.url,
        });
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    buildRoseGarden();
    startPortalBokeh();
    initCountdowns();
    initDoorInteractions();
    runVideo1Intro();
  });
})();

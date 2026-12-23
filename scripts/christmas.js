/**
 * Page 2 Controller: Christmas Celebration (Image-Based 3D WebGL Tree + Twin Lace Garlands)
 * - 500ms white fade-in -> immediately plays audio/feliz_navidad.mp3 and presents a true
 *   hardware-depth-tested WebGL 3D pink Christmas tree reconstructed directly from the
 *   user's uploaded pink-tree.png (649x841 RGBA) via file://-safe scripts/tree3d-asset.js:
 *     * Mesh A: Sculpted 3D relief crown (96x128 grid) with seamless 360° wrap + front artwork,
 *       emissive sparkle/garland preservation, directional key-lighting & rising illumination wave.
 *     * Mesh B: 3D carved wooden trunk cylinder (32x18) textured from painted bark rows.
 *     * Mesh C: 18 curved grazing-faded feathery pine-fringe fins + front cutout silhouette shell.
 *     * Mesh D: 3D sculpted plump pink heart topper atop the spire.
 * - Twin 180°-offset glowing scalloped stardust-lace garlands & ~340 3D twinkling stardust points
 *   rendered inside the same WebGL Z-buffer with premultiplied source-over blending for crisp
 *   per-pixel occlusion and zero additive white washout, converging in a figure-8 spiral into
 *   the topper starburst flare.
 * - Camera pulls back from close-up (2.38 -> 1.00, pitch 0.14 -> 0.00, persp 1.0 -> 0.0) while
 *   completing 2.0 full revolutions (4π) to align sub-pixel-exact with #pink-tree-img
 *   (object-fit: contain) as the snowy village, 5 pastel gift boxes & 2 greeting cards appear.
 * - Includes a graceful 2D-canvas textured-slice fallback if WebGL is unavailable.
 * - Top heart spins 360deg + hops every 3s with pink glitter burst.
 * - Santa's sleigh sprite (Image 4) flies left-to-right every 12s with fine glitter trail.
 * - 5 interactive 3D pastel gift boxes (Image 1 layout, no lanterns) loading pictures/gift1..5.
 * - 2 hanging greeting cards (strictly text-only Vietnamese letters).
 */
(() => {
  const TOP_HEART_INTERVAL_MS = 3000;
  const SANTA_INTERVAL_MS = 12000;
  const SANTA_FLIGHT_MS = 6400;

  // Image-based volumetric 3D WebGL bottle-brush tree + twin glowing pastel-pink snowflake trails
  const GARLAND_CLIMB_MS = 4050;
  const GARLAND_END_MS = 4580;
  const FLARE_START_MS = 3980;
  const FLARE_END_MS = 4820;
  const PERSP_EASE_START_MS = 4600;
  const PULLBACK_END_MS = 5450;
  const SPIN_MS = 5450;
  const SETTLE_START_MS = 4850;
  const XFADE_START_MS = 5320;
  const XFADE_END_MS = 6100;
  const VILLAGE_REVEAL_MS = 5320;
  const INTRO_TOTAL_MS = 6200;

  const CAM_DIST = 2.38;
  const DEFAULT_STAR_TOP_Y = 1.0567;
  function getStarTopY() {
    return window.PINK_TREE_3D_ASSET && window.PINK_TREE_3D_ASSET.starTopY
      ? window.PINK_TREE_3D_ASSET.starTopY
      : DEFAULT_STAR_TOP_Y;
  }

  const PICTURE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

  // Strictly text-only Vietnamese letters (no stickers, no emojis, no decorative icons)
  const GREETING_CARDS = {
    1: {
      heading: 'Mùa Giáng Sinh Thứ 4',
      paragraphs: [
        'Hí,',
        'Vậy là chúng mình đã cùng nhau đi qua bốn mùa Giáng Sinh rồi. Nhìn lại từng mùa đông đã qua, điều ấm áp nhất với anh vẫn luôn là có em ở bên, cùng chia sẻ những khoảnh khắc bình yên nhất giữa tiết trời se lạnh (chắc dị).',
        'Chúc em một mùa Giáng Sinh thật an lành, ngọt ngào và trọn vẹn yêu thương. Mong rằng nhiều mùa Giáng Sinh nữa về sau, chúng mình vẫn sẽ cùng nhau đón những đêm đông ấm áp như thế này.',
      ],
      signature: 'Thương Mon thật nhiều hehe',
    },
    2: {
      heading: 'Thư Mời Tối 24 Tháng 12',
      paragraphs: [
        'Mon ơi,',
        'Tối ngày 24 tháng 12 này, cho anh được hẹn em một buổi tối nhé.',
        'Chúng mình sẽ cùng nhau dạo phố, ăn một bữa tối thật ngon và lưu lại những kỷ niệm đẹp cho mùa Giáng Sinh thứ tư của hai đứa.',
        'Tối 24/12 này, em đi chơi Giáng Sinh cùng anh nhé.',
      ],
      signature: 'Hẹn gặp em vào tối 24/12',
    },
  };

  // Cohesive pastel blush, pearl-cream & champagne-gold modal palettes matching Image 1
  const GIFT_THEMES = {
    1: { hi: '#fae0e5', box: '#f2bfc6', lo: '#d69da6', lidHi: '#ffecef', lid: '#f6cdd4', ribHi: '#efbec8', rib: '#c48390' },
    2: { hi: '#fff0ec', box: '#f0cbc5', lo: '#d4aaa3', lidHi: '#fff5f2', lid: '#f6d6d0', ribHi: '#edbec6', rib: '#bf808a' },
    3: { hi: '#fff4f0', box: '#f8ddd6', lo: '#dbb8af', lidHi: '#fff9f7', lid: '#f7e1da', ribHi: '#eab4be', rib: '#c27e8a' },
    4: { hi: '#f9d5dc', box: '#eab5bf', lo: '#cb929e', lidHi: '#ffe6eb', lid: '#f3c6cf', ribHi: '#f0bcc7', rib: '#bf7e8d' },
    5: { hi: '#fce4e2', box: '#f2c3c0', lo: '#d6a09d', lidHi: '#ffecea', lid: '#f7d2cf', ribHi: '#f5dcad', rib: '#c49658' },
  };

  const snowFlakes = [];
  const glitterParticles = [];
  const miniSnowParticles = [];

  let canvas = null;
  let ctx = null;
  let tree3dCanvas = null;
  let tree3d = null;
  let fallbackFrontImg = null;
  let sprites = null;

  let santaActive = false;
  let santaStartTs = 0;
  let introActive = false;
  let introStartTs = 0;
  let heartIgnited = false;
  let ambientStarted = false;
  let heartRestOffsetPx = null;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function decodeBase64Bytes(b64) {
    const bin = window.atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  function sampleProfile(arr, v) {
    const n = arr.length;
    const f = clamp(v, 0, 1) * (n - 1);
    const i0 = Math.floor(f);
    const i1 = Math.min(n - 1, i0 + 1);
    const t = f - i0;
    return arr[i0] + (arr[i1] - arr[i0]) * t;
  }

  function sampleRelief(asset, reliefBytes, u, v) {
    const rw = asset.reliefW;
    const rh = asset.reliefH;
    const uf = (((u % 1) + 1) % 1) * rw;
    const vf = clamp(v, 0, 1) * (rh - 1);
    const x0 = Math.floor(uf) % rw;
    const x1 = (x0 + 1) % rw;
    const y0 = Math.floor(vf);
    const y1 = Math.min(rh - 1, y0 + 1);
    const tx = uf - Math.floor(uf);
    const ty = vf - y0;
    const q00 = reliefBytes[y0 * rw + x0];
    const q10 = reliefBytes[y0 * rw + x1];
    const q01 = reliefBytes[y1 * rw + x0];
    const q11 = reliefBytes[y1 * rw + x1];
    const q0 = q00 + (q10 - q00) * tx;
    const q1 = q01 + (q11 - q01) * tx;
    const q = (q0 + (q1 - q0) * ty) / 255;
    return asset.reliefMin + q * asset.reliefSpan;
  }

  // Exact resting image box of #pink-tree-img (object-fit: contain inside .pink-tree-wrapper: top 8.5%, bottom 5.5%)
  function getTreeImageMetrics() {
    const asset = window.PINK_TREE_3D_ASSET;
    const assemblyEl = document.getElementById('tree-assembly');
    const imgW0 = asset ? asset.width : 732;
    const imgH0 = asset ? asset.height : 882;
    const aspect = imgW0 / imgH0;

    if (!assemblyEl) {
      const fallbackH = window.innerHeight * 0.62;
      return {
        imgCx: window.innerWidth * 0.5,
        imgCy: window.innerHeight * 0.52,
        imgW: fallbackH * aspect,
        imgH: fallbackH,
        aspect,
      };
    }

    const ar = assemblyEl.getBoundingClientRect();
    const wrapCx = ar.left + ar.width * 0.5;
    const wrapTop = ar.top + ar.height * 0.085;
    const wrapW = ar.width * 0.96;
    const wrapH = ar.height * 0.86;
    const fitScale = Math.min(wrapW / imgW0, wrapH / imgH0);
    const imgW = imgW0 * fitScale;
    const imgH = imgH0 * fitScale;
    const imgCy = wrapTop + wrapH * 0.5;

    return { imgCx: wrapCx, imgCy, imgW, imgH, aspect, ar };
  }

  function getIntroCameraState(elapsed) {
    let camScale;
    let focusH;
    let pitch;
    if (elapsed < GARLAND_CLIMB_MS) {
      const e = easeInOutCubic(elapsed / GARLAND_CLIMB_MS);
      camScale = 2.32 - 0.86 * e;
      focusH = 0.23 + 0.44 * e;
      pitch = 0.14;
    } else if (elapsed < PULLBACK_END_MS) {
      const e = easeInOutCubic((elapsed - GARLAND_CLIMB_MS) / (PULLBACK_END_MS - GARLAND_CLIMB_MS));
      camScale = 1.46 - 0.46 * e;
      focusH = 0.67 - 0.17 * e;
      pitch = 0.14 * (1 - e);
    } else {
      camScale = 1.0;
      focusH = 0.5;
      pitch = 0.0;
    }

    const perspAmt =
      elapsed < PERSP_EASE_START_MS
        ? 1.0
        : 1.0 - easeInOutCubic(clamp((elapsed - PERSP_EASE_START_MS) / (PULLBACK_END_MS - PERSP_EASE_START_MS), 0, 1));

    const spinP = clamp(elapsed / SPIN_MS, 0, 1);
    const treeSpin = (1 - Math.pow(1 - spinP, 2.55)) * (Math.PI * 2 * 2.0); // exactly 4π = 2 full revolutions

    const settleBlend =
      elapsed < SETTLE_START_MS
        ? 0.0
        : easeInOutCubic(clamp((elapsed - SETTLE_START_MS) / (PULLBACK_END_MS - SETTLE_START_MS), 0, 1));

    const climbP = clamp(elapsed / GARLAND_CLIMB_MS, 0, 1);
    const starTopY = getStarTopY();
    const garlandHeadH = -0.04 + easeInOutCubic(climbP) * (starTopY + 0.04);
    const absorbP =
      elapsed > GARLAND_CLIMB_MS
        ? clamp((elapsed - GARLAND_CLIMB_MS) / (GARLAND_END_MS - GARLAND_CLIMB_MS), 0, 1)
        : 0;

    return {
      camScale,
      focusH,
      pitch,
      cosP: Math.cos(pitch),
      sinP: Math.sin(pitch),
      perspAmt,
      treeSpin,
      settleBlend,
      climbP,
      garlandHeadH,
      absorbP,
    };
  }

  function projectWorldPoint(wx, wy, wz, metrics, cam) {
    const dy = wy - cam.focusH;
    const yCam = dy * cam.cosP - wz * cam.sinP;
    const zCam = dy * cam.sinP + wz * cam.cosP;
    const wClip = CAM_DIST - zCam * cam.perspAmt;
    const invW = CAM_DIST / wClip;
    return {
      sx: metrics.imgCx + wx * metrics.imgH * cam.camScale * invW,
      sy: metrics.imgCy - yCam * metrics.imgH * cam.camScale * invW,
      z: zCam,
      invW,
    };
  }

  // --- Small Offscreen Radial Glow Sprite for Topper Flare ---
  function makeGlowSprite(size, stops) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const half = size / 2;
    const grad = g.createRadialGradient(half, half, 0, half, half, half);
    stops.forEach(([pos, color]) => grad.addColorStop(pos, color));
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function initIntroSprites() {
    if (sprites) return;
    sprites = {
      starFlare: makeGlowSprite(112, [
        [0, 'rgba(255, 246, 251, 0.92)'],
        [0.28, 'rgba(255, 182, 216, 0.52)'],
        [0.62, 'rgba(255, 140, 190, 0.16)'],
        [1, 'rgba(255, 130, 184, 0)'],
      ]),
    };
  }

  // --- WebGL Shader & Buffer Helpers ---
  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('WebGL shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('WebGL link error:', gl.getProgramInfoLog(prog));
      gl.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  function loadGLTexture(gl, dataUrl, wrapS, isRGBA) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    // 1x1 rosy-pine fallback pixel until WebP data URL decodes (almost instant)
    const fallback = new Uint8Array(isRGBA ? [220, 158, 174, 0] : [188, 122, 138, 255]);
    gl.texImage2D(gl.TEXTURE_2D, 0, isRGBA ? gl.RGBA : gl.RGB, 1, 1, 0, isRGBA ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, fallback);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const img = new Image();
    const state = { tex, ready: false };
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, isRGBA ? gl.RGBA : gl.RGB, isRGBA ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      state.ready = true;
    };
    img.src = dataUrl;
    return state;
  }

  function makeStaticBuffer(gl, target, typedArray) {
    const buf = gl.createBuffer();
    gl.bindBuffer(target, buf);
    gl.bufferData(target, typedArray, gl.STATIC_DRAW);
    return buf;
  }

  // --- Shared Vertex Projection Snippet ---
  const GLSL_PROJECT = `
    uniform vec2 uViewport;
    uniform float uImgCx;
    uniform float uImgCy;
    uniform float uImgH;
    uniform float uCamScale;
    uniform float uFocusH;
    uniform float uCosP;
    uniform float uSinP;
    uniform float uPerspAmt;
    uniform float uCamDist;

    vec4 projectWorld(vec3 wp, out float zCamOut) {
      float dy = wp.y - uFocusH;
      float yCam = dy * uCosP - wp.z * uSinP;
      float zCam = dy * uSinP + wp.z * uCosP;
      zCamOut = zCam;
      float wClip = uCamDist - zCam * uPerspAmt;
      float sx = uImgCx + (wp.x * uImgH * uCamScale * uCamDist) / wClip;
      float sy = uImgCy - (yCam * uImgH * uCamScale * uCamDist) / wClip;
      float ndcX = (sx / uViewport.x) * 2.0 - 1.0;
      float ndcY = 1.0 - (sy / uViewport.y) * 2.0;
      return vec4(ndcX * wClip, ndcY * wClip, (-zCam / 1.25) * wClip, wClip);
    }
  `;

  // --- Deterministic seeded PRNG for consistent lush 3D boughs & fairy lights ---
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // --- Mesh 1A: Carved Bark Trunk Cylinder (28 x 22, v in [0.16, 0.998]) ---
  function buildTrunkGeometry(asset) {
    const cols = 28;
    const rows = 22;
    const vStart = 0.16;
    const vEnd = 0.998;
    const baseR = asset.trunkR * asset.aspect * 1.04;
    const stride = cols + 1;
    const verts = []; // x, y, z, nx, ny, nz, u, v
    const indices = [];

    for (let r = 0; r <= rows; r += 1) {
      const t = r / rows;
      const v = vStart + t * (vEnd - vStart);
      const y = 1.0 - v;
      // Taper gently upward inside crown, subtle root flare below crownEndV
      const rad = v < asset.crownEndV
        ? baseR * (0.28 + 0.72 * Math.pow((v - vStart) / (asset.crownEndV - vStart), 0.85))
        : baseR * (0.94 + Math.pow((v - asset.crownEndV) / (vEnd - asset.crownEndV), 1.6) * 0.22);
      // Map all bark rows into coreWrapUrl bark band [crownEndV+0.005 .. 0.995]
      const vTex = asset.crownEndV + 0.005 + (t * 0.95) * (0.992 - asset.crownEndV);
      for (let c = 0; c <= cols; c += 1) {
        const u = c / cols;
        const theta = (u - 0.5) * Math.PI * 2;
        const sx = Math.sin(theta);
        const cz = Math.cos(theta);
        verts.push(sx * rad, y, cz * rad, sx, 0, cz, u, vTex);
      }
    }
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const a = r * stride + c;
        const b = a + 1;
        const d = (r + 1) * stride + c;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }
    return { vertices: new Float32Array(verts), indices: new Uint16Array(indices) };
  }

  // --- Mesh 1B: Recessed Shadowed Fluted Inner Foliage Core (48 x 56) ---
  function buildInnerCoreGeometry(asset) {
    const cols = 48;
    const rows = 56;
    const vStart = 0.04;
    const vEnd = asset.crownEndV - 0.004;
    const aspect = asset.aspect;
    const stride = cols + 1;
    const verts = []; // x, y, z, nx, ny, nz, u, v
    const indices = [];

    for (let r = 0; r <= rows; r += 1) {
      const t = r / rows;
      const v = vStart + t * (vEnd - vStart);
      const y = 1.0 - v;
      const outerR = sampleProfile(asset.profileR, v) * aspect;
      // Recess inward to 0.52..0.60 so outer 40-48% of radius is REAL protruding 3D branches & ornaments!
      const tierWave = 0.5 + 0.5 * Math.sin(v * Math.PI * 16.0);
      const coreScale = (0.50 + 0.08 * tierWave) * (v > 0.88 ? 1.0 - smoothstep(0.88, vEnd, v) * 0.58 : 1.0);
      const vTex = clamp(t * (asset.crownEndV - 0.015), 0.004, asset.crownEndV - 0.012);

      for (let c = 0; c <= cols; c += 1) {
        const u = c / cols;
        const theta = (u - 0.5) * Math.PI * 2;
        const flute = 0.90 + 0.12 * Math.cos(theta * 9.0 + v * 14.0);
        const rad = Math.max(0.006, outerR * coreScale * flute);
        const sx = Math.sin(theta);
        const cz = Math.cos(theta);
        verts.push(sx * rad, y, cz * rad, sx * 0.94, 0.34, cz * 0.94, u, vTex);
      }
    }
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const a = r * stride + c;
        const b = a + 1;
        const d = (r + 1) * stride + c;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }
    return { vertices: new Float32Array(verts), indices: new Uint16Array(indices) };
  }

  // --- Mesh 2: ~204 True 3D Multi-Wing Bottle-Brush Pine Boughs (17 staggered tiers) ---
  // Each bough has 3 intersecting curved 3D textured planes (upper canopy fan + ±44° V-rib wings)
  function buildBoughsGeometry(asset) {
    const rng = makeRng(20261225);
    const aspect = asset.aspect;
    const tiers = 17;
    const segLen = 4; // 5 rows along branch length
    const segWid = 2; // 3 cols across branch width
    const verts = []; // x, y, z, nx, ny, nz, u, v, ao
    const indices = [];
    let baseIdx = 0;

    // 2x2 atlas sub-rects with 1.5% inset to prevent bleeding between quadrants
    const Q_LOW = [0.008, 0.008, 0.492, 0.492];   // top-left: wide snow-frosted lower bough
    const Q_MID = [0.508, 0.008, 0.992, 0.492];   // top-right: dense blush-pink mid bough
    const Q_TOP = [0.008, 0.508, 0.492, 0.992];   // bottom-left: tapered upper bough

    function addBranchPlane(yaw, yBase, rStart, bLen, bHalfW, pitchRad, droopAmt, rollRad, archAmt, uvRect) {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      // Forward radial vector & horizontal side vector
      const fx = sy;
      const fz = cy;
      const rx = cy;
      const rz = -sy;
      const cr = Math.cos(rollRad);
      const sr = Math.sin(rollRad);
      const stride = segWid + 1;

      for (let il = 0; il <= segLen; il += 1) {
        const tl = il / segLen; // 0 (trunk) -> 1 (outer tip)
        // Curved parabolic branch droop/sweep
        const dist = rStart + tl * bLen;
        const dy = Math.sin(pitchRad) * (tl * bLen) - droopAmt * tl * tl;
        const cx = fx * dist;
        const cyP = yBase + dy;
        const cz = fz * dist;

        // Tangent along branch spine for realistic normal
        const slopeY = Math.sin(pitchRad) - 2.0 * droopAmt * tl / Math.max(0.02, bLen);
        const upX = -fx * slopeY * 0.55;
        const upY = 1.0;
        const upZ = -fz * slopeY * 0.55;
        const uLen = Math.hypot(upX, upY, upZ) || 1;
        const uxN = upX / uLen;
        const uyN = upY / uLen;
        const uzN = upZ / uLen;

        // Tilted wing normal & width axis
        const wAx = rx * cr + uxN * sr;
        const wAy = uyN * sr;
        const wAz = rz * cr + uzN * sr;

        const nAx = uxN * cr - rx * sr;
        const nAy = uyN * cr;
        const nAz = uzN * cr - rz * sr;

        // Sprite UV v: bottom of tile = stem base (tl=0), top of tile = feathery tip (tl=1)
        const vTex = lerp(uvRect[3], uvRect[1], tl);

        for (let iw = 0; iw <= segWid; iw += 1) {
          const tw = (iw / segWid) * 2.0 - 1.0; // -1 .. +1
          const wOff = tw * bHalfW;
          const arch = (1.0 - tw * tw) * archAmt;
          const px = cx + wAx * wOff + nAx * arch;
          const py = cyP + wAy * wOff + nAy * arch;
          const pz = cz + wAz * wOff + nAz * arch;

          const uTex = lerp(uvRect[0], uvRect[2], iw / segWid);
          // Blend soft side/top normal + subtle outward radial puff
          let nx = nAx + wAx * tw * 0.25 + fx * 0.18;
          let ny = nAy + wAy * tw * 0.25 + 0.18;
          let nz = nAz + wAz * tw * 0.25 + fz * 0.18;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen;
          ny /= nLen;
          nz /= nLen;

          // Radial AO: shadowed deep near trunk (0.48), crisp & snow-lit at tips (1.04)
          const ao = lerp(0.50, 1.04, Math.pow(tl, 0.72));
          verts.push(px, py, pz, nx, ny, nz, uTex, vTex, ao);
        }
      }

      for (let il = 0; il < segLen; il += 1) {
        for (let iw = 0; iw < segWid; iw += 1) {
          const a = baseIdx + il * stride + iw;
          const b = a + 1;
          const d = baseIdx + (il + 1) * stride + iw;
          const e = d + 1;
          indices.push(a, d, b, b, d, e);
        }
      }
      baseIdx += (segLen + 1) * stride;
    }

    // 17 staggered lush bottle-brush tiers from spire (v=0.024) down to skirt (v=0.912)
    for (let ti = 0; ti < tiers; ti += 1) {
      const vt = ti / (tiers - 1);
      const v = 0.024 + vt * 0.888;
      const outerR = Math.max(0.055, sampleProfile(asset.profileR, v) * aspect);
      const count = Math.round(lerp(6, 17, Math.pow(vt, 0.88)));
      const yawOffset = ti * 0.618 * Math.PI * 2;
      const uvRect = vt < 0.28 ? Q_TOP : vt < 0.62 ? Q_MID : Q_LOW;
      // Upper tiers sweep upward (+28°), lower tiers droop gently (-8°)
      const pitchBase = lerp(0.50, -0.14, Math.pow(vt, 0.75));

      for (let bi = 0; bi < count; bi += 1) {
        const yaw = yawOffset + (bi / count) * Math.PI * 2 + (rng() - 0.5) * 0.24;
        const vJit = v + (rng() - 0.5) * 0.018;
        const yBase = 1.0 - clamp(vJit, 0.015, 0.922);
        const rStart = outerR * lerp(0.08, 0.24, vt);
        const rEnd = outerR * (0.94 + rng() * 0.14);
        const bLen = Math.max(0.055, rEnd - rStart);
        const bHalfW = bLen * lerp(0.56, 0.44, vt) * (0.92 + rng() * 0.18);
        const pitch = pitchBase + (rng() - 0.5) * 0.14;
        const droop = lerp(0.008, 0.055, vt) * (0.8 + rng() * 0.4);
        const arch = bHalfW * 0.24;

        // 1) Convex upper horizontal canopy fan
        addBranchPlane(yaw, yBase, rStart, bLen, bHalfW, pitch, droop, 0.0, arch, uvRect);
        // 2) Left & right ±44° angled V-rib wings for rich 3D bottle-brush thickness from ALL angles!
        addBranchPlane(yaw, yBase, rStart, bLen * 0.95, bHalfW * 0.80, pitch, droop * 1.05, 0.76, arch * 0.4, uvRect);
        addBranchPlane(yaw, yBase, rStart, bLen * 0.95, bHalfW * 0.80, pitch, droop * 1.05, -0.76, arch * 0.4, uvRect);
      }
    }

    // Add 6 upright crown spire tufts around the top peak right under the 3D crystal star
    for (let si = 0; si < 6; si += 1) {
      const yaw = (si / 6) * Math.PI * 2 + 0.25;
      addBranchPlane(yaw, 0.935, 0.004, 0.082, 0.038, 1.02, 0.006, 0.0, 0.008, Q_TOP);
      addBranchPlane(yaw, 0.935, 0.004, 0.074, 0.030, 1.02, 0.006, 0.82, 0.004, Q_TOP);
    }

    return { vertices: new Float32Array(verts), indices: new Uint16Array(indices) };
  }

  // --- Mesh 3A: ~77 True 3D Sculpted Ornaments (Baubles, Striped Onions, Twisted Gold Finials, Pinecones, Mini Gifts) ---
  function buildOrnamentsGeometry(asset) {
    const aspect = asset.aspect;
    const verts = []; // x, y, z, nx, ny, nz, u, v, ornType, finishStyle
    const indices = [];
    let baseIdx = 0;

    function pushVert(x, y, z, nx, ny, nz, u, v, typeId, styleId) {
      const nLen = Math.hypot(nx, ny, nz) || 1;
      verts.push(x, y, z, nx / nLen, ny / nLen, nz / nLen, u, v, typeId, styleId);
    }

    function addGoldCap(cx, cy, cz, capR, capH) {
      const segs = 8;
      const start = baseIdx;
      for (let i = 0; i <= segs; i += 1) {
        const ang = (i / segs) * Math.PI * 2;
        const dx = Math.cos(ang);
        const dz = Math.sin(ang);
        pushVert(cx + dx * capR, cy, cz + dz * capR, dx, 0.15, dz, i / segs, 0, 10, 3);
        pushVert(cx + dx * capR * 0.88, cy + capH, cz + dz * capR * 0.88, dx, 0.35, dz, i / segs, 1, 10, 3);
      }
      for (let i = 0; i < segs; i += 1) {
        const a = start + i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      baseIdx += (segs + 1) * 2;
    }

    function addSphereLike(cx, cy, cz, rx, ry, segU, segV, typeId, styleId, shapeMode, rotRad) {
      const start = baseIdx;
      const cr = Math.cos(rotRad);
      const sr = Math.sin(rotRad);
      const stride = segU + 1;

      function shapePt(phi, theta) {
        // phi: 0 (top) -> pi (bottom)
        const sPhi = Math.sin(phi);
        const cPhi = Math.cos(phi);
        let rScale = sPhi;
        let yVal = cPhi;
        if (shapeMode === 1) {
          // Onion teardrop finial (Image 1 upper-left striped finial)
          const t = phi / Math.PI;
          const taper = t < 0.5 ? Math.pow(t / 0.5, 0.72) : Math.pow((1.0 - t) / 0.5, 1.45);
          rScale = taper * 0.96;
          yVal = 1.0 - 2.0 * t;
        } else if (shapeMode === 2) {
          // Twisted helical gold finial spindle
          const t = phi / Math.PI;
          const env = Math.sin(Math.pow(t, 0.78) * Math.PI);
          const twist = 1.0 + 0.18 * Math.cos(6.0 * theta + 10.5 * t);
          rScale = env * twist;
          yVal = 1.0 - 2.0 * t;
        } else if (shapeMode === 3) {
          // Snow-frosted pinecone ovoid with gentle scale bumps
          const t = phi / Math.PI;
          const bump = 1.0 + 0.10 * Math.sin(theta * 7.0 + t * 18.0) * Math.sin(t * 22.0);
          rScale = sPhi * (0.86 + 0.20 * t) * bump;
          yVal = cPhi;
        }
        const lx = rScale * Math.sin(theta) * rx;
        const ly = yVal * ry;
        const lz = rScale * Math.cos(theta) * rx;
        // Apply gentle roll tilt (in X-Y plane around Z)
        return [lx * cr - ly * sr, lx * sr + ly * cr, lz];
      }

      for (let iv = 0; iv <= segV; iv += 1) {
        const phi = (iv / segV) * Math.PI;
        const dPhi = 0.04;
        for (let iu = 0; iu <= segU; iu += 1) {
          const theta = (iu / segU) * Math.PI * 2;
          const p = shapePt(phi, theta);
          // Finite-difference normal captures twisted finial flutes & pinecone ridges!
          const pT = shapePt(phi, theta + 0.05);
          const pP = shapePt(Math.min(Math.PI - 0.001, phi + dPhi), theta);
          const tx = pT[0] - p[0], ty = pT[1] - p[1], tz = pT[2] - p[2];
          const px_ = pP[0] - p[0], py_ = pP[1] - p[1], pz_ = pP[2] - p[2];
          let nx = ty * pz_ - tz * py_;
          let ny = tz * px_ - tx * pz_;
          let nz = tx * py_ - ty * px_;
          if (iv === 0) { nx = -sr; ny = cr; nz = 0; }
          if (iv === segV) { nx = sr; ny = -cr; nz = 0; }
          pushVert(cx + p[0], cy + p[1], cz + p[2], nx, ny, nz, iu / segU, iv / segV, typeId, styleId);
        }
      }
      for (let iv = 0; iv < segV; iv += 1) {
        for (let iu = 0; iu < segU; iu += 1) {
          const a = start + iv * stride + iu;
          const b = a + 1;
          const d = start + (iv + 1) * stride + iu;
          const e = d + 1;
          indices.push(a, d, b, b, d, e);
        }
      }
      baseIdx += (segV + 1) * stride;
    }

    function addMiniGift(cx, cy, cz, yaw, halfSz, styleId) {
      const cyw = Math.cos(yaw);
      const syw = Math.sin(yaw);
      const faces = [
        // Front (+Z), Back (-Z), Right (+X), Left (-X), Top (+Y), Bottom (-Y)
        [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]],
        [[0, 0, -1], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]],
        [[1, 0, 0], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]]],
        [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]],
        [[0, 1, 0], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]],
        [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]],
      ];
      for (const [n, corners] of faces) {
        const start = baseIdx;
        const rnx = n[0] * cyw + n[2] * syw;
        const rnz = -n[0] * syw + n[2] * cyw;
        const uvs = [[0, 0], [1, 0], [1, 1], [0, 1]];
        for (let k = 0; k < 4; k += 1) {
          const lx = corners[k][0] * halfSz;
          const ly = corners[k][1] * halfSz * 0.92;
          const lz = corners[k][2] * halfSz * 0.92;
          const wx = cx + lx * cyw + lz * syw;
          const wy = cy + ly;
          const wz = cz - lx * syw + lz * cyw;
          pushVert(wx, wy, wz, rnx, n[1], rnz, uvs[k][0], uvs[k][1], 4, styleId);
        }
        indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
        baseIdx += 4;
      }
    }

    const list = asset.ornaments || [];
    for (let i = 0; i < list.length; i += 1) {
      const o = list[i];
      if (o.kind === 'envelope') continue;
      const rowR = Math.max(0.04, sampleProfile(asset.profileR, o.v) * aspect);
      const rad = rowR * o.radFrac;
      const cx = Math.sin(o.theta) * rad;
      const cy = 1.0 - o.v;
      const cz = Math.cos(o.theta) * rad;
      const rotRad = (o.rot || 0) * Math.PI / 180;

      if (o.kind === 'bauble') {
        const r = o.size * 0.50;
        addSphereLike(cx, cy, cz, r, r, 12, 8, 0, o.style, 0, 0);
        addGoldCap(cx, cy + r * 0.86, cz, r * 0.28, r * 0.30);
      } else if (o.kind === 'onion') {
        const ry = o.size * 0.50;
        const rx = ry * 0.50;
        addSphereLike(cx, cy, cz, rx, ry, 12, 10, 0, o.style, 1, 0);
        addGoldCap(cx, cy + ry * 0.88, cz, rx * 0.28, ry * 0.16);
      } else if (o.kind === 'finial') {
        const ry = o.size * 0.52;
        const rx = ry * 0.32;
        addSphereLike(cx, cy, cz, rx, ry, 12, 12, 1, 3, 2, 0);
        addGoldCap(cx, cy + ry * 0.88, cz, rx * 0.32, ry * 0.16);
      } else if (o.kind === 'pinecone') {
        const ry = o.size * 0.50;
        const rx = ry * 0.72;
        addSphereLike(cx, cy, cz, rx, ry, 10, 8, 2, 0, 3, rotRad);
      } else if (o.kind === 'gift') {
        addMiniGift(cx, cy, cz, o.theta, o.size * 0.48, o.style);
      }
    }

    return { vertices: new Float32Array(verts), indices: new Uint16Array(indices) };
  }

  // --- Mesh 3B: Real Image-1 Cream Satin-Bow 3D Envelopes (Quadrant (1,1) of sprigAtlasUrl) ---
  function buildEnvelopeOrnamentsGeometry(asset) {
    const aspect = asset.aspect;
    const verts = []; // x, y, z, nx, ny, nz, u, v, frontFace
    const indices = [];
    let baseIdx = 0;
    const u0 = 0.518, v0 = 0.528, u1 = 0.982, v1 = 0.972;

    const list = (asset.ornaments || []).filter((o) => o.kind === 'envelope');
    for (const o of list) {
      const rowR = Math.max(0.05, sampleProfile(asset.profileR, o.v) * aspect);
      const rad = rowR * o.radFrac;
      const cx = Math.sin(o.theta) * rad;
      const cy = 1.0 - o.v;
      const cz = Math.cos(o.theta) * rad;
      const yaw = o.theta;
      const rot = (o.rot || 0) * Math.PI / 180;
      const hw = o.size * 0.50;
      const hh = hw * 0.62;

      const cyw = Math.cos(yaw), syw = Math.sin(yaw);
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const cols = 3;
      const rows = 2;

      for (const faceSign of [1, -1]) {
        const start = baseIdx;
        const zOff = faceSign * 0.004;
        for (let r = 0; r <= rows; r += 1) {
          const tv = r / rows;
          const ly0 = (0.5 - tv) * hh * 2.0;
          for (let c = 0; c <= cols; c += 1) {
            const tu = c / cols;
            const lx0 = (tu - 0.5) * hw * 2.0;
            // Subtle curved card pillowing
            const curl = (1.0 - Math.pow((tu - 0.5) * 2.0, 2)) * 0.006 * faceSign;
            const rx = lx0 * cr - ly0 * sr;
            const ry = lx0 * sr + ly0 * cr;
            const lz = zOff + curl;
            const wx = cx + rx * cyw + lz * syw;
            const wy = cy + ry;
            const wz = cz - rx * syw + lz * cyw;
            const nx = syw * faceSign;
            const nz = cyw * faceSign;
            const u = faceSign > 0 ? lerp(u0, u1, tu) : lerp(u1, u0, tu);
            const v = lerp(v0, v1, tv);
            verts.push(wx, wy, wz, nx, 0.05, nz, u, v, faceSign > 0 ? 1.0 : 0.0);
          }
        }
        const stride = cols + 1;
        for (let r = 0; r < rows; r += 1) {
          for (let c = 0; c < cols; c += 1) {
            const a = start + r * stride + c;
            const b = a + 1;
            const d = start + (r + 1) * stride + c;
            const e = d + 1;
            indices.push(a, d, b, b, d, e);
          }
        }
        baseIdx += (rows + 1) * stride;
      }
    }

    return { vertices: new Float32Array(verts), indices: new Uint16Array(indices) };
  }

  // --- Mesh 4: 3D Weaving Fairy-Light Wire & ~155 Warm Golden Micro-Bulbs ---
  function buildFairyLightsGeometry(asset) {
    const rng = makeRng(20261224);
    const aspect = asset.aspect;
    const wireVerts = []; // x, y, z
    const wireSegs = 320;
    const turns = 7.6;

    function fairyPt(t) {
      const v = 0.06 + t * 0.84;
      const y = 1.0 - v + Math.sin(t * 42.0) * 0.008;
      const ang = t * Math.PI * 2 * turns;
      const outerR = Math.max(0.03, sampleProfile(asset.profileR, v) * aspect);
      const r = outerR * (0.91 + 0.08 * Math.sin(t * 27.0));
      return [Math.sin(ang) * r, y, Math.cos(ang) * r];
    }

    for (let i = 0; i <= wireSegs; i += 1) {
      const p = fairyPt(i / wireSegs);
      wireVerts.push(p[0], p[1], p[2]);
    }

    const bulbCount = 155;
    const bulbVerts = []; // x, y, z, size, phase
    for (let i = 0; i < bulbCount; i += 1) {
      const t = clamp(i / (bulbCount - 1) + (rng() - 0.5) * 0.004, 0.0, 1.0);
      const p = fairyPt(t);
      const sz = 5.4 + rng() * 5.0;
      bulbVerts.push(p[0], p[1], p[2], sz, rng() * Math.PI * 2);
    }

    return {
      wire: new Float32Array(wireVerts),
      wireCount: wireSegs + 1,
      bulbs: new Float32Array(bulbVerts),
      bulbCount,
    };
  }

  // --- Mesh 5: True 3D Faceted Pink-Crystal 5-Point Star Topper (Image 1) ---
  function buildStarTopperGeometry() {
    const outerR = 0.072;
    const innerR = 0.029;
    const depth = 0.024;
    const verts = []; // x, y, z, nx, ny, nz, facetId
    const indices = [];
    let idx = 0;

    // 10 perimeter points clockwise starting at top (12 o'clock)
    const ring = [];
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const ang = (i / 10) * Math.PI * 2;
      ring.push([Math.sin(ang) * r, Math.cos(ang) * r, 0]);
    }

    function addTri(a, b, c, facetId) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen;
      ny /= nLen;
      nz /= nLen;
      verts.push(a[0], a[1], a[2], nx, ny, nz, facetId);
      verts.push(b[0], b[1], b[2], nx, ny, nz, facetId);
      verts.push(c[0], c[1], c[2], nx, ny, nz, facetId);
      indices.push(idx, idx + 1, idx + 2);
      idx += 3;
    }

    const frontCenter = [0, 0, depth];
    const backCenter = [0, 0, -depth];
    for (let i = 0; i < 10; i += 1) {
      const p0 = ring[i];
      const p1 = ring[(i + 1) % 10];
      // Front faceted crystal triangles (normals point +Z outward)
      addTri(frontCenter, p1, p0, i % 2 === 0 ? 1.0 : 0.0);
      // Back faceted crystal triangles (normals point -Z outward)
      addTri(backCenter, p0, p1, i % 2 === 0 ? 0.5 : 0.25);
    }

    return { vertices: new Float32Array(verts), indices: new Uint16Array(indices) };
  }

  // --- Mesh 6A: Front Full-Silhouette Cutout Shell (flattens to exact pink-tree.png at settle) ---
  function buildFrontShellGeometry(asset) {
    const cols = 48;
    const rows = 64;
    const aspect = asset.aspect;
    const stride = cols + 1;
    const verts = []; // x, y, zBase, u, v
    const indices = [];

    for (let r = 0; r <= rows; r += 1) {
      const v = r / rows;
      const y = 1.0 - v;
      const rowR = Math.max(0.02, sampleProfile(asset.profileR, v));
      for (let c = 0; c <= cols; c += 1) {
        const u = c / cols;
        const x = (u - 0.5) * aspect;
        const xNorm = clamp((u - 0.5) / rowR, -1, 1);
        const zDepth = rowR * aspect * Math.sqrt(Math.max(0, 1 - xNorm * xNorm)) * 0.22;
        verts.push(x, y, zDepth, u, v);
      }
    }
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const a = r * stride + c;
        const b = a + 1;
        const d = (r + 1) * stride + c;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }
    return { vertices: new Float32Array(verts), indices: new Uint16Array(indices) };
  }

  // --- Twin 180°-Offset Pastel-Pink Glowing Snowflakes + Sparkling Comet Trails ---
  function initSnowTrailBuffers(gl) {
    const segs = 180;
    const strandCount = 2;
    const vertsPerStrand = (segs + 1) * 2;
    const totalVerts = strandCount * vertsPerStrand;
    // x, y, z, u, v, env
    const ribbonData = new Float32Array(totalVerts * 6);
    const ribbonIndices = [];

    for (let s = 0; s < strandCount; s += 1) {
      const base = s * vertsPerStrand;
      for (let i = 0; i < segs; i += 1) {
        const a = base + i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        ribbonIndices.push(a, b, c, b, d, c);
      }
    }

    const rbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, rbo);
    gl.bufferData(gl.ARRAY_BUFFER, ribbonData.byteLength, gl.DYNAMIC_DRAW);
    const ribIbo = makeStaticBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ribbonIndices));

    // 2 leading 3D camera-facing crystalline snowflake quads (8 verts, 12 indices)
    // x, y, z, qx, qy, alpha, spinPhase
    const headData = new Float32Array(2 * 4 * 7);
    const headIndices = new Uint16Array([
      0, 1, 2, 0, 2, 3,
      4, 5, 6, 4, 6, 7,
    ]);
    const hbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, hbo);
    gl.bufferData(gl.ARRAY_BUFFER, headData.byteLength, gl.DYNAMIC_DRAW);
    const hibo = makeStaticBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, headIndices);

    // ~440 head-weighted pastel-pink twinkling sparkles & mini diamond starlets trailing behind
    const starCount = 440;
    const starData = new Float32Array(starCount * 7); // x, y, z, size, alpha, tone, shape
    const starSeeds = [];
    for (let i = 0; i < starCount; i += 1) {
      const u = 1.0 - Math.pow(Math.random(), 1.65); // clustered richly behind the snowflake head
      const rTone = Math.random();
      const tone = rTone < 0.65 ? 0.0 : rTone < 0.87 ? 0.5 : 1.0; // pastel-pink dominant!
      starSeeds.push({
        strand: i % 2,
        u,
        edgeOffset: (Math.random() - 0.5) * 2.0,
        radJitter: (Math.random() - 0.5) * 0.028,
        yJitter: (Math.random() - 0.5) * 0.032,
        phase: Math.random() * Math.PI * 2,
        baseSize: (Math.random() < 0.42 ? 3.8 + Math.random() * 5.2 : 2.0 + Math.random() * 3.4),
        tone,
        shape: Math.random() < 0.52 ? 1.0 : 0.0, // ~half crisp 4-ray diamond starlets, half soft motes
      });
    }
    const sbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, sbo);
    gl.bufferData(gl.ARRAY_BUFFER, starData.byteLength, gl.DYNAMIC_DRAW);

    return {
      segs,
      ribbonData,
      rbo,
      ribIbo,
      ribIndexCount: ribbonIndices.length,
      headData,
      hbo,
      hibo,
      head0: [0, -0.2, 0.3],
      head1: [0, -0.2, -0.3],
      starCount,
      starData,
      starSeeds,
      sbo,
    };
  }

  function updateSnowflakeTrails(gl, lace, asset, cam, ts, treeFade, uploadBuffers) {
    const { segs, ribbonData, headData, starData, starSeeds } = lace;
    const aspect = asset.aspect;
    const totalTurns = 3.2;
    const spanTurns = 1.32;
    const heightSpan = 0.46;
    const starTopY = getStarTopY();
    const headBaseAngle = cam.climbP * Math.PI * 2 * totalTurns;

    function trailPoint(strand, u) {
      const headAngle = headBaseAngle + strand * Math.PI;
      const h = cam.garlandHeadH - (1 - u) * heightSpan * (1 - cam.absorbP * 0.85);
      const ang = headAngle - (1 - u) * Math.PI * 2 * spanTurns * (1 - cam.absorbP * 0.72);
      const v = clamp(1 - h, 0.002, 0.99);
      // Graceful figure-8 convergence directly onto (0, starTopY, 0)
      const pinchStart = starTopY - 0.24;
      const pinch = h >= starTopY
        ? 0.0
        : (h > pinchStart ? Math.max(0.0, 1 - Math.pow((h - pinchStart) / 0.24, 0.88)) : 1.0);
      const baseR = sampleProfile(asset.profileR, v) * aspect;
      const rOrbit = (baseR * 1.08 + 0.036) * pinch;
      return {
        x: Math.sin(ang) * rOrbit,
        y: Math.min(starTopY, h),
        z: Math.cos(ang) * rOrbit,
        ang,
        h,
        pinch,
        env: Math.pow(u, 1.45) * smoothstep(0.0, 0.14, u) * (1 - cam.absorbP),
      };
    }

    // Track exact 3D world positions of the 2 leading snowflakes for dynamic tree illumination
    const pHead0 = trailPoint(0, 1.0);
    const pHead1 = trailPoint(1, 1.0);
    lace.head0[0] = pHead0.x;
    lace.head0[1] = pHead0.y;
    lace.head0[2] = pHead0.z;
    lace.head1[0] = pHead1.x;
    lace.head1[1] = pHead1.y;
    lace.head1[2] = pHead1.z;

    if (!uploadBuffers) return;

    // Camera basis vectors for camera-facing trail cross-section & snowflake quads
    const camFwdX = 0;
    const camFwdY = -cam.sinP;
    const camFwdZ = cam.cosP;
    const camRightX = 1, camRightY = 0, camRightZ = 0;
    const camUpX = 0, camUpY = cam.cosP, camUpZ = -cam.sinP;

    const starTopLim = starTopY + 0.025;
    let off = 0;
    for (let strand = 0; strand < 2; strand += 1) {
      for (let i = 0; i <= segs; i += 1) {
        const u = i / segs;
        const p = trailPoint(strand, u);
        const pPrev = trailPoint(strand, Math.max(0, u - 0.008));
        const pNext = trailPoint(strand, Math.min(1, u + 0.008));

        // 3D curve tangent -> cross with camera forward so comet tail NEVER collapses thin!
        const tx = pNext.x - pPrev.x;
        const ty = pNext.y - pPrev.y;
        const tz = pNext.z - pPrev.z;
        let px = ty * camFwdZ - tz * camFwdY;
        let py = tz * camFwdX - tx * camFwdZ;
        let pz = tx * camFwdY - ty * camFwdX;
        const pLen = Math.hypot(px, py, pz) || 1;
        px /= pLen;
        py /= pLen;
        pz /= pLen;

        const visible = p.h >= -0.05 && p.h <= starTopLim ? 1.0 : 0.0;
        // Sleek comet taper: narrow fine tail -> luminous focused width behind snowflake head
        const halfW = (0.0018 + 0.0138 * Math.pow(u, 1.35)) * (0.48 + 0.52 * p.pinch) * (1 - cam.absorbP * 0.6);

        // Edge v = -1
        ribbonData[off] = p.x - px * halfW;
        ribbonData[off + 1] = p.y - py * halfW;
        ribbonData[off + 2] = p.z - pz * halfW;
        ribbonData[off + 3] = u;
        ribbonData[off + 4] = -1;
        ribbonData[off + 5] = p.env * visible * treeFade;
        off += 6;

        // Edge v = +1
        ribbonData[off] = p.x + px * halfW;
        ribbonData[off + 1] = p.y + py * halfW;
        ribbonData[off + 2] = p.z + pz * halfW;
        ribbonData[off + 3] = u;
        ribbonData[off + 4] = 1;
        ribbonData[off + 5] = p.env * visible * treeFade;
        off += 6;
      }
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, lace.rbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, ribbonData);

    // Update the 2 leading 3D camera-facing pastel-pink crystal snowflakes
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    let hOff = 0;
    const heads = [pHead0, pHead1];
    for (let strand = 0; strand < 2; strand += 1) {
      const hp = heads[strand];
      const visible = hp.h >= -0.05 && hp.h <= starTopLim ? 1.0 : 0.0;
      const headAlpha = visible * (1 - smoothstep(0.0, 0.72, cam.absorbP)) * treeFade;
      const shrink = 1.0 - cam.absorbP * 0.68;
      const halfSz = (0.048 + 0.012 * (1.0 - cam.climbP * 0.3)) * shrink * (0.85 + 0.15 * Math.sin(ts * 0.01 + strand * Math.PI));
      const spinPhase = strand * 1.15;

      for (let c = 0; c < 4; c += 1) {
        const qx = corners[c][0];
        const qy = corners[c][1];
        headData[hOff] = hp.x + (camRightX * qx + camUpX * qy) * halfSz;
        headData[hOff + 1] = hp.y + (camRightY * qx + camUpY * qy) * halfSz;
        headData[hOff + 2] = hp.z + (camRightZ * qx + camUpZ * qy) * halfSz;
        headData[hOff + 3] = qx;
        headData[hOff + 4] = qy;
        headData[hOff + 5] = headAlpha;
        headData[hOff + 6] = spinPhase;
        hOff += 7;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, lace.hbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, headData);

    // Update ~440 head-weighted pastel-pink sparkling stardust & mini diamond starlets
    let sOff = 0;
    for (let i = 0; i < starSeeds.length; i += 1) {
      const sd = starSeeds[i];
      const p = trailPoint(sd.strand, sd.u);
      const visible = p.h >= -0.04 && p.h <= starTopLim ? 1.0 : 0.0;
      const spread = 0.55 + (1.0 - sd.u) * 1.35; // trails fan out slightly as they drift behind
      const rShift = sd.radJitter * spread * p.pinch;
      const yShift = sd.yJitter * spread * (0.35 + 0.65 * p.pinch);
      const twinkle = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(ts * 0.011 + sd.phase), 1.4);

      starData[sOff] = p.x + Math.sin(p.ang) * rShift;
      starData[sOff + 1] = p.y + yShift;
      starData[sOff + 2] = p.z + Math.cos(p.ang) * rShift;
      starData[sOff + 3] = sd.baseSize * (0.72 + 0.42 * cam.camScale * 0.55) * (0.75 + 0.25 * sd.u);
      starData[sOff + 4] = p.env * visible * twinkle * treeFade;
      starData[sOff + 5] = sd.tone;
      starData[sOff + 6] = sd.shape;
      sOff += 7;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, lace.sbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, starData);
  }

  // --- Initialize Volumetric 3D WebGL Tree Renderer ---
  function initTree3DWebGL() {
    tree3dCanvas = document.getElementById('christmas-tree3d-canvas');
    const asset = window.PINK_TREE_3D_ASSET;
    if (!tree3dCanvas || !asset || !asset.coreWrapUrl || !asset.sprigAtlasUrl) return null;

    let gl = null;
    try {
      gl =
        tree3dCanvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }) ||
        tree3dCanvas.getContext('experimental-webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    } catch (_) {
      gl = null;
    }
    if (!gl) return null;

    // Shared spin helper for rotating local geometry around Y axis
    const GLSL_SPIN = `
      uniform float uCosSpin;
      uniform float uSinSpin;
      vec3 spinY(vec3 p) {
        return vec3(p.x * uCosSpin + p.z * uSinSpin, p.y, -p.x * uSinSpin + p.z * uCosSpin);
      }
    `;

    // Shared helical-wake + twin 3D snowflake point-light illumination snippet
    // Tree starts dark nocturnal (~10-12% brightness) and lights up wherever the snowflakes fly!
    const GLSL_SNOW_LIGHT = `
      uniform vec3 uSnow0;
      uniform vec3 uSnow1;
      uniform float uGarlandHeadH;
      uniform float uGarlandHeadAng;
      uniform float uGarlandActive;
      uniform float uTreeFullLit;

      void computeSnowIllum(vec3 wp, out float awakeOut, out float pinkGlowOut) {
        float d0 = length(wp - uSnow0);
        float d1 = length(wp - uSnow1);
        float spot = (exp(-d0 * d0 * 24.0) + exp(-d1 * d1 * 24.0)) * uGarlandActive;

        float wAng = atan(wp.x, wp.z);
        float lag0 = mod(uGarlandHeadAng - wAng + 6.2831853, 3.14159265) / 3.14159265;
        float localFrontH = uGarlandHeadH - lag0 * 0.085 * uGarlandActive;
        float wake = smoothstep(localFrontH + 0.028, localFrontH - 0.055, wp.y);

        float bandDistY = abs(wp.y - localFrontH);
        float trailBand = exp(-bandDistY * bandDistY * 110.0) * (1.0 - lag0 * 0.65) * uGarlandActive;

        awakeOut = clamp(max(wake, uTreeFullLit) + spot * 0.85, 0.0, 1.0);
        pinkGlowOut = clamp(spot * 0.85 + trailBand * 0.30, 0.0, 1.25);
      }
    `;

    // Program 1: Recessed Shadowed Inner Pine Core & Carved Wooden Trunk
    const coreVS = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute vec2 aUV;
      ${GLSL_SPIN}
      ${GLSL_PROJECT}
      varying vec2 vUV;
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      void main() {
        vec3 wp = spinY(aPos);
        vWorldNorm = normalize(spinY(aNorm));
        vWorldPos = wp;
        vUV = aUV;
        float zCam;
        gl_Position = projectWorld(wp, zCam);
      }
    `;

    const coreFS = `
      precision mediump float;
      uniform sampler2D uCoreTex;
      uniform float uAlpha;
      uniform float uIsTrunk;
      ${GLSL_SNOW_LIGHT}
      varying vec2 vUV;
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      void main() {
        vec3 col = texture2D(uCoreTex, vUV).rgb;
        vec3 N = normalize(vWorldNorm);
        vec3 keyDir = normalize(vec3(-0.34, 0.30, 0.89));
        float diff = max(0.0, dot(N, keyDir));
        float shade = uIsTrunk > 0.5
          ? (0.58 + diff * 0.48)
          : (0.42 + diff * 0.34);
        float awake;
        float pinkGlow;
        computeSnowIllum(vWorldPos, awake, pinkGlow);
        vec3 darkCol = col * shade * 0.10 * vec3(0.76, 0.80, 1.05);
        vec3 litCol = col * shade;
        vec3 finalCol = mix(darkCol, litCol, awake) + vec3(1.0, 0.72, 0.85) * pinkGlow * 0.16;
        gl_FragColor = vec4(finalCol * uAlpha, uAlpha);
      }
    `;

    // Program 2: Real 3D Multi-Wing Bottle-Brush Pine Boughs (two-pass depth-tested!)
    const boughVS = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute vec2 aUV;
      attribute float aAO;
      ${GLSL_SPIN}
      ${GLSL_PROJECT}
      varying vec2 vUV;
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      varying float vAO;
      void main() {
        vec3 wp = spinY(aPos);
        vWorldNorm = normalize(spinY(aNorm));
        vWorldPos = wp;
        vUV = aUV;
        vAO = aAO;
        float zCam;
        gl_Position = projectWorld(wp, zCam);
      }
    `;

    const boughFS = `
      precision mediump float;
      uniform sampler2D uAtlasTex;
      uniform float uAlpha;
      uniform float uPass; // 0 = solid depth pass, 1 = soft feathery tip pass
      ${GLSL_SNOW_LIGHT}
      varying vec2 vUV;
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      varying float vAO;
      void main() {
        vec4 tex = texture2D(uAtlasTex, vUV);
        if (uPass < 0.5) {
          if (tex.a < 0.58) discard;
        } else {
          if (tex.a < 0.06 || tex.a >= 0.58) discard;
        }
        vec3 N = normalize(vWorldNorm);
        // Double-sided lighting so underside of angled bottle-brush wings looks lush & soft
        if (!gl_FrontFacing) N = -N;
        vec3 keyDir = normalize(vec3(-0.34, 0.42, 0.84));
        float diff = max(0.0, dot(N, keyDir));
        float rim = pow(clamp(1.0 - max(0.0, N.z), 0.0, 1.0), 2.2);
        vec3 lit = (vec3(0.58, 0.50, 0.58) + diff * vec3(0.52, 0.49, 0.48) + rim * vec3(0.18, 0.22, 0.30)) * vAO;

        float awake;
        float pinkGlow;
        computeSnowIllum(vWorldPos, awake, pinkGlow);

        // Warm subtle fairy-light kiss appears only after branches are awakened
        float warmGlow = 0.06 + 0.08 * sin(vWorldPos.y * 28.0 + atan(vWorldPos.x, vWorldPos.z) * 5.0);
        lit += vec3(0.14, 0.08, 0.04) * clamp(warmGlow, 0.0, 0.14) * vAO * awake;

        vec3 darkCol = tex.rgb * vec3(0.10, 0.11, 0.16) * (0.45 + 0.55 * vAO);
        vec3 litCol = tex.rgb * lit * 1.02;
        vec3 col = mix(darkCol, litCol, awake) + vec3(1.0, 0.72, 0.86) * pinkGlow * 0.42 * vAO;
        float a = (uPass < 0.5 ? 1.0 : tex.a) * uAlpha;
        gl_FragColor = vec4(col * a, a);
      }
    `;

    // Program 3A: 3D Sculpted Ornaments (Glitter Rose, Glossy Mauve, Silver, Gold, Striped, Twisted Finial, Pinecone, Mini Gift)
    const ornVS = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute vec2 aUV;
      attribute float aType;
      attribute float aStyle;
      ${GLSL_SPIN}
      ${GLSL_PROJECT}
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      varying vec2 vUV;
      varying float vType;
      varying float vStyle;
      void main() {
        vec3 wp = spinY(aPos);
        vWorldNorm = normalize(spinY(aNorm));
        vWorldPos = wp;
        vUV = aUV;
        vType = aType;
        vStyle = aStyle;
        float zCam;
        gl_Position = projectWorld(wp, zCam);
      }
    `;

    const ornFS = `
      precision mediump float;
      uniform float uAlpha;
      uniform float uTime;
      ${GLSL_SNOW_LIGHT}
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      varying vec2 vUV;
      varying float vType;
      varying float vStyle;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec3 N = normalize(vWorldNorm);
        vec3 V = vec3(0.0, 0.0, 1.0);
        vec3 L1 = normalize(vec3(-0.42, 0.52, 0.74));
        vec3 L2 = normalize(vec3(0.55, 0.20, 0.80));
        vec3 H1 = normalize(L1 + V);
        vec3 H2 = normalize(L2 + V);
        float diff = max(0.0, dot(N, L1)) * 0.82 + max(0.0, dot(N, L2)) * 0.26;
        float specPow = 28.0;
        float specStr = 0.72;
        float fres = pow(1.0 - max(0.0, dot(N, V)), 2.6);

        vec3 baseCol = vec3(0.86, 0.60, 0.68);
        float sparkle = 0.0;

        if (vType > 9.5) {
          // Gold ornament hanger cap
          baseCol = vec3(0.88, 0.71, 0.42);
          specPow = 32.0;
          specStr = 0.85;
        } else if (vType < 0.5) {
          // Baubles & Onion Finials (5 authentic Image 1 finishes!)
          if (vStyle < 0.5) {
            // 0: Blush-Rose Glitter
            baseCol = vec3(0.92, 0.64, 0.72);
            float h = hash21(floor(vUV * vec2(48.0, 32.0)));
            sparkle = smoothstep(0.86, 0.99, h) * (0.55 + 0.45 * sin(uTime * 0.008 + h * 40.0));
            specPow = 18.0;
            specStr = 0.58;
          } else if (vStyle < 1.5) {
            // 1: Glossy Berry-Mauve
            baseCol = vec3(0.68, 0.28, 0.43);
            specPow = 48.0;
            specStr = 1.05;
          } else if (vStyle < 2.5) {
            // 2: Frosted Pearl-Silver
            baseCol = vec3(0.88, 0.86, 0.89);
            float h = hash21(floor(vUV * vec2(42.0, 28.0)));
            sparkle = smoothstep(0.90, 0.99, h) * 0.45;
            specPow = 36.0;
            specStr = 0.92;
          } else if (vStyle < 3.5) {
            // 3: Warm Champagne-Gold
            baseCol = vec3(0.86, 0.70, 0.48);
            specPow = 42.0;
            specStr = 0.96;
          } else {
            // 4: Striped Rose-Pearl-Glitter Bauble / Onion Finial
            float band = fract(vUV.y * 4.5);
            if (band < 0.22 || (band > 0.52 && band < 0.68)) {
              baseCol = vec3(0.96, 0.91, 0.92); // pearl white stripe
            } else if (band < 0.52) {
              baseCol = vec3(0.84, 0.49, 0.60); // rose glitter stripe
              float h = hash21(floor(vUV * vec2(52.0, 36.0)));
              sparkle = smoothstep(0.82, 0.98, h) * 0.5;
            } else {
              baseCol = vec3(0.76, 0.54, 0.60); // dusty mauve stripe
            }
            specPow = 36.0;
            specStr = 0.84;
          }
        } else if (vType < 1.5) {
          // 1: Twisted Gold Helical Finial
          baseCol = vec3(0.92, 0.75, 0.44);
          specPow = 46.0;
          specStr = 1.05;
        } else if (vType < 2.5) {
          // 2: Snow-Frosted Pinecone
          float sc = sin(vUV.x * 44.0 + vUV.y * 56.0) * sin(vUV.y * 62.0);
          vec3 darkWood = vec3(0.32, 0.20, 0.14);
          vec3 tipSnow = vec3(0.94, 0.91, 0.93);
          float snowAmt = smoothstep(0.25, 0.80, sc) * smoothstep(-0.1, 0.65, N.y);
          baseCol = mix(darkWood, tipSnow, snowAmt * 0.85);
          specPow = 10.0;
          specStr = 0.15;
        } else {
          // 4: Ribbon-Wrapped Mini Branch Gift Box
          vec3 paperCol = vStyle < 0.5 ? vec3(0.96, 0.88, 0.86) : vec3(0.94, 0.80, 0.82);
          vec3 ribCol = vStyle < 0.5 ? vec3(0.84, 0.54, 0.62) : vec3(0.76, 0.39, 0.51);
          float rib = (abs(vUV.x - 0.5) < 0.12 || abs(vUV.y - 0.5) < 0.12) ? 1.0 : 0.0;
          baseCol = mix(paperCol, ribCol, rib);
          specPow = 18.0;
          specStr = 0.28;
        }

        float spec = (pow(max(0.0, dot(N, H1)), specPow) + pow(max(0.0, dot(N, H2)), specPow * 0.75) * 0.45) * specStr;
        float awake;
        float pinkGlow;
        computeSnowIllum(vWorldPos, awake, pinkGlow);

        float wave = mix(0.10, 1.0, awake);
        float specWave = mix(0.06, 1.0, awake);

        vec3 col = baseCol * (0.34 + diff * 0.76) * wave;
        col += vec3(1.0, 0.94, 0.90) * spec * specWave;
        col += vec3(0.95, 0.82, 0.88) * fres * 0.24 * wave;
        col += vec3(1.0, 0.97, 0.92) * sparkle * 0.85 * specWave;
        // Pastel-pink rim glint as the snowflake glides past
        col += vec3(1.0, 0.76, 0.88) * pinkGlow * (0.20 + 0.38 * fres + 0.24 * spec);
        gl_FragColor = vec4(col * uAlpha, uAlpha);
      }
    `;

    // Program 3B: Real Image-1 3D Cream Satin-Bow Envelopes (from sprigAtlasUrl Q(1,1))
    const envVS = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute vec2 aUV;
      attribute float aFront;
      ${GLSL_SPIN}
      ${GLSL_PROJECT}
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      varying vec2 vUV;
      varying float vFront;
      void main() {
        vec3 wp = spinY(aPos);
        vWorldNorm = normalize(spinY(aNorm));
        vWorldPos = wp;
        vUV = aUV;
        vFront = aFront;
        float zCam;
        gl_Position = projectWorld(wp, zCam);
      }
    `;

    const envFS = `
      precision mediump float;
      uniform sampler2D uAtlasTex;
      uniform float uAlpha;
      ${GLSL_SNOW_LIGHT}
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      varying vec2 vUV;
      varying float vFront;
      void main() {
        vec4 tex = texture2D(uAtlasTex, vUV);
        if (tex.a < 0.2) discard;
        vec3 col = vFront > 0.5 ? tex.rgb : vec3(0.93, 0.87, 0.83);
        vec3 N = normalize(vWorldNorm);
        if (!gl_FrontFacing) N = -N;
        float diff = max(0.0, dot(N, normalize(vec3(-0.30, 0.35, 0.88))));
        float awake;
        float pinkGlow;
        computeSnowIllum(vWorldPos, awake, pinkGlow);
        col = col * (0.58 + diff * 0.48) * mix(0.11, 1.0, awake) + vec3(1.0, 0.74, 0.86) * pinkGlow * 0.26;
        float a = tex.a * uAlpha;
        gl_FragColor = vec4(col * a, a);
      }
    `;

    // Program 4A: Thin Warm-Gold Fairy-Light Wire
    const wireVS = `
      attribute vec3 aPos;
      ${GLSL_SPIN}
      ${GLSL_PROJECT}
      varying vec3 vWorldPos;
      void main() {
        vec3 wp = spinY(aPos);
        vWorldPos = wp;
        float zCam;
        gl_Position = projectWorld(wp, zCam);
      }
    `;
    const wireFS = `
      precision mediump float;
      uniform float uAlpha;
      ${GLSL_SNOW_LIGHT}
      varying vec3 vWorldPos;
      void main() {
        float awake;
        float pinkGlow;
        computeSnowIllum(vWorldPos, awake, pinkGlow);
        vec3 c = mix(vec3(0.86, 0.72, 0.52), vec3(1.0, 0.76, 0.88), clamp(pinkGlow * 0.65, 0.0, 0.65));
        float a = (0.04 + 0.36 * awake) * uAlpha;
        gl_FragColor = vec4(c * a, a);
      }
    `;

    // Program 4B: Warm Golden-Peach Fairy-Light Micro-Bulbs (OFF in dark tree -> ON in snowflake wake!)
    const fairyVS = `
      attribute vec3 aPos;
      attribute float aSize;
      attribute float aPhase;
      uniform float uDpr;
      uniform float uTime;
      ${GLSL_SPIN}
      ${GLSL_PROJECT}
      ${GLSL_SNOW_LIGHT}
      varying float vBright;
      void main() {
        vec3 wp = spinY(aPos);
        float zCam;
        gl_Position = projectWorld(wp, zCam);
        float awake;
        float pinkGlow;
        computeSnowIllum(wp, awake, pinkGlow);
        float tw = 0.72 + 0.28 * sin(uTime * 0.0065 + aPhase);
        gl_PointSize = max(1.5, aSize * uDpr * (0.72 + 0.28 * uCamScale * 0.65) * mix(0.65, 1.05, awake));
        vBright = clamp(mix(0.01, 0.95, awake) * tw + pinkGlow * 0.32, 0.0, 1.0);
      }
    `;
    const fairyFS = `
      precision mediump float;
      uniform float uAlpha;
      varying float vBright;
      void main() {
        if (vBright <= 0.02) discard;
        vec2 c = gl_PointCoord - vec2(0.5);
        float d = length(c) * 2.0;
        if (d > 1.0) discard;
        float core = pow(1.0 - d, 3.0);
        float halo = pow(1.0 - d, 1.5) * 0.42;
        vec3 col = mix(vec3(1.0, 0.74, 0.42), vec3(1.0, 0.97, 0.88), core);
        float a = clamp((core + halo) * vBright * uAlpha, 0.0, 0.92);
        gl_FragColor = vec4(col * a, a);
      }
    `;

    // Program 5: True 3D Faceted Pink-Crystal 5-Point Star Topper (dark silhouette -> ignited upon snowflake burst!)
    const starTopVS = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute float aFacet;
      uniform float uTopY;
      ${GLSL_SPIN}
      ${GLSL_PROJECT}
      varying vec3 vNorm;
      varying float vFacet;
      void main() {
        vec3 wp = spinY(aPos) + vec3(0.0, uTopY, 0.0);
        vNorm = normalize(spinY(aNorm));
        vFacet = aFacet;
        float zCam;
        gl_Position = projectWorld(wp, zCam);
      }
    `;

    const starTopFS = `
      precision mediump float;
      uniform float uAlpha;
      uniform float uLit;
      varying vec3 vNorm;
      varying float vFacet;
      void main() {
        vec3 N = normalize(vNorm);
        vec3 L = normalize(vec3(-0.34, 0.45, 0.83));
        float diff = max(0.0, dot(N, L));
        float spec = pow(max(0.0, dot(N, normalize(vec3(-0.34, 0.45, 1.83)))), 22.0);
        float rim = pow(clamp(1.0 - abs(N.z), 0.0, 1.0), 2.0);

        vec3 unlitBase = mix(vec3(0.08, 0.07, 0.12), vec3(0.20, 0.14, 0.22), vFacet * 0.65 + diff * 0.35);
        vec3 litBase = mix(vec3(0.95, 0.58, 0.75), vec3(1.0, 0.90, 0.95), vFacet * 0.55 + diff * 0.45);
        vec3 col = mix(unlitBase, litBase, uLit) + spec * vec3(1.0, 0.94, 0.97) * (0.08 + 0.92 * uLit);
        col += rim * vec3(1.0, 0.72, 0.86) * (0.14 + 0.40 * uLit);
        gl_FragColor = vec4(col * uAlpha, uAlpha);
      }
    `;

    // Program 6A: Front Full-Silhouette Cutout Shell (ensures 1:1 needle-tip match on settle)
    const shellVS = `
      attribute vec3 aPos;
      attribute vec2 aUV;
      uniform float uSettleBlend;
      ${GLSL_SPIN}
      ${GLSL_PROJECT}
      varying vec2 vUV;
      void main() {
        vec3 localP = vec3(aPos.x, aPos.y, aPos.z * (1.0 - uSettleBlend));
        vec3 wp = spinY(localP);
        vUV = aUV;
        float zCam;
        gl_Position = projectWorld(wp, zCam);
      }
    `;

    const shellFS = `
      precision mediump float;
      uniform sampler2D uFrontTex;
      uniform float uAlpha;
      varying vec2 vUV;
      void main() {
        vec4 tex = texture2D(uFrontTex, vUV);
        if (tex.a < 0.02) discard;
        float a = tex.a * uAlpha;
        gl_FragColor = vec4(tex.rgb * a, a);
      }
    `;

    // Program 6B: Slender Sparkling Pastel-Pink Comet Light Trails (depth-tested, premultiplied source-over)
    const trailVS = `
      attribute vec3 aPos;
      attribute vec2 aUV;
      attribute float aEnv;
      ${GLSL_PROJECT}
      varying vec2 vUV;
      varying float vEnv;
      void main() {
        vUV = aUV;
        vEnv = aEnv;
        float zCam;
        gl_Position = projectWorld(aPos, zCam);
      }
    `;

    const trailFS = `
      precision mediump float;
      uniform float uTime;
      varying vec2 vUV;
      varying float vEnv;
      void main() {
        if (vEnv <= 0.01) discard;
        float u = vUV.x;
        float av = abs(vUV.y);

        // Luminous rosy-pearl inner thread wrapped in a soft pastel-pink aura
        float coreLine = exp(-av * av * 18.0);
        float softAura = pow(max(0.0, 1.0 - av), 1.8);
        float shimmerWave = 0.76 + 0.24 * sin(u * 92.0 - uTime * 0.022);
        float glintNodes = smoothstep(0.82, 0.99, sin(u * 190.0 - uTime * 0.030)) * exp(-av * av * 8.0);

        vec3 pastelPink = vec3(1.0, 0.68, 0.83);
        vec3 pearlPink = vec3(1.0, 0.93, 0.97);
        vec3 col = mix(pastelPink, pearlPink, clamp(coreLine * 0.88 + glintNodes * 0.65, 0.0, 1.0));
        col *= shimmerWave;

        float a = clamp((softAura * 0.44 + coreLine * 0.62 + glintNodes * 0.34) * vEnv, 0.0, 0.90);
        gl_FragColor = vec4(col * a, a);
      }
    `;

    // Program 6C: Twin Leading Glowing 6-Arm Pastel-Pink Crystal Snowflakes (3D camera-facing quads!)
    const snowHeadVS = `
      attribute vec3 aPos;
      attribute vec2 aQUV;
      attribute float aAlpha;
      attribute float aPhase;
      ${GLSL_PROJECT}
      varying vec2 vQUV;
      varying float vAlpha;
      varying float vPhase;
      void main() {
        float zCam;
        gl_Position = projectWorld(aPos, zCam);
        vQUV = aQUV;
        vAlpha = aAlpha;
        vPhase = aPhase;
      }
    `;

    const snowHeadFS = `
      precision mediump float;
      uniform float uTime;
      varying vec2 vQUV;
      varying float vAlpha;
      varying float vPhase;

      void main() {
        if (vAlpha <= 0.01) discard;
        // Rotate gently as the snowflake glides upward
        float rot = uTime * 0.0022 + vPhase;
        float cr = cos(rot);
        float sr = sin(rot);
        vec2 p = vec2(vQUV.x * cr - vQUV.y * sr, vQUV.x * sr + vQUV.y * cr);

        float r = length(p);
        if (r > 1.0) discard;

        // Fold polar angle into 6-fold crystal symmetry [0 .. pi/6]
        float ang = atan(p.y, p.x);
        float sector = 1.04719755; // pi / 3
        float folded = abs(mod(ang + 0.52359877 + sector * 6.0, sector) - 0.52359877);
        float along = r * cos(folded);
        float perp = r * sin(folded);

        // Dendritic 6-arm crystal snowflake SDF
        float spine = smoothstep(0.044 - along * 0.016, 0.010, perp) * smoothstep(0.76, 0.66, along);

        // Two pairs of 60° V-chevron side branches along each crystal arm
        float b1 = max(0.0, (along - 0.28) * 0.52 + perp * 0.85 - 0.0);
        float b1d = abs((along - 0.28) * 0.85 - perp * 0.52);
        float branch1 = smoothstep(0.036, 0.009, b1d) * smoothstep(0.28, 0.29, along) * smoothstep(0.22, 0.14, b1);

        float b2 = max(0.0, (along - 0.48) * 0.52 + perp * 0.85);
        float b2d = abs((along - 0.48) * 0.85 - perp * 0.52);
        float branch2 = smoothstep(0.030, 0.008, b2d) * smoothstep(0.48, 0.49, along) * smoothstep(0.15, 0.09, b2);

        // Tiny diamond tip starlet + central hexagonal crystal plate
        float tipStar = smoothstep(0.082, 0.014, length(vec2((along - 0.65) * 1.1, perp * 1.5)));
        float hexPlate = smoothstep(0.155, 0.085, along);

        float crystal = clamp(max(max(spine, branch1), max(max(branch2, tipStar), hexPlate)), 0.0, 1.0);
        float halo = exp(-r * r * 5.2) * 0.52;
        float coreGlow = exp(-r * r * 18.0) * 0.62;
        float twinkle = 0.86 + 0.14 * sin(uTime * 0.014 + vPhase * 3.0);

        vec3 pastelHalo = vec3(1.0, 0.66, 0.82);
        vec3 pastelCrystal = vec3(1.0, 0.74, 0.87);
        vec3 rosyCore = vec3(1.0, 0.95, 0.98);

        vec3 col = mix(pastelHalo, pastelCrystal, clamp(crystal * 0.92, 0.0, 1.0));
        col = mix(col, rosyCore, clamp(coreGlow + spine * 0.62 + tipStar * 0.48, 0.0, 1.0));
        col *= twinkle;

        float a = clamp((halo + crystal * 0.90) * vAlpha, 0.0, 0.94);
        gl_FragColor = vec4(col * a, a);
      }
    `;

    // Program 6D: Depth-tested 3D Twinkling Pastel-Pink Stardust & 4-Ray Diamond Starlets
    const starVS = `
      attribute vec3 aPos;
      attribute float aSize;
      attribute float aAlpha;
      attribute float aTone;
      attribute float aShape;
      uniform float uDpr;
      ${GLSL_PROJECT}
      varying float vAlpha;
      varying float vTone;
      varying float vShape;
      void main() {
        float zCam;
        gl_Position = projectWorld(aPos, zCam);
        gl_PointSize = max(1.0, aSize * uDpr);
        vAlpha = aAlpha;
        vTone = aTone;
        vShape = aShape;
      }
    `;

    const starFS = `
      precision mediump float;
      varying float vAlpha;
      varying float vTone;
      varying float vShape;
      void main() {
        if (vAlpha <= 0.01) discard;
        vec2 c = gl_PointCoord - vec2(0.5);
        float d = length(c) * 2.0;
        if (d > 1.0) discard;
        float core = pow(1.0 - d, 2.1);
        float starRay = max(
          exp(-abs(c.x) * 16.0) * exp(-abs(c.y) * 4.0),
          exp(-abs(c.y) * 16.0) * exp(-abs(c.x) * 4.0)
        );
        float shapeMask = vShape > 0.5
          ? clamp(core * 0.72 + starRay * 0.85, 0.0, 1.0)
          : core;

        // Predominantly pastel-pink sparkle palette
        vec3 col = vTone < 0.25 ? vec3(1.0, 0.71, 0.85)
                 : vTone < 0.75 ? vec3(1.0, 0.93, 0.97)
                 : vec3(1.0, 0.86, 0.80);
        float a = clamp(shapeMask * vAlpha * 0.92, 0.0, 0.92);
        gl_FragColor = vec4(col * a, a);
      }
    `;

    const coreProg = createProgram(gl, coreVS, coreFS);
    const boughProg = createProgram(gl, boughVS, boughFS);
    const ornProg = createProgram(gl, ornVS, ornFS);
    const envProg = createProgram(gl, envVS, envFS);
    const wireProg = createProgram(gl, wireVS, wireFS);
    const fairyProg = createProgram(gl, fairyVS, fairyFS);
    const starTopProg = createProgram(gl, starTopVS, starTopFS);
    const shellProg = createProgram(gl, shellVS, shellFS);
    const trailProg = createProgram(gl, trailVS, trailFS);
    const snowHeadProg = createProgram(gl, snowHeadVS, snowHeadFS);
    const starProg = createProgram(gl, starVS, starFS);

    if (
      !coreProg || !boughProg || !ornProg || !envProg || !wireProg ||
      !fairyProg || !starTopProg || !shellProg || !trailProg || !snowHeadProg || !starProg
    ) {
      return null;
    }

    const trunkGeo = buildTrunkGeometry(asset);
    const coreGeo = buildInnerCoreGeometry(asset);
    const boughsGeo = buildBoughsGeometry(asset);
    const ornGeo = buildOrnamentsGeometry(asset);
    const envGeo = buildEnvelopeOrnamentsGeometry(asset);
    const fairyGeo = buildFairyLightsGeometry(asset);
    const starTopGeo = buildStarTopperGeometry();
    const shellGeo = buildFrontShellGeometry(asset);
    const lace = initSnowTrailBuffers(gl);

    const coreTex = loadGLTexture(gl, asset.coreWrapUrl, gl.REPEAT, false);
    const atlasTex = loadGLTexture(gl, asset.sprigAtlasUrl, gl.CLAMP_TO_EDGE, true);
    const frontTex = loadGLTexture(gl, asset.frontUrl, gl.CLAMP_TO_EDGE, true);

    return {
      gl,
      asset,
      coreTex,
      atlasTex,
      frontTex,
      coreProg,
      boughProg,
      ornProg,
      envProg,
      wireProg,
      fairyProg,
      starTopProg,
      shellProg,
      trailProg,
      snowHeadProg,
      starProg,
      trunkVbo: makeStaticBuffer(gl, gl.ARRAY_BUFFER, trunkGeo.vertices),
      trunkIbo: makeStaticBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, trunkGeo.indices),
      trunkCount: trunkGeo.indices.length,
      coreVbo: makeStaticBuffer(gl, gl.ARRAY_BUFFER, coreGeo.vertices),
      coreIbo: makeStaticBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, coreGeo.indices),
      coreCount: coreGeo.indices.length,
      boughsVbo: makeStaticBuffer(gl, gl.ARRAY_BUFFER, boughsGeo.vertices),
      boughsIbo: makeStaticBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, boughsGeo.indices),
      boughsCount: boughsGeo.indices.length,
      ornVbo: makeStaticBuffer(gl, gl.ARRAY_BUFFER, ornGeo.vertices),
      ornIbo: makeStaticBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, ornGeo.indices),
      ornCount: ornGeo.indices.length,
      envVbo: makeStaticBuffer(gl, gl.ARRAY_BUFFER, envGeo.vertices),
      envIbo: makeStaticBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, envGeo.indices),
      envCount: envGeo.indices.length,
      wireVbo: makeStaticBuffer(gl, gl.ARRAY_BUFFER, fairyGeo.wire),
      wireCount: fairyGeo.wireCount,
      bulbVbo: makeStaticBuffer(gl, gl.ARRAY_BUFFER, fairyGeo.bulbs),
      bulbCount: fairyGeo.bulbCount,
      starTopVbo: makeStaticBuffer(gl, gl.ARRAY_BUFFER, starTopGeo.vertices),
      starTopIbo: makeStaticBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, starTopGeo.indices),
      starTopCount: starTopGeo.indices.length,
      shellVbo: makeStaticBuffer(gl, gl.ARRAY_BUFFER, shellGeo.vertices),
      shellIbo: makeStaticBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, shellGeo.indices),
      shellCount: shellGeo.indices.length,
      lace,
      dpr: 1,
    };
  }

  function resizeTree3DCanvas() {
    if (!tree3dCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    tree3dCanvas.width = Math.round(w * dpr);
    tree3dCanvas.height = Math.round(h * dpr);
    if (tree3d) {
      tree3d.dpr = dpr;
      tree3d.gl.viewport(0, 0, tree3dCanvas.width, tree3dCanvas.height);
    }
  }

  function bindSharedCameraUniforms(gl, prog, metrics, cam) {
    gl.uniform2f(gl.getUniformLocation(prog, 'uViewport'), window.innerWidth, window.innerHeight);
    gl.uniform1f(gl.getUniformLocation(prog, 'uImgCx'), metrics.imgCx);
    gl.uniform1f(gl.getUniformLocation(prog, 'uImgCy'), metrics.imgCy);
    gl.uniform1f(gl.getUniformLocation(prog, 'uImgH'), metrics.imgH);
    gl.uniform1f(gl.getUniformLocation(prog, 'uCamScale'), cam.camScale);
    gl.uniform1f(gl.getUniformLocation(prog, 'uFocusH'), cam.focusH);
    gl.uniform1f(gl.getUniformLocation(prog, 'uCosP'), cam.cosP);
    gl.uniform1f(gl.getUniformLocation(prog, 'uSinP'), cam.sinP);
    gl.uniform1f(gl.getUniformLocation(prog, 'uPerspAmt'), cam.perspAmt);
    gl.uniform1f(gl.getUniformLocation(prog, 'uCamDist'), CAM_DIST);
  }

  function bindSnowLightUniforms(gl, prog, t3d, cam, garlandHeadAng, garlandActive, treeFullLit) {
    const h0 = t3d.lace.head0;
    const h1 = t3d.lace.head1;
    gl.uniform3f(gl.getUniformLocation(prog, 'uSnow0'), h0[0], h0[1], h0[2]);
    gl.uniform3f(gl.getUniformLocation(prog, 'uSnow1'), h1[0], h1[1], h1[2]);
    gl.uniform1f(gl.getUniformLocation(prog, 'uGarlandHeadH'), cam.garlandHeadH);
    gl.uniform1f(gl.getUniformLocation(prog, 'uGarlandHeadAng'), garlandHeadAng);
    gl.uniform1f(gl.getUniformLocation(prog, 'uGarlandActive'), garlandActive);
    gl.uniform1f(gl.getUniformLocation(prog, 'uTreeFullLit'), treeFullLit);
  }

  function renderTree3DWebGL(t3d, metrics, cam, elapsed, ts, tree3DFade) {
    const { gl, asset, coreTex, atlasTex, frontTex } = t3d;
    if (!coreTex.ready || !atlasTex.ready || !frontTex.ready) return;

    gl.viewport(0, 0, tree3dCanvas.width, tree3dCanvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (tree3DFade <= 0.004) return;

    const cosSpin = Math.cos(cam.treeSpin);
    const sinSpin = Math.sin(cam.treeSpin);
    const garlandHeadAng = cam.climbP * Math.PI * 2 * 3.2;
    const garlandActive = elapsed < GARLAND_END_MS ? 1.0 - cam.absorbP : 0.0;
    const treeFullLit = smoothstep(GARLAND_CLIMB_MS - 120, GARLAND_END_MS, elapsed);
    const showTrails = elapsed < GARLAND_END_MS && cam.absorbP < 0.995;
    const solidFade = tree3DFade * (1.0 - smoothstep(0.65, 1.0, cam.settleBlend));
    const starTopY = getStarTopY();

    // Update exact 3D snowflake world positions FIRST so tree shaders illuminate around them!
    updateSnowflakeTrails(gl, t3d.lace, asset, cam, ts, tree3DFade, showTrails);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, coreTex.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, atlasTex.tex);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, frontTex.tex);

    if (solidFade > 0.01) {
      // 1. Carved Bark Trunk & Recessed Fluted Shadowed Inner Pine Core
      const cp = t3d.coreProg;
      gl.useProgram(cp);
      bindSharedCameraUniforms(gl, cp, metrics, cam);
      bindSnowLightUniforms(gl, cp, t3d, cam, garlandHeadAng, garlandActive, treeFullLit);
      gl.uniform1f(gl.getUniformLocation(cp, 'uCosSpin'), cosSpin);
      gl.uniform1f(gl.getUniformLocation(cp, 'uSinSpin'), sinSpin);
      gl.uniform1i(gl.getUniformLocation(cp, 'uCoreTex'), 0);
      gl.uniform1f(gl.getUniformLocation(cp, 'uAlpha'), solidFade);

      const strideC = 8 * 4;
      const aPosC = gl.getAttribLocation(cp, 'aPos');
      const aNormC = gl.getAttribLocation(cp, 'aNorm');
      const aUVC = gl.getAttribLocation(cp, 'aUV');

      const drawCore = (vbo, ibo, count, isTrunk) => {
        gl.uniform1f(gl.getUniformLocation(cp, 'uIsTrunk'), isTrunk);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.enableVertexAttribArray(aPosC);
        gl.vertexAttribPointer(aPosC, 3, gl.FLOAT, false, strideC, 0);
        gl.enableVertexAttribArray(aNormC);
        gl.vertexAttribPointer(aNormC, 3, gl.FLOAT, false, strideC, 3 * 4);
        gl.enableVertexAttribArray(aUVC);
        gl.vertexAttribPointer(aUVC, 2, gl.FLOAT, false, strideC, 6 * 4);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      };
      drawCore(t3d.trunkVbo, t3d.trunkIbo, t3d.trunkCount, 1.0);
      drawCore(t3d.coreVbo, t3d.coreIbo, t3d.coreCount, 0.0);

      // 2A. 3D Multi-Wing Bottle-Brush Pine Boughs — Solid Depth-Writing Pass (alpha >= 0.58)
      const bp = t3d.boughProg;
      gl.useProgram(bp);
      bindSharedCameraUniforms(gl, bp, metrics, cam);
      bindSnowLightUniforms(gl, bp, t3d, cam, garlandHeadAng, garlandActive, treeFullLit);
      gl.uniform1f(gl.getUniformLocation(bp, 'uCosSpin'), cosSpin);
      gl.uniform1f(gl.getUniformLocation(bp, 'uSinSpin'), sinSpin);
      gl.uniform1i(gl.getUniformLocation(bp, 'uAtlasTex'), 1);
      gl.uniform1f(gl.getUniformLocation(bp, 'uAlpha'), solidFade);
      gl.uniform1f(gl.getUniformLocation(bp, 'uPass'), 0.0);

      const strideB = 9 * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, t3d.boughsVbo);
      const aPosB = gl.getAttribLocation(bp, 'aPos');
      const aNormB = gl.getAttribLocation(bp, 'aNorm');
      const aUVB = gl.getAttribLocation(bp, 'aUV');
      const aAOB = gl.getAttribLocation(bp, 'aAO');
      gl.enableVertexAttribArray(aPosB);
      gl.vertexAttribPointer(aPosB, 3, gl.FLOAT, false, strideB, 0);
      gl.enableVertexAttribArray(aNormB);
      gl.vertexAttribPointer(aNormB, 3, gl.FLOAT, false, strideB, 3 * 4);
      gl.enableVertexAttribArray(aUVB);
      gl.vertexAttribPointer(aUVB, 2, gl.FLOAT, false, strideB, 6 * 4);
      gl.enableVertexAttribArray(aAOB);
      gl.vertexAttribPointer(aAOB, 1, gl.FLOAT, false, strideB, 8 * 4);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t3d.boughsIbo);
      gl.drawElements(gl.TRIANGLES, t3d.boughsCount, gl.UNSIGNED_SHORT, 0);

      // 3A. ~77 Sculpted 3D Ornaments (Baubles, Striped Onions, Twisted Gold Finials, Pinecones, Mini Gifts)
      const op = t3d.ornProg;
      gl.useProgram(op);
      bindSharedCameraUniforms(gl, op, metrics, cam);
      bindSnowLightUniforms(gl, op, t3d, cam, garlandHeadAng, garlandActive, treeFullLit);
      gl.uniform1f(gl.getUniformLocation(op, 'uCosSpin'), cosSpin);
      gl.uniform1f(gl.getUniformLocation(op, 'uSinSpin'), sinSpin);
      gl.uniform1f(gl.getUniformLocation(op, 'uAlpha'), solidFade);
      gl.uniform1f(gl.getUniformLocation(op, 'uTime'), ts);

      const strideO = 10 * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, t3d.ornVbo);
      const aPosO = gl.getAttribLocation(op, 'aPos');
      const aNormO = gl.getAttribLocation(op, 'aNorm');
      const aUVO = gl.getAttribLocation(op, 'aUV');
      const aTypeO = gl.getAttribLocation(op, 'aType');
      const aStyleO = gl.getAttribLocation(op, 'aStyle');
      gl.enableVertexAttribArray(aPosO);
      gl.vertexAttribPointer(aPosO, 3, gl.FLOAT, false, strideO, 0);
      gl.enableVertexAttribArray(aNormO);
      gl.vertexAttribPointer(aNormO, 3, gl.FLOAT, false, strideO, 3 * 4);
      gl.enableVertexAttribArray(aUVO);
      gl.vertexAttribPointer(aUVO, 2, gl.FLOAT, false, strideO, 6 * 4);
      gl.enableVertexAttribArray(aTypeO);
      gl.vertexAttribPointer(aTypeO, 1, gl.FLOAT, false, strideO, 8 * 4);
      gl.enableVertexAttribArray(aStyleO);
      gl.vertexAttribPointer(aStyleO, 1, gl.FLOAT, false, strideO, 9 * 4);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t3d.ornIbo);
      gl.drawElements(gl.TRIANGLES, t3d.ornCount, gl.UNSIGNED_SHORT, 0);

      // 3B. Real Image-1 3D Cream Satin-Bow Envelopes
      if (t3d.envCount > 0) {
        const ep = t3d.envProg;
        gl.useProgram(ep);
        bindSharedCameraUniforms(gl, ep, metrics, cam);
        bindSnowLightUniforms(gl, ep, t3d, cam, garlandHeadAng, garlandActive, treeFullLit);
        gl.uniform1f(gl.getUniformLocation(ep, 'uCosSpin'), cosSpin);
        gl.uniform1f(gl.getUniformLocation(ep, 'uSinSpin'), sinSpin);
        gl.uniform1i(gl.getUniformLocation(ep, 'uAtlasTex'), 1);
        gl.uniform1f(gl.getUniformLocation(ep, 'uAlpha'), solidFade);

        const strideE = 9 * 4;
        gl.bindBuffer(gl.ARRAY_BUFFER, t3d.envVbo);
        const aPosE = gl.getAttribLocation(ep, 'aPos');
        const aNormE = gl.getAttribLocation(ep, 'aNorm');
        const aUVE = gl.getAttribLocation(ep, 'aUV');
        const aFrontE = gl.getAttribLocation(ep, 'aFront');
        gl.enableVertexAttribArray(aPosE);
        gl.vertexAttribPointer(aPosE, 3, gl.FLOAT, false, strideE, 0);
        gl.enableVertexAttribArray(aNormE);
        gl.vertexAttribPointer(aNormE, 3, gl.FLOAT, false, strideE, 3 * 4);
        gl.enableVertexAttribArray(aUVE);
        gl.vertexAttribPointer(aUVE, 2, gl.FLOAT, false, strideE, 6 * 4);
        gl.enableVertexAttribArray(aFrontE);
        gl.vertexAttribPointer(aFrontE, 1, gl.FLOAT, false, strideE, 8 * 4);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t3d.envIbo);
        gl.drawElements(gl.TRIANGLES, t3d.envCount, gl.UNSIGNED_SHORT, 0);
      }

      // 2B. Soft Feathery Snow-Frosted Needle Tips (no depth write so fuzzy tips blend seamlessly!)
      gl.depthMask(false);
      gl.useProgram(bp);
      gl.uniform1f(gl.getUniformLocation(bp, 'uPass'), 1.0);
      gl.bindBuffer(gl.ARRAY_BUFFER, t3d.boughsVbo);
      gl.enableVertexAttribArray(aPosB);
      gl.vertexAttribPointer(aPosB, 3, gl.FLOAT, false, strideB, 0);
      gl.enableVertexAttribArray(aNormB);
      gl.vertexAttribPointer(aNormB, 3, gl.FLOAT, false, strideB, 3 * 4);
      gl.enableVertexAttribArray(aUVB);
      gl.vertexAttribPointer(aUVB, 2, gl.FLOAT, false, strideB, 6 * 4);
      gl.enableVertexAttribArray(aAOB);
      gl.vertexAttribPointer(aAOB, 1, gl.FLOAT, false, strideB, 8 * 4);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t3d.boughsIbo);
      gl.drawElements(gl.TRIANGLES, t3d.boughsCount, gl.UNSIGNED_SHORT, 0);

      // 4A. Thin Warm-Gold Fairy-Light Wire
      const wp = t3d.wireProg;
      gl.useProgram(wp);
      bindSharedCameraUniforms(gl, wp, metrics, cam);
      bindSnowLightUniforms(gl, wp, t3d, cam, garlandHeadAng, garlandActive, treeFullLit);
      gl.uniform1f(gl.getUniformLocation(wp, 'uCosSpin'), cosSpin);
      gl.uniform1f(gl.getUniformLocation(wp, 'uSinSpin'), sinSpin);
      gl.uniform1f(gl.getUniformLocation(wp, 'uAlpha'), solidFade);
      gl.bindBuffer(gl.ARRAY_BUFFER, t3d.wireVbo);
      const aPosW = gl.getAttribLocation(wp, 'aPos');
      gl.enableVertexAttribArray(aPosW);
      gl.vertexAttribPointer(aPosW, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINE_STRIP, 0, t3d.wireCount);

      // 4B. ~155 Warm Golden-Peach Fairy-Light Micro-Bulbs (OFF until awakened by snowflakes!)
      const fp = t3d.fairyProg;
      gl.useProgram(fp);
      bindSharedCameraUniforms(gl, fp, metrics, cam);
      bindSnowLightUniforms(gl, fp, t3d, cam, garlandHeadAng, garlandActive, treeFullLit);
      gl.uniform1f(gl.getUniformLocation(fp, 'uCosSpin'), cosSpin);
      gl.uniform1f(gl.getUniformLocation(fp, 'uSinSpin'), sinSpin);
      gl.uniform1f(gl.getUniformLocation(fp, 'uDpr'), t3d.dpr);
      gl.uniform1f(gl.getUniformLocation(fp, 'uTime'), ts);
      gl.uniform1f(gl.getUniformLocation(fp, 'uAlpha'), solidFade);
      gl.bindBuffer(gl.ARRAY_BUFFER, t3d.bulbVbo);
      const aPosF = gl.getAttribLocation(fp, 'aPos');
      const aSizeF = gl.getAttribLocation(fp, 'aSize');
      const aPhaseF = gl.getAttribLocation(fp, 'aPhase');
      gl.enableVertexAttribArray(aPosF);
      gl.vertexAttribPointer(aPosF, 3, gl.FLOAT, false, 5 * 4, 0);
      gl.enableVertexAttribArray(aSizeF);
      gl.vertexAttribPointer(aSizeF, 1, gl.FLOAT, false, 5 * 4, 3 * 4);
      gl.enableVertexAttribArray(aPhaseF);
      gl.vertexAttribPointer(aPhaseF, 1, gl.FLOAT, false, 5 * 4, 4 * 4);
      gl.drawArrays(gl.POINTS, 0, t3d.bulbCount);
      gl.depthMask(true);
    }

    // 5. True 3D Faceted Pink-Crystal 5-Point Star Topper (dark silhouette -> ignites on snowflake collision!)
    if (elapsed < FLARE_START_MS + 160) {
      const spT = t3d.starTopProg;
      gl.useProgram(spT);
      bindSharedCameraUniforms(gl, spT, metrics, cam);
      gl.uniform1f(gl.getUniformLocation(spT, 'uCosSpin'), cosSpin);
      gl.uniform1f(gl.getUniformLocation(spT, 'uSinSpin'), sinSpin);
      gl.uniform1f(gl.getUniformLocation(spT, 'uTopY'), starTopY);
      gl.uniform1f(gl.getUniformLocation(spT, 'uAlpha'), tree3DFade);
      const approachGlow = smoothstep(starTopY - 0.14, starTopY, cam.garlandHeadH) * 0.28;
      const collideLit = clamp((elapsed - FLARE_START_MS) / 220, 0, 1);
      gl.uniform1f(gl.getUniformLocation(spT, 'uLit'), Math.max(approachGlow, collideLit));

      const strideST = 7 * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, t3d.starTopVbo);
      const aPosST = gl.getAttribLocation(spT, 'aPos');
      const aNormST = gl.getAttribLocation(spT, 'aNorm');
      const aFacetST = gl.getAttribLocation(spT, 'aFacet');
      gl.enableVertexAttribArray(aPosST);
      gl.vertexAttribPointer(aPosST, 3, gl.FLOAT, false, strideST, 0);
      gl.enableVertexAttribArray(aNormST);
      gl.vertexAttribPointer(aNormST, 3, gl.FLOAT, false, strideST, 3 * 4);
      gl.enableVertexAttribArray(aFacetST);
      gl.vertexAttribPointer(aFacetST, 1, gl.FLOAT, false, strideST, 6 * 4);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t3d.starTopIbo);
      gl.drawElements(gl.TRIANGLES, t3d.starTopCount, gl.UNSIGNED_SHORT, 0);
    }

    // 6A. Front Full-Silhouette Cutout Shell (blends in during final settle for 1:1 needle-tip match)
    const shellAlpha = smoothstep(0.28, 1.0, cam.settleBlend) * tree3DFade;
    if (shellAlpha > 0.01) {
      const sp = t3d.shellProg;
      gl.useProgram(sp);
      bindSharedCameraUniforms(gl, sp, metrics, cam);
      gl.uniform1f(gl.getUniformLocation(sp, 'uCosSpin'), cosSpin);
      gl.uniform1f(gl.getUniformLocation(sp, 'uSinSpin'), sinSpin);
      gl.uniform1f(gl.getUniformLocation(sp, 'uSettleBlend'), cam.settleBlend);
      gl.uniform1i(gl.getUniformLocation(sp, 'uFrontTex'), 2);
      gl.uniform1f(gl.getUniformLocation(sp, 'uAlpha'), shellAlpha);

      const strideS = 5 * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, t3d.shellVbo);
      const aPosS = gl.getAttribLocation(sp, 'aPos');
      const aUVS = gl.getAttribLocation(sp, 'aUV');
      gl.enableVertexAttribArray(aPosS);
      gl.vertexAttribPointer(aPosS, 3, gl.FLOAT, false, strideS, 0);
      gl.enableVertexAttribArray(aUVS);
      gl.vertexAttribPointer(aUVS, 2, gl.FLOAT, false, strideS, 3 * 4);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t3d.shellIbo);
      gl.drawElements(gl.TRIANGLES, t3d.shellCount, gl.UNSIGNED_SHORT, 0);
    }

    // 6B. Twin 180°-Offset Glowing Pastel-Pink Snowflakes + Sparkling Comet Trails (depth-tested, no depth write!)
    if (showTrails) {
      gl.depthMask(false);

      // Comet light trails
      const tp = t3d.trailProg;
      gl.useProgram(tp);
      bindSharedCameraUniforms(gl, tp, metrics, cam);
      gl.uniform1f(gl.getUniformLocation(tp, 'uTime'), ts);

      const strideL = 6 * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, t3d.lace.rbo);
      const aPosL = gl.getAttribLocation(tp, 'aPos');
      const aUVL = gl.getAttribLocation(tp, 'aUV');
      const aEnvL = gl.getAttribLocation(tp, 'aEnv');
      gl.enableVertexAttribArray(aPosL);
      gl.vertexAttribPointer(aPosL, 3, gl.FLOAT, false, strideL, 0);
      gl.enableVertexAttribArray(aUVL);
      gl.vertexAttribPointer(aUVL, 2, gl.FLOAT, false, strideL, 3 * 4);
      gl.enableVertexAttribArray(aEnvL);
      gl.vertexAttribPointer(aEnvL, 1, gl.FLOAT, false, strideL, 5 * 4);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t3d.lace.ribIbo);
      gl.drawElements(gl.TRIANGLES, t3d.lace.ribIndexCount, gl.UNSIGNED_SHORT, 0);

      // Trailing pastel-pink sparkling stardust & 4-ray diamond starlets
      const stp = t3d.starProg;
      gl.useProgram(stp);
      bindSharedCameraUniforms(gl, stp, metrics, cam);
      gl.uniform1f(gl.getUniformLocation(stp, 'uDpr'), t3d.dpr);

      const stridePt = 7 * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, t3d.lace.sbo);
      const aPosP = gl.getAttribLocation(stp, 'aPos');
      const aSizeP = gl.getAttribLocation(stp, 'aSize');
      const aAlphaP = gl.getAttribLocation(stp, 'aAlpha');
      const aToneP = gl.getAttribLocation(stp, 'aTone');
      const aShapeP = gl.getAttribLocation(stp, 'aShape');
      gl.enableVertexAttribArray(aPosP);
      gl.vertexAttribPointer(aPosP, 3, gl.FLOAT, false, stridePt, 0);
      gl.enableVertexAttribArray(aSizeP);
      gl.vertexAttribPointer(aSizeP, 1, gl.FLOAT, false, stridePt, 3 * 4);
      gl.enableVertexAttribArray(aAlphaP);
      gl.vertexAttribPointer(aAlphaP, 1, gl.FLOAT, false, stridePt, 4 * 4);
      gl.enableVertexAttribArray(aToneP);
      gl.vertexAttribPointer(aToneP, 1, gl.FLOAT, false, stridePt, 5 * 4);
      gl.enableVertexAttribArray(aShapeP);
      gl.vertexAttribPointer(aShapeP, 1, gl.FLOAT, false, stridePt, 6 * 4);
      gl.drawArrays(gl.POINTS, 0, t3d.lace.starCount);

      // Twin leading glowing 6-arm pastel-pink crystal snowflake quads
      const shp = t3d.snowHeadProg;
      gl.useProgram(shp);
      bindSharedCameraUniforms(gl, shp, metrics, cam);
      gl.uniform1f(gl.getUniformLocation(shp, 'uTime'), ts);

      const strideSH = 7 * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, t3d.lace.hbo);
      const aPosSH = gl.getAttribLocation(shp, 'aPos');
      const aQUVSH = gl.getAttribLocation(shp, 'aQUV');
      const aAlphaSH = gl.getAttribLocation(shp, 'aAlpha');
      const aPhaseSH = gl.getAttribLocation(shp, 'aPhase');
      gl.enableVertexAttribArray(aPosSH);
      gl.vertexAttribPointer(aPosSH, 3, gl.FLOAT, false, strideSH, 0);
      gl.enableVertexAttribArray(aQUVSH);
      gl.vertexAttribPointer(aQUVSH, 2, gl.FLOAT, false, strideSH, 3 * 4);
      gl.enableVertexAttribArray(aAlphaSH);
      gl.vertexAttribPointer(aAlphaSH, 1, gl.FLOAT, false, strideSH, 5 * 4);
      gl.enableVertexAttribArray(aPhaseSH);
      gl.vertexAttribPointer(aPhaseSH, 1, gl.FLOAT, false, strideSH, 6 * 4);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t3d.lace.hibo);
      gl.drawElements(gl.TRIANGLES, 12, gl.UNSIGNED_SHORT, 0);

      gl.depthMask(true);
    }
  }

  // --- Graceful 2D Textured-Slice Fallback (if WebGL is unavailable on a device) ---
  function initFallbackImage() {
    if (fallbackFrontImg || !window.PINK_TREE_3D_ASSET) return;
    const img = new Image();
    img.src = window.PINK_TREE_3D_ASSET.frontUrl;
    fallbackFrontImg = img;
  }

  function renderTree3DFallback2D(metrics, cam, tree3DFade) {
    if (!ctx || !fallbackFrontImg || !fallbackFrontImg.complete || tree3DFade <= 0.01) return;
    const drawW = metrics.imgW * cam.camScale;
    const drawH = metrics.imgH * cam.camScale;
    const yShift = (cam.focusH - 0.5) * drawH;
    const spinScaleX = Math.cos(cam.treeSpin);
    const absX = Math.max(0.18, Math.abs(spinScaleX));

    ctx.save();
    ctx.globalAlpha = tree3DFade;
    ctx.translate(metrics.imgCx, metrics.imgCy + yShift);
    ctx.scale(spinScaleX < 0 ? -absX : absX, 1);
    ctx.drawImage(fallbackFrontImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

    // Subtle dark-to-lit bottom-to-top veil matching WebGL awakening if WebGL is unavailable
    if (cam.climbP < 0.99) {
      const litStop = clamp(1 - cam.garlandHeadH, 0.02, 0.98);
      const vg = ctx.createLinearGradient(0, -drawH * 0.5, 0, drawH * 0.5);
      vg.addColorStop(0, 'rgba(6, 12, 26, 0.84)');
      vg.addColorStop(Math.max(0, litStop - 0.06), 'rgba(6, 12, 26, 0.80)');
      vg.addColorStop(Math.min(1, litStop + 0.08), 'rgba(6, 12, 26, 0.0)');
      vg.addColorStop(1, 'rgba(6, 12, 26, 0.0)');
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = vg;
      ctx.fillRect(-drawW * 0.5, -drawH * 0.5, drawW, drawH);
    }
    ctx.restore();
  }

  // --- Twinkling Background Stars ---
  function initTwinkleStars() {
    const container = document.getElementById('twinkle-stars');
    if (!container) return;
    const frag = document.createDocumentFragment();
    const count = window.innerWidth < 760 ? 55 : 95;

    for (let i = 0; i < count; i += 1) {
      const star = document.createElement('span');
      star.className = 'sky-star';
      const size = (1.2 + Math.random() * 2.2).toFixed(1);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 64).toFixed(2)}%`;
      star.style.setProperty('--twinkle-dur', `${(2.8 + Math.random() * 4.2).toFixed(2)}s`);
      star.style.setProperty('--twinkle-delay', `${(-Math.random() * 5).toFixed(2)}s`);
      frag.appendChild(star);
    }
    container.appendChild(frag);
  }

  // --- Particle Helpers ---
  function spawnGlitterBurst(x, y, count, colors, speedScale = 1, sizeRange = [1.5, 2.5], blur = 8) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.7 + Math.random() * 2.3) * speedScale;
      glitterParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        size: sizeRange[0] + Math.random() * sizeRange[1],
        alpha: 1,
        decay: 0.014 + Math.random() * 0.016,
        color: colors[i % colors.length],
        gravity: 0.03,
        blur,
      });
    }
  }

  function spawnSnowflakeStarBurst(x, y) {
    // 18 tiny rotating pastel-pink mini-snowflakes blossoming gently outward ("nổ nhẹ")
    const flakeColors = ['#ffb3d4', '#ffd1e6', '#fff0f7'];
    for (let i = 0; i < 18; i += 1) {
      const ang = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const spd = 0.9 + Math.random() * 1.5;
      miniSnowParticles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.35,
        r: 3.0 + Math.random() * 2.4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.09,
        alpha: 0.95,
        decay: 0.012 + Math.random() * 0.008,
        color: flakeColors[i % flakeColors.length],
      });
    }
    // 30 fine pastel-pink & rosy-pearl micro-sparkles drifting softly
    spawnGlitterBurst(x, y, 30, ['#ff9ec8', '#ffc2dd', '#ffe3f0', '#ffffff'], 0.95, [1.0, 1.0], 6);
  }

  function drawMiniSnowflake2D(targetCtx, x, y, r, rot, color, alpha) {
    targetCtx.save();
    targetCtx.translate(x, y);
    targetCtx.rotate(rot);
    targetCtx.globalAlpha = alpha;
    targetCtx.strokeStyle = color;
    targetCtx.lineCap = 'round';
    targetCtx.lineWidth = Math.max(0.8, r * 0.22);
    targetCtx.shadowColor = '#ff9ec8';
    targetCtx.shadowBlur = 6;
    for (let k = 0; k < 6; k += 1) {
      targetCtx.beginPath();
      targetCtx.moveTo(0, 0);
      targetCtx.lineTo(0, -r);
      // Small V-chevron crystal side ticks
      const ty = -r * 0.62;
      const tl = r * 0.30;
      targetCtx.moveTo(0, ty);
      targetCtx.lineTo(-tl * 0.72, ty - tl * 0.65);
      targetCtx.moveTo(0, ty);
      targetCtx.lineTo(tl * 0.72, ty - tl * 0.65);
      targetCtx.stroke();
      targetCtx.rotate(Math.PI / 3);
    }
    targetCtx.restore();
  }

  function getTopHeartCenter() {
    const heartEl = document.getElementById('tree-top-heart');
    if (!heartEl) return { x: window.innerWidth / 2, y: window.innerHeight * 0.25 };
    const r = heartEl.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  // --- Soft Multi-Depth Snowfall Initialization ---
  function initSnowfall() {
    const count = window.innerWidth < 760 ? 55 : 95;
    for (let i = 0; i < count; i += 1) {
      const depth = Math.random();
      snowFlakes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1.1 + depth * 2.8,
        vy: 0.34 + depth * 0.68,
        vx: (Math.random() - 0.5) * 0.24,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.22 + Math.random() * 0.42,
        alpha: 0.28 + depth * 0.58,
        soft: depth > 0.72,
      });
    }
  }

  // --- Santa's Sleigh 12s Flight Cycle (Image 4 sprite + delicate fine glitter trail) ---
  function triggerSantaFlight() {
    const sleigh = document.getElementById('santa-sleigh');
    if (!sleigh || santaActive) return;
    santaActive = true;
    santaStartTs = performance.now();
    sleigh.style.opacity = '1';
  }

  function updateSantaFlight(ts) {
    if (!santaActive) return;
    const sleigh = document.getElementById('santa-sleigh');
    if (!sleigh) return;

    const elapsed = ts - santaStartTs;
    const progress = elapsed / SANTA_FLIGHT_MS;

    if (progress >= 1) {
      santaActive = false;
      sleigh.style.opacity = '0';
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const startX = -w * 0.24;
    const endX = w * 1.18;
    const x = startX + (endX - startX) * progress;

    // Playful bobbing wavy arc across the sky
    const arcLift = Math.sin(progress * Math.PI) * (-h * 0.055);
    const waveBob = Math.sin(progress * Math.PI * 5.2) * 14;
    const yOffset = arcLift + waveBob;
    const tiltDeg = Math.cos(progress * Math.PI * 5.2) * 3.8 - 2.5;

    sleigh.style.transform = `translate3d(${x.toFixed(1)}px, ${yOffset.toFixed(1)}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;

    // Fine, small, delicate trailing glitter particles behind sleigh runners
    const rect = sleigh.getBoundingClientRect();
    const spawnCount = Math.random() < 0.65 ? 2 : 1;
    const trailColors = ['#fff0c2', '#ffd1e6', '#ffffff'];
    for (let i = 0; i < spawnCount; i += 1) {
      glitterParticles.push({
        x: rect.left + rect.width * 0.16 + (Math.random() - 0.5) * 16,
        y: rect.top + rect.height * 0.72 + (Math.random() - 0.5) * 10,
        vx: -0.35 - Math.random() * 0.55,
        vy: 0.12 + Math.random() * 0.38,
        size: 0.75 + Math.random() * 1.35,
        alpha: 0.78,
        decay: 0.013 + Math.random() * 0.012,
        color: trailColors[Math.floor(Math.random() * trailColors.length)],
        gravity: 0.012,
        blur: 4,
      });
    }
  }

  // --- Start Image-Based 3D WebGL Tree + Twin Lace Garland Entry ---
  function startVideo2Entry() {
    initIntroSprites();
    tree3d = initTree3DWebGL();
    if (!tree3d) {
      initFallbackImage();
    } else {
      resizeTree3DCanvas();
    }

    if (tree3dCanvas) {
      tree3dCanvas.style.display = tree3d ? 'block' : 'none';
      tree3dCanvas.style.opacity = '1';
    }

    introActive = true;
    introStartTs = performance.now();

    const treeWrap = document.getElementById('pink-tree-wrapper');
    const heartEl = document.getElementById('tree-top-heart');
    const stageEl = document.getElementById('christmas-stage');

    if (heartEl) {
      heartEl.style.transform = 'translate(-50%, 0)';
      const hr = heartEl.getBoundingClientRect();
      heartRestOffsetPx = hr.top + hr.height * 0.5;
      heartEl.style.opacity = '0';
    }
    if (treeWrap) {
      treeWrap.style.opacity = '0';
      treeWrap.style.transform = '';
    }

    // Trigger Feliz Navidad background music right as the 3D tree + lace garland intro starts
    if (window.ChristmasAudio) {
      try {
        sessionStorage.removeItem('christmasAutoPlay');
      } catch (_) {
        // Ignore storage errors
      }
      window.ChristmasAudio.play().catch(() => {});
    }

    window.setTimeout(() => {
      if (stageEl) stageEl.classList.remove('is-entering');
    }, VILLAGE_REVEAL_MS);

    window.setTimeout(() => {
      heartIgnited = true;
      if (heartEl) {
        heartEl.classList.add('is-ignited');
        heartEl.style.opacity = '1';
      }
      const pt = getTopHeartCenter();
      spawnSnowflakeStarBurst(pt.x, pt.y);
    }, FLARE_START_MS + 70);

    window.setTimeout(() => {
      introActive = false;
      if (treeWrap) {
        treeWrap.style.opacity = '1';
        treeWrap.style.transform = '';
      }
      if (heartEl) {
        heartEl.style.transform = 'translate(-50%, 0)';
        heartEl.style.opacity = '1';
      }
      if (tree3dCanvas) {
        tree3dCanvas.style.opacity = '0';
        tree3dCanvas.style.display = 'none';
      }
      if (stageEl) stageEl.classList.remove('is-entering');
      startAmbientCycles();
    }, INTRO_TOTAL_MS);
  }

  function renderVideo2Intro(ts) {
    if (!introActive || !sprites) return;
    const treeWrap = document.getElementById('pink-tree-wrapper');
    const heartEl = document.getElementById('tree-top-heart');
    if (!treeWrap) return;

    const elapsed = ts - introStartTs;
    const entryFade = Math.min(1, elapsed / 380);
    const metrics = getTreeImageMetrics();
    const cam = getIntroCameraState(elapsed);

    // Cross-fade into crisp pink-tree.png only after camera settles at 4π orthographic
    const xfadeT =
      elapsed >= XFADE_START_MS
        ? clamp((elapsed - XFADE_START_MS) / (XFADE_END_MS - XFADE_START_MS), 0, 1)
        : 0;
    const xfadeEase = easeInOutCubic(xfadeT);
    const tree3DFade = entryFade * (1 - xfadeEase);

    // Render true 3D WebGL tree + hardware-occluded twin lace garlands (or 2D fallback)
    if (tree3d) {
      renderTree3DWebGL(tree3d, metrics, cam, elapsed, ts, tree3DFade);
    } else {
      renderTree3DFallback2D(metrics, cam, tree3DFade);
    }

    // Sync #pink-tree-wrapper cleanly during final cross-fade
    if (elapsed >= XFADE_START_MS) {
      treeWrap.style.opacity = xfadeEase.toFixed(3);
      treeWrap.style.transform = '';
    }

    // Sync #tree-top-heart (faceted pink crystal star) onto projected spire apex and ease to resting pixel position
    const starTopY = getStarTopY();
    if (heartEl && heartIgnited) {
      const apexP = projectWorldPoint(0, starTopY, 0, metrics, cam);
      const restMidY = heartRestOffsetPx != null ? heartRestOffsetPx : apexP.sy;
      const dy = (apexP.sy - restMidY) * (1 - xfadeEase);
      const sc = 1 + (cam.camScale * apexP.invW - 1) * (1 - xfadeEase);
      heartEl.style.transform = `translate(-50%, ${dy.toFixed(1)}px) scale(${sc.toFixed(3)})`;
    }

    // Gentle pastel-pink burst ("nổ nhẹ") strictly at the crystal star topper when both snowflakes meet
    if (elapsed >= FLARE_START_MS && elapsed <= FLARE_END_MS) {
      const fT = (elapsed - FLARE_START_MS) / (FLARE_END_MS - FLARE_START_MS);
      const flareAlpha = Math.sin(fT * Math.PI);
      const ringEase = 1 - Math.pow(1 - fT, 2.6);
      const apex = projectWorldPoint(0, starTopY, 0, metrics, cam);
      const bloomR = (42 + fT * 54) * cam.camScale * apex.invW;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = flareAlpha * 0.68;
      ctx.drawImage(sprites.starFlare, apex.sx - bloomR, apex.sy - bloomR, bloomR * 2, bloomR * 2);

      // Thin expanding pastel-pink ripple ring
      const rRing = (10 + ringEase * 64) * cam.camScale * apex.invW;
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = (1 - fT) * 0.72;
      ctx.strokeStyle = 'rgba(255, 196, 224, 0.92)';
      ctx.lineWidth = Math.max(0.9, 2.2 * (1 - fT * 0.65));
      ctx.shadowColor = '#ff9ec8';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(apex.sx, apex.sy, rRing, 0, Math.PI * 2);
      ctx.stroke();

      // 6 slender 60°-spaced pastel-pink crystal rays
      const rayLen = bloomR * 1.15;
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowBlur = 0;
      ctx.translate(apex.sx, apex.sy);
      for (let rIdx = 0; rIdx < 3; rIdx += 1) {
        ctx.save();
        ctx.rotate(rIdx * (Math.PI / 3) + fT * 0.18);
        const rg = ctx.createLinearGradient(-rayLen, 0, rayLen, 0);
        rg.addColorStop(0, 'rgba(255, 179, 212, 0)');
        rg.addColorStop(0.32, `rgba(255, 179, 212, ${(flareAlpha * 0.56).toFixed(3)})`);
        rg.addColorStop(0.5, `rgba(255, 245, 250, ${(flareAlpha * 0.85).toFixed(3)})`);
        rg.addColorStop(0.68, `rgba(255, 179, 212, ${(flareAlpha * 0.56).toFixed(3)})`);
        rg.addColorStop(1, 'rgba(255, 179, 212, 0)');
        ctx.fillStyle = rg;
        ctx.fillRect(-rayLen, -1.1, rayLen * 2, 2.2);
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.globalCompositeOperation = 'source-over';
  }

  function triggerTopHeartHop() {
    if (!heartIgnited) return;
    const heartEl = document.getElementById('tree-top-heart');
    if (!heartEl) return;

    heartEl.classList.remove('is-hopping');
    void heartEl.offsetWidth;
    heartEl.classList.add('is-hopping');

    const pt = getTopHeartCenter();
    spawnGlitterBurst(pt.x, pt.y - 6, 26, ['#ff7eb6', '#ffb8da', '#ffd9ec', '#ffffff'], 1.15, [1.4, 2.3], 8);

    window.setTimeout(() => {
      heartEl.classList.remove('is-hopping');
    }, 950);
  }

  function startAmbientCycles() {
    if (ambientStarted) return;
    ambientStarted = true;

    window.setInterval(triggerTopHeartHop, TOP_HEART_INTERVAL_MS);

    window.setTimeout(() => {
      triggerSantaFlight();
      window.setInterval(triggerSantaFlight, SANTA_INTERVAL_MS);
    }, 1200);
  }

  // --- Main Canvas Render Loop ---
  function startCanvasLoop() {
    canvas = document.getElementById('christmas-fx-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      resizeTree3DCanvas();
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    function frame(ts) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';

      // 1. Realistic soft snowfall
      for (const f of snowFlakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(ts * 0.001 + f.swayPhase) * f.swayAmp;
        if (f.y > h + 10) {
          f.y = -10;
          f.x = Math.random() * w;
        }
        if (f.x < -10) f.x = w + 10;
        if (f.x > w + 10) f.x = -10;

        if (f.soft) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.4);
          grad.addColorStop(0, `rgba(244, 250, 255, ${f.alpha.toFixed(2)})`);
          grad.addColorStop(1, 'rgba(244, 250, 255, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(240, 248, 255, ${f.alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Image-Based True 3D WebGL Tree + Twin Lace Garlands Intro
      renderVideo2Intro(ts);

      // 3. Santa's Sleigh update
      updateSantaFlight(ts);

      // 4. Glitter bursts & fine Santa trail particles
      ctx.globalCompositeOperation = 'source-over';
      for (let i = glitterParticles.length - 1; i >= 0; i -= 1) {
        const g = glitterParticles[i];
        g.x += g.vx;
        g.y += g.vy;
        g.vy += g.gravity;
        g.alpha -= g.decay;
        if (g.alpha <= 0) {
          glitterParticles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = g.alpha;
        ctx.fillStyle = g.color;
        ctx.shadowColor = g.color;
        ctx.shadowBlur = g.blur != null ? g.blur : 8;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Gently drifting pastel-pink mini-snowflakes from topper burst ("nổ nhẹ")
      for (let i = miniSnowParticles.length - 1; i >= 0; i -= 1) {
        const ms = miniSnowParticles[i];
        ms.x += ms.vx;
        ms.y += ms.vy;
        ms.vx *= 0.968;
        ms.vy = ms.vy * 0.968 + 0.014;
        ms.rot += ms.vRot;
        ms.alpha -= ms.decay;
        if (ms.alpha <= 0) {
          miniSnowParticles.splice(i, 1);
          continue;
        }
        drawMiniSnowflake2D(ctx, ms.x, ms.y, ms.r, ms.rot, ms.color, ms.alpha);
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  // --- Gift Picture Loader (Probes .png, .jpg, .jpeg, .webp + clean fallback) ---
  function loadGiftPicture(giftNum, frameEl) {
    frameEl.innerHTML = '';

    const tryIndex = (idx) => {
      if (idx >= PICTURE_EXTENSIONS.length) {
        frameEl.innerHTML = `
          <svg viewBox="0 0 220 220" width="100%" height="100%" aria-label="Khung ảnh quà ${giftNum}">
            <rect x="6" y="6" width="208" height="208" rx="14" fill="#fff7fa" stroke="#f0b6c8" stroke-width="2" />
            <path d="M110,92 C110,92 86,76 86,60 C86,50 94,44 102,44 C107,44 109,47 110,51 C111,47 113,44 118,44 C126,44 134,50 134,60 C134,76 110,92 110,92 Z" fill="#ee85a6" />
            <text x="110" y="132" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="22" font-weight="600" fill="#9c425c">Gift ${giftNum}</text>
            <text x="110" y="160" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="14" fill="#b36c82">pictures/gift${giftNum}.png</text>
          </svg>
        `;
        return;
      }

      const img = new Image();
      img.alt = `Món quà kỷ niệm số ${giftNum}`;
      img.onload = () => {
        frameEl.innerHTML = '';
        frameEl.appendChild(img);
      };
      img.onerror = () => tryIndex(idx + 1);
      img.src = `../pictures/gift${giftNum}${PICTURE_EXTENSIONS[idx]}`;
    };

    tryIndex(0);
  }

  // --- Interactive 5 Gift Boxes & 2 Hanging Cards ---
  function initModals() {
    const giftModal = document.getElementById('gift-modal');
    const giftBackdrop = document.getElementById('gift-modal-backdrop');
    const giftClose = document.getElementById('gift-modal-close');
    const giftDialog = giftModal ? giftModal.querySelector('.gift-stage-dialog') : null;
    const activeGiftBox = document.getElementById('active-gift-box');
    const giftPhotoFrame = document.getElementById('gift-photo-frame');

    const cardModal = document.getElementById('card-modal');
    const cardBackdrop = document.getElementById('card-modal-backdrop');
    const cardClose = document.getElementById('card-modal-close');
    const letterHeading = document.getElementById('letter-heading');
    const letterBody = document.getElementById('letter-body');
    const letterSignature = document.getElementById('letter-signature');

    let isGiftOpened = false;

    function openGiftModal(giftNum) {
      if (!giftModal || !giftDialog || !activeGiftBox || !giftPhotoFrame) return;
      const t = GIFT_THEMES[giftNum] || GIFT_THEMES[3];

      isGiftOpened = false;
      giftDialog.classList.remove('is-box-opened');
      activeGiftBox.classList.remove('is-opened');
      activeGiftBox.style.setProperty('--box-hi', t.hi);
      activeGiftBox.style.setProperty('--box-color', t.box);
      activeGiftBox.style.setProperty('--box-lo', t.lo);
      activeGiftBox.style.setProperty('--lid-hi', t.lidHi);
      activeGiftBox.style.setProperty('--lid-color', t.lid);
      activeGiftBox.style.setProperty('--ribbon-hi', t.ribHi);
      activeGiftBox.style.setProperty('--ribbon-color', t.rib);

      loadGiftPicture(giftNum, giftPhotoFrame);

      giftModal.classList.add('is-open');
      giftModal.setAttribute('aria-hidden', 'false');
    }

    function closeGiftModal() {
      if (!giftModal || !giftDialog) return;
      giftModal.classList.remove('is-open');
      giftModal.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        giftDialog.classList.remove('is-box-opened');
        isGiftOpened = false;
      }, 280);
    }

    document.querySelectorAll('.gift-box-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const giftNum = Number(btn.dataset.gift);
        openGiftModal(giftNum);
      });
    });

    if (activeGiftBox) {
      activeGiftBox.addEventListener('click', () => {
        if (isGiftOpened || !giftDialog) return;
        isGiftOpened = true;
        activeGiftBox.classList.add('is-opened');
        giftDialog.classList.add('is-box-opened');

        const rect = activeGiftBox.getBoundingClientRect();
        spawnGlitterBurst(
          rect.left + rect.width / 2,
          rect.top + rect.height * 0.3,
          30,
          ['#ffe39e', '#ffa3ca', '#ffffff'],
          1.3,
          [1.4, 2.3],
          8
        );
      });
    }

    if (giftClose) giftClose.addEventListener('click', closeGiftModal);
    if (giftBackdrop) giftBackdrop.addEventListener('click', closeGiftModal);

    // Greeting Cards (Strictly text only)
    function openCardModal(cardNum) {
      const data = GREETING_CARDS[cardNum];
      if (!data || !cardModal || !letterHeading || !letterBody || !letterSignature) return;

      letterHeading.textContent = data.heading;
      letterBody.innerHTML = '';
      data.paragraphs.forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        letterBody.appendChild(p);
      });
      letterSignature.textContent = data.signature;

      cardModal.classList.add('is-open');
      cardModal.setAttribute('aria-hidden', 'false');
    }

    function closeCardModal() {
      if (!cardModal) return;
      cardModal.classList.remove('is-open');
      cardModal.setAttribute('aria-hidden', 'true');
    }

    document.querySelectorAll('.hanging-card').forEach((cardBtn) => {
      cardBtn.addEventListener('click', () => {
        const cardNum = Number(cardBtn.dataset.card);
        openCardModal(cardNum);
      });
    });

    if (cardClose) cardClose.addEventListener('click', closeCardModal);
    if (cardBackdrop) cardBackdrop.addEventListener('click', closeCardModal);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeGiftModal();
        closeCardModal();
      }
    });
  }

  // --- Background Audio Integration ---
  function initAudioToggle() {
    const btn = document.getElementById('audio-toggle-btn');
    const iconPlay = document.getElementById('audio-icon-play');
    const iconPause = document.getElementById('audio-icon-pause');
    if (!btn || !window.ChristmasAudio) return;

    const syncIcon = (playing) => {
      if (iconPlay) iconPlay.style.display = playing ? 'none' : 'block';
      if (iconPause) iconPause.style.display = playing ? 'block' : 'none';
    };

    window.ChristmasAudio.onChange(syncIcon);
    syncIcon(window.ChristmasAudio.getState());

    btn.addEventListener('click', () => {
      window.ChristmasAudio.toggle();
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    initTwinkleStars();
    initSnowfall();
    startCanvasLoop();
    initModals();
    initAudioToggle();

    window.PortalTransition.initDestination(() => {
      startVideo2Entry();
    });
  });
})();

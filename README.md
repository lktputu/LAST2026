# Interactive 3-Event Celebration Web App (Christmas, Anniversary, Birthday)

A romantic, interactive multi-page celebration web application featuring a lush rose-garden **Three Doors Portal** leading into three milestone events: **Christmas**, **Anniversary**, and **Birthday**.

> **Important Rule for All Sessions:** Every development session MUST read `README.md` before writing or modifying code. Any bug fixes, timing tweaks, visual adjustments, or architectural changes MUST be logged in the **Change Log** section at the bottom of this file.

---

## 1. Project Architecture & Folder Structure

```text
ANNI_LAST2026/
├── README.md                  # Master specification, asset conventions, and change log
├── index.html                 # Page 1: Landing Intro (Video 1) & Three Doors Portal (Image 1)
├── christmas/
│   └── index.html             # Page 2: Christmas Celebration Scene (Video 2 & Image 2)
├── anniversary/
│   └── index.html             # Placeholder starter page for Anniversary (unlocks Dec 31, 2026 15:00 GMT+7)
├── birthday/
│   └── index.html             # Placeholder starter page for Birthday (unlocks Jan 1, 2027 00:00 GMT+7)
├── pictures/                  # User-supplied sticker/photo assets for Christmas & Birthday
│   ├── README.txt             # Quick placement guide for Christmas gift boxes
│   ├── gift1.png .. gift5.png # 5 Christmas gift box stickers (.png/.jpg/.jpeg/.webp)
│   └── birthday/              # Dedicated folder for the 44 Birthday photos (01..44)
│       └── README.txt         # Slot-by-slot guide for all 44 photos
├── audio/                     # Background music directory
│   └── README.txt             # Instructions for adding the Vietnamese Christmas ballad .mp3
├── assets/
│   ├── svg/                   # Custom vector/pixel-art sprites and reusable artwork
│   └── sprites/               # Reserved for additional raster/sprite assets
├── styles/
│   ├── base.css               # Reset, responsive viewport rules, white-flash transition overlay
│   ├── portal.css             # Page 1: Rose cascade intro, rose garden, 3 arched doors, countdown clocks
│   ├── christmas.css          # Page 2: Night sky village, pink tree, hanging cards, 5 gift boxes, modals
│   └── birthday.css           # Page 3: Single-scroll 21st birthday experience (curtain, 20->21, ribbon, Vogue, lanyard, chat)
└── scripts/
    ├── transition.js          # Shared white-flash portal transition & destination 500ms white fade-in
    ├── audio.js               # Seamless background audio controller (Web Audio fallback + MP3 player)
    ├── portal.js              # Page 1: Rose cascade canvas/DOM intro, breathing roses, timers, 3D doors
    ├── tree3d-asset.js        # Pre-baked file://-safe WebP data URIs, silhouette profile & 3D relief map from pink-tree.png
    ├── christmas.js           # Page 2: Image-based WebGL 3D tree entry, twin snowflake trails, snow/glitter canvas, Santa sleigh, gifts & cards
    └── birthday.js            # Page 3: 44-photo loader, curtain & fire dissolve 20->21, ribbon spline, 3D Vogue book, brush reveal, lanyard physics, live chat
```

---

## 2. Visual & Design Principles

- **Pure Visual Scenes Only:** Do **NOT** render any browser chrome, floating navigation bars, title headers, instructional tooltips, or status boxes shown in the reference mockups (`Image 1` and `Image 2`).
- **Responsive Proportional Stage:** Both scenes use a responsive full-viewport stage (`100vw × 100dvh`) with preserved aspect coordinates and touch-friendly interactive hitboxes so all doors, clocks, gift boxes, and hanging cards remain aligned over their exact visual positions on both desktop and mobile screens.
- **GPU-Accelerated Rendering:** All animations use `transform`, `opacity`, CSS 3D perspective, and HTML5 `<canvas>` for particles (rose cascade, snowfall, glitter bursts, Santa's stardust trail).

---

## 3. Page 1 Specification — Landing Intro & Three Doors Portal

### A. Opening Animation (Derived from `Video 1`)
- **Backdrop:** Warm champagne-ivory (`#fdf0d8`) backdrop layer (`.intro-backdrop`).
- **0.0s – 3.7s (Rose Cascade):** Multi-layered pink, ivory-white, and peach-coral painterly roses bloom and cascade downward from the top of the screen in staggered overlapping waves until the entire viewport is covered in a dense tapestry of roses with zero gaps.
- **3.7s – 5.45s (Organic Left/Right Curtain Part):** Once full bloom completes, the warm cream backdrop fades to transparent while all roses remain **fully opaque** (`alpha = 1`). The rose curtain then splits organically down the vertical center (`x = 50%`) and slides horizontally apart to the left and right sides (`mở sang 2 bên`), without fading out, revealing the Three Doors Portal live underneath.
- **Ambient Rose Breathing:** Background roses continuously perform a slow, soothing breathing pulse (`scale(1.0)` ↔ `scale(1.055)` across staggered `5.6s–8.5s` ease-in-out cycles).

### B. Three Arched Doors (`Image 1`)
All three doors are equal in size, framed by green vines with tiny heart-shaped thorns and warm fairy-light bokeh:
1. **Left Door — Christmas (Unlocked Immediately):**
   - Deep winter-blue paneled arched door with snow piled along the upper arch, hanging icicles, snow-dusted threshold, pine & berry arch garland, central wreath with red bow, gold snowflake inlays, brass mail slot, and right-side handle.
   - Always clickable (`cursor: pointer`).
2. **Middle Door — Anniversary (Locked Until Target):**
   - Warm natural timber arched door wrapped in green vines with tiny heart-shaped thorns and a brass ring knocker.
   - **Countdown Clock (`Image 1`):** Positioned slightly above center (`280×190` SVG frame), featuring an antique olive-bronze double-rimmed rectangular bezel (`rx="8"`), storybook pastel-pink silk ribbon with S-wave top drape, corner under-folds, vertical side drops, and inward V-notched swallowtail ends, a plump matte-satin blush top heart with crescent rim highlight resting snugly above the bezel, and a symmetrical 9-heart V-cluster beneath. Renders warm salmon-peach **7-segment electronic LED SVG digits** (`#ffd8cc` inside `viewBox="0 0 10 16"`).
   - **Target Timestamp:** `2026-12-31T15:00:00+07:00` (December 31, 2026 at 15:00:00 GMT+7).
   - **Display Format:** `HHH:MM:SS` when total remaining hours ≥ 100, switching cleanly to `HH:MM:SS` (6 digits) when remaining hours < 100 down to `00:00:00`.
   - **Unlock Transformation:** Upon reaching `00:00:00`, the 6 clock digits are replaced sequentially (left to right, `180ms` stagger) with **pixel-art hearts** matching the size and warm pink glow of the digital segments.
3. **Right Door — Birthday (Locked Until Target):**
   - Pastel pink/peach arched door with festive triangular bunting, warm fairy lights, confetti streamers, and decorative gift boxes around the base.
   - **Countdown Clock (`Image 2`):** Positioned slightly above center (`300×220` SVG frame), styled as a luxury two-tone patterned gift box (cream left half with golden 4-point stars & dots; pastel-pink right half with delicate cream swirls & tiny pink hearts), 4 ornate baroque antique-gold corner clasps, pink satin ribbon straps with gold trim, top & bottom golden heart-scroll bezel clasps, 12 twinkling warm fairy-light sparks around the frame, a big lush pleated pastel-pink satin bow on top with rhinestone studs & star glints, hanging golden beaded heart chains & curling pink-gold streamer underneath, and rosy-white **5×7 dot-matrix pixel LED SVG digits** (`#fff0f6`).
   - **Target Timestamp:** `2027-01-01T00:00:00+07:00` (January 1, 2027 at 00:00:00 GMT+7).
   - **Unlock Transformation:** Upon reaching `00:00:00`, the 6 clock digits are replaced sequentially (left to right, `180ms` stagger) with **pixel-art gift boxes** matching the size and style of the digital segments.
- **Strict Lock Rule:** Clicking the Middle or Right door while its countdown is still running produces **zero response** (no click animation, no shake, no navigation).

### C. Door Transition & White Flash Constants
When an unlocked door is clicked (inspired by `Video_hieuung_cua.mp4`, opening **inward**):
1. **Seamless Extended Garden:** Three mirrored garden backdrop panels (`.garden-panel-left`, `.garden-panel-center`, `.garden-panel-right`) span `-100%` to `+200%` horizontally (and `-28%` vertically) with `0.3%` seam overlap plus outer-wing breathing `.garden-rose` clusters, and `.portal-stage` uses `overflow: visible` (clipped by `html, body`) so centering the Left or Right edge door never exposes a blank edge gap.
2. **Camera Approach & Center (`0ms – 720ms`):** The camera smoothly translates and zooms (`translate3d + scale`) so the selected door moves to the exact center of the viewport while non-selected doors gently dim and blur.
3. **Inward 3D Door Swing (`680ms – 1680ms`):** The door leaf swings **inward** away from the camera (`-Z`): `rotateY(+76deg)` around the left jamb (`19%`) for the Left/Middle doors, and `rotateY(-76deg)` around the right jamb (`81%`) for the Right door. Bright interior light glows through the doorway seam and spills softly onto the threshold floor.
4. **Forward Glide & White Bloom (`1520ms – 2220ms`):** The camera glides forward into the glowing white doorway while a radiant bloom fills the entire viewport with pure `#ffffff`.
5. **Solid White Hold (`500ms`):** Hold solid white (`#ffffff`) for `500ms` before changing `window.location.href` (using `sessionStorage` flag `portalTransitionWhite = "1"` so the destination page knows to start from solid white).
6. **Destination Fade-In (`500ms`):** Destination page initializes with an opaque `#ffffff` overlay, holds briefly/fades smoothly to `opacity: 0` over `500ms`, and immediately triggers its entry animation.

---

## 4. Page 2 Specification — Christmas Celebration (`christmas/`)

### A. Entry Animation (Volumetric Image-Based 3D WebGL Bottle-Brush Tree + `ui_caythong_mongmuon.mp4` Choreography)
- Immediately as the `500ms` white overlay fades out, the deep starry night sky (`#091426` → `#172c4d`) appears with the village, gifts, and cards hidden, and background music (`audio/feliz_navidad.mp3`) begins playing.
- **Volumetric 3D WebGL Pink Bottle-Brush Christmas Tree (`#christmas-tree3d-canvas`, 100% `file://`-safe):** Reconstructed directly from the user's newly uploaded snowy pink bottle-brush tree (`Image 1`, matted into `assets/sprites/pink-tree.png`, `732 × 882` RGBA) via pre-baked WebP data URIs and 3D ornament coordinates in `scripts/tree3d-asset.js` (`~381 KB`):
  - **Carved Bark Trunk & Recessed Shadowed Inner Pine Core (`coreProg`):** A furrowed wooden bark cylinder (`28 × 22`) plus a fluted shadowed rosewood/plum inner foliage core (`48 × 56`, recessed to `50–58%` radius) leaving the outer `42–50%` open for real protruding 3D branches and ornaments.
  - **`~204` Multi-Wing 3D Bottle-Brush Pine Boughs (`boughProg`, `17` staggered tiers):** Each branch consists of 3 intersecting curved 3D textured surfaces (convex upper canopy fan + `±44°` V-rib wings) textured from the `512 × 512` `sprigAtlasUrl` frosted-pink bottle-brush needle sprigs matching `Image 1`'s color quantiles, rendered in **two hardware-depth-tested passes** (opaque depth-writing core `alpha >= 0.58` + soft feathered snow-frosted needle tips `0.06 <= alpha < 0.58`).
  - **`80` True 3D Sculpted Ornaments (`ornProg` + `envProg`):** Hero front ornaments mapped directly from `Image 1`'s coordinates plus balanced `360°` side/back ornaments: glossy berry-mauve, blush-rose glitter, frosted pearl-silver, warm champagne-gold, and striped rose-pearl baubles/onion finials (with gold hanger caps), 3D twisted helical gold finials, snow-frosted pinecones, ribbon-wrapped mini branch gift boxes, and real `Image 1` cream satin-bow envelopes (`sprigAtlasUrl` quadrant `(1,1)`).
  - **3D Weaving Fairy-Light Wire & `155` Warm Micro-Bulbs (`wireProg` + `fairyProg`):** Golden wire wrapping `7.6` undulating turns with twinkling warm golden-peach micro-bulbs.
  - **3D Faceted Pink-Crystal 5-Point Star Topper (`starTopProg`):** Double-sided beveled 10-facet crystal star igniting atop the spire at `starTopY = 1.0567`.
- **Dark-to-Lit Progressive Tree Awakening & Twin Pastel-Pink Snowflakes (`0.0s – 4.58s`):**
  - The 3D tree starts in a **deep nocturnal silhouette** (`~10–12%` brightness on core/trunk/boughs/ornaments/envelopes/star, fairy bulbs OFF).
  - **Two `180°`-offset glowing 6-arm crystalline snowflakes** in a predominantly pastel-pink palette (`#ffafd2`, `#ffcce3`, `#ffe6f2`, rendered as 3D camera-facing WebGL quads with rotating dendritic crystal SDF + soft halo) spiral upward from the base to the star topper, each trailing a **slender sparkling pastel-pink comet light trail** (`trailProg`, camera-perpendicular width, `180` segments per strand) and **`440` head-weighted twinkling pastel-pink stardust & 4-ray diamond starlets** (`starProg`), all hardware depth-tested in premultiplied `source-over` blending.
  - **Dynamic 3D Point-Light & Helical-Wake Illumination (`GLSL_SNOW_LIGHT`):** Every branch, bauble, finial, pinecone, envelope, and fairy bulb lights up right around the flying 3D snowflakes (`uSnow0`, `uSnow1`) with a warm pastel-pink proximity glow and stays brightly awakened behind their helical sweep (`uTreeFullLit` smoothly locks `100%` illumination before settle).
- **3.98s – 4.82s (Gentle Pastel-Pink Collision Burst — `nổ nhẹ`):** Both snowflakes converge directly onto `(0, starTopY, 0)` and trigger a delicate pastel-pink burst (soft radial bloom, thin expanding ripple ring, 6 slender `60°`-spaced pastel-pink crystal rays, plus `18` gently drifting rotating pastel-pink mini-snowflakes & `30` fine sparkles), igniting the 3D faceted star topper and `#tree-top-heart`.
- **4.05s – 5.45s (Camera Pull-Back & Sub-Pixel Handoff):** Elevated close-up camera (`camScale: 2.32 → 1.00`, `focusH: 0.23 → 0.50`, `pitch: 0.14 → 0.00`) levels and eases perspective (`perspAmt: 1.0 → 0.0`) as rotation completes `2.0` full revolutions (`4π`), aligning over the exact `object-fit: contain` bounds of `#pink-tree-wrapper` (`top: 8.5%; bottom: 5.5%`).
- **5.32s – 6.20s (Dissolve to Final Scene):** Cross-fades cleanly into `pink-tree.png` as the snowy village, 5 pastel 3D gift boxes, and 2 aligned painted-envelope hotspots appear, then hides `#christmas-tree3d-canvas`. Includes a graceful 2D fallback if WebGL is unavailable.

### B. Ambient Scene Animations & Timing Constants
1. **Top Pink-Crystal Star on the Pink Tree:**
   - Visual: Faceted glowing pink-crystal 5-point star matching `Image 1` (`#tree-top-heart`).
   - Interval: every **`3000ms`** (`3s`).
   - Behavior: performs one full `360deg` horizontal spin (`rotateY(360deg)`) while hopping slightly upward (`translateY(-16px)`), emitting a burst of pink glitter particles matching its color (`#ff7eb6`, `#ffb8da`, `#ffd9ec`, `#ffffff`).
2. **Snowfall:**
   - Continuous `<canvas>` snowfall with gentle horizontal wind sway, soft varied depth/opacity, and cozy moderate density (~85–110 flakes on desktop, ~55 on mobile).
3. **Village Lights & Chimneys:**
   - Warm pulsing glow on cottage windows, distant cottages, and foreground vintage street lamps (`3.5s–5s` soft sine pulse).
   - Soft, faint white smoke wisps drifting gently upward from the chimneys of both foreground cottages.
4. **Santa's Sleigh:**
   - Sprite: Alpha-matted Santa & reindeer illustration from `Image 4` (`assets/sprites/santa-sleigh.png`).
   - Interval: every **`12000ms`** (`12s`), with the first flight starting shortly after entry settles.
   - Behavior: Santa and his reindeer fly across the upper night sky from **left to right** (`-24%` to `118%`) along a gentle sinusoidal bobbing wave path (`~6.4s` flight duration), dropping fine, delicate trailing glitter particles behind the sleigh runners.

### C. Interactive Gift Boxes (5 Pastel Boxes at Tree Base — `Image 1`, No Lanterns)
- All 5 pastel blush/pearl-cream/champagne-gold 3D gift boxes are arranged in a staggered three-quarter perspective cluster around the tree base (`Image 1` layout, **no lanterns**), each individually clickable (`gift1` through `gift5`).
- **3-Step Interaction Flow:**
  1. **Focus:** Clicking a box smoothly zooms & centers a large interactive 3D-styled version of that exact pastel box in the viewport while dimming/blurring (`backdrop-filter: blur(10px)`) the background.
  2. **Open Lid:** Clicking the centered box animates its ribbon-tied lid popping/tilting open (`rotateX` + upward lift) with a warm inner aura and burst of sparkles.
  3. **Photo Reveal:** A framed picture rises gracefully out of the opened box displaying the corresponding image from `../pictures/`.
- **Close/Return:** Clicking the close button (`×`) or clicking the dimmed backdrop smoothly closes the modal and returns the user to the tree base so all other boxes remain interactive.

### D. Picture Asset Convention (`pictures/`)
- Five gift slots correspond to **`gift1`** through **`gift5`** (left to right under the tree).
- **Primary paths:** `pictures/gift1.png` … `pictures/gift5.png`.
- **Supported extensions (automatic probe order):** `.png`, `.jpg`, `.jpeg`, `.webp` (e.g., if `gift1.png` is missing, the loader automatically tries `gift1.jpg`, `gift1.jpeg`, `gift1.webp`).
- **Graceful Fallback:** If no user file exists for a slot yet, the frame displays a clean, romantic illustrated SVG placeholder card indicating `giftN.png` so the interaction always works out of the box.

### E. Two Interactive Envelope Hotspots on the Tree
- Positioned transparently with a soft pulsing rose-gold shimmer aura directly over the **two painted cream satin-bow envelopes** in `Image 1`'s `pink-tree.png` (Card 1 upper-left `left: 32.7%; top: 31.3%; rotate(14deg)`; Card 2 lower-right `left: 62.2%; top: 58.3%; rotate(-12deg)`).
- **Strict Content Rule:** **Text only** inside the opened greeting cards — **no stickers, no emojis, no decorative icons**.
- **Typography:** Vietnamese-friendly romantic serif & script pairing via Google Fonts (*Cormorant Garamond* + *Playfair Display* / *Dancing Script*).
- **Card 1:** Warm, heartfelt Vietnamese letter celebrating **mùa Giáng Sinh thứ 4 bên nhau** (our 4th Christmas season together).
- **Card 2:** Sweet Vietnamese invitation asking to go out together for a Christmas date on the evening of **24/12**.

### F. Background Audio (`audio/`)
- **Primary Track Path:** `audio/feliz_navidad.mp3` (also probes `feliz-navidad.mp3`, `christmas-ballad.mp3`, `noel-ballad.mp3`, and `bgm.mp3` via `<audio>` events so it works identically on `file://` and `http://`).
- **Playback Behavior:**
  - Automatically starts playing as soon as the Christmas tree intro begins (`startVideo2Entry()`).
  - If a direct refresh blocks unmuted autoplay in the browser, the player arms a one-time gesture unlock (`pointerdown`, `touchstart`, `keydown`) instead of falling back to the Web Audio synth while a real MP3 file exists.
  - A minimal, unobtrusive circular play/pause button in the bottom-right corner lets the user toggle playback at any time.
  - Only if **no** MP3 file is present in `audio/` does the soft Web Audio API music-box lullaby fallback play.

---

## 5. Page 3 Specification — Birthday Celebration (`birthday/`, Single-Scroll)

Single-page vertical scroll experience (no sub-page navigation), built from `video_tongthe.mp4` and reference images `1.1–1.4, 2–11`, updated from `22 → 23` to **`20 → 21`**. Uses **`44` photo slots** in `pictures/birthday/` (`01`–`44`, auto-probing `.jpg/.jpeg/.png/.webp`, padded and unpadded, with styled editorial placeholders until populated):
- **Headless Looping Audio:** Preloads `audio/Happy Birthday to You.mp3` (`loop = true`) and automatically starts playback at `3.5s` (`3500ms`) from page entry (no UI player pill), keeping a silent one-time gesture unlock fallback strictly if browser autoplay policy blocks a cold direct load.
- **Opening Red Velvet Theater Curtain (`#curtain-overlay`):** Pleated red velvet curtains, gold `Now Showing`, 4-pair flip-clock countdown (`00:00:00:03 → 00`), no skip button — automatically parts left/right to unlock scroll and play music.
- **Section 1 — Cinema `20 → 21` (`#sec-cinema`, Slot `01`):** Odometer `00 → 20`, organic 2D fractal-noise burning fire/ember dissolve of `20` (charred holes inside digits, molten orange-gold edges, fine streaking sparks), transitioning into lightly blurred backdrop `01` (`blur(1.5px)`), massive centered `21`, single organic wave of 3D inflated white clay/bubble letters (`Happy Birthday`) with 3 glossy SVG birthday props (party popper cone, cream-gold cake with glowing candle, pink mini-balloon), 3-depth-layer translucent glossy latex balloons (back, overlapping mid, bokeh-blurred foreground) that fly smoothly upward from below through `21` and exit off the top once with no loop, minimal chevron-only scroll hint, and zero music player pill.
- **Section 2 — Looping Ribbon Gallery (`#sec-ribbon`, Slots `02–15`):** `Happy Birthday Sweety` editorial intro + 14 photos gliding along a smooth closed-loop ribbon path (full original color, subtle brightness lift on hover).
- **Section 3 — Polaroid Wall (`#sec-polaroids`, Slots `16–23`):** 8 tilted Polaroid cards pinned with pink 3D heart push-pins across 3 organic clusters.
- **Section 4 — 3D Page-Turning `VOGUE 21st Edition` Magazine (`#sec-magazine`, Slots `24–35`):** Clean 5-sheet interactive `rotateY(-180deg)` flipbook (click directly on pages to flip; no bottom buttons/hint text).
- **Section 5 — Scroll Zoom-Out 3-Column Bento Gallery (`#sec-zoom-gallery`, Slots `36–41, 43`):** `155dvh` sticky scroll track (using `overflow-x: clip` on `html, body` for native sticky behavior with zero black gap) zooming smoothly from centered hero photo `36` (`scale(1.58 → 1.0)`) out to the 3-column 7-photo grid (left: `37, 38`; center: `39, 36, 43`; right: `40, 41`).
- **Section 6 — Soft-Brush Portrait Reveal (`#sec-brush`, Slot `42`):** `file://`-safe `source-in` feathered brush canvas gently revealing portrait `42` behind `Happy Birthday` typography (`Hiện toàn bộ` / `Tô lại`).
- **Section 7 — Glowing iPhone Live Chat (`#sec-phone`, Slot `44`):** `IntersectionObserver`-triggered typing animation sending 4 warm golden-yellow Vietnamese birthday bubbles with circular avatar `44`, replay button, and scroll-to-top button.

---

## 5B. Middle Door Specification — 4th Anniversary (`anniversary/`, 5-Stage Experience)

Built from `video_anni_tongthe.mp4` and reference images `1–13`, using **`12` photo slots** in `pictures/anniversary/` (`01`–`12`, auto-probing `.jpg/.jpeg/.png/.webp`, padded & unpadded, with warm editorial placeholders until populated):
- **Stage 1 — Hand-Sketched Pink Gift Box (`#stage-gift`):** Blush-cream backdrop, colored-pencil pink hatched gift box inline SVG (`For you, my baby.` + `(tap to open)`), popping lid + top rose flourish on click.
- **Stage 2 — 3D Rose Petal Vortex → Pink Particle Morphing Text (`#stage-cinema`):** Fullscreen `<canvas>` on `#050205` with blooming crimson rose bud bursting into `78` 3D tumbling petals, then `2,100` glowing pink particles morphing through the exact 4 user phrases (each held cleanly for `3000ms`): `HAPPY ANNIVERSARY`, `4 NĂM LUÔN NÈ`, `THƯƠNG EM NHẤT`, `LOVE YOU`.
- **Stage 3 — Warm Vintage Parchment Scroll (`#stage-story`):** Vintage dried rose corner cluster, `From me to you.` / `This is how much I love you.` + hand-drawn sitting couple SVG, sticky quote note (`In your smile, I found my peace. / In your love, I found my home.`), and pixel-art peach-gold heart padlock (`tap to open`).
- **Stage 4 — Passkey Keypad → Rose Wreath Loader → `✓ Unlocked` (`#stage-passkey`):** Default `PASSKEY = '3112'` (editable at top of `scripts/anniversary.js`), frosted keypad `0–9` + `Clear` + keyboard input, rotating 8-rose wreath (`rose-pink.png` & `rose-white.png`), and `✓ Unlocked` fade-in.
- **Stage 5 — Secret 12-Photo Polaroid Wall & Handwritten Love Letter (`#stage-secret`):** Responsive 4-column tilted Polaroid masonry wall (`01`–`12`) with click-to-zoom lightbox, cream lined stationery card with a heartfelt 4th Anniversary Vietnamese letter, `I will always love you` / `From, your forever` closing signature, and floating `< Back` pill.

---

## 6. Timing & Target Constants Summary

| Constant | Value | Description |
| --- | --- | --- |
| `ANNIVERSARY_TARGET` | `2026-12-31T15:00:00+07:00` | Middle Door unlock target (GMT+7) |
| `BIRTHDAY_TARGET` | `2027-01-01T00:00:00+07:00` | Right Door unlock target (GMT+7) |
| `PORTAL_ZOOM_MS` | `950ms` | Camera zoom + 3D door swing duration |
| `WHITE_HOLD_MS` | `500ms` | Solid white hold before navigation |
| `DEST_WHITE_FADE_MS` | `500ms` | Destination page white overlay fade-out |
| `VIDEO1_INTRO_MS` | `4600ms` | Rose cascade duration before portal reveal |
| `VIDEO2_SPIRAL_MS` | `3800ms` | Christmas tree stardust spiral reveal |
| `TOP_HEART_INTERVAL_MS` | `3000ms` | Top heart spin + hop + glitter burst period |
| `SANTA_INTERVAL_MS` | `12000ms` | Santa's sleigh flyby interval |
| `DIGIT_UNLOCK_STAGGER_MS` | `180ms` | Sequential digit → pixel-art replacement step |

---

## 6. Change Log

- **2026-12-20 — Initial Specification:** Created `README.md` defining directory structure, `Video 1` / `Video 2` / `Image 1` / `Image 2` visual & animation specs, GMT+7 countdown targets, `pictures/` slot conventions, `audio/` setup, and timing constants.
- **2026-12-20 — Painterly UI & Visual Craft Upgrade:** Replaced flat geometric vector SVG art with high-resolution painterly storybook illustrations (`assets/sprites/`) paired with alpha-matted foreground elements, soft glassmorphism/satin 3D lighting, realistic multi-depth canvas snowfall, and refined Video 1 / Video 2 particle & reveal choreography while keeping zero UI chrome or floating text boxes.
- **2026-12-22 — Motion, Clock, Heart, Santa & Gift Cluster Refinements:**
  1. Updated `Video 1` rose curtain intro to clear the cream backdrop and split/slide opaque roses horizontally left & right (`mở sang 2 bên`) without fading out.
  2. Redesigned both countdown clocks with proportional SVG pixel-matrix LED digits (`5×7` inside `6×9` viewBox, zero overflow), softer bronze-gold rounded bezel, flowing pink silk ribbon, plump top heart, and 9-heart cluster on the Middle Door (`Image 2`), plus matching soft rounded gift-box frame on the Right Door.
  3. Updated door transition (`Video_hieuung_cua.mp4` adapted inward) so the camera translates & zooms to center the selected door first, dims other doors, swings the door **inward** (`rotateY(+76deg)` left-hinged, `rotateY(-76deg)` right-hinged) with bright seam & floor light spill, glides forward into the white bloom, and holds `#ffffff` for `500ms`.
  4. Upgraded `Video 2` entry to a zoomed-in 3D spinning conical pink tree materializing bottom-to-top with ascending stardust helix, apex flare, and smooth deceleration/zoom-out settling cleanly onto `pink-tree.png`.
  5. Replaced the top tree heart with a soft, plump, pillowy glowing glittery pink heart (`Image 3`).
  6. Processed `Image 4` into `assets/sprites/santa-sleigh.png` with clean transparency and delicate, fine trailing glitter particles.
  7. Replaced the 5 base gift boxes with a staggered 3D three-quarter perspective pastel blush/cream/champagne-gold cluster (`Image 1` layout, no lanterns) and updated modal palettes to match.
- **2026-12-22 (Update 2) — Edge-Door Bleed Fix, 3D Pine-Bough Tree + Swirling Aura Intro & `feliz_navidad.mp3`:**
  1. Extended `.garden-backdrop` from `-100%` to `+200%` horizontally (`-28%` vertically) with horizontally mirrored left/right wing panels (`0.3%` overlap), outer-wing breathing `.garden-rose` clusters, and `overflow: visible` on `.portal-stage` so centering the Left or Right outer door never reveals a blank viewport gap.
  2. Replaced the 2D circle-dot intro with a true 3D multi-tier pine-bough Christmas tree (12 drooping tiers, ~2,400 frosted rose-pink needle filaments, inner bough glows, 3D specular baubles, and helical fairy lights) wrapped in a 3D depth-occluded swirling luminous aura ribbon & double-helix stardust stream using additive `'lighter'` pre-rendered glow sprites, followed by a multi-ray crown supernova flare, pull-back to full 3D view, and seamless dissolve into `pink-tree.png` and the snowy village.
  3. Updated `scripts/audio.js` to load `../audio/feliz_navidad.mp3` first via `<audio>` events (works identically on `file://` and `http://` with no `fetch` CORS issues), trigger playback automatically on entering the Christmas tree intro, and arm a one-time gesture unlock on autoplay block without mistakenly switching to the synth fallback.
- **2026-12-22 (Update 3) — Solid 3D Spruce Tree & Twin Glowing Lace-Garland Auras (`ui_caythong_mongmuon.mp4`):**
  1. Eliminated the uncapped additive `'lighter'` white washout from `video_ui_caythong.mp4` by rendering the entire 3D tree in `source-over` across `64` Z-depth buckets: opaque dark rosewood/plum interior foliage core for real back-side occlusion, `15` drooping spruce tiers (~`4,800` matte-shaded needles), ~`86` 3D ornaments (metallic baubles with hanger caps, 3D golden bells, 3D crystal snowflakes), delicate pinpoint micro-LEDs, and an unlit-to-ignited 3D sculpted heart topper.
  2. Replaced the thick swirling smoke aura with **two 180°-offset woven scalloped lace-filigree garlands** orbiting upward in true 3D elliptical perspective (camera pitch `0.13 → 0.03`), properly occluded behind the solid tree core with subtle rim-lighting on nearby outer needle tips and a crisp topper-only starburst flare before settling into `pink-tree.png` and the snowy village.
- **2026-12-22 (Update 4) — Storybook Clocks (`Image 1` & `Image 2`) + Tapered 3D Spruce & Wide Stardust-Lace Garlands:**
  1. Redesigned `#anniversary-clock` (`280×190`) to match `Image 1`: antique olive-bronze double-rimmed rectangular bezel, S-wave folded pink silk ribbon with swallowtail ends, matte-satin blush top heart & 9-heart V-cluster beneath, and warm salmon-peach 7-segment LED SVG digits.
  2. Redesigned `#birthday-clock` (`300×220`) to match `Image 2`: two-tone patterned luxury gift box (cream stars/dots left, pastel-pink hearts/swirls right), 4 baroque gold corner clasps, top/bottom golden heart-scroll clasps, 12 warm fairy-light sparks, rhinestone-studded pleated pink satin bow, dangling golden heart chains + curling streamer, and rosy-white 5×7 dot-matrix pixel LED SVG digits.
  3. Replaced round core shadow discs in `scripts/christmas.js` with `28` tapered dark-pine core slices, `17` drooping tiers with tapered dark under-bough wedges, ~`6,400` directionally key-lit 3D spruce needles (rotating 6-step lighting), and wider twin `180°`-offset scalloped stardust-lace garlands (`1.72` wraps, figure-8 pinch into the heart topper, embedded twinkling micro-pearls, glow capped `<= 0.13`).
- **2026-12-23 (Update 5) — Image-Based 3D WebGL Pink Christmas Tree & Hardware-Occluded Twin Lace Garlands:**
  1. Replaced the procedural stick-needle 3D tree with a true hardware-depth-tested WebGL 3D reconstruction built directly from the user's uploaded `pink-tree.png` (`649 × 841` RGBA) via pre-baked `file://`-safe WebP data URIs (`frontUrl` alpha-dilated RGBA, `wrapUrl` seamless `360°` opaque RGB), `161`-row silhouette profile, and `96 × 128` 3D relief map in `scripts/tree3d-asset.js`.
  2. Built four coordinated 3D meshes in `#christmas-tree3d-canvas`: sculpted 3D relief crown with rising tier illumination wave & emissive sparkle preservation, 3D carved wooden trunk, `18` curved grazing-faded feathery pine-fringe fins + front cutout silhouette shell, and a 3D pillowed pink heart topper.
  3. Rendered the twin `180°`-offset scalloped stardust-lace garlands (picot pearl/blush borders, woven diamond tulle filigree, ~`340` 3D twinkling pearl/rose stardust points) inside the same WebGL Z-buffer using premultiplied `source-over` blending for true per-pixel occlusion and zero additive blowout, pinching in a figure-8 spiral into the topper starburst flare.
  4. Locked final resting alignment to the exact `object-fit: contain` bounds of `#pink-tree-img` inside `#pink-tree-wrapper` while completing `2.0` full revolutions (`4π`) and easing perspective smoothly to orthographic for a seamless zero-seam cross-fade (plus a 2D textured-slice fallback if WebGL is unavailable).
- **2026-12-23 (Update 6) — Volumetric 3D Bottle-Brush Tree from New `Image 1` (Real 3D Branches, 80 3D Ornaments & Crystal Star Topper):**
  1. Cleanly alpha-matted the user's newly uploaded snowy pink bottle-brush spruce (`864 × 1152`) into `assets/sprites/pink-tree.png` (`732 × 882` RGBA), preserving every outer needle, bauble (including silver baubles near the snow horizon), gold twisted finial, pinecone, branch mini gift box, and both cream satin-bow envelopes while removing the dark sky, ground gifts, snow floor, and static top star.
  2. Upgraded `scripts/tree3d-asset.js` (`~381 KB`, 100% `file://`-safe WebP data URIs) with a recessed shadowed pine core + bark texture (`coreWrapUrl`), a `512 × 512` 2×2 bottle-brush sprig + rectified envelope atlas (`sprigAtlasUrl`), `161`-row silhouette profile, and `80` mapped 3D ornaments (37 hero front positions matching `Image 1` + 43 balanced `360°` side/back ornaments).
  3. Rebuilt `#christmas-tree3d-canvas` WebGL renderer with `~204` multi-wing 3D bottle-brush pine boughs (`17` staggered tiers, two-pass solid-depth + feathered-tip rendering), recessed fluted core & bark trunk, `80` sculpted 3D ornaments (glitter rose, glossy mauve, pearl silver, champagne gold, striped baubles/onions, twisted gold finials, snow-frosted pinecones, mini gifts, real textured satin-bow envelopes), 3D weaving fairy-light wire + `155` warm golden micro-bulbs, double-sided faceted 3D pink-crystal 5-point star topper, and twin `180°`-offset depth-tested scalloped lace garlands with `420` twinkling stardust points.
  4. Replaced the settled `#tree-top-heart` heart SVG with a matching faceted glowing pink-crystal 5-point star SVG (`3s` spin + hop + glitter burst) and aligned `.hanging-card-1` / `.hanging-card-2` as seamless shimmering rose-gold hotspots directly over `Image 1`'s two painted cream satin-bow envelopes.
- **2026-12-23 (Update 7) — Twin Glowing Pastel-Pink Snowflakes, Comet Sparkle Trails, Dark-to-Lit Awakening & Gentle Topper Burst:**
  1. Replaced the twin scalloped lace ribbons with **two `180°`-offset glowing 6-arm dendritic pastel-pink crystal snowflakes** (3D camera-facing WebGL quads with rotating crystal SDF + soft halo, hardware depth-tested) trailing **slender camera-perpendicular sparkling pastel-pink comet light trails** (`180` segments/strand) and `440` head-weighted pastel-pink stardust & 4-ray diamond starlets.
  2. Added shared `GLSL_SNOW_LIGHT` 3D point-light + helical-wake illumination across `coreProg`, `boughProg`, `ornProg`, `envProg`, `wireProg`, and `fairyProg`: the 3D tree starts dark nocturnal (`~10–12%` brightness, fairy bulbs OFF, dark star silhouette) and progressively lights up with pastel-pink proximity glow right as the two snowflakes sweep upward past each branch, bauble, and bulb.
  3. Replaced the strong topper cross-flare with a gentle pastel-pink collision burst (`nổ nhẹ` at `3980ms–4820ms`): soft radial pastel-pink bloom, thin expanding ripple ring, 6 slender `60°`-spaced crystal rays, and a drifting shower of `18` rotating pastel-pink mini-snowflakes + `30` fine sparkles igniting the star topper.
- **2026-12-26 (Update 8) — Complete Single-Scroll 21st Birthday Experience (`birthday/`) & 44-Photo Folder:**
  1. Created dedicated photo directory `pictures/birthday/` with Vietnamese slot-by-slot `README.txt` guide for 44 images (`01`–`44`, auto-probing `.jpg/.jpeg/.png/.webp` padded & unpadded, with styled editorial placeholders until populated).
  2. Built `birthday/index.html`, `styles/birthday.css`, and `scripts/birthday.js` matching `video_tongthe.mp4` and reference images `1.1–1.4, 2–11` with age updated from `22 → 23` to **`20 → 21`** across a single vertical scroll: red velvet theater curtain + flip countdown, cinema odometer & fire/ember dissolve `20 → 21` + floating balloons, looping 14-photo ribbon (`02–15`), 8-card Polaroid wall with pink heart pins (`16–23`), interactive 5-sheet 3D `VOGUE 21st Edition` flipbook (`24–35`), sticky scroll zoom-out bento gallery (`36–41`), `file://`-safe soft-brush portrait reveal (`42`), physics-driven 3D swinging lanyard VIP Pass with flippable mandala back (`43`), glowing iPhone live typing birthday chat (`44`), and sleek bottom music pill (`../audio/birthday.mp3` or Web Audio music-box fallback).
- **2026-12-27 (Update 9) — Birthday Page Polish (Remove Lanyard/UI Clutter, Fractal Fire Burn, Sticky Zoom Fix & Looping `Happy Birthday to You.mp3`):**
  1. Removed `#sec-lanyard` (`Ảnh 1`), `#bday-audio-pill`, `#curtain-skip-btn` (`Mở màn`), and `.mag-controls` / `.mag-hint` (direct click-on-page flipping retained).
  2. Upgraded `initBirthdayAudio()` to headless continuous autoplay (`loop = true`) of `../audio/Happy%20Birthday%20to%20You.mp3` from curtain open with silent one-time gesture unlock on autoplay block.
  3. Replaced flat sine-clipping burn on `20` with a true 2D multi-octave value-noise organic fire dissolve (`280 × 160` local offscreen canvas, `100% file://`-safe) featuring charred burnt-through holes, multi-zone thermal glow (`white → gold → molten orange → deep red ember → charred crust`), soft blur bloom halo, and fine streaking sparks matching `Ảnh 2`.
  4. Fixed sticky scroll breakage in `#sec-zoom-gallery` by switching `html, body` from `overflow-x: hidden` to `overflow-x: clip`, reduced height `220dvh → 155dvh` (eliminating the black void), balanced zoom range `scale(1.58 → 1.0)` centered on `#36`, and reassigned slot `43` into the 3-column 7-photo Bento grid (`39, 36, 43` center column) matching `Ảnh 6` while preserving all `44/44` photo slots (`01`–`44`).
- **2026-12-27 (Update 10) — Birthday Section 1 (`#age-21-celebration`) Visual Redesign Matching Reference Image 1 (Keep Age `21`, No Music Pill):**
  1. Rebuilt `#age-21-celebration` in `birthday/index.html`, `styles/birthday.css`, and `scripts/birthday.js` into 5 depth-ordered layers: `#balloon-layer-back` (`z-index: 2`, 4 lightly blurred back balloons), `.giant-21-wrap` (`z-index: 4`, massive `clamp(10.5rem, 31vw, 23.5rem)` warm-white `21`), `#bubble-scatter-layer` (`z-index: 5`, single organic sweeping wave of 3D inflated white clay/bubble `Happy Birthday` letters + 3 glossy SVG props: tilted party popper cone, cream-gold birthday cake with glowing candle, pink mini-balloon with curly string), `#balloon-layer-mid` (`z-index: 6`, 4 semi-translucent glossy latex balloons overlapping in front of `21`), and `#balloon-layer-front` (`z-index: 9`, 2 large close-up bokeh-blurred pastel-pink & emerald-green corner balloons).
  2. Refined `.cinema-backdrop img` from `blur(4px) brightness(0.46)` to `blur(1.5px) brightness(0.6) saturate(1.08)` so backdrop photo `01` breathes naturally behind the composition, and simplified `#scroll-down-hint` to a minimal down-chevron SVG with no text (`CUỘN XUỐNG NHÉ` removed).
  3. Kept age strictly as **`21`**, preserved headless looping `Happy Birthday to You.mp3` with zero music player pill, preserved `overflow-x: clip`, and kept all `44/44` photo slots intact.
- **2026-12-27 (Update 11) — One-Shot Upward Balloon/Letter Fly-Away (`20261227-1500-20.1829589.mp4`) & `3.5s` Audio Autoplay Timeline:**
  1. Tuned `@keyframes balloonFlyUp` (`1 forwards`, no loop) to glide continuously upward from `112vh` through the Reference Image 1 hero composition (`38%`) and exit completely off the top (`-165vh`, `opacity: 0`) with true 3D depth parallax speeds across `#balloon-layer-front` (`3.6–4.0s`), `#balloon-layer-mid` (`4.2–4.8s`), and `#balloon-layer-back` (`4.8–5.4s`).
  2. Replaced `bubblePopIn`/`propPopIn` + infinite bobbing on `.bubble-char-3d` and `.bday-prop-3d` with one-shot `@keyframes bubbleFlyUp` and `@keyframes propFlyUp` (`1 forwards`, no loop, `4.6–5.3s`): `Happy Birthday` and the 3 SVG props drift upward from `+58vh`, sweep across `21` in their organic wave, and float softly away (`-68vh`, `opacity: 0`) leaving giant `21` crisp and clean.
  3. Added hidden `<audio id="bday-bgm" src="../audio/Happy%20Birthday%20to%20You.mp3" preload="auto" loop playsinline></audio>` in `birthday/index.html` and upgraded `initBirthdayAudio()` to trigger at `3500ms` from `DOMContentLoaded` with direct unmuted play → `NotAllowedError` muted-play/immediate-unmute attempt → `canplay` retry → silent one-time gesture unlock fallback (no UI pill).
- **2026-12-27 (Update 12) — Continuous Helium Buoyancy Engine, Smaller Glossy Balloons & 3D Balloon-Shaped `Happy Birthday` Letters:**
  1. Added shared `<svg class="bday-svg-defs">` inside `#age-21-celebration` (`birthday/index.html`) defining `#balloonLetterFill` pearl-white radial gradient and `#balloonLetter3D` specular-lighting SVG filter (`feGaussianBlur` + `feSpecularLighting` + `feDropShadow`, 100% `file://`-safe).
  2. Rebuilt `.bubble-char-3d` letters as inline SVG 3D inflated puffy white balloon letters with rounded strokes, knot, and delicate curly string, spaced horizontally at ~`6.3%` center-to-center (`~1` full letter-width gap between adjacent letters) across the giant `21` stage alongside the 3 scaled-down birthday props.
  3. Resized the glossy latex balloons across 3 depth layers (`12` balloons total: `4` back, `5` mid, `3` bokeh foreground) down to more balanced, natural proportions (`50–98px` back, `60–120px` mid, `68–146px` bokeh front) with tightened string heights (`clamp(72px, 14vh, 138px)`).
  4. Replaced one-shot CSS `@keyframes balloonFlyUp` / `bubbleFlyUp` / `propFlyUp` with a continuous `requestAnimationFrame` helium buoyancy loop (`startCelebrationFloatEngine()`, paused automatically off-screen via `IntersectionObserver`): both the colorful balloons and the `Happy Birthday` balloon-letter wave glide smoothly bottom-to-top with natural sinusoidal drift, gentle tilt wobble, zero mid-screen pause or fade, and seamless bottom wrap-around.
- **2026-12-27 (Update 13) — 2× Larger 2-Line `Happy / Birthday` Balloon Letters & One-Shot Non-Looping Flight:**
  1. Doubled `.bubble-char-3d` letter size from `clamp(44px, 4.2vw, 66px)` to `clamp(88px, 8.6vw, 134px)` across `styles/birthday.css` and `scripts/birthday.js`.
  2. Split the balloon-letter wave into 2 clean rows: `Happy` (`H, a, p, p, y` at `22%–78%`, `waveY: 0–30px`) above `Birthday` (`B, i, r, t, h, d, a, y` at `11.5%–88.5%`, `waveY: 172–202px`), with the 3 festive props (party popper, cake, mini pink balloon) centered cleanly between the two rows (`waveY: 108–114px`).
  3. Switched `stepCelebrationFloat()` to one-shot non-looping flight (`done` flag per balloon, `waveDone` flag for the letter wave): each balloon and the `Happy / Birthday` wave glide upward from bottom to completely past the top edge once, hide cleanly (`visibility: hidden`), and stop the `requestAnimationFrame` loop (`floatRunning = false`).
- **2026-12-27 (Update 14) — Keep Full Original Color on Section 2 Ribbon Gallery:**
  1. Removed `filter: grayscale(78%) contrast(0.96)` from `.ribbon-card` in `styles/birthday.css` so all 14 ribbon photos render in full natural color by default.
  2. Updated `.ribbon-card:hover` to `filter: brightness(1.04) contrast(1.03)` for a subtle lift without shifting color.
- **2026-12-27 (Update 15) — Full Uncropped Image Display Across Natural Aspect Ratios (Sections 2–6):**
  1. Switched Section 2 (`.ribbon-card`) from fixed `1:1` crop to auto-sized natural aspect framing (`max-width: clamp(76px, 7.8vw, 112px)`, `max-height: clamp(86px, 9.4vw, 132px)`, `object-fit: contain`).
  2. Switched Section 3 (`.polaroid-frame`) from fixed `4 / 4.6` crop to auto-height uncropped framing (`max-height: clamp(190px, 24vw, 290px)`, `object-fit: contain`, `#f7f4ee` background).
  3. Switched Section 4 VOGUE magazine images (`.vogue-cover-img img`, `.mag-photo-box img`, `.mag-whos-photo img`, `.mag-framed-img img`, `.mag-mem-hero img`) and Section 5 Bento grid (`.bento-item img`) to `object-fit: contain` with harmonized matte backgrounds (`#f4efe6` cream inside magazine pages, `#121216` inside Bento).
  4. Switched Section 6 soft-brush canvas (`initBrushReveal()` in `scripts/birthday.js`) from cover to contain scaling so portrait `42.jpg` reveals 100% uncropped, and added `object-position: center 20%` on Section 7 circular avatar (`.phone-avatar img`).
- **2026-12-27 (Update 16) — Restore Full-Bleed Frame Sizes & Upgrade Magazine Pages 02, 04, 08:**
  1. Reverted Sections 2–6 back to their original crisp full-bleed `object-fit: cover` frames (`.ribbon-card` `1:1` keeping full original color, `.polaroid-frame` `4 / 4.6`, `.vogue-cover-img` & magazine photos, `.bento-item`, and `initBrushReveal()` cover math). Kept `object-position: center 20%` on `.phone-avatar img`.
  2. Fixed page 02 (`A CURATED GLIMPSE`, `.toc-grid-2x2`) overflow by adding `min-height: 0; padding: 2px 6px 4px;` and `margin-bottom: 18px` on `.mag-toc-right .mag-caption-center` so all 4 photo boxes, caption, and page number `02` fit cleanly inside the page.
  3. Redesigned pages 04 (`.mag-stack-2`) and 08 (`.mag-mem-pair`) from stacked horizontal rectangles into 2-column staggered `9:16` editorial frames (first photo upper-left, second photo lower-right) with `object-position: center 22%`.
- **2026-12-28 (Update 17) — Complete 4th Anniversary Experience (Middle Door `anniversary/`) & 12-Photo Folder:**
  1. Created `pictures/anniversary/` with slot-by-slot Vietnamese `README.txt` for `12` images (`01`–`12`, auto-probing `.jpg/.jpeg/.png/.webp`, padded & unpadded, with styled editorial placeholders).
  2. Rebuilt `anniversary/index.html` and created `styles/anniversary.css` & `scripts/anniversary.js` faithfully matching `video_anni_tongthe.mp4` and reference images `1–13` across 5 stages: hand-sketched pink gift box (`For you, my baby.`), dark canvas 3D blooming rose & petal vortex transitioning into glowing pink particle morphing text (`HAPPY ANNIVERSARY`, `4 NĂM LUÔN NÈ`, `THƯƠNG EM NHẤT`, `LOVE YOU` — each held for `3000ms`), warm vintage parchment scroll (`From me to you.`, hand-drawn couple SVG, quote note, pixel heart padlock), passkey keypad (`PASSKEY = '3112'`) with rotating 8-rose wreath loader and `✓ Unlocked` reveal, and the 12-photo scattered Polaroid wall with lightbox + lined handwritten Vietnamese love letter + `I will always love you` footer.
- **2026-12-28 (Update 18) — Static Gift Box, Reliable Click Target, Scroll Fix & `YÊU EM CỨ ĐỂ ANH.mp3` Audio:**
  1. Removed idle floating animation and hover/active transforms on `.gift-sketch-btn` in `styles/anniversary.css` so the hand-sketched gift box sits completely still and easy to click; expanded click target to `#gift-center-wrap` (box + heading + `(tap to open)`).
  2. Added hidden looping `<audio id="anni-bgm" src="../audio/Y%C3%8AU%20EM%20C%E1%BB%A8%20%C4%90%E1%BB%82%20ANH.mp3">` in `anniversary/index.html` and `startAnniAudio()` called synchronously inside the gift click handler for guaranteed unmuted playback from the moment the gift is opened.
  3. Added explicit `height: auto; overflow-y: auto;` on `html, body` in `styles/anniversary.css` to override `base.css`'s `overflow: hidden; height: 100%;` so Stages 3 & 5 scroll smoothly.
- **2026-12-28 (Update 19) — Fix Invisible `#stage-passkey` Click-Blocking Bug:**
  1. Added `.anni-stage:not(.is-active), .anni-stage:not(.is-active) * { pointer-events: none !important; }` and scoped `.passkey-subview.is-active` to `.stage-passkey.is-active .passkey-subview.is-active` in `styles/anniversary.css`. Previously, `#passkey-view-pad` (inside inactive `#stage-passkey`, `z-index: 60`) overrode `visibility` and `pointer-events` and silently intercepted all clicks on `#stage-gift`.
- **2026-12-28 (Update 20) — Bespoke Anniversary Illustrations, 8s Real Velvet Petals, Uniform Pink Burst, Wrong-Passkey Popup & Handwriting Letter Reveal:**
  1. Generated and cleanly alpha-matted 4 bespoke raster sprites in `assets/sprites/`: `anni-gift-box.png` (hand-sketched colored-pencil pink gift box matching Image 2), `anni-petals-sheet.png` (2×2 matte velvet crimson rose petals with pale blush bases matching Image 4), `anni-couple.png` (watercolor sitting couple holding hands matching Image 8), and `anni-dried-roses.png` (vintage dried terracotta rose corner cluster matching Image 8).
  2. Refined both pixel-art heart padlocks to a softer `24×24` pastel peach-apricot style matching Image 9 and expanded `.story-lock-wrap` to `88vh` so the padlock sits serenely centered on warm parchment.
  3. Rebuilt `startCinemaSequence()` in `scripts/anniversary.js`: `8000ms` (full 8s) continuous stream of 95 real velvet rose petals drifting outward in 3D perspective → center-to-fullscreen explosion of `2,300` uniform round rose-pink beads matching the petal color (Image 5) → smooth coalescence into the 4 user phrases (3s hold each).
  4. Removed `.passkey-hint` (`Gợi ý: 3112`) and added `#passkey-wrong-modal` showing `"Mon cần mật khẩu phải khum, hun 1 cái có 1 số ❤️"` on wrong passkey entry.
  5. Added `prepareLetterSpans()` / `startLetterWriting()` (`IntersectionObserver`-triggered smooth character-by-character handwriting reveal with gentle blinking ink caret and natural punctuation pauses, zero layout shift).
- **2026-12-28 (Update 21) — True 3D Z-Tunnel Rose Choreography (`20261228-0801-10.5192540.mp4`) & Exact 12-Photo Polaroid Fit:**
  1. Rebuilt `startCinemaSequence()` in `scripts/anniversary.js` on a pure `#000000` backdrop with a pre-rendered `512×512` depth-of-field blurred copy of `anni-petals-sheet.png` (`bctx.filter = 'blur(5px)'`, feature-guarded): `0–0.95s` rotating crimson rose bud (`14` golden-angle petals) → `0.95–1.75s` dramatic close-up lens fly-through (`18` blurred petals) → `1.1–8.0s` depth-sorted 3D perspective Z-tunnel (`118` petals with organic wave surges) → `8.0–9.95s` radial burst of `2,600` uniform fine ruby-pink dots (`r = 1.45–1.9px`) settling across the viewport → 4 user phrases (`3000ms` hold each).
  2. Matched all 12 Polaroid frames (`anniversary/index.html`, `styles/anniversary.css`) to the exact natural pixel dimensions measured in `pictures/anniversary/` (`r-3-4`, `r-9-16`, `r-1-1`, `r-4-3`, and `r-strip` `853 / 2560`) balanced cleanly across 4 columns (`4.44 / 4.44 / 4.75 / 4.00`), plus dynamic `box.style.aspectRatio = \`\${natW} / \${natH}\`` sync in `hydrateGalleryPhotos()` so zero pixels are ever cropped even if photos are swapped later.

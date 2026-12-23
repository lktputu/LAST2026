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
├── pictures/                  # User-supplied sticker/photo assets for the 5 Christmas gift boxes
│   ├── README.txt             # Quick placement guide
│   ├── gift1.png              # Gift Box 1 sticker (supports .png, .jpg, .jpeg, .webp via fallback loader)
│   ├── gift2.png              # Gift Box 2 sticker
│   ├── gift3.png              # Gift Box 3 sticker
│   ├── gift4.png              # Gift Box 4 sticker
│   └── gift5.png              # Gift Box 5 sticker
├── audio/                     # Background music directory
│   └── README.txt             # Instructions for adding the Vietnamese Christmas ballad .mp3
├── assets/
│   ├── svg/                   # Custom vector/pixel-art sprites and reusable artwork
│   └── sprites/               # Reserved for additional raster/sprite assets
├── styles/
│   ├── base.css               # Reset, responsive viewport rules, white-flash transition overlay
│   ├── portal.css             # Page 1: Rose cascade intro, rose garden, 3 arched doors, countdown clocks
│   └── christmas.css          # Page 2: Night sky village, pink tree, hanging cards, 5 gift boxes, modals
└── scripts/
    ├── transition.js          # Shared white-flash portal transition & destination 500ms white fade-in
    ├── audio.js               # Seamless background audio controller (Web Audio fallback + MP3 player)
    ├── portal.js              # Page 1: Rose cascade canvas/DOM intro, breathing roses, timers, 3D doors
    ├── tree3d-asset.js        # Pre-baked file://-safe WebP data URIs, silhouette profile & 3D relief map from pink-tree.png
    └── christmas.js           # Page 2: Image-based WebGL 3D tree entry, twin lace garlands, snow/glitter canvas, Santa sleigh, gifts & cards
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

## 5. Timing & Target Constants Summary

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

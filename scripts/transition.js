/**
 * Shared portal transition controller:
 * - Page 1:
 *   1. Camera translates & zooms so the clicked door moves to exact viewport center
 *      while non-selected doors gently dim & blur.
 *   2. Door leaf swings INWARD (-Z) with bright seam & threshold floor light spill.
 *   3. Camera glides forward through the glowing white doorway into a solid #ffffff screen.
 *   4. Holds solid white for 500ms, then navigates to the target page.
 * - Destination Page: Starts from solid white, fades out over 500ms,
 *   then invokes the destination entry animation callback.
 */
window.PortalTransition = (() => {
  const FOCUS_MS = 720;
  const SWING_START_MS = 680;
  const BLOOM_START_MS = 1520;
  const BLOOM_END_MS = 2220;
  const WHITE_HOLD_MS = 500;
  const DEST_WHITE_FADE_MS = 500;
  const STORAGE_KEY_WHITE = 'portalTransitionWhite';

  let isNavigating = false;

  function triggerDoorExit({
    stageEl,
    doorEl,
    targetUrl,
    extraSessionFlags = {},
  }) {
    if (isNavigating) return;
    isNavigating = true;

    const overlay = document.getElementById('white-transition-overlay');
    const frameEl = doorEl.closest('.door-arch-frame') || doorEl;
    const slotEl = doorEl.closest('.door-slot');

    // Measure stage & selected door so we can center the door at exact viewport midpoint
    const stageRect = stageEl.getBoundingClientRect();
    const doorRect = frameEl.getBoundingClientRect();
    const doorCx = doorRect.left + doorRect.width * 0.5;
    const doorCy = doorRect.top + doorRect.height * 0.5;
    const viewCx = window.innerWidth * 0.5;
    const viewCy = window.innerHeight * 0.5;
    const dx = viewCx - doorCx;
    const dy = viewCy - doorCy;

    const focusScale = Math.max(
      1.45,
      Math.min(
        2.35,
        Math.min(
          (window.innerHeight * 0.80) / doorRect.height,
          (window.innerWidth * 0.78) / doorRect.width
        )
      )
    );

    // Persist transition state & optional autoplay flag for destination page
    try {
      sessionStorage.setItem(STORAGE_KEY_WHITE, '1');
      Object.entries(extraSessionFlags).forEach(([k, v]) => {
        sessionStorage.setItem(k, String(v));
      });
    } catch (_) {
      // Ignore storage errors in strict privacy modes
    }

    // Stage 1 (0ms – 720ms): Move selected door smoothly to center & zoom in
    stageEl.style.transformOrigin = `${(doorCx - stageRect.left).toFixed(1)}px ${(doorCy - stageRect.top).toFixed(1)}px`;
    stageEl.style.transition = `transform ${FOCUS_MS}ms cubic-bezier(0.25, 0.9, 0.3, 1)`;

    if (slotEl) slotEl.classList.add('is-selected-slot');
    stageEl.classList.add('is-focusing-door');
    frameEl.classList.add('is-door-active');

    stageEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${focusScale.toFixed(3)})`;

    // Stage 2 (680ms – 1680ms): Swing door INWARD with radiant seam & floor light spill
    window.setTimeout(() => {
      frameEl.classList.add('is-door-swinging');
      doorEl.classList.add('is-opening');
    }, SWING_START_MS);

    // Stage 3 (1520ms – 2220ms): Glide forward through open white doorway & flood screen white
    window.setTimeout(() => {
      stageEl.style.transition = `transform ${BLOOM_END_MS - BLOOM_START_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`;
      stageEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${(focusScale * 3.1).toFixed(3)})`;
      frameEl.classList.add('is-blooming');
      if (overlay) {
        overlay.classList.add('is-fading-in');
      }
    }, BLOOM_START_MS);

    // Stage 4: Lock pure solid #ffffff and hold for full 500ms before navigating
    window.setTimeout(() => {
      if (overlay) {
        overlay.classList.remove('is-fading-in');
        overlay.classList.add('is-solid');
      }

      window.setTimeout(() => {
        window.location.href = targetUrl;
      }, WHITE_HOLD_MS);
    }, BLOOM_END_MS);
  }

  function initDestination(onRevealStart) {
    const overlay = document.getElementById('white-transition-overlay');

    try {
      sessionStorage.removeItem(STORAGE_KEY_WHITE);
    } catch (_) {
      // Ignore storage errors
    }

    if (!overlay) {
      if (typeof onRevealStart === 'function') onRevealStart();
      return;
    }

    overlay.classList.add('is-solid');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.classList.remove('is-solid');
        overlay.classList.add('is-fading-out');

        if (typeof onRevealStart === 'function') {
          onRevealStart();
        }

        window.setTimeout(() => {
          overlay.style.display = 'none';
        }, DEST_WHITE_FADE_MS + 60);
      });
    });
  }

  return {
    triggerDoorExit,
    initDestination,
    FOCUS_MS,
    SWING_START_MS,
    BLOOM_START_MS,
    BLOOM_END_MS,
    WHITE_HOLD_MS,
    DEST_WHITE_FADE_MS,
  };
})();

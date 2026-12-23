/**
 * Background Audio Controller for the Christmas Celebration Page.
 * Loads ../audio/feliz_navidad.mp3 first (with fallbacks) directly via <audio>
 * element events so playback works identically on both file:// and http://.
 * Falls back to a gentle Web Audio music-box lullaby ONLY if no MP3 file exists.
 */
window.ChristmasAudio = (() => {
  const CANDIDATE_TRACKS = [
    '../audio/feliz_navidad.mp3',
    '../audio/feliz-navidad.mp3',
    '../audio/christmas-ballad.mp3',
    '../audio/noel-ballad.mp3',
    '../audio/bgm.mp3',
  ];

  let audioEl = null;
  let resolvePromise = null;
  let hasResolvedTrack = false;
  let isPlaying = false;
  let useSynthFallback = false;
  let gestureUnlockArmed = false;

  // Web Audio gentle music-box fallback state (used only when no MP3 exists)
  let ctx = null;
  let synthTimer = null;
  let masterGain = null;
  let noteStep = 0;

  const LULLABY_NOTES = [
    { f: 392.0, d: 0.9 },
    { f: 440.0, d: 0.45 },
    { f: 392.0, d: 0.9 },
    { f: 329.63, d: 1.6 },
    { f: 392.0, d: 0.9 },
    { f: 440.0, d: 0.45 },
    { f: 392.0, d: 0.9 },
    { f: 329.63, d: 1.6 },
    { f: 587.33, d: 1.1 },
    { f: 587.33, d: 0.55 },
    { f: 493.88, d: 1.6 },
    { f: 523.25, d: 1.1 },
    { f: 523.25, d: 0.55 },
    { f: 392.0, d: 1.6 },
    { f: 440.0, d: 1.1 },
    { f: 440.0, d: 0.55 },
    { f: 523.25, d: 0.9 },
    { f: 493.88, d: 0.45 },
    { f: 440.0, d: 0.9 },
    { f: 392.0, d: 0.9 },
    { f: 440.0, d: 0.45 },
    { f: 392.0, d: 0.9 },
    { f: 329.63, d: 1.8 },
  ];

  const listeners = new Set();

  function notify() {
    listeners.forEach((fn) => fn(isPlaying));
  }

  function tryLoadCandidate(path) {
    return new Promise((resolve) => {
      const a = new Audio();
      a.preload = 'auto';
      a.loop = true;
      a.volume = 0.52;

      let settled = false;
      const done = (result) => {
        if (settled) return;
        settled = true;
        a.removeEventListener('canplay', onReady);
        a.removeEventListener('loadeddata', onReady);
        a.removeEventListener('error', onFail);
        resolve(result);
      };
      const onReady = () => done(a);
      const onFail = () => done(null);

      a.addEventListener('canplay', onReady, { once: true });
      a.addEventListener('loadeddata', onReady, { once: true });
      a.addEventListener('error', onFail, { once: true });

      a.src = path;
      a.load();
    });
  }

  async function resolveAudioElement() {
    if (hasResolvedTrack) return audioEl;
    if (resolvePromise) return resolvePromise;

    resolvePromise = (async () => {
      for (const path of CANDIDATE_TRACKS) {
        const el = await tryLoadCandidate(path);
        if (el) {
          audioEl = el;
          hasResolvedTrack = true;
          return el;
        }
      }
      audioEl = null;
      hasResolvedTrack = true;
      return null;
    })();

    return resolvePromise;
  }

  function armGestureUnlock() {
    if (gestureUnlockArmed) return;
    gestureUnlockArmed = true;

    const unlock = () => {
      gestureUnlockArmed = false;
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('touchstart', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      if (!isPlaying) {
        play().catch(() => {});
      }
    };

    document.addEventListener('pointerdown', unlock, { capture: true, once: true });
    document.addEventListener('touchstart', unlock, { capture: true, once: true });
    document.addEventListener('keydown', unlock, { capture: true, once: true });
  }

  function playSynthNote(freq, duration) {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.08, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.16, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0008, now + duration * 1.45);

    osc.connect(env);
    harm.connect(harmGain);
    harmGain.connect(env);
    env.connect(masterGain);

    osc.start(now);
    harm.start(now);
    osc.stop(now + duration * 1.5);
    harm.stop(now + duration * 1.5);
  }

  function scheduleNextSynthNote() {
    if (!isPlaying || !useSynthFallback) return;
    const item = LULLABY_NOTES[noteStep % LULLABY_NOTES.length];
    playSynthNote(item.f, item.d);
    noteStep += 1;
    synthTimer = window.setTimeout(scheduleNextSynthNote, item.d * 780);
  }

  function startSynth() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.35;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    useSynthFallback = true;
    isPlaying = true;
    notify();
    window.clearTimeout(synthTimer);
    scheduleNextSynthNote();
    return true;
  }

  function stopSynth() {
    window.clearTimeout(synthTimer);
    synthTimer = null;
  }

  async function play() {
    if (isPlaying) return true;

    const el = await resolveAudioElement();
    if (el) {
      try {
        await el.play();
        useSynthFallback = false;
        isPlaying = true;
        notify();
        return true;
      } catch (_) {
        // Real MP3 exists but browser blocked unmuted autoplay — arm one-time gesture unlock
        // instead of falling back to synth music-box.
        isPlaying = false;
        notify();
        armGestureUnlock();
        return false;
      }
    }

    return startSynth();
  }

  function pause() {
    isPlaying = false;
    if (audioEl) {
      audioEl.pause();
    }
    stopSynth();
    notify();
  }

  async function toggle() {
    if (isPlaying) {
      pause();
      return false;
    }
    return play();
  }

  function onChange(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function getState() {
    return isPlaying;
  }

  return {
    play,
    pause,
    toggle,
    onChange,
    getState,
  };
})();

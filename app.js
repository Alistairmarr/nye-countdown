(() => {
  "use strict";

  const RESYNC_MS = 30_000;
  const CELEBRATE_MS = 180_000;
  const BANNER_MS = 18_000;
  const WARNING_MS = 60_000;
  const ANNIVERSARY_MS = 30_000;
  const LAST_TEN_MS = 10_000;
  const ANNIVERSARY_LINE = "Ancrum Fete · 12 June 2027 · 50th anniversary";
  const ANNIVERSARY_SCROLL_EVERY_MS = 600_000;
  const ANNIVERSARY_SCROLL_MS = 18_000;
  const ANNIVERSARY_SCROLL_STILL_MS = 8_000;
  const FINALE_KEY = "nye-celebrate-at";

  const MILESTONES = [
    { id: "three", atMs: 10_800_000, label: "Three hours to the bells" },
    { id: "two", atMs: 7_200_000, label: "Two hours to the bells" },
    { id: "hour", atMs: 3_600_000, label: "One hour to the bells" },
    { id: "half", atMs: 1_800_000, label: "Thirty minutes to go" },
    { id: "ten", atMs: 600_000, label: "Ten minutes — nearly there" },
    { id: "five", atMs: 300_000, label: "Five minutes to midnight" },
  ];

  /**
   * Each milestone has its own designed effect, and the room gets more composed
   * and more intense toward midnight.
   * three = a few slow champagne motes in the corners
   * two   = short copper arcs held to the side margins
   * hour  = gilt light rising at the edges
   * half  = hairline silk drawn across the top and foot of the page
   * ten   = jewel rings opening behind the clock
   * five  = a slow gold sunburst on a darkened field
   * bells = twelve measured rings, a gold halo, and quiet foil at the margins
   */
  const FX_LADDER = {
    three: {
      label: "Three hours to the bells",
      style: "candle",
      duration: WARNING_MS,
      bannerMs: WARNING_MS,
      bodyClass: "fx-three",
    },
    two: {
      label: "Two hours to the bells",
      style: "copper",
      duration: WARNING_MS,
      bannerMs: WARNING_MS,
      bodyClass: "fx-two",
    },
    hour: {
      label: "One hour to the bells",
      style: "gilt",
      duration: WARNING_MS,
      bannerMs: WARNING_MS,
      bodyClass: "fx-hour",
    },
    half: {
      label: "Thirty minutes to go",
      style: "silk",
      duration: WARNING_MS,
      bannerMs: WARNING_MS,
      bodyClass: "fx-half",
    },
    ten: {
      label: "Ten minutes — nearly there",
      style: "rings",
      duration: WARNING_MS,
      bannerMs: WARNING_MS,
      bodyClass: "fx-ten",
    },
    five: {
      label: "Five minutes to midnight",
      style: "sunburst",
      duration: WARNING_MS,
      bannerMs: WARNING_MS,
      bodyClass: "fx-five",
    },
    bells: {
      label: "Happy New Year",
      style: "chimes",
      duration: CELEBRATE_MS,
      bannerMs: 0,
      bodyClass: "fx-bells is-celebrate",
    },
  };

  const FX_BODY_CLASSES = [
    "fx-three",
    "fx-two",
    "fx-hour",
    "fx-half",
    "fx-ten",
    "fx-five",
    "fx-bells",
    "is-celebrate",
  ];

  const PHASE_CLASSES = [
    "phase-day",
    "phase-three",
    "phase-two",
    "phase-hour",
    "phase-half",
    "phase-ten",
    "phase-five",
    "phase-bells",
  ];

  let currentPhase = "day";
  /** When set, keep the celebration atmosphere instead of real time-to-midnight. */
  let phaseLockUntil = 0;

  /** @type {AudioContext | null} */
  let audioCtx = null;
  let audioUnlocked = false;

  /** Hosted MP3s on GitHub Pages (./sounds/). Synth is fallback only. */
  const SOUND_FILES = {
    three: "./sounds/three.mp3",
    two: "./sounds/two.mp3",
    hour: "./sounds/hour.mp3",
    half: "./sounds/half.mp3",
    ten: "./sounds/ten.mp3",
    five: "./sounds/five.mp3", // klaxon
    bells: "./sounds/bells.mp3",
  };

  /** @type {Record<string, HTMLAudioElement>} */
  const soundPlayers = {};
  /** @type {HTMLAudioElement | null} */
  let activeSound = null;

  /** Festive palette — gold + jewel tones (no purple). */
  const PALETTE = {
    gold: [197, 160, 89],
    champagne: [232, 213, 163],
    copper: [196, 120, 59],
    ruby: [179, 58, 74],
    emerald: [47, 122, 91],
    rose: [212, 137, 122],
    cream: [255, 248, 231],
    ink: [26, 26, 26],
  };

  const PALETTE_LIST = Object.values(PALETTE);

  function rgba(rgb, a) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function mixTone(base, amount = 0.2) {
    return base.map((c) =>
      Math.max(0, Math.min(255, Math.round(c + (Math.random() - 0.5) * 40 * amount * 5)))
    );
  }

  const els = {
    headline: document.getElementById("headline"),
    support: document.getElementById("support"),
    countdown: document.getElementById("countdown"),
    finale: document.getElementById("finale"),
    finaleTitle: document.getElementById("finale-title"),
    finaleAnniversary: document.getElementById("finale-anniversary"),
    banner: document.getElementById("milestone-banner"),
    bannerText: document.getElementById("milestone-text"),
    anniversaryScroll: document.getElementById("anniversary-scroll"),
    anniversaryScrollText: document.getElementById("anniversary-scroll-text"),
    warningAnniversary: document.getElementById("warning-anniversary"),
    lastTen: document.getElementById("last-ten"),
    lastTenDigit: document.getElementById("last-ten-digit"),
    days: document.querySelector('[data-unit="days"]'),
    hours: document.querySelector('[data-unit="hours"]'),
    minutes: document.querySelector('[data-unit="minutes"]'),
    seconds: document.querySelector('[data-unit="seconds"]'),
    canvas: document.getElementById("fx-canvas"),
  };

  const ctx = els.canvas.getContext("2d");
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /** @type {{ wallMs: number, perfMs: number }} */
  let sync = { wallMs: 0, perfMs: 0 };
  let targetMs = 0;
  let targetYear = 0;
  let celebrating = false;
  let celebrateUntil = 0;
  let holdingAnniversary = false;
  let warningAnniversaryUntil = 0;
  let rafId = 0;
  /** @type {Set<string>} */
  let firedMilestones = new Set();
  let bannerUntil = 0;
  let nextAnniversaryScrollAt = 0;
  let anniversaryScrollDue = false;
  let anniversaryScrollUntil = 0;
  let anniversaryScrollActive = false;
  /** @type {Array<any>} */
  let particles = [];
  /** @type {Array<any>} */
  let bursts = [];
  let fxMode = "idle";
  let fxUntil = 0;
  let fxGen = 0;
  let raySpin = 0;
  let flashUntil = 0;

  function pad(n, width) {
    return String(n).padStart(width, "0");
  }

  function nextNewYearMs(fromWallMs) {
    const local = new Date(fromWallMs);
    const year = local.getFullYear();
    let candidate = new Date(year, 0, 1, 0, 0, 0, 0).getTime();
    if (fromWallMs >= candidate) {
      candidate = new Date(year + 1, 0, 1, 0, 0, 0, 0).getTime();
    }
    return candidate;
  }

  function yearOfTarget(ms) {
    return new Date(ms).getFullYear();
  }

  function resyncWallClock() {
    const wallMs = Date.now();
    const perfMs = performance.now();
    sync = { wallMs, perfMs };
    return wallMs;
  }

  function nowWallMs() {
    return sync.wallMs + (performance.now() - sync.perfMs);
  }

  function padDays(n) {
    const digits = String(n);
    return digits.length >= 3 ? digits : digits.padStart(2, "0");
  }

  /**
   * Each character sits in a fixed-width cell so the clock stays put
   * when the figures change.
   */
  function setUnit(el, text) {
    if (!el || el.dataset.value === text) return;
    el.dataset.value = text;
    const cells = [];
    for (const ch of text) {
      const cell = document.createElement("span");
      cell.className = "digit";
      cell.textContent = ch;
      cells.push(cell);
    }
    el.replaceChildren(...cells);
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    els.canvas.width = Math.floor(window.innerWidth * dpr);
    els.canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function showBanner(text, ms = BANNER_MS) {
    els.bannerText.textContent = text;
    els.banner.classList.toggle("banner-note", text === ANNIVERSARY_LINE);
    els.banner.hidden = false;
    bannerUntil = nowWallMs() + ms;
  }

  function hideBanner() {
    els.banner.hidden = true;
    bannerUntil = 0;
  }

  function nextTenMinuteMark(wallMs) {
    const local = new Date(wallMs);
    const elapsed =
      local.getMinutes() * 60_000 +
      local.getSeconds() * 1000 +
      local.getMilliseconds();
    const into = elapsed % ANNIVERSARY_SCROLL_EVERY_MS;
    return wallMs + (ANNIVERSARY_SCROLL_EVERY_MS - into);
  }

  function anniversaryScrollBlocked() {
    if (celebrating || holdingAnniversary) return true;
    if (warningAnniversaryUntil) return true;
    if (document.body.classList.contains("is-last-ten")) return true;
    if (fxMode !== "idle") return true;
    if (els.banner && !els.banner.hidden) return true;
    return false;
  }

  function hideAnniversaryScroll() {
    if (!els.anniversaryScroll) return;
    els.anniversaryScroll.hidden = true;
    els.anniversaryScroll.classList.remove("is-scrolling", "is-still");
    anniversaryScrollUntil = 0;
    anniversaryScrollActive = false;
  }

  /** Sit halfway between the top of the screen and the Hogmanay title, clear of the title. */
  function placeAnniversaryScroll() {
    if (!els.anniversaryScroll || els.anniversaryScroll.hidden) return;
    const title = document.querySelector(".brand-serif");
    if (!title) return;
    const titleTop = title.getBoundingClientRect().top;
    const barH = els.anniversaryScroll.offsetHeight;
    const inset = Math.max(8, window.innerHeight * 0.02);
    const gap = Math.max(10, window.innerHeight * 0.015);
    let top = titleTop / 2 - barH / 2;
    const minTop = inset;
    const maxTop = titleTop - gap - barH;
    if (maxTop >= minTop) {
      top = Math.min(Math.max(top, minTop), maxTop);
    } else {
      top = Math.max(0, Math.min(top, maxTop));
    }
    els.anniversaryScroll.style.top = `${Math.round(top)}px`;
  }

  function startAnniversaryScroll() {
    if (!els.anniversaryScroll || anniversaryScrollBlocked()) return false;
    els.anniversaryScrollText.textContent = ANNIVERSARY_LINE;
    els.anniversaryScroll.hidden = false;
    els.anniversaryScroll.classList.remove("is-scrolling", "is-still");
    void els.anniversaryScroll.offsetWidth;
    if (reduceMotion) {
      els.anniversaryScroll.classList.add("is-still");
      anniversaryScrollUntil = nowWallMs() + ANNIVERSARY_SCROLL_STILL_MS;
    } else {
      els.anniversaryScroll.classList.add("is-scrolling");
      anniversaryScrollUntil = nowWallMs() + ANNIVERSARY_SCROLL_MS;
    }
    anniversaryScrollActive = true;
    anniversaryScrollDue = false;
    placeAnniversaryScroll();
    return true;
  }

  function tickAnniversaryScroll(wall) {
    if (anniversaryScrollActive) {
      if (anniversaryScrollBlocked() || wall >= anniversaryScrollUntil) {
        hideAnniversaryScroll();
      }
    }

    if (!nextAnniversaryScrollAt) {
      nextAnniversaryScrollAt = nextTenMinuteMark(wall);
    }

    while (wall >= nextAnniversaryScrollAt) {
      anniversaryScrollDue = true;
      nextAnniversaryScrollAt += ANNIVERSARY_SCROLL_EVERY_MS;
    }

    if (
      anniversaryScrollDue &&
      !anniversaryScrollActive &&
      !anniversaryScrollBlocked()
    ) {
      startAnniversaryScroll();
    }
  }

  function clearFxClasses() {
    document.body.classList.remove(...FX_BODY_CLASSES);
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    audioUnlocked = true;
    return audioCtx;
  }

  function getSoundPlayer(id) {
    const src = SOUND_FILES[id];
    if (!src) return null;
    if (!soundPlayers[id]) {
      const audio = new Audio(src);
      audio.preload = "auto";
      audio.playsInline = true;
      soundPlayers[id] = audio;
    }
    return soundPlayers[id];
  }

  function preloadSounds() {
    Object.keys(SOUND_FILES).forEach((id) => getSoundPlayer(id));
  }

  function unlockAudioFromGesture() {
    ensureAudio();
    // Prime HTMLAudioElements after a user gesture so autoplay is allowed later
    Object.values(soundPlayers).forEach((audio) => {
      // A later click must not mute or pause a cue that is already playing.
      if (!audio.paused && !audio.muted) return;
      try {
        audio.muted = true;
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            // A real play sets muted false while this prime is still pending.
            // Pausing then would silence the cue that just started.
            if (!audio.muted) return;
            audio.pause();
            audio.currentTime = 0;
            audio.muted = false;
          }).catch(() => {
            audio.muted = false;
          });
        } else {
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
        }
      } catch (_) {
        audio.muted = false;
      }
    });
    audioUnlocked = true;
  }

  function stopActiveSound() {
    if (!activeSound) return;
    try {
      activeSound.pause();
      activeSound.currentTime = 0;
    } catch (_) {
      /* ignore */
    }
    activeSound = null;
  }

  function playMp3(id) {
    const audio = getSoundPlayer(id);
    if (!audio) return false;
    stopActiveSound();
    try {
      audio.muted = false;
      // Max HTMLMediaElement volume; loudness lives in the MP3s themselves
      audio.volume = 1;
      audio.currentTime = 0;
      const playPromise = audio.play();
      activeSound = audio;
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Autoplay still blocked — fall back to Web Audio synth
          playSynthWarning(id);
        });
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function playTone(freq, start, dur, type, gainVal, slideTo) {
    const ctx = audioCtx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(slideTo, 20),
        start + dur
      );
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  function playNoiseBurst(start, dur, gainVal) {
    const ctx = audioCtx;
    if (!ctx) return;
    const frames = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    }
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    filter.Q.value = 0.8;
    gain.gain.setValueAtTime(gainVal, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(start);
    src.stop(start + dur + 0.02);
  }

  /**
   * Synth fallback if an MP3 fails to load/play.
   * three: quiet glass · two: short horn and glass
   * hour: soft chime · half: double chime · ten: fanfare
   * five: klaxon tones · bells: celebratory peal
   */
  function playSynthWarning(id) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + 0.02;

    switch (id) {
      case "three":
        playTone(1318.5, t0, 0.28, "sine", 0.12);
        playTone(1760, t0 + 0.04, 0.22, "triangle", 0.06);
        playTone(1174.7, t0 + 0.62, 0.26, "sine", 0.1);
        break;
      case "two":
        playTone(220, t0, 0.55, "sawtooth", 0.08);
        playTone(330, t0 + 0.08, 0.7, "triangle", 0.1);
        playTone(1568, t0 + 0.85, 0.24, "sine", 0.11);
        break;
      case "hour":
        playTone(196, t0, 2.0, "sine", 0.18);
        playTone(392, t0, 1.8, "sine", 0.22);
        playTone(493.88, t0 + 0.12, 1.9, "triangle", 0.16);
        break;
      case "half":
        playTone(440, t0, 0.8, "sine", 0.24);
        playTone(554.37, t0 + 0.1, 0.9, "triangle", 0.18);
        playTone(659.25, t0 + 0.55, 1.4, "sine", 0.26);
        playTone(880, t0 + 0.7, 1.2, "triangle", 0.16);
        break;
      case "ten":
        playTone(523.25, t0, 0.4, "square", 0.12);
        playTone(659.25, t0 + 0.18, 0.4, "square", 0.12);
        playTone(783.99, t0 + 0.36, 0.5, "square", 0.14);
        playTone(1046.5, t0 + 0.55, 1.3, "triangle", 0.2);
        playNoiseBurst(t0 + 0.55, 0.35, 0.1);
        break;
      case "five":
        // Louder klaxon-style alternating tones
        for (let i = 0; i < 8; i += 1) {
          playTone(900 + i * 12, t0 + i * 0.56, 0.28, "sawtooth", 0.2);
          playTone(620 + i * 8, t0 + i * 0.56 + 0.28, 0.28, "sawtooth", 0.2);
          playTone(110, t0 + i * 0.56, 0.4, "sine", 0.16);
        }
        break;
      case "bells":
        [98, 196, 246.94, 293.66, 392, 493.88, 587.33, 784].forEach((f, i) => {
          playTone(f, t0 + i * 0.16, 2.4 - i * 0.1, "sine", 0.18 - i * 0.01);
          playTone(f * 2, t0 + i * 0.16 + 0.04, 1.8, "triangle", 0.08);
        });
        playNoiseBurst(t0 + 0.2, 0.6, 0.1);
        playNoiseBurst(t0 + 1.2, 0.5, 0.08);
        playTone(523.25, t0 + 1.8, 2.8, "sine", 0.22);
        playTone(659.25, t0 + 1.95, 2.8, "triangle", 0.16);
        playTone(783.99, t0 + 2.1, 2.8, "sine", 0.14);
        break;
      default:
        break;
    }
  }

  function playWarningSound(id) {
    unlockAudioFromGesture();
    if (SOUND_FILES[id] && playMp3(id)) return;
    playSynthWarning(id);
  }

  function phaseFromRemaining(remaining) {
    if (celebrating || remaining <= 0) return "bells";
    if (remaining <= 300_000) return "five";
    if (remaining <= 600_000) return "ten";
    if (remaining <= 1_800_000) return "half";
    if (remaining <= 3_600_000) return "hour";
    if (remaining <= 7_200_000) return "two";
    if (remaining <= 10_800_000) return "three";
    return "day";
  }

  function warmthForPhase(phase, remaining) {
    if (phase === "bells") return 1;
    if (phase === "five") return 0.92;
    if (phase === "ten") return 0.78;
    if (phase === "half") return 0.55;
    if (phase === "hour") return 0.32;
    if (phase === "two") return 0.22;
    if (phase === "three") return 0.14;
    if (remaining <= 3_600_000) {
      return Math.pow(1 - Math.max(0, remaining) / 3_600_000, 0.85);
    }
    return 0;
  }

  function applyPhase(phase, warmth) {
    if (phase !== currentPhase) {
      document.body.classList.remove(...PHASE_CLASSES);
      document.body.classList.add(`phase-${phase}`);
      currentPhase = phase;
    }
    document.documentElement.style.setProperty(
      "--phase-warmth",
      Number(warmth).toFixed(3)
    );
  }

  function lockPhase(phase, ms) {
    applyPhase(phase, warmthForPhase(phase, 0));
    phaseLockUntil = nowWallMs() + ms;
  }

  function later(ms, fn) {
    const gen = fxGen;
    window.setTimeout(() => {
      if (gen === fxGen) fn();
    }, ms);
  }

  function edgeX() {
    const w = window.innerWidth;
    return Math.random() < 0.5 ? w * Math.random() * 0.16 : w * (0.84 + Math.random() * 0.16);
  }

  function cornerX() {
    const w = window.innerWidth;
    return Math.random() < 0.5
      ? w * (0.02 + Math.random() * 0.1)
      : w * (0.88 + Math.random() * 0.1);
  }

  /** Slow champagne motes — 3 hours. Stay in the corners so the clock stays clear. */
  function spawnMotes(count) {
    const h = window.innerHeight;
    for (let i = 0; i < count; i += 1) {
      const fromFoot = Math.random() < 0.55;
      particles.push({
        kind: "mote",
        x: cornerX(),
        y: fromFoot ? h * (0.78 + Math.random() * 0.18) : h * (0.04 + Math.random() * 0.12),
        vx: (Math.random() - 0.5) * 0.12,
        vy: fromFoot ? -(0.12 + Math.random() * 0.16) : 0.04 + Math.random() * 0.06,
        size: 7 + Math.random() * 9,
        life: 1,
        decay: 0.00035 + Math.random() * 0.00025,
        color: pick([PALETTE.champagne, PALETTE.gold, PALETTE.cream]),
      });
    }
  }

  /** Short copper curves — 2 hours. Kept outside the countdown columns. */
  function spawnCopperArcs(count) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < count; i += 1) {
      const left = i % 2 === 0;
      const length = h * (0.16 + Math.random() * 0.1);
      particles.push({
        kind: "arc",
        x: left ? w * (0.035 + Math.random() * 0.03) : w * (0.935 + Math.random() * 0.03),
        y: h * (0.18 + Math.random() * 0.5),
        bulge: (left ? 1 : -1) * w * (0.018 + Math.random() * 0.012),
        length,
        width: 1.8 + Math.random() * 0.7,
        life: 1,
        decay: 0.00055 + Math.random() * 0.00025,
        color: pick([PALETTE.copper, PALETTE.gold, [168, 112, 62]]),
      });
    }
  }

  /** Quiet gilt light — 1 hour. Kept to the side margins so the clock stays clear. */
  function spawnFilaments(count) {
    const h = window.innerHeight;
    for (let i = 0; i < count; i += 1) {
      particles.push({
        kind: "filament",
        x: edgeX(),
        y: h + 20 + Math.random() * 80,
        vy: -(0.35 + Math.random() * 0.55),
        length: 48 + Math.random() * 70,
        width: 2.1 + Math.random() * 1.4,
        life: 1,
        decay: 0.0004 + Math.random() * 0.00035,
        color: pick([PALETTE.gold, PALETTE.copper, [138, 106, 46]]),
      });
    }
  }

  /** Hairline silk — 30 minutes. Travels only in the top and foot bands. */
  function spawnSilk(count) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const fromLeft = Math.random() > 0.5;
    for (let i = 0; i < count; i += 1) {
      const topBand = Math.random() < 0.5;
      particles.push({
        kind: "silk",
        x: fromLeft ? -40 : w + 40,
        y: topBand ? h * (0.06 + Math.random() * 0.1) : h * (0.86 + Math.random() * 0.08),
        vx: (fromLeft ? 1 : -1) * (1.6 + Math.random() * 1.8),
        length: 120 + Math.random() * 180,
        width: 2.3 + Math.random() * 1.2,
        life: 1,
        decay: 0.0007 + Math.random() * 0.0005,
        color: pick([PALETTE.gold, PALETTE.champagne, PALETTE.emerald, PALETTE.rose]),
      });
    }
  }

  function spawnCornerMarks() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const inset = Math.min(w, h) * 0.06;
    const spots = [
      [inset, inset],
      [w - inset, inset],
      [inset, h - inset],
      [w - inset, h - inset],
    ];
    for (const [x, y] of spots) {
      particles.push({
        kind: "diamond",
        x,
        y,
        size: 7,
        rot: Math.PI / 4,
        life: 1,
        decay: 0.0008,
        color: PALETTE.gold,
      });
    }
  }

  /** Slow jewel rings — 10 minutes. Open from behind the clock, not across the digits. */
  function spawnJewelRing(strength = 1) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    bursts.push({
      kind: "ring",
      x: w * 0.5,
      y: h * 0.58,
      r: 12,
      max: Math.min(w, h) * (0.22 + strength * 0.16),
      life: 1,
      decay: 0.0045,
      line: 1.4 + strength * 0.6,
      color: pick([PALETTE.gold, PALETTE.ruby, PALETTE.emerald, PALETTE.champagne]),
    });
  }

  function spawnFoil(count) {
    const h = window.innerHeight;
    for (let i = 0; i < count; i += 1) {
      particles.push({
        kind: "foil",
        x: edgeX(),
        y: -20 - Math.random() * h * 0.2,
        vx: (Math.random() - 0.5) * 0.25,
        vy: 0.45 + Math.random() * 0.7,
        w: 2.2 + Math.random() * 2.4,
        h: 8 + Math.random() * 10,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.02,
        life: 1,
        decay: 0.00035 + Math.random() * 0.0003,
        color: pick([PALETTE.gold, PALETTE.champagne, PALETTE.cream]),
      });
    }
  }

  function spawnChimeRing(index) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    bursts.push({
      kind: "ring",
      x: w * 0.5,
      y: h * 0.52,
      r: 8,
      max: Math.min(w, h) * (0.18 + (index % 4) * 0.07),
      life: 1,
      decay: 0.0032,
      line: 1.6,
      color: index % 2 === 0 ? PALETTE.gold : PALETTE.champagne,
    });
  }

  function drawCornerGlow(w, h, alpha) {
    const spots = [
      [0, 0],
      [w, 0],
      [0, h],
      [w, h],
    ];
    spots.forEach(([x, y]) => {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, Math.min(w, h) * 0.28);
      glow.addColorStop(0, rgba(PALETTE.champagne, alpha));
      glow.addColorStop(1, rgba(PALETTE.champagne, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    });
  }

  function drawEdgeWash(w, h, alpha) {
    const left = ctx.createLinearGradient(0, 0, w * 0.18, 0);
    left.addColorStop(0, rgba(PALETTE.gold, alpha));
    left.addColorStop(1, rgba(PALETTE.gold, 0));
    ctx.fillStyle = left;
    ctx.fillRect(0, 0, w * 0.18, h);
    const right = ctx.createLinearGradient(w, 0, w * 0.82, 0);
    right.addColorStop(0, rgba(PALETTE.gold, alpha));
    right.addColorStop(1, rgba(PALETTE.gold, 0));
    ctx.fillStyle = right;
    ctx.fillRect(w * 0.82, 0, w * 0.18, h);
  }

  function drawSunburst(w, h, alpha, rays, spin) {
    const cx = w * 0.5;
    const cy = h * 0.56;
    const reach = Math.hypot(w, h) * 0.55;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(spin);
    for (let i = 0; i < rays; i += 1) {
      const a = (Math.PI * 2 * i) / rays;
      const grad = ctx.createLinearGradient(0, 0, Math.cos(a) * reach, Math.sin(a) * reach);
      grad.addColorStop(0, rgba(PALETTE.champagne, 0));
      grad.addColorStop(0.28, rgba(PALETTE.gold, alpha));
      grad.addColorStop(1, rgba(PALETTE.gold, 0));
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 36, Math.sin(a) * 36);
      ctx.lineTo(Math.cos(a) * reach, Math.sin(a) * reach);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHalo(w, h, alpha) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const radius = Math.min(w, h) * 0.42;
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
    glow.addColorStop(0, rgba(PALETTE.champagne, alpha * 0.22));
    glow.addColorStop(0.55, rgba(PALETTE.gold, alpha * 0.1));
    glow.addColorStop(1, rgba(PALETTE.gold, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  /** Continuous room tone that builds with the current phase, without covering the type. */
  function ambientExcitement(phase, warmth) {
    if (reduceMotion || phase === "day") return;
    const tick = 0.03 + warmth * 0.08;
    if (Math.random() > tick) return;

    switch (phase) {
      case "three":
        if (Math.random() < 0.35) spawnMotes(1);
        break;
      case "two":
        if (Math.random() < 0.28) spawnMotes(1);
        break;
      case "hour":
        spawnFilaments(1);
        break;
      case "half":
        if (Math.random() < 0.45) spawnSilk(1);
        break;
      case "ten":
        if (Math.random() < 0.2) spawnJewelRing(0.7);
        break;
      case "five":
        break;
      case "bells":
        if (Math.random() < 0.35) spawnFoil(1);
        break;
      default:
        break;
    }
  }

  /** Page atmosphere shifts as midnight nears (independent of one-shot FX). */
  function updatePhase(remaining) {
    const now = nowWallMs();
    if (phaseLockUntil && now < phaseLockUntil) {
      ambientExcitement(currentPhase, warmthForPhase(currentPhase, 0));
      return;
    }
    if (phaseLockUntil && now >= phaseLockUntil) {
      phaseLockUntil = 0;
    }

    const phase = phaseFromRemaining(remaining);
    const warmth = warmthForPhase(phase, remaining);
    applyPhase(phase, warmth);
    ambientExcitement(phase, warmth);
  }

  function clearEffects({ keepCelebrate = false } = {}) {
    fxGen += 1;
    particles = [];
    bursts = [];
    fxMode = "idle";
    fxUntil = 0;
    flashUntil = 0;
    hideBanner();
    hideWarningAnniversary();
    clearFxClasses();
    stopActiveSound();
    if (keepCelebrate) document.body.classList.add("is-celebrate");
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  function ongoingFx() {
    const t = nowWallMs();
    switch (fxMode) {
      case "three":
        if (Math.random() < 0.16) spawnMotes(2);
        break;
      case "two":
        if (Math.random() < 0.08) spawnCopperArcs(2);
        if (Math.random() < 0.12) spawnMotes(1);
        break;
      case "hour":
        if (Math.random() < 0.28) spawnFilaments(3);
        break;
      case "half":
        if (Math.random() < 0.12) spawnSilk(2);
        break;
      case "ten":
        if (Math.random() < 0.035) spawnJewelRing(1);
        break;
      case "five":
        raySpin += 0.0018;
        break;
      case "bells":
        raySpin += 0.0011;
        if (Math.random() < 0.12) spawnFoil(2);
        if (Math.random() < 0.02) spawnChimeRing(Math.floor(Math.random() * 12));
        break;
      default:
        break;
    }
    if (fxUntil && t > fxUntil && fxMode !== "bells") {
      fxMode = "idle";
      clearFxClasses();
    }
  }

  function updateFx() {
    if (reduceMotion) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    ongoingFx();

    if (fxMode === "three") drawCornerGlow(w, h, 0.22);
    if (fxMode === "two") {
      drawCornerGlow(w, h, 0.3);
      drawEdgeWash(w, h, 0.22);
    }
    if (fxMode === "hour") drawEdgeWash(w, h, 0.52);
    if (fxMode === "five") drawSunburst(w, h, 0.28, 28, raySpin);
    if (fxMode === "bells") {
      drawHalo(w, h, 1.35);
      drawSunburst(w, h, 0.26, 36, raySpin);
    }
    if (flashUntil && nowWallMs() < flashUntil) {
      const left = (flashUntil - nowWallMs()) / 900;
      ctx.fillStyle = rgba(PALETTE.cream, 0.16 * Math.max(left, 0));
      ctx.fillRect(0, 0, w, h);
    }

    for (let i = bursts.length - 1; i >= 0; i -= 1) {
      const b = bursts[i];
      b.r += (b.max - b.r) * 0.035;
      b.life -= b.decay;
      const alpha = Math.max(b.life, 0);
      const bc = b.color || PALETTE.gold;
      ctx.strokeStyle = rgba(bc, alpha * (fxMode === "bells" ? 0.55 : 0.78));
      ctx.lineWidth = b.line || 1.5;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
      if (b.life <= 0) bursts.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life -= p.decay;
      const a = Math.max(p.life, 0);
      const c = p.color || PALETTE.gold;

      if (p.kind === "filament") {
        p.y += p.vy;
        const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.length);
        grad.addColorStop(0, rgba(c, 0));
        grad.addColorStop(0.5, rgba(c, a * 0.95));
        grad.addColorStop(1, rgba(c, 0));
        ctx.strokeStyle = grad;
        ctx.lineWidth = p.width;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y + p.length);
        ctx.stroke();
      } else if (p.kind === "silk") {
        p.x += p.vx;
        const dir = Math.sign(p.vx) || 1;
        const grad = ctx.createLinearGradient(p.x, p.y, p.x - dir * p.length, p.y);
        grad.addColorStop(0, rgba(c, Math.min(1, a * 0.95)));
        grad.addColorStop(1, rgba(c, 0));
        ctx.strokeStyle = grad;
        ctx.lineWidth = p.width;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - dir * p.length, p.y);
        ctx.stroke();
      } else if (p.kind === "diamond") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.strokeStyle = rgba(c, a * 0.9);
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      } else if (p.kind === "mote") {
        p.x += p.vx;
        p.y += p.vy;
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        glow.addColorStop(0, rgba(c, a * 0.9));
        glow.addColorStop(0.45, rgba(c, a * 0.35));
        glow.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "arc") {
        ctx.strokeStyle = rgba(c, a * 0.82);
        ctx.lineWidth = p.width;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo(p.x + p.bulge, p.y + p.length * 0.5, p.x, p.y + p.length);
        ctx.stroke();
      } else if (p.kind === "foil") {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = rgba(c, a * 0.8);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (
        p.life <= 0 ||
        p.y > h + 80 ||
        p.y < -140 ||
        p.x < -200 ||
        p.x > w + 200
      ) {
        particles.splice(i, 1);
      }
    }

    if (particles.length > 180) particles.splice(0, particles.length - 180);
    if (bursts.length > 24) bursts.splice(0, bursts.length - 24);
  }

  function playEffect(id) {
    if (id === "clear") {
      clearEffects();
      return;
    }

    const cfg = FX_LADDER[id];
    if (!cfg) return;

    hideAnniversaryScroll();
    playWarningSound(id);

    if (reduceMotion) {
      if (id !== "bells") {
        showBanner(cfg.label, cfg.bannerMs || WARNING_MS);
        later((cfg.bannerMs || WARNING_MS) + 200, () => {
          if (celebrating || holdingAnniversary) return;
          showWarningAnniversary();
        });
      }
      return;
    }

    clearFxClasses();
    if (id !== "bells") {
      celebrating = false;
      holdingAnniversary = false;
      hideFinale();
    }

    fxGen += 1;
    particles = [];
    bursts = [];
    fxMode = id;
    fxUntil = nowWallMs() + cfg.duration;
    for (const cls of cfg.bodyClass.split(/\s+/)) {
      if (cls) document.body.classList.add(cls);
    }
    if (id !== "bells") {
      showBanner(cfg.label, cfg.bannerMs || cfg.duration);
      later((cfg.duration || WARNING_MS) + 200, () => {
        if (celebrating || holdingAnniversary) return;
        showWarningAnniversary();
      });
    } else {
      hideBanner();
    }

    switch (cfg.style) {
      case "candle":
        spawnMotes(10);
        later(900, () => spawnMotes(6));
        break;
      case "copper":
        spawnMotes(8);
        spawnCopperArcs(4);
        later(700, () => spawnCopperArcs(2));
        break;
      case "gilt":
        spawnFilaments(22);
        break;
      case "silk":
        spawnSilk(8);
        spawnCornerMarks();
        later(700, () => spawnSilk(6));
        later(1500, () => spawnSilk(5));
        break;
      case "rings":
        spawnCornerMarks();
        spawnJewelRing(0.8);
        later(420, () => spawnJewelRing(1));
        later(900, () => spawnJewelRing(1.2));
        break;
      case "sunburst":
        raySpin = 0;
        spawnCornerMarks();
        break;
      case "chimes":
        raySpin = 0;
        flashUntil = nowWallMs() + 900;
        spawnCornerMarks();
        for (let i = 0; i < 12; i += 1) {
          later(i * 220, () => spawnChimeRing(i));
        }
        spawnFoil(18);
        break;
      default:
        break;
    }
  }

  function showWarningAnniversary() {
    clearEffects();
    warningAnniversaryUntil = nowWallMs() + ANNIVERSARY_MS;
    if (els.warningAnniversary) {
      els.warningAnniversary.hidden = false;
      els.warningAnniversary.textContent = ANNIVERSARY_LINE;
    }
    document.body.classList.add("is-warning-anniversary");
    hideAnniversaryScroll();
  }

  function hideWarningAnniversary() {
    warningAnniversaryUntil = 0;
    if (els.warningAnniversary) els.warningAnniversary.hidden = true;
    document.body.classList.remove("is-warning-anniversary");
  }

  function lastTenSecond(remaining) {
    return Math.max(1, Math.ceil(remaining / 1000));
  }

  function showLastTen(second) {
    if (!els.lastTen || !els.lastTenDigit) return;
    hideWarningAnniversary();
    hideBanner();
    hideAnniversaryScroll();
    els.lastTen.hidden = false;
    els.lastTenDigit.textContent = String(second);
    document.body.classList.add("is-last-ten");
  }

  function hideLastTen() {
    if (els.lastTen) els.lastTen.hidden = true;
    document.body.classList.remove("is-last-ten");
  }

  function hideFinale() {
    els.finale.hidden = true;
    els.finaleTitle.hidden = false;
    els.finaleAnniversary.hidden = true;
    document.body.classList.remove("is-celebrate", "is-anniversary");
  }

  function rememberFinale(startedAt) {
    try {
      sessionStorage.setItem(FINALE_KEY, String(startedAt));
    } catch {
      /* private mode */
    }
  }

  function showCountdownCopy() {
    els.headline.textContent = `Countdown to ${targetYear}`;
    els.support.textContent = "Ancrum Fete New Year’s Eve party";
    holdingAnniversary = false;
    hideFinale();
  }

  function showCelebrate(startedAt = nowWallMs()) {
    celebrating = true;
    holdingAnniversary = false;
    celebrateUntil = startedAt + CELEBRATE_MS;
    rememberFinale(startedAt);
    document.body.classList.add("is-celebrate");
    document.body.classList.remove("is-anniversary");
    els.finale.hidden = false;
    els.finaleTitle.hidden = false;
    els.finaleAnniversary.hidden = true;
    hideBanner();
    hideAnniversaryScroll();
    hideLastTen();
    hideWarningAnniversary();
    playEffect("bells");
  }

  function showAnniversaryHold() {
    celebrating = false;
    holdingAnniversary = true;
    celebrateUntil = 0;
    clearEffects();
    phaseLockUntil = 0;
    applyPhase("day", 0);
    document.body.classList.add("is-anniversary");
    els.finale.hidden = false;
    els.finaleTitle.hidden = true;
    els.finaleAnniversary.hidden = false;
    hideBanner();
    hideAnniversaryScroll();
  }

  function retarget(fromWallMs) {
    targetMs = nextNewYearMs(fromWallMs);
    targetYear = yearOfTarget(targetMs);
    firedMilestones = new Set();
    showCountdownCopy();
  }

  function checkMilestones(remaining) {
    if (celebrating || remaining <= 0) return;
    for (const m of MILESTONES) {
      if (remaining <= m.atMs && !firedMilestones.has(m.id)) {
        // Only fire when we've crossed into the window (not on late page load deep inside it
        // unless remaining is still above the next tighter milestone by a small margin)
        firedMilestones.add(m.id);
        // Skip if page loaded already past this mark by more than 2s into the window
        // (avoid surprise barrage). Still allow if within 2s of the threshold.
        const overdue = m.atMs - remaining;
        if (overdue < 2_000) {
          playEffect(m.id);
        }
      }
    }
  }

  function render(remaining) {
    const totalMs = Math.max(0, remaining);
    const days = Math.floor(totalMs / 86_400_000);
    const hours = Math.floor((totalMs % 86_400_000) / 3_600_000);
    const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
    const seconds = Math.floor((totalMs % 60_000) / 1000);

    setUnit(els.days, padDays(days));
    setUnit(els.hours, pad(hours, 2));
    setUnit(els.minutes, pad(minutes, 2));
    setUnit(els.seconds, pad(seconds, 2));

    els.countdown.setAttribute(
      "aria-label",
      `${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds remaining`
    );
  }

  function frame() {
    const wall = nowWallMs();
    const remaining = targetMs - wall;

    if (holdingAnniversary) {
      hideAnniversaryScroll();
      hideLastTen();
      updateFx();
      rafId = requestAnimationFrame(frame);
      return;
    }

    if (!celebrating && remaining <= 0) {
      hideLastTen();
      showCelebrate(wall);
      targetMs = nextNewYearMs(wall + 1);
      targetYear = yearOfTarget(targetMs);
      firedMilestones = new Set();
    }

    if (celebrating) {
      render(0);
      updatePhase(0);
      if (wall >= celebrateUntil) {
        showAnniversaryHold();
      }
    } else if (remaining > 0 && remaining <= LAST_TEN_MS) {
      showLastTen(lastTenSecond(remaining));
      updatePhase(remaining);
    } else {
      if (warningAnniversaryUntil && wall >= warningAnniversaryUntil) {
        hideWarningAnniversary();
      }
      render(remaining);
      checkMilestones(remaining);
      updatePhase(remaining);
    }

    if (bannerUntil && wall >= bannerUntil && fxMode !== "bells") {
      hideBanner();
    }

    tickAnniversaryScroll(wall);

    updateFx();
    rafId = requestAnimationFrame(frame);
  }

  function start() {
    resizeCanvas();
    window.addEventListener("resize", () => {
      resizeCanvas();
      placeAnniversaryScroll();
    });
    preloadSounds();
    // Browsers need a gesture before sound; unlock on first interaction
    const unlockOnce = () => {
      unlockAudioFromGesture();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce);
    window.addEventListener("keydown", unlockOnce);
    const wall = resyncWallClock();
    nextAnniversaryScrollAt = nextTenMinuteMark(wall);
    retarget(wall);

    let finaleStarted = 0;
    try {
      finaleStarted = Number(sessionStorage.getItem(FINALE_KEY)) || 0;
    } catch {
      finaleStarted = 0;
    }
    if (finaleStarted && wall - finaleStarted < 12 * 60 * 60 * 1000) {
      if (wall - finaleStarted < CELEBRATE_MS) {
        lockPhase("bells", CELEBRATE_MS - (wall - finaleStarted));
        showCelebrate(finaleStarted);
      } else {
        showAnniversaryHold();
      }
    }

    // Mark milestones already more than 2s past so a late open doesn't fire old warnings.
    // Within that window, leave them for checkMilestones so the notice can still play.
    const remaining = targetMs - wall;
    for (const m of MILESTONES) {
      if (remaining <= m.atMs - 2_000) firedMilestones.add(m.id);
    }
    updatePhase(remaining);

    setInterval(resyncWallClock, RESYNC_MS);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        const w = resyncWallClock();
        if (!celebrating && !holdingAnniversary) {
          const next = nextNewYearMs(w);
          if (next !== targetMs) {
            retarget(w);
          }
        }
      }
    });
    rafId = requestAnimationFrame(frame);
  }

  start();

  window.__nye = {
    resyncWallClock,
    nowWallMs,
    nextNewYearMs,
    playEffect,
    startAnniversaryScroll,
    hideAnniversaryScroll,
    get targetMs() {
      return targetMs;
    },
    get nextAnniversaryScrollAt() {
      return nextAnniversaryScrollAt;
    },
    get sync() {
      return { ...sync };
    },
  };
})();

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
  /** Same short window used for milestone warnings: a late frame may still start the cue. */
  const AULD_GRACE_MS = 2_000;

  /**
   * Word times for the hosted Tomas Peter recording, in seconds from the
   * trimmed file start. Lyrics follow what this performance sings.
   */
  const AULD_KARAOKE = [
    [
      { text: "Should", start: 0.45, end: 1.15 },
      { text: "auld", start: 1.15, end: 2.25 },
      { text: "acquaintance", start: 2.25, end: 3.17 },
      { text: "be", start: 3.17, end: 4.29 },
      { text: "forgot,", start: 4.29, end: 5.33 },
      { text: "and", start: 5.33, end: 6.09 },
      { text: "never", start: 6.09, end: 7.15 },
      { text: "brought", start: 7.15, end: 7.69 },
      { text: "to", start: 7.69, end: 8.29 },
      { text: "mind", start: 8.29, end: 9.85 },
    ],
    [
      { text: "Should", start: 10.23, end: 10.73 },
      { text: "auld", start: 10.73, end: 11.67 },
      { text: "acquaintance", start: 11.67, end: 12.65 },
      { text: "be", start: 12.65, end: 13.63 },
      { text: "forgot,", start: 13.63, end: 14.59 },
      { text: "and", start: 14.59, end: 15.39 },
      { text: "days", start: 15.39, end: 16.35 },
      { text: "of", start: 16.35, end: 16.75 },
      { text: "auld", start: 16.75, end: 17.27 },
      { text: "lang", start: 17.27, end: 17.87 },
      { text: "syne", start: 17.87, end: 18.65 },
    ],
    [
      { text: "For", start: 18.65, end: 20.15 },
      { text: "auld", start: 20.15, end: 21.43 },
      { text: "lang", start: 21.43, end: 22.29 },
      { text: "syne,", start: 22.29, end: 23.31 },
      { text: "my", start: 23.37, end: 23.57 },
      { text: "dear,", start: 23.57, end: 24.15 },
      { text: "for", start: 24.29, end: 24.79 },
      { text: "auld", start: 24.79, end: 25.93 },
      { text: "lang", start: 25.93, end: 26.93 },
      { text: "syne", start: 26.93, end: 28.23 },
    ],
    [
      { text: "We'll", start: 28.23, end: 29.25 },
      { text: "take", start: 29.25, end: 30.01 },
      { text: "a", start: 30.01, end: 30.51 },
      { text: "cup", start: 30.51, end: 30.81 },
      { text: "of", start: 30.81, end: 31.53 },
      { text: "kindness", start: 31.53, end: 32.45 },
      { text: "yet,", start: 32.45, end: 33.03 },
      { text: "for", start: 33.03, end: 33.91 },
      { text: "auld", start: 33.91, end: 34.99 },
      { text: "lang", start: 34.99, end: 36.17 },
      { text: "syne", start: 36.17, end: 38.15 },
    ],
    [
      { text: "We", start: 38.35, end: 38.95 },
      { text: "twa", start: 38.95, end: 39.65 },
      { text: "ran", start: 39.65, end: 40.25 },
      { text: "aboot", start: 40.25, end: 41.55 },
      { text: "the", start: 41.55, end: 42.15 },
      { text: "braes,", start: 42.15, end: 42.93 },
      { text: "and", start: 42.93, end: 43.45 },
      { text: "pou'd", start: 43.45, end: 44.05 },
      { text: "the", start: 44.05, end: 44.57 },
      { text: "gowans", start: 44.57, end: 45.41 },
      { text: "fine", start: 45.41, end: 46.65 },
    ],
    [
      { text: "We've", start: 47.07, end: 47.73 },
      { text: "wandered", start: 47.73, end: 48.47 },
      { text: "many", start: 48.47, end: 49.01 },
      { text: "a", start: 49.01, end: 49.71 },
      { text: "weary", start: 49.71, end: 50.63 },
      { text: "foot", start: 50.63, end: 51.47 },
      { text: "in", start: 51.47, end: 52.07 },
      { text: "auld", start: 52.07, end: 52.99 },
      { text: "lang", start: 52.99, end: 53.97 },
      { text: "syne", start: 53.97, end: 55.23 },
    ],
    [
      { text: "For", start: 55.29, end: 56.21 },
      { text: "auld", start: 56.21, end: 57.43 },
      { text: "lang", start: 57.43, end: 58.39 },
      { text: "syne,", start: 58.39, end: 59.35 },
      { text: "my", start: 59.45, end: 59.65 },
      { text: "dear,", start: 59.65, end: 60.25 },
      { text: "for", start: 60.35, end: 60.91 },
      { text: "auld", start: 60.91, end: 61.89 },
      { text: "lang", start: 61.89, end: 62.87 },
      { text: "syne", start: 62.87, end: 64.05 },
    ],
    [
      { text: "We'll", start: 64.13, end: 65.03 },
      { text: "take", start: 65.03, end: 65.7 },
      { text: "a", start: 65.7, end: 66.14 },
      { text: "cup", start: 66.14, end: 66.4 },
      { text: "of", start: 66.4, end: 67.03 },
      { text: "kindness", start: 67.03, end: 67.84 },
      { text: "yet,", start: 67.84, end: 68.35 },
      { text: "for", start: 68.35, end: 69.13 },
      { text: "auld", start: 69.13, end: 70.08 },
      { text: "lang", start: 70.08, end: 71.12 },
      { text: "syne", start: 71.12, end: 72.95 },
    ],
    [
      { text: "And", start: 73.62, end: 74.39 },
      { text: "here's", start: 74.39, end: 75.15 },
      { text: "a", start: 75.15, end: 75.39 },
      { text: "hand,", start: 75.39, end: 75.92 },
      { text: "my", start: 75.92, end: 76.26 },
      { text: "trusty", start: 76.26, end: 77.6 },
      { text: "friend,", start: 77.6, end: 78.25 },
      { text: "and", start: 78.25, end: 78.53 },
      { text: "here's", start: 78.53, end: 79.52 },
      { text: "a", start: 79.52, end: 79.77 },
      { text: "hand", start: 79.77, end: 80.29 },
      { text: "of", start: 80.29, end: 80.75 },
      { text: "thine", start: 80.75, end: 81.75 },
    ],
    [
      { text: "We'll", start: 81.95, end: 82.63 },
      { text: "take", start: 82.63, end: 82.97 },
      { text: "a", start: 82.97, end: 83.73 },
      { text: "cup", start: 83.73, end: 84.27 },
      { text: "of", start: 84.27, end: 84.87 },
      { text: "kindness", start: 84.87, end: 85.57 },
      { text: "yet,", start: 85.57, end: 86.27 },
      { text: "for", start: 86.27, end: 86.71 },
      { text: "auld", start: 86.71, end: 88.19 },
      { text: "lang", start: 88.19, end: 88.57 },
      { text: "syne", start: 88.57, end: 90.25 },
    ],
    [
      { text: "For", start: 90.43, end: 91.55 },
      { text: "auld", start: 91.55, end: 92.75 },
      { text: "lang", start: 92.75, end: 93.57 },
      { text: "syne,", start: 93.57, end: 94.59 },
      { text: "my", start: 94.61, end: 94.79 },
      { text: "dear,", start: 94.79, end: 95.45 },
      { text: "for", start: 95.53, end: 95.83 },
      { text: "auld", start: 95.83, end: 97.03 },
      { text: "lang", start: 97.03, end: 97.89 },
      { text: "syne", start: 97.89, end: 98.95 },
    ],
    [
      { text: "We'll", start: 98.99, end: 100.31 },
      { text: "take", start: 100.31, end: 100.95 },
      { text: "a", start: 100.95, end: 101.43 },
      { text: "cup", start: 101.43, end: 101.75 },
      { text: "of", start: 101.75, end: 102.51 },
      { text: "kindness", start: 102.51, end: 103.41 },
      { text: "yet,", start: 103.41, end: 103.93 },
      { text: "for", start: 103.93, end: 104.85 },
      { text: "auld", start: 104.85, end: 106.49 },
      { text: "lang", start: 106.49, end: 107.77 },
      { text: "syne", start: 107.77, end: 109.85 },
    ],
  ];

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
  /** When set, keep a preview atmosphere (test menu) instead of real time-to-midnight. */
  let phaseLockUntil = 0;

  /** @type {AudioContext | null} */
  let audioCtx = null;
  let audioUnlocked = false;
  let soundMuted = false;

  /** Hosted MP3s on GitHub Pages (./sounds/). Synth is fallback only. */
  const SOUND_FILES = {
    three: "./sounds/three.mp3",
    two: "./sounds/two.mp3",
    hour: "./sounds/hour.mp3",
    half: "./sounds/half.mp3",
    ten: "./sounds/ten.mp3",
    five: "./sounds/five.mp3", // klaxon
    bells: "./sounds/bells.mp3",
    auld: "./sounds/auld-lang-syne.mp3",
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
    karaoke: document.getElementById("karaoke"),
    karaokeLine: document.getElementById("karaoke-line"),
    karaokeNext: document.getElementById("karaoke-next"),
    karaokeBall: document.getElementById("karaoke-ball"),
    days: document.querySelector('[data-unit="days"]'),
    hours: document.querySelector('[data-unit="hours"]'),
    minutes: document.querySelector('[data-unit="minutes"]'),
    seconds: document.querySelector('[data-unit="seconds"]'),
    canvas: document.getElementById("fx-canvas"),
    testToggle: document.getElementById("test-toggle"),
    testBody: document.getElementById("test-body"),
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
  let lastTenPreviewUntil = 0;
  let rafId = 0;
  /** @type {Set<string>} */
  let firedMilestones = new Set();
  let bannerUntil = 0;
  let nextAnniversaryScrollAt = 0;
  let anniversaryScrollDue = false;
  let anniversaryScrollUntil = 0;
  let anniversaryScrollActive = false;
  /** Timestamp of the 00:02 cue already started or skipped. */
  let auldHandledAt = 0;
  let karaokeLineIndex = -1;
  let karaokeWordIndex = -1;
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
    if (lastTenPreviewUntil || document.body.classList.contains("is-last-ten")) return true;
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
    if (soundMuted) return;
    unlockAudioFromGesture();
    stopAuldLangSyne();
    if (SOUND_FILES[id] && playMp3(id)) return;
    playSynthWarning(id);
  }

  function hideKaraoke() {
    if (!els.karaoke) return;
    els.karaoke.hidden = true;
    document.body.classList.remove("is-karaoke");
    karaokeLineIndex = -1;
    karaokeWordIndex = -1;
  }

  function lineText(line) {
    return line.map((word) => word.text).join(" ");
  }

  function renderKaraokeLine(index) {
    const line = AULD_KARAOKE[index] || [];
    els.karaokeLine.replaceChildren();
    line.forEach((word, wordIndex) => {
      const span = document.createElement("span");
      span.className = "karaoke-word";
      span.dataset.word = String(wordIndex);
      span.textContent = word.text;
      els.karaokeLine.appendChild(span);
    });
    const next = AULD_KARAOKE[index + 1];
    els.karaokeNext.textContent = next ? lineText(next) : "";
    karaokeLineIndex = index;
    karaokeWordIndex = -1;
  }

  function placeKaraokeBall(wordIndex, progress) {
    const wordEl = els.karaokeLine.querySelector(
      `[data-word="${wordIndex}"]`
    );
    if (!wordEl || !els.karaokeBall) return;
    const box = els.karaoke.getBoundingClientRect();
    const wordBox = wordEl.getBoundingClientRect();
    const x = wordBox.left - box.left + wordBox.width / 2;
    const hop = reduceMotion ? 0 : Math.sin(Math.min(1, Math.max(0, progress)) * Math.PI) * 18;
    const y = wordBox.top - box.top - 8 - hop;
    els.karaokeBall.style.left = `${x}px`;
    els.karaokeBall.style.top = `${y}px`;
  }

  function updateKaraoke() {
    const audio = soundPlayers.auld;
    if (
      soundMuted ||
      !audio ||
      audio.paused ||
      audio.ended ||
      !els.karaoke
    ) {
      if (els.karaoke && !els.karaoke.hidden) hideKaraoke();
      return;
    }

    const time = audio.currentTime;
    let lineIndex = 0;
    for (let i = 0; i < AULD_KARAOKE.length; i += 1) {
      const line = AULD_KARAOKE[i];
      const lineEnd = line[line.length - 1].end;
      if (time <= lineEnd || i === AULD_KARAOKE.length - 1) {
        lineIndex = i;
        break;
      }
    }

    if (els.karaoke.hidden) {
      els.karaoke.hidden = false;
      document.body.classList.add("is-karaoke");
    }
    if (karaokeLineIndex !== lineIndex) renderKaraokeLine(lineIndex);

    const line = AULD_KARAOKE[lineIndex];
    let wordIndex = 0;
    for (let i = 0; i < line.length; i += 1) {
      if (time < line[i].end || i === line.length - 1) {
        wordIndex = i;
        break;
      }
    }
    if (time < line[0].start) wordIndex = 0;

    const words = els.karaokeLine.querySelectorAll(".karaoke-word");
    words.forEach((node, index) => {
      node.classList.toggle("is-sung", index < wordIndex || time >= line[index].end);
      node.classList.toggle("is-current", index === wordIndex && time >= line[0].start);
    });

    const word = line[wordIndex];
    const span = Math.max(0.08, word.end - word.start);
    const progress = (time - word.start) / span;
    placeKaraokeBall(wordIndex, progress);
    karaokeWordIndex = wordIndex;
  }

  function stopAuldLangSyne() {
    const audio = soundPlayers.auld;
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (_) {
        /* ignore */
      }
    }
    hideKaraoke();
  }

  function playAuldLangSyne() {
    if (soundMuted) return false;
    unlockAudioFromGesture();
    const audio = getSoundPlayer("auld");
    if (!audio) return false;
    if (!audio.dataset.karaokeBound) {
      audio.addEventListener("ended", hideKaraoke);
      audio.dataset.karaokeBound = "1";
    }
    stopActiveSound();
    try {
      audio.muted = false;
      audio.volume = 1;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise
          .then(() => updateKaraoke())
          .catch(() => {
            /* Autoplay blocked until the page has been interacted with. */
            hideKaraoke();
          });
      } else {
        updateKaraoke();
      }
      return true;
    } catch (_) {
      hideKaraoke();
      return false;
    }
  }

  /** Local 1 January 00:02:00 for the New Year now in progress, or the next one. */
  function auldLangSyneAt(wallMs) {
    const local = new Date(wallMs);
    const year = local.getFullYear();
    const thisYear = new Date(year, 0, 1, 0, 2, 0, 0).getTime();
    if (wallMs <= thisYear + AULD_GRACE_MS) return thisYear;
    return new Date(year + 1, 0, 1, 0, 2, 0, 0).getTime();
  }

  function maybePlayAuldLangSyne(wall) {
    const startAt = auldLangSyneAt(wall);
    if (auldHandledAt === startAt) return;
    if (wall < startAt) return;
    if (wall > startAt + AULD_GRACE_MS) {
      auldHandledAt = startAt;
      return;
    }
    if (!celebrating) return;
    auldHandledAt = startAt;
    playAuldLangSyne();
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

  function playEffect(id, { testing = false } = {}) {
    if (id === "clear") {
      clearEffects();
      return;
    }

    const cfg = FX_LADDER[id];
    if (!cfg) return;

    hideAnniversaryScroll();
    playWarningSound(id);

    if (reduceMotion && !testing) {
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
    lastTenPreviewUntil = 0;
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

  function forgetFinale() {
    try {
      sessionStorage.removeItem(FINALE_KEY);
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
      updateKaraoke();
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
      lastTenPreviewUntil = 0;
      showLastTen(lastTenSecond(remaining));
      updatePhase(remaining);
    } else if (lastTenPreviewUntil && wall < lastTenPreviewUntil) {
      showLastTen(lastTenSecond(lastTenPreviewUntil - wall));
    } else {
      if (lastTenPreviewUntil) hideLastTen();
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
    maybePlayAuldLangSyne(wall);
    updateKaraoke();

    updateFx();
    rafId = requestAnimationFrame(frame);
  }

  function bindTestMenu() {
    els.testToggle.addEventListener("click", () => {
      unlockAudioFromGesture();
      const open = els.testBody.hidden;
      els.testBody.hidden = !open;
      els.testToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    const muteBtn = document.getElementById("mute-toggle");
    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        unlockAudioFromGesture();
        soundMuted = !soundMuted;
        if (soundMuted) stopAuldLangSyne();
        muteBtn.textContent = soundMuted ? "Sound: off" : "Sound: on";
        muteBtn.setAttribute("aria-pressed", soundMuted ? "true" : "false");
      });
    }

    els.testBody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-test]");
      if (!btn) return;
      unlockAudioFromGesture();
      const id = btn.getAttribute("data-test");

      if (id === "clear") {
        phaseLockUntil = 0;
        celebrating = false;
        holdingAnniversary = false;
        forgetFinale();
        stopAuldLangSyne();
        hideLastTen();
        hideWarningAnniversary();
        playEffect(id, { testing: true });
        showCountdownCopy();
        updatePhase(Math.max(0, targetMs - nowWallMs()));
        return;
      }

      if (id === "lastten") {
        clearEffects();
        hideWarningAnniversary();
        lastTenPreviewUntil = nowWallMs() + LAST_TEN_MS;
        showLastTen(10);
        return;
      }

      if (id === "anniversary") {
        showAnniversaryHold();
        rememberFinale(nowWallMs() - CELEBRATE_MS);
        return;
      }

      if (id === "scroll") {
        startAnniversaryScroll();
        return;
      }

      if (id === "bells") {
        lockPhase("bells", CELEBRATE_MS);
        showCelebrate();
        return;
      }

      if (id === "auld") {
        playAuldLangSyne();
        return;
      }

      const cfg = FX_LADDER[id];
      // Lock atmosphere through the warning and the anniversary note that follows
      lockPhase(id, ((cfg && cfg.duration) || WARNING_MS) + ANNIVERSARY_MS);
      playEffect(id, { testing: true });
    });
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
    maybePlayAuldLangSyne(wall);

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
    bindTestMenu();
    rafId = requestAnimationFrame(frame);
  }

  start();

  window.__nye = {
    resyncWallClock,
    nowWallMs,
    nextNewYearMs,
    playEffect,
    playAuldLangSyne,
    stopAuldLangSyne,
    auldLangSyneAt,
    get auldPlaying() {
      const audio = soundPlayers.auld;
      return !!(audio && !audio.paused);
    },
    get karaokeVisible() {
      return !!(els.karaoke && !els.karaoke.hidden);
    },
    get karaokeLine() {
      return karaokeLineIndex;
    },
    hideKaraoke,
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

(() => {
  "use strict";

  const LEVELS = [
    {
      id: 1,
      name: "THE FIRST RESONANCE",
      speed: 150,
      energy: 100,
      cost: 12,
      regen: 2.2,
      gates: 2,
      dampeners: 0,
      types: 1,
      deliveries: 4,
      crystal: false,
      difficulty: "LIGHT HARD",
      description: "Focused ion steering, fast ions and winding paths; perfect crystal final calibration",
      colors: { primary: "#45e7ff", secondary: "#7b8cff", bg: "#061522" },
      targetFreq: 220,
      mission: "Complete 4 successful deliveries (L1 · LIGHT HARD).",
    },
    {
      id: 2,
      name: "THE OFF BEAT CURRENT",
      speed: 124,
      energy: 100,
      cost: 15,
      regen: 1.7,
      gates: 3,
      dampeners: 2,
      types: 1,
      deliveries: 4,
      crystal: false,
      difficulty: "MODERATE HARD",
      description: "Focused ion steering, fast ions and winding paths; perfect crystal final calibration",
      colors: { primary: "#d36cff", secondary: "#ff62bd", bg: "#160d25" },
      targetFreq: 294,
      mission: "Complete 4 successful deliveries (L2 · MODERATE HARD).",
    },
    {
      id: 3,
      name: "THE HARMONIC MAZE",
      speed: 125,
      energy: 96,
      cost: 17,
      regen: 1.45,
      gates: 4,
      dampeners: 4,
      types: 3,
      deliveries: 4,
      crystal: false,
      difficulty: "HARD",
      description: "Focused ion steering, fast ions and winding paths; perfect crystal final calibration",
      colors: { primary: "#55f0b0", secondary: "#29c9c0", bg: "#071d1b" },
      targetFreq: 330,
      mission: "Complete 4 successful deliveries (L3 · HARD).",
    },
    {
      id: 4,
      name: "CRYSTAL CALIBRATION",
      speed: 138,
      energy: 94,
      cost: 18,
      regen: 1.25,
      gates: 4,
      dampeners: 4,
      types: 3,
      deliveries: 4,
      crystal: true,
      difficulty: "VERY HARD",
      description: "Focused ion steering, fast ions and winding paths; perfect crystal final calibration",
      colors: { primary: "#ffc65c", secondary: "#ff8a42", bg: "#211702" },
      targetFreq: 440,
      mission: "Complete 4 successful deliveries with active crystal (L4 · VERY HARD).",
    },
    {
      id: 5,
      name: "THE FINAL QUADRUPOLE",
      speed: 150,
      energy: 92,
      cost: 20,
      regen: 1.05,
      gates: 5,
      dampeners: 5,
      types: 4,
      deliveries: 4,
      crystal: true,
      difficulty: "ADVANCED",
      description: "Focused ion steering, fast ions and winding paths; perfect crystal final calibration",
      colors: { primary: "#ff5878", secondary: "#b47bff", bg: "#200b12" },
      targetFreq: 523,
      mission: "Complete 4 successful deliveries with active crystal (L5 · ADVANCED).",
    },
  ];

  // Smooth ion routes per level (960x600 space), gradually increasing in complexity
  const ROUTES = {
    1: [
      { x: 90, y: 300 },
      { x: 320, y: 265 },
      { x: 640, y: 335 },
      { x: 870, y: 300 },
    ],
    2: [
      { x: 90, y: 360 },
      { x: 250, y: 170 },
      { x: 480, y: 420 },
      { x: 710, y: 190 },
      { x: 870, y: 300 },
    ],
    3: [
      { x: 90, y: 200 },
      { x: 230, y: 440 },
      { x: 400, y: 150 },
      { x: 560, y: 450 },
      { x: 720, y: 170 },
      { x: 870, y: 340 },
    ],
    4: [
      { x: 85, y: 420 },
      { x: 200, y: 140 },
      { x: 350, y: 430 },
      { x: 480, y: 240 },
      { x: 610, y: 460 },
      { x: 745, y: 145 },
      { x: 875, y: 290 },
    ],
    5: [
      { x: 85, y: 300 },
      { x: 185, y: 120 },
      { x: 315, y: 470 },
      { x: 445, y: 130 },
      { x: 560, y: 460 },
      { x: 675, y: 145 },
      { x: 775, y: 430 },
      { x: 875, y: 260 },
    ],
  };

  function sampleCatmullRom(points, segmentsPerSpan = 28) {
    const out = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      for (let s = 0; s < segmentsPerSpan; s++) {
        const t = s / segmentsPerSpan;
        const t2 = t * t;
        const t3 = t2 * t;
        const x =
          0.5 *
          (2 * p1.x +
            (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
        const y =
          0.5 *
          (2 * p1.y +
            (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
        out.push({ x, y });
      }
    }
    out.push(points[points.length - 1]);
    return out;
  }

  function getRouteSamples(levelId) {
    const pts = ROUTES[levelId] || ROUTES[1];
    return sampleCatmullRom(pts, 28);
  }

  function getPointAtProgress(samples, t) {
    const clamped = Math.max(0, Math.min(1, t));
    const idx = clamped * (samples.length - 1);
    const i0 = Math.floor(idx);
    const i1 = Math.min(samples.length - 1, i0 + 1);
    const frac = idx - i0;
    return {
      x: samples[i0].x + (samples[i1].x - samples[i0].x) * frac,
      y: samples[i0].y + (samples[i1].y - samples[i0].y) * frac,
    };
  }

  function drawRoute(lvl, elapsed) {
    const samples = getRouteSamples(lvl.id);
    if (samples.length < 2) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const tracePath = () => {
      ctx.beginPath();
      ctx.moveTo(samples[0].x, samples[0].y);
      for (let i = 1; i < samples.length; i++) {
        ctx.lineTo(samples[i].x, samples[i].y);
      }
    };

    // Dark winding outer tube casing
    tracePath();
    ctx.strokeStyle = "rgba(2, 6, 16, 0.92)";
    ctx.lineWidth = 34;
    ctx.stroke();

    // Tube metallic rim
    tracePath();
    ctx.strokeStyle = lvl.colors.secondary + "55";
    ctx.lineWidth = 28;
    ctx.stroke();

    // Dark inner bore
    tracePath();
    ctx.strokeStyle = "#040914";
    ctx.lineWidth = 22;
    ctx.stroke();

    // Glowing route aura
    tracePath();
    ctx.strokeStyle = lvl.colors.primary + "33";
    ctx.lineWidth = 14;
    ctx.stroke();

    // Glowing inner guide rail
    tracePath();
    ctx.strokeStyle = lvl.colors.secondary + "aa";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Animated dashed energy stream
    tracePath();
    ctx.setLineDash([14, 18]);
    ctx.lineDashOffset = -elapsed * (lvl.speed * 0.45);
    ctx.strokeStyle = lvl.colors.primary;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.setLineDash([]);

    // Generator & Collector chambers
    const start = samples[0];
    const end = samples[samples.length - 1];

    // Generator chamber
    ctx.beginPath();
    ctx.arc(start.x, start.y, 26, 0, Math.PI * 2);
    ctx.fillStyle = "#060e1e";
    ctx.fill();
    ctx.strokeStyle = lvl.colors.primary;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = lvl.colors.primary;
    ctx.font = "800 13px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GEN", start.x, start.y + 0.5);
    ctx.font = "700 14px ui-monospace, monospace";
    ctx.fillText("GENERATOR", start.x, start.y - 42);

    // Glowing Collector chamber
    const colGlow = ctx.createRadialGradient(end.x, end.y, 12, end.x, end.y, 44);
    colGlow.addColorStop(0, lvl.colors.secondary + "88");
    colGlow.addColorStop(0.6, lvl.colors.primary + "22");
    colGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = colGlow;
    ctx.beginPath();
    ctx.arc(end.x, end.y, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(end.x, end.y, 28, 0, Math.PI * 2);
    ctx.fillStyle = "#060e1e";
    ctx.fill();
    ctx.strokeStyle = lvl.colors.secondary;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = lvl.colors.secondary;
    ctx.font = "800 13px ui-monospace, monospace";
    ctx.fillText(`${state.deliveries}/${lvl.deliveries}`, end.x, end.y + 0.5);
    ctx.font = "700 13px ui-monospace, monospace";
    ctx.fillText("ION COLLECTOR", end.x, end.y - 44);

    ctx.restore();
  }

  // DOM References
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const soundBtn = document.getElementById("soundBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const howToBtn = document.getElementById("howToBtn");
  const resetBtn = document.getElementById("resetBtn");
  const startBtn = document.getElementById("startBtn");

  const levelEyebrow = document.getElementById("levelEyebrow");
  const levelHeading = document.getElementById("levelHeading");
  const statusBadge = document.getElementById("statusBadge");

  const metricScore = document.getElementById("metricScore");
  const metricResonance = document.getElementById("metricResonance");
  const metricPhase = document.getElementById("metricPhase");
  const metricTime = document.getElementById("metricTime");
  const metricCombo = document.getElementById("metricCombo");

  const levelSelector = document.getElementById("levelSelector");
  const genToggle = document.getElementById("genToggle");
  const generateBtn = document.getElementById("generateBtn");
  const genDot = document.getElementById("genDot");
  const genFreq = document.getElementById("genFreq");
  const genFreqVal = document.getElementById("genFreqVal");
  const genRate = document.getElementById("genRate");
  const genRateVal = document.getElementById("genRateVal");

  const poleGrid = document.getElementById("poleGrid");
  const polarityBtn = document.getElementById("polarityBtn");
  const phaseABtn = document.getElementById("phaseABtn");
  const phaseBBtn = document.getElementById("phaseBBtn");

  const missionTitle = document.getElementById("missionTitle");
  const missionBadge = document.getElementById("missionBadge");
  const missionList = document.getElementById("missionList");
  const missionBar = document.getElementById("missionBar");
  const missionFill = document.getElementById("missionFill");

  const infoModal = document.getElementById("infoModal");
  const openModalBtn = document.getElementById("openModalBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalActionBtn = document.getElementById("modalActionBtn");

  // Application State (starts at L1, menu, phase A, P1, zero deliveries)
  const state = {
    level: 1,
    unlockedLevel: 1,
    status: "menu", // "menu" | "playing" | "paused" | "victory" | "failed"
    time: 0,
    energy: LEVELS[0].energy,
    stability: 100,
    deliveries: 0,
    spawned: 0,
    ions: [],
    activeIons: 0,
    dampeners: [],
    phase: "A",
    polesMode: "P1",
    phaseVersion: 0,
    poleVersion: 0,
    phasePoleVersion: 0,
    poles: { N: true, S: true, E: true, W: true },
    crystal: { active: false, x: 480, y: 300, vx: 0, vy: 0 },
    trim: 0,
    sound: true,
    fxParticles: [],

    // Runtime & UI helpers
    running: false,
    paused: false,
    soundOn: true,
    score: 0,
    resonance: 0,
    elapsed: 0,
    holdTime: 0,
    lastTime: 0,
    width: 960,
    height: 600,
    generatorOn: true,
    freq: 220,
    rate: 1.0,
    dipoleMode: false,
    particles: [],
    audioCtx: null,
  };

  function buildDampeners(samples, lvl) {
    const list = [];
    const count = lvl.dampeners || 0;
    for (let i = 0; i < count; i++) {
      const t = (i + 1) / (count + 1);
      const pos = getPointAtProgress(samples, t);
      list.push({
        index: i,
        x: pos.x,
        y: pos.y,
        radius: 17,
        progress: t,
        flashTimer: 0,
      });
    }
    return list;
  }

  function resetLevel(levelId = state.level) {
    const lvl = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    state.level = lvl.id;
    state.status = "menu";
    state.running = false;
    state.paused = false;
    state.time = 0;
    state.elapsed = 0;
    state.energy = lvl.energy;
    state.stability = 100;
    state.deliveries = 0;
    state.spawned = 0;
    state.ions = [];
    state.activeIons = 0;
    state.dampeners = buildDampeners(getRouteSamples(lvl.id), lvl);
    state.phase = "A";
    state.polesMode = "P1";
    state.phaseVersion = 0;
    state.poleVersion = 0;
    state.phasePoleVersion = 0;
    state.fxParticles = [];
    state.poles = { N: true, S: true, E: true, W: true };
    state.crystal = {
      active: Boolean(lvl.crystal),
      x: 480,
      y: 300,
      vx: 0,
      vy: 0,
    };
    state.trim = 0;
    state.score = 0;
    state.resonance = 0;
    state.holdTime = 0;
    // Note: state.unlockedLevel is intentionally preserved across level resets
  }

  function initParticles(count = 48) {
    state.particles = Array.from({ length: count }, () => ({
      x: Math.random() * state.width,
      y: Math.random() * state.height,
      r: 1 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 18,
      vy: -8 - Math.random() * 16,
      alpha: 0.2 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function updateParticles(dt) {
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < -10) {
        p.y = state.height + 10;
        p.x = Math.random() * state.width;
      }
      if (p.x < -10) p.x = state.width + 10;
      if (p.x > state.width + 10) p.x = -10;
    }
  }

  function getCurrentLevel() {
    return LEVELS.find((l) => l.id === state.level) || LEVELS[0];
  }

  function ensureAudioContext() {
    if (!state.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        state.audioCtx = new AudioContextClass();
      }
    }
    if (state.audioCtx && state.audioCtx.state === "suspended") {
      state.audioCtx.resume();
    }
  }

  function formatTime(sec) {
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = 960;
    state.height = 600;
    canvas.width = Math.floor(state.width * dpr);
    canvas.height = Math.floor(state.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }

  function updateUI() {
    const lvl = getCurrentLevel();
    levelEyebrow.textContent = `LEVEL ${lvl.id} OF ${LEVELS.length} · ${lvl.difficulty}`;
    levelHeading.textContent = lvl.name;

    if (!state.running) {
      statusBadge.textContent = state.status === "failed" ? "Failed" : "Menu";
      startBtn.textContent = "Start Session";
    } else if (state.paused) {
      statusBadge.textContent = "Paused";
      startBtn.textContent = "Resume";
    } else {
      statusBadge.textContent = "Active";
      startBtn.textContent = "Running";
    }

    soundBtn.setAttribute("aria-pressed", String(state.soundOn));
    soundBtn.textContent = state.soundOn ? "Sound: On" : "Sound: Off";

    pauseBtn.setAttribute("aria-pressed", String(state.paused));
    pauseBtn.textContent = state.paused ? "Resume" : "Pause";

    genToggle.setAttribute("aria-pressed", String(state.generatorOn));
    genToggle.classList.toggle("active", state.generatorOn);
    genToggle.textContent = state.generatorOn ? "On" : "Off";
    genDot.classList.toggle("off", !state.generatorOn);

    genFreqVal.textContent = `${state.freq} Hz`;
    genRateVal.textContent = `${state.rate.toFixed(1)}×`;

    if (polarityBtn) {
      polarityBtn.setAttribute("aria-pressed", String(state.phase === "B"));
      polarityBtn.classList.toggle("active", state.phase === "B");
      polarityBtn.textContent = `Phase ${state.phase}`;
    }
    if (phaseABtn) {
      const isA = state.phase === "A";
      phaseABtn.classList.toggle("active", isA);
      phaseABtn.setAttribute("aria-pressed", String(isA));
    }
    if (phaseBBtn) {
      const isB = state.phase === "B";
      phaseBBtn.classList.toggle("active", isB);
      phaseBBtn.setAttribute("aria-pressed", String(isB));
    }

    const scoreSub = document.getElementById("metricScoreSub");
    metricScore.textContent = `${state.deliveries}/${lvl.deliveries}`;
    if (scoreSub) scoreSub.textContent = `cost: ${lvl.cost} E`;
    metricResonance.textContent = `${Math.round(state.energy)}/${lvl.energy}`;
    metricPhase.textContent = `${Math.round(state.stability)}%`;
    metricTime.textContent = formatTime(state.elapsed);
    const crystalTxt = lvl.crystal
      ? Math.abs(state.crystal.tilt || 0) < 0.12
        ? "CENTER"
        : (state.crystal.tilt || 0) < 0
        ? "LEFT"
        : "RIGHT"
      : "INACTIVE";
    metricCombo.textContent = `${state.phase}·${state.polesMode} | ${crystalTxt}`;

    // Mission checks
    const activeNodes = Object.values(state.poles).filter(Boolean).length;
    const freqClose = Math.abs(state.freq - lvl.targetFreq) <= 25;
    const holdDone = state.deliveries >= lvl.deliveries;

    setCheck("nodes", activeNodes === 4);
    setCheck("freq", freqClose);
    setCheck("hold", holdDone);

    const energyPct = Math.max(0, Math.min(100, Math.round((state.energy / lvl.energy) * 100)));
    missionFill.style.width = `${energyPct}%`;
    missionBar.setAttribute("aria-valuenow", String(energyPct));
    missionBadge.textContent = `${Math.round(state.energy)} / ${lvl.energy} E`;
  }

  function setCheck(key, done) {
    const item = missionList.querySelector(`[data-check="${key}"]`);
    if (item) {
      item.classList.toggle("done", done);
    }
  }

  function updateLevelSelector() {
    const buttons = levelSelector.querySelectorAll(".level-btn");
    buttons.forEach((btn) => {
      const id = Number(btn.dataset.level);
      const isCurrent = id === state.level;
      const isLocked = id > state.unlockedLevel;
      const isReplay = !isCurrent && !isLocked;

      btn.classList.toggle("active", isCurrent);
      btn.classList.toggle("replay", isReplay);
      btn.classList.toggle("locked", isLocked);
      btn.disabled = isLocked;
      btn.setAttribute("aria-selected", String(isCurrent));
      btn.setAttribute("aria-disabled", String(isLocked));

      let stateEl = btn.querySelector(".lvl-state");
      if (!stateEl) {
        stateEl = document.createElement("span");
        stateEl.className = "lvl-state";
        btn.appendChild(stateEl);
      }
      stateEl.textContent = isCurrent ? "Active" : isLocked ? "Locked" : "Replay";
    });
  }

  function applyLevelTheme(lvl) {
    document.documentElement.style.setProperty("--cyan", lvl.colors.primary);
    document.documentElement.style.setProperty("--cyan-bright", lvl.colors.primary);
    document.documentElement.style.setProperty("--blue", lvl.colors.secondary);
  }

  function selectLevel(levelId) {
    if (levelId > state.unlockedLevel) return;
    resetLevel(levelId);
    const lvl = getCurrentLevel();
    applyLevelTheme(lvl);
    updateLevelSelector();
    updateUI();
    render();
  }

  function showStartModal() {
    const lvl = getCurrentLevel();
    const titleEl = document.getElementById("modalTitle");
    const bodyEl = document.getElementById("modalBody");
    const footerEl = infoModal.querySelector(".modal-footer");
    if (titleEl) titleEl.textContent = `LEVEL ${lvl.id}: ${lvl.name}`;
    if (bodyEl) {
      bodyEl.innerHTML = `
        <p>${lvl.description}</p>
        <ul>
          <li><code>G</code> Spawn Ion &nbsp;·&nbsp; <code>Space</code> Phase A/B &nbsp;·&nbsp; <code>1–4</code> Pole P1–P4</li>
          <li><code>A/D</code> or <code>←/→</code> Crystal Trim (L4–L5) &nbsp;·&nbsp; <code>P</code> Pause &nbsp;·&nbsp; <code>R</code> Restart</li>
        </ul>
      `;
    }
    if (footerEl) {
      footerEl.innerHTML = `
        <button id="modalStartBtn" class="primary-btn" type="button">START LEVEL</button>
      `;
      const btn = document.getElementById("modalStartBtn");
      if (btn) {
        btn.addEventListener("click", () => {
          ensureAudioContext();
          closeModal();
          state.running = true;
          state.paused = false;
          state.status = "playing";
          state.lastTime = performance.now();
          updateUI();
        });
      }
    }
    openModal();
  }

  function showAllCompleteModal() {
    const titleEl = document.getElementById("modalTitle");
    const bodyEl = document.getElementById("modalBody");
    const footerEl = infoModal.querySelector(".modal-footer");
    if (titleEl) titleEl.textContent = "ALL FIVE LEVELS COMPLETED";
    if (bodyEl) {
      bodyEl.innerHTML = `<p>Every quadrupole chamber from <strong>L1</strong> to <strong>L5</strong> has been calibrated!</p><p>You can replay any chamber from Level Select or start over from L1.</p>`;
    }
    if (footerEl) {
      footerEl.innerHTML = `
        <button id="playAgainAllBtn" class="primary-btn" type="button">PLAY AGAIN</button>
        <button id="lvlSelectAllBtn" class="nav-btn" type="button" style="margin-left:8px;">LEVEL SELECT</button>
      `;
      const playBtn = document.getElementById("playAgainAllBtn");
      const selBtn = document.getElementById("lvlSelectAllBtn");
      if (playBtn) {
        playBtn.addEventListener("click", () => {
          closeModal();
          selectLevel(1);
          state.running = true;
          state.paused = false;
          state.status = "playing";
          state.lastTime = performance.now();
          updateUI();
        });
      }
      if (selBtn) {
        selBtn.addEventListener("click", () => {
          closeModal();
          levelSelector.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    }
    openModal();
  }

  function showChamberCompleteModal() {
    const lvl = getCurrentLevel();
    const isFinal = lvl.id >= LEVELS.length;
    const titleEl = document.getElementById("modalTitle");
    const bodyEl = document.getElementById("modalBody");
    const footerEl = infoModal.querySelector(".modal-footer");
    if (titleEl) titleEl.textContent = "CHAMBER COMPLETE";
    if (bodyEl) {
      bodyEl.innerHTML = `
        <p><strong>Level ${lvl.id}: ${lvl.name}</strong></p>
        <p>Focused ions delivered: <strong>${state.deliveries} / ${lvl.deliveries}</strong></p>
      `;
    }
    if (footerEl) {
      footerEl.innerHTML = isFinal
        ? `<button id="finishBtn" class="primary-btn" type="button">FINISH</button>`
        : `<button id="nextLevelBtn" class="primary-btn" type="button">NEXT LEVEL</button>`;
      if (isFinal) {
        const fBtn = document.getElementById("finishBtn");
        if (fBtn) fBtn.addEventListener("click", () => showAllCompleteModal());
      } else {
        const nBtn = document.getElementById("nextLevelBtn");
        if (nBtn) {
          nBtn.addEventListener("click", () => {
            closeModal();
            selectLevel(lvl.id + 1);
            state.running = true;
            state.paused = false;
            state.status = "playing";
            state.lastTime = performance.now();
            updateUI();
          });
        }
      }
    }
    openModal();
  }

  function showCalibrationFailedModal() {
    const titleEl = document.getElementById("modalTitle");
    const bodyEl = document.getElementById("modalBody");
    const footerEl = infoModal.querySelector(".modal-footer");
    if (titleEl) titleEl.textContent = "CALIBRATION FAILED";
    if (bodyEl) {
      bodyEl.innerHTML = `<p>Stability reached <strong>0%</strong> on <strong>Level ${state.level}: ${getCurrentLevel().name}</strong>.</p><p>Retry the level or choose another unlocked level.</p>`;
    }
    if (footerEl) {
      footerEl.innerHTML = `
        <button id="retryLevelBtn" class="primary-btn" type="button">RETRY</button>
        <button id="levelSelectBtn" class="nav-btn" type="button" style="margin-left:8px;">LEVEL SELECT</button>
      `;
      const retryBtn = document.getElementById("retryLevelBtn");
      const lvlBtn = document.getElementById("levelSelectBtn");
      if (retryBtn) {
        retryBtn.addEventListener("click", () => {
          closeModal();
          resetLevel(state.level);
          state.running = true;
          state.paused = false;
          state.status = "playing";
          state.lastTime = performance.now();
          updateUI();
          render();
        });
      }
      if (lvlBtn) {
        lvlBtn.addEventListener("click", () => {
          closeModal();
          resetLevel(state.level);
          updateUI();
          render();
          levelSelector.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    }
    openModal();
  }

  function openModal() {
    infoModal.hidden = false;
  }

  function closeModal() {
    infoModal.hidden = true;
  }

  const ION_RADII = [8, 9, 11, 11];

  function cfg() {
    return getCurrentLevel();
  }

  function buildGatesForIon(samples, lvl) {
    const available = Math.max(1, samples.length - 2);
    const gates = [];
    for (let i = 0; i < lvl.gates; i++) {
      let routeIndex = Math.round(((i + 1) * (available + 1)) / (lvl.gates + 1));
      routeIndex = Math.max(1, Math.min(available, routeIndex));
      const pos = samples[routeIndex];
      const phaseIdx = (i + lvl.id + 1) % 2;
      const pole = ((i * 3 + lvl.id) % 4) + 1;
      gates.push({
        index: i,
        x: pos.x,
        y: pos.y,
        routeIndex,
        phase: phaseIdx === 0 ? "A" : "B",
        phaseIndex: phaseIdx,
        pole,
        completed: false,
        flashTimer: 0,
      });
    }
    return gates;
  }

  function spawnIon() {
    const lvl = cfg();
    if (!state.generatorOn) return;
    // Respect available undelivered ion slots and generation energy cost
    if (state.deliveries + state.activeIons >= lvl.deliveries) return;
    if (state.energy < lvl.cost) return;

    const samples = getRouteSamples(lvl.id);
    if (samples.length < 2) return;

    const start = samples[0];
    state.spawned += 1;
    const type = (state.spawned - 1 + state.level) % lvl.types;
    const radius = ION_RADII[type] ?? 8;
    const ion = {
      id: state.spawned,
      x: start.x,
      y: start.y,
      segment: 0,
      progress: 0,
      gates: buildGatesForIon(samples, lvl),
      type,
      radius,
      trail: [{ x: start.x, y: start.y }],
      phase: state.phase,
      pole: state.polesMode,
      lastPhaseVersion: state.phaseVersion,
      lastPoleVersion: state.poleVersion,
      speedMultiplier: 1.0,
      slowTimer: 0,
      hitDampeners: new Set(),
      rejected: false,
    };

    state.energy = Math.max(0, state.energy - lvl.cost);
    state.ions.push(ion);
    state.activeIons = state.ions.length;
    playFeedback("generate", type);

    if (!state.running) {
      state.running = true;
      state.paused = false;
      state.status = "playing";
      state.lastTime = performance.now();
    }

    updateUI();
  }

  function getRouteMetrics(samples) {
    const cumLen = [0];
    for (let i = 1; i < samples.length; i++) {
      const dx = samples[i].x - samples[i - 1].x;
      const dy = samples[i].y - samples[i - 1].y;
      cumLen.push(cumLen[i - 1] + Math.hypot(dx, dy));
    }
    return { cumLen, totalLen: cumLen[cumLen.length - 1] || 1 };
  }

  function updateIons(dt) {
    const lvl = cfg();
    const samples = getRouteSamples(lvl.id);
    if (samples.length < 2) return;

    const { cumLen, totalLen } = getRouteMetrics(samples);
    const maxSeg = samples.length - 2;

    for (let i = state.ions.length - 1; i >= 0; i--) {
      const ion = state.ions[i];

      // Remove rejected ions promptly
      if (ion.rejected) {
        state.ions.splice(i, 1);
        continue;
      }

      if (ion.slowTimer > 0) {
        ion.slowTimer = Math.max(0, ion.slowTimer - dt);
      }

      const slowFactor = ion.slowTimer > 0 ? 0.55 : 1.0;
      const pxPerSec = lvl.speed * ion.speedMultiplier * slowFactor;
      const nextDist = ion.progress * totalLen + pxPerSec * dt;
      ion.progress = Math.min(1, nextDist / totalLen);

      // Advance segment smoothly based on exact arc-length distance
      let seg = ion.segment;
      while (seg < maxSeg && nextDist >= cumLen[seg + 1]) {
        seg += 1;
      }
      ion.segment = seg;

      const segStart = cumLen[seg];
      const segLen = Math.max(0.0001, cumLen[seg + 1] - segStart);
      const localT = Math.max(0, Math.min(1, (nextDist - segStart) / segLen));

      const p0 = samples[seg];
      const p1 = samples[seg + 1];
      ion.x = p0.x + (p1.x - p0.x) * localT;
      ion.y = p0.y + (p1.y - p0.y) * localT;

      // Maintain up to 18 fading trail positions
      ion.trail.push({ x: ion.x, y: ion.y });
      if (ion.trail.length > 18) ion.trail.shift();

      // Check fixed dampener contact (slows to 0.55x for 1.5s, pink flash, no energy/stability loss)
      for (const d of state.dampeners) {
        if (d.flashTimer > 0) d.flashTimer = Math.max(0, d.flashTimer - dt);
        if (ion.hitDampeners && !ion.hitDampeners.has(d.index)) {
          const dist = Math.hypot(ion.x - d.x, ion.y - d.y);
          if (dist <= d.radius + ion.radius) {
            ion.hitDampeners.add(d.index);
            ion.slowTimer = 1.5;
            d.flashTimer = 0.45;
            spawnFxBurst(d.x, d.y, "#f472b6", 12);
            playFeedback("dampener");
            if (missionTitle) {
              missionTitle.textContent = "Dampener hit: ion slowed to 0.55× for 1.5s (no loss).";
            }
          }
        }
      }

      // Update gate flash timers and evaluate gate when reached
      for (const g of ion.gates) {
        if (g.flashTimer > 0) g.flashTimer = Math.max(0, g.flashTimer - dt);
        if (!g.completed && ion.segment >= g.routeIndex) {
          const reqPole = `P${g.pole}`;
          const phaseOk = state.phase === g.phase;
          const poleOk = state.polesMode === reqPole;
          const phaseChanged = state.phaseVersion > ion.lastPhaseVersion;
          const poleChanged = state.poleVersion > ion.lastPoleVersion;

          const errors = [];
          if (!phaseOk) errors.push(`wrong phase (${state.phase}, need ${g.phase})`);
          else if (!phaseChanged) errors.push("phase not changed");
          if (!poleOk) errors.push(`wrong pole (${state.polesMode}, need ${reqPole})`);
          else if (!poleChanged) errors.push("pole not changed");

          if (errors.length === 0) {
            g.completed = true;
            g.flashTimer = 0.45;
            ion.lastPhaseVersion = state.phaseVersion;
            ion.lastPoleVersion = state.poleVersion;
            state.stability = Math.min(100, state.stability + 1.5);
            spawnFxBurst(g.x, g.y, lvl.colors.primary, 16);
            playFeedback("success");
          } else {
            ion.rejected = true;
            const penalty = errors.length * lvl.cost;
            state.energy = Math.max(0, state.energy - penalty);
            console.warn(`Ion #${ion.id} rejected at gate ${g.index + 1}: ${errors.join("; ")} (-${penalty} energy)`);
            spawnFxBurst(g.x, g.y, "#f87171", 16);
            playFeedback("fail");
            break;
          }
        }
      }

      if (ion.rejected) {
        state.ions.splice(i, 1);
        continue;
      }

      if (ion.progress >= 1) {
        const hasIncomplete = ion.gates.some((g) => !g.completed);
        if (hasIncomplete) {
          state.stability = Math.max(0, state.stability - 15);
          spawnFxBurst(ion.x, ion.y, "#f87171", 16);
          playFeedback("fail");
          if (missionTitle) {
            missionTitle.textContent = "Incomplete ion reached collector (-15 stability).";
          }
          if (state.stability <= 0) {
            state.running = false;
            state.paused = false;
            state.status = "failed";
            state.ions = [];
            state.activeIons = 0;
            playFeedback("levelFail");
            updateUI();
            showCalibrationFailedModal();
            return;
          }
        } else {
          state.deliveries += 1;
          state.score += 100 * (ion.type + 1);
          spawnFxBurst(ion.x, ion.y, lvl.colors.primary, 20);
          playFeedback("delivery");
          if (missionTitle) {
            missionTitle.textContent = `Ion delivered! (${state.deliveries}/${lvl.deliveries})`;
          }
          if (state.deliveries >= lvl.deliveries) {
            state.unlockedLevel = Math.max(state.unlockedLevel, Math.min(LEVELS.length, state.level + 1));
            state.running = false;
            state.paused = false;
            state.status = "victory";
            state.ions = [];
            state.activeIons = 0;
            updateLevelSelector();
            updateUI();
            showChamberCompleteModal();
            return;
          }
        }
        state.ions.splice(i, 1);
      }
    }
    state.activeIons = state.ions.length;

    // Update FX light particles with smooth damping
    for (let i = state.fxParticles.length - 1; i >= 0; i--) {
      const p = state.fxParticles[i];
      p.life -= dt;
      p.vx *= Math.pow(0.2, dt);
      p.vy *= Math.pow(0.2, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) state.fxParticles.splice(i, 1);
    }
  }

  function drawDampeners() {
    for (const d of state.dampeners) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
      ctx.fillStyle = d.flashTimer > 0 ? "rgba(244, 114, 182, 0.55)" : "rgba(244, 114, 182, 0.16)";
      ctx.fill();
      ctx.strokeStyle = d.flashTimer > 0 ? "#ffffff" : "#f472b6";
      ctx.lineWidth = d.flashTimer > 0 ? 3 : 2;
      ctx.stroke();

      ctx.fillStyle = "#f9a8d4";
      ctx.font = "700 10px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("DMP", d.x, d.y + 0.5);
      ctx.restore();
    }
  }

  function drawGates(lvl) {
    const leadIon = state.ions[0];
    if (!leadIon || !Array.isArray(leadIon.gates)) return;

    const nextGate = leadIon.gates.find((g) => !g.completed);

    for (const g of leadIon.gates) {
      const isNext = nextGate && g.index === nextGate.index;
      ctx.save();

      // Gate ring
      ctx.beginPath();
      ctx.arc(g.x, g.y, isNext ? 20 : 15, 0, Math.PI * 2);
      ctx.fillStyle = g.completed
        ? "rgba(52, 211, 153, 0.2)"
        : isNext
        ? lvl.colors.primary + "2a"
        : "rgba(6, 14, 30, 0.85)";
      ctx.fill();
      ctx.strokeStyle = g.completed
        ? "#34d399"
        : g.flashTimer > 0
        ? "#ffffff"
        : isNext
        ? lvl.colors.primary
        : lvl.colors.secondary + "88";
      ctx.lineWidth = isNext ? 3 : 2;
      ctx.stroke();

      // Short requirement inside gate
      ctx.fillStyle = g.completed ? "#34d399" : "#f8fbff";
      ctx.font = "700 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${g.phase}${g.pole}`, g.x, g.y + 0.5);

      // Highlight label above the next gate
      if (isNext) {
        ctx.font = "700 13px ui-monospace, monospace";
        ctx.fillStyle = lvl.colors.primary;
        ctx.fillText(`NEXT: ${g.phase} · P${g.pole}`, g.x, g.y - 30);
      }

      ctx.restore();
    }
  }

  function drawIons(lvl) {
    for (const ion of state.ions) {
      // Fading trail (up to 18 points)
      const tLen = ion.trail.length;
      if (tLen > 1) {
        for (let i = 1; i < tLen; i++) {
          const alpha = i / tLen;
          ctx.beginPath();
          ctx.moveTo(ion.trail[i - 1].x, ion.trail[i - 1].y);
          ctx.lineTo(ion.trail[i].x, ion.trail[i].y);
          ctx.strokeStyle = ion.rejected ? "#f87171" : lvl.colors.primary;
          ctx.globalAlpha = alpha * 0.7;
          ctx.lineWidth = Math.max(1.5, ion.radius * 0.55 * alpha);
          ctx.lineCap = "round";
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Ion core & glow
      const glow = ctx.createRadialGradient(ion.x, ion.y, 1, ion.x, ion.y, ion.radius * 2);
      glow.addColorStop(0, "#ffffff");
      glow.addColorStop(0.4, ion.rejected ? "#ef4444" : lvl.colors.primary);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ion.x, ion.y, ion.radius * 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ion.x, ion.y, ion.radius * 0.65, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    }

    // FX light burst particles with soft glow
    for (const p of state.fxParticles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a * 0.45;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6 * a + 1, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = a;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2 * a + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function update(dt) {
    const lvl = getCurrentLevel();
    state.elapsed += dt;
    state.time += dt;

    // Crystal balance beam (active only in L4-L5)
    if (lvl.crystal) {
      const refType = state.ions[0] ? state.ions[0].type : 0;
      const rawTilt = Math.sin(state.elapsed * 1.3 + refType) * 0.45 + state.trim;
      const tilt = Math.max(-1, Math.min(1, rawTilt));
      state.crystal.active = true;
      state.crystal.tilt = tilt;

      if (Math.abs(tilt) > 0.85) {
        state.stability = Math.max(0, state.stability - 8 * dt);
        if (state.stability <= 0) {
          state.running = false;
          state.paused = false;
          state.status = "failed";
          state.ions = [];
          state.activeIons = 0;
          updateUI();
          showCalibrationFailedModal();
          return;
        }
      }
    } else {
      state.crystal.active = false;
      state.crystal.tilt = 0;
    }

    // Regenerate energy exactly at cfg().regen * dt, capped at starting energy, never negative
    state.energy = Math.min(lvl.energy, Math.max(0, state.energy + cfg().regen * dt));
    if (state.phaseFlashTimer > 0) {
      state.phaseFlashTimer = Math.max(0, state.phaseFlashTimer - dt);
    }

    updateIons(dt);

    const activeCount = Object.values(state.poles).filter(Boolean).length;
    const nodeFactor = activeCount / 4;
    const freqError = Math.abs(state.freq - lvl.targetFreq);
    const freqFactor = Math.max(0, 1 - freqError / 220);

    const targetResonance = state.generatorOn ? nodeFactor * freqFactor * 100 : 0;
    state.resonance += (targetResonance - state.resonance) * Math.min(1, dt * 4);
    state.phase = Math.max(0, Math.min(100, 100 - freqError * 0.12 - (4 - activeCount) * 8));

    if (state.resonance >= 65) {
      state.holdTime += dt;
      state.score += dt * (state.resonance / 10) * state.rate;
    } else {
      state.holdTime = Math.max(0, state.holdTime - dt * 0.25);
    }
  }

  function drawBackground(w, h, elapsed) {
    const lvl = getCurrentLevel();
    // Level-themed deep scientific gradient
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.65);
    bgGrad.addColorStop(0, lvl.colors.bg);
    bgGrad.addColorStop(0.65, "#091529");
    bgGrad.addColorStop(1, "#050b16");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle minor & major lab grid tinted with level primary color
    const minor = 30;
    const major = 120;
    ctx.lineWidth = 1;

    ctx.strokeStyle = lvl.colors.primary + "12";
    ctx.beginPath();
    for (let x = minor; x < w; x += minor) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = minor; y < h; y += minor) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    ctx.strokeStyle = lvl.colors.primary + "24";
    ctx.beginPath();
    for (let x = major; x < w; x += major) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = major; y < h; y += major) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Floating background particles tinted with level primary color
    for (const p of state.particles) {
      const twinkle = 0.7 + 0.3 * Math.sin(elapsed * 2.2 + p.phase);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.globalAlpha = p.alpha * twinkle;
      ctx.fillStyle = lvl.colors.primary;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function isGameplayActive() {
    return state.running && !state.paused;
  }

  function playTone(freq, duration = 0.14, type = "sine", volume = 0.1) {
    if (!state.soundOn) return;
    try {
      ensureAudioContext();
      const ac = state.audioCtx;
      if (!ac || ac.state === "closed") return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      gain.gain.setValueAtTime(volume, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0008, ac.currentTime + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ac.currentTime);
      osc.stop(ac.currentTime + duration + 0.01);
    } catch {
      // Safely ignore unavailable or blocked audio contexts
    }
  }

  function playFeedback(kind, extra = 0) {
    switch (kind) {
      case "generate":
        playTone(650 + 90 * extra, 0.14, "triangle", 0.11);
        break;
      case "phaseA":
        playTone(560, 0.09, "sine", 0.09);
        break;
      case "phaseB":
        playTone(760, 0.09, "sine", 0.09);
        break;
      case "pole":
        playTone(420 + 60 * extra, 0.08, "sine", 0.08);
        break;
      case "success":
        playTone(900, 0.16, "triangle", 0.12);
        break;
      case "fail":
        playTone(170, 0.22, "sawtooth", 0.1);
        break;
      case "dampener":
        playTone(310, 0.18, "sine", 0.09);
        break;
      case "delivery":
        playTone(1050, 0.24, "triangle", 0.13);
        break;
      case "levelFail":
        playTone(120, 0.45, "sawtooth", 0.14);
        break;
      default:
        break;
    }
  }

  function spawnFxBurst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count;
      const spd = 45 + ((i * 19) % 70);
      state.fxParticles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.45,
        maxLife: 0.45,
        color,
      });
    }
  }

  function setPhase(targetPhase) {
    if (!isGameplayActive()) return;
    if (state.phase === targetPhase) return;
    state.phase = targetPhase;
    state.phaseVersion += 1;
    state.phasePoleVersion += 1;
    state.phaseFlashTimer = 0.45;
    playFeedback(targetPhase === "A" ? "phaseA" : "phaseB");
    if (missionTitle) {
      missionTitle.textContent = `Phase switched to PHASE ${state.phase}.`;
    }
    updateUI();
    render();
  }

  function togglePhase() {
    setPhase(state.phase === "A" ? "B" : "A");
  }

  function setPoleMode(poleNumber) {
    if (!isGameplayActive()) return;
    const mode = `P${poleNumber}`;
    if (state.polesMode === mode) return;
    state.polesMode = mode;
    state.poleVersion += 1;
    state.phasePoleVersion += 1;
    playFeedback("pole", poleNumber);
    const map = { 1: "N", 2: "S", 3: "E", 4: "W" };
    const buttons = poleGrid.querySelectorAll(".pole-btn");
    buttons.forEach((b) => {
      const active = b.dataset.pole === map[poleNumber];
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    updateUI();
    render();
  }

  function drawCrystalBeam(lvl) {
    const cx = 520;
    const cy = 500;
    ctx.save();

    if (!lvl.crystal) {
      ctx.fillStyle = "rgba(6, 14, 30, 0.72)";
      ctx.strokeStyle = "rgba(143, 166, 196, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - 110, cy - 20, 220, 40, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#8fa6c4";
      ctx.font = "700 12px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("CRYSTAL: INACTIVE", cx, cy);
      ctx.restore();
      return;
    }

    const tilt = state.crystal.tilt || 0;
    const absTilt = Math.abs(tilt);
    const pct = Math.round(absTilt * 100);
    const dir = absTilt < 0.12 ? "CENTERED" : tilt < 0 ? "LEFT" : "RIGHT";
    const danger = absTilt > 0.85;
    const color = danger ? "#f87171" : lvl.colors.primary;

    // Fulcrum
    ctx.fillStyle = "#162640";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 14, cy + 20);
    ctx.lineTo(cx + 14, cy + 20);
    ctx.closePath();
    ctx.fill();

    // Tilted beam & crystal
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt * 0.42);

    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-110, 0);
    ctx.lineTo(110, 0);
    ctx.stroke();

    // Centered diamond crystal
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(11, 0);
    ctx.lineTo(0, 14);
    ctx.lineTo(-11, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Label readout
    ctx.fillStyle = color;
    ctx.font = "700 13px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`CRYSTAL: ${dir} (${pct}%)`, cx, cy + 36);
    ctx.restore();
  }

  function drawCanvasReadout(lvl) {
    const flashing = (state.phaseFlashTimer || 0) > 0;
    const phaseColor = state.phase === "A" ? "#45e7ff" : "#fbbf24";
    ctx.save();
    ctx.fillStyle = flashing ? phaseColor + "33" : "rgba(6, 14, 30, 0.82)";
    ctx.strokeStyle = flashing ? phaseColor : lvl.colors.primary + "66";
    ctx.lineWidth = flashing ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(16, 16, 265, 38, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = phaseColor;
    ctx.font = "700 13px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`PHASE ${state.phase}  ·  ${state.polesMode}  ·  v${state.phasePoleVersion}`, 28, 35);
    ctx.restore();
  }

  function render() {
    const { width, height, elapsed, generatorOn, rate, poles, resonance } = state;
    const cx = width / 2;
    const cy = height / 2;
    const maxR = Math.min(width, height) * 0.36;

    ctx.clearRect(0, 0, width, height);
    drawBackground(width, height, elapsed);
    const activeLevel = getCurrentLevel();
    drawRoute(activeLevel, elapsed);
    drawDampeners();
    drawGates(activeLevel);
    drawIons(activeLevel);
    drawCrystalBeam(activeLevel);
    drawCanvasReadout(activeLevel);

    // Subtle concentric rings
    ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (maxR * i) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Quadrupole pulse wave
    if (generatorOn) {
      const waveR = maxR * (0.45 + 0.12 * Math.sin(elapsed * 4 * rate) + resonance * 0.003);
      ctx.beginPath();
      ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(34, 211, 238, ${0.28 + resonance / 200})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Center Marimba bar motif
    const barCount = 5;
    const barW = 22;
    const gap = 8;
    const totalW = barCount * barW + (barCount - 1) * gap;
    for (let i = 0; i < barCount; i++) {
      const h = 58 + (i - 2) * (i - 2) * -8 + (generatorOn ? Math.sin(elapsed * 6 * rate + i) * 6 : 0);
      const x = cx - totalW / 2 + i * (barW + gap);
      const y = cy - h / 2;
      ctx.fillStyle = i === 2 ? "#22d3ee" : "#1d4ed8";
      ctx.fillRect(x, y, barW, h);
    }

    // Draw 4 Pole / Phone nodes
    const nodes = [
      { key: "N", label: "N", x: cx, y: cy - maxR },
      { key: "S", label: "S", x: cx, y: cy + maxR },
      { key: "W", label: "W", x: cx - maxR, y: cy },
      { key: "E", label: "E", x: cx + maxR, y: cy },
    ];

    nodes.forEach((n) => {
      const active = poles[n.key];
      ctx.beginPath();
      ctx.arc(n.x, n.y, 18, 0, Math.PI * 2);
      ctx.fillStyle = active ? "#22d3ee" : "#13223b";
      ctx.fill();
      ctx.strokeStyle = active ? "#e6f1ff" : "#2f4f75";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = active ? "#04101f" : "#8fa6c4";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(n.label, n.x, n.y + 0.5);
    });
  }

  let animTime = 0;
  let rafId = null;

  function startLoop() {
    if (rafId !== null) return;
    state.lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function loop(now) {
    rafId = null;
    const dt = Math.min((now - (state.lastTime || now)) / 1000, 0.05);
    state.lastTime = now;

    if (!state.paused) {
      animTime += dt;
      updateParticles(dt);

      if (state.running) {
        update(dt);
        updateUI();
      } else {
        state.elapsed = animTime;
      }
    }

    render();
    rafId = requestAnimationFrame(loop);
  }

  // Event Listeners
  startBtn.addEventListener("click", () => {
    ensureAudioContext();
    state.running = true;
    state.paused = false;
    state.lastTime = performance.now();
    updateUI();
  });

  pauseBtn.addEventListener("click", () => {
    if (!state.running) return;
    state.paused = !state.paused;
    state.lastTime = performance.now();
    updateUI();
  });

  soundBtn.addEventListener("click", () => {
    ensureAudioContext();
    state.soundOn = !state.soundOn;
    updateUI();
  });

  resetBtn.addEventListener("click", () => {
    resetLevel(state.level);
    updateUI();
    render();
  });

  levelSelector.addEventListener("click", (e) => {
    const btn = e.target.closest(".level-btn");
    if (!btn) return;
    selectLevel(Number(btn.dataset.level));
  });

  genToggle.addEventListener("click", () => {
    state.generatorOn = !state.generatorOn;
    updateUI();
    render();
  });

  if (generateBtn) {
    generateBtn.addEventListener("click", () => {
      ensureAudioContext();
      spawnIon();
    });
  }

  genFreq.addEventListener("input", () => {
    state.freq = Number(genFreq.value);
    updateUI();
  });

  genRate.addEventListener("input", () => {
    state.rate = Number(genRate.value);
    updateUI();
  });

  poleGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".pole-btn");
    if (!btn) return;
    if (!isGameplayActive()) return;
    const map = { N: 1, S: 2, E: 3, W: 4 };
    const pNum = map[btn.dataset.pole];
    if (pNum) setPoleMode(pNum);
  });

  if (polarityBtn) {
    polarityBtn.addEventListener("click", () => {
      if (!isGameplayActive()) return;
      togglePhase();
    });
  }
  if (phaseABtn) phaseABtn.addEventListener("click", () => setPhase("A"));
  if (phaseBBtn) phaseBBtn.addEventListener("click", () => setPhase("B"));

  howToBtn.addEventListener("click", openModal);
  openModalBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);
  modalActionBtn.addEventListener("click", closeModal);
  infoModal.addEventListener("click", (e) => {
    if (e.target === infoModal) closeModal();
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && e.target.tagName !== "INPUT") {
      e.preventDefault();
      togglePhase();
    } else if (["1", "2", "3", "4"].includes(e.key) && e.target.tagName !== "INPUT") {
      e.preventDefault();
      setPoleMode(Number(e.key));
    } else if ((e.key.toLowerCase() === "a" || e.key === "ArrowLeft") && e.target.tagName !== "INPUT") {
      if (isGameplayActive() && cfg().crystal) {
        state.trim = Math.max(-0.55, state.trim - 0.08);
      }
    } else if ((e.key.toLowerCase() === "d" || e.key === "ArrowRight") && e.target.tagName !== "INPUT") {
      if (isGameplayActive() && cfg().crystal) {
        state.trim = Math.min(0.55, state.trim + 0.08);
      }
    } else if (e.key.toLowerCase() === "g" && e.target.tagName !== "INPUT") {
      e.preventDefault();
      ensureAudioContext();
      spawnIon();
    } else if (e.key.toLowerCase() === "p" && e.target.tagName !== "INPUT") {
      if (state.running) {
        state.paused = !state.paused;
        state.status = state.paused ? "paused" : "playing";
        state.lastTime = performance.now();
        updateUI();
      }
    } else if (e.key.toLowerCase() === "r" && e.target.tagName !== "INPUT") {
      resetLevel(state.level);
      state.running = true;
      state.paused = false;
      state.status = "playing";
      state.lastTime = performance.now();
      updateUI();
      render();
    } else if (e.key.toLowerCase() === "m") {
      state.soundOn = !state.soundOn;
      updateUI();
    } else if (e.key === "Escape" && !infoModal.hidden) {
      closeModal();
    }
  });

  window.addEventListener("resize", resizeCanvas);

  resetLevel(1);
  initParticles(52);
  applyLevelTheme(getCurrentLevel());
  updateLevelSelector();
  updateUI();
  resizeCanvas();
  showStartModal();
  startLoop();
})();

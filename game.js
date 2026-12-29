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
  const genDot = document.getElementById("genDot");
  const genFreq = document.getElementById("genFreq");
  const genFreqVal = document.getElementById("genFreqVal");
  const genRate = document.getElementById("genRate");
  const genRateVal = document.getElementById("genRateVal");

  const poleGrid = document.getElementById("poleGrid");
  const polarityBtn = document.getElementById("polarityBtn");

  const missionTitle = document.getElementById("missionTitle");
  const missionBadge = document.getElementById("missionBadge");
  const missionList = document.getElementById("missionList");
  const missionBar = document.getElementById("missionBar");
  const missionFill = document.getElementById("missionFill");

  const infoModal = document.getElementById("infoModal");
  const openModalBtn = document.getElementById("openModalBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalActionBtn = document.getElementById("modalActionBtn");

  // Application State
  const state = {
    running: false,
    paused: false,
    soundOn: true,
    level: 1,
    score: 0,
    resonance: 0,
    phase: 100,
    elapsed: 0,
    holdTime: 0,
    lastTime: 0,
    width: 960,
    height: 600,
    generatorOn: true,
    freq: 220,
    rate: 1.0,
    dipoleMode: false,
    poles: { N: true, S: true, E: true, W: true },
    particles: [],
    audioCtx: null,
  };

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
    levelEyebrow.textContent = `LEVEL ${lvl.id} OF ${LEVELS.length}`;
    levelHeading.textContent = lvl.name;
    missionTitle.textContent = lvl.mission;

    if (!state.running) {
      statusBadge.textContent = "Ready";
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

    polarityBtn.setAttribute("aria-pressed", String(state.dipoleMode));
    polarityBtn.classList.toggle("active", state.dipoleMode);
    polarityBtn.textContent = state.dipoleMode ? "Dipole" : "Quadrupole";

    metricScore.textContent = String(Math.floor(state.score));
    metricResonance.textContent = `${Math.round(state.resonance)}%`;
    metricPhase.textContent = `${Math.round(state.phase)}%`;
    metricTime.textContent = formatTime(state.elapsed);
    const combo = state.resonance >= 80 ? 4 : state.resonance >= 55 ? 2 : 1;
    metricCombo.textContent = `Combo x${combo}`;

    // Mission checks
    const activeNodes = Object.values(state.poles).filter(Boolean).length;
    const freqClose = Math.abs(state.freq - lvl.targetFreq) <= 25;
    const holdDone = state.holdTime >= 10;

    setCheck("nodes", activeNodes === 4);
    setCheck("freq", freqClose);
    setCheck("hold", holdDone);

    const progress = Math.min(100, Math.round((state.holdTime / 10) * 100));
    missionFill.style.width = `${progress}%`;
    missionBar.setAttribute("aria-valuenow", String(progress));
    missionBadge.textContent = holdDone ? "Complete" : "In Progress";
  }

  function setCheck(key, done) {
    const item = missionList.querySelector(`[data-check="${key}"]`);
    if (item) {
      item.classList.toggle("done", done);
    }
  }

  function selectLevel(levelId) {
    state.level = levelId;
    state.holdTime = 0;
    const buttons = levelSelector.querySelectorAll(".level-btn");
    buttons.forEach((btn) => {
      const isCurrent = Number(btn.dataset.level) === levelId;
      btn.classList.toggle("active", isCurrent);
      btn.setAttribute("aria-selected", String(isCurrent));
    });
    updateUI();
    render();
  }

  function openModal() {
    infoModal.hidden = false;
  }

  function closeModal() {
    infoModal.hidden = true;
  }

  function update(dt) {
    const lvl = getCurrentLevel();
    state.elapsed += dt;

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

    // Subtle minor & major lab grid
    const minor = 30;
    const major = 120;
    ctx.lineWidth = 1;

    ctx.strokeStyle = "rgba(56, 189, 248, 0.055)";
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

    ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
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

    // Floating background particles
    for (const p of state.particles) {
      const twinkle = 0.7 + 0.3 * Math.sin(elapsed * 2.2 + p.phase);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(103, 232, 249, ${p.alpha * twinkle})`;
      ctx.fill();
    }
  }

  function render() {
    const { width, height, elapsed, generatorOn, rate, poles, resonance } = state;
    const cx = width / 2;
    const cy = height / 2;
    const maxR = Math.min(width, height) * 0.36;

    ctx.clearRect(0, 0, width, height);
    drawBackground(width, height, elapsed);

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

  function loop(now) {
    const dt = Math.min((now - (state.lastTime || now)) / 1000, 0.05);
    state.lastTime = now;
    animTime += dt;

    updateParticles(dt);

    if (state.running && !state.paused) {
      update(dt);
      updateUI();
    } else {
      state.elapsed = animTime;
    }

    render();
    requestAnimationFrame(loop);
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
    state.running = false;
    state.paused = false;
    state.score = 0;
    state.resonance = 0;
    state.phase = 100;
    state.elapsed = 0;
    state.holdTime = 0;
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
    const key = btn.dataset.pole;
    state.poles[key] = !state.poles[key];
    btn.classList.toggle("active", state.poles[key]);
    btn.setAttribute("aria-pressed", String(state.poles[key]));
    updateUI();
    render();
  });

  polarityBtn.addEventListener("click", () => {
    state.dipoleMode = !state.dipoleMode;
    updateUI();
  });

  howToBtn.addEventListener("click", openModal);
  openModalBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);
  modalActionBtn.addEventListener("click", closeModal);
  infoModal.addEventListener("click", (e) => {
    if (e.target === infoModal) closeModal();
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && e.target.tagName !== "INPUT" && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      if (state.running) {
        state.paused = !state.paused;
        state.lastTime = performance.now();
        updateUI();
      }
    } else if (e.key.toLowerCase() === "m") {
      state.soundOn = !state.soundOn;
      updateUI();
    } else if (e.key === "Escape" && !infoModal.hidden) {
      closeModal();
    }
  });

  window.addEventListener("resize", resizeCanvas);

  initParticles(52);
  updateUI();
  resizeCanvas();
  requestAnimationFrame(loop);
})();

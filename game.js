(() => {
  "use strict";

  const LEVELS = [
    { id: 1, name: "Harmonic Warmup", targetFreq: 220, mission: "Align all 4 nodes near 220 Hz to reach 80% resonance." },
    { id: 2, name: "Dual Pole Lock", targetFreq: 294, mission: "Balance North/South poles near 294 Hz." },
    { id: 3, name: "Crossfade Drift", targetFreq: 330, mission: "Stabilize East/West phones at 330 Hz." },
    { id: 4, name: "Overdrive Pulse", targetFreq: 440, mission: "Hold quadrupole lock at 440 Hz." },
    { id: 5, name: "Master Quadrupole", targetFreq: 523, mission: "Sustain full harmonic lock near 523 Hz." },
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
    width: 800,
    height: 440,
    generatorOn: true,
    freq: 220,
    rate: 1.0,
    dipoleMode: false,
    poles: { N: true, S: true, E: true, W: true },
    audioCtx: null,
  };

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
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = Math.max(1, Math.floor(rect.width));
    state.height = Math.max(1, Math.floor(rect.height));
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

  function render() {
    const { width, height, elapsed, generatorOn, rate, poles, resonance } = state;
    const cx = width / 2;
    const cy = height / 2;
    const maxR = Math.min(width, height) * 0.36;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#060d1a";
    ctx.fillRect(0, 0, width, height);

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

  function loop(now) {
    if (state.running && !state.paused) {
      const dt = Math.min((now - state.lastTime) / 1000, 0.1);
      state.lastTime = now;
      update(dt);
      updateUI();
      render();
    } else {
      state.lastTime = now;
    }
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

  updateUI();
  resizeCanvas();
  requestAnimationFrame(loop);
})();

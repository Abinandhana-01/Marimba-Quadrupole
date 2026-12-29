(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const startBtn = document.getElementById("startBtn");
  const resetBtn = document.getElementById("resetBtn");
  const scoreValue = document.getElementById("scoreValue");
  const statusValue = document.getElementById("statusValue");

  const state = {
    running: false,
    score: 0,
    lastTime: 0,
    elapsed: 0,
    width: 960,
    height: 540,
    audioCtx: null,
  };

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

  function updateHUD() {
    scoreValue.textContent = String(state.score);
    statusValue.textContent = state.running ? "Running" : "Ready";
    startBtn.textContent = state.running ? "Pause" : "Start";
  }

  function toggleRun() {
    ensureAudioContext();
    state.running = !state.running;
    if (state.running) {
      state.lastTime = performance.now();
    }
    updateHUD();
  }

  function resetGame() {
    state.running = false;
    state.score = 0;
    state.elapsed = 0;
    updateHUD();
    render();
  }

  function update(dt) {
    state.elapsed += dt;
  }

  function render() {
    const { width, height, elapsed, running } = state;

    ctx.clearRect(0, 0, width, height);

    // Subtle background grid
    ctx.fillStyle = "#120d0a";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(217, 138, 60, 0.08)";
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Center placeholder motif
    const cx = width / 2;
    const cy = height / 2;
    const pulse = running ? Math.sin(elapsed * 3) * 6 : 0;

    ctx.fillStyle = "#f5ebe0";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 28px system-ui, -apple-system, sans-serif";
    ctx.fillText("MARIMBA QUADRUPOLE", cx, cy - 14 + pulse * 0.25);

    ctx.fillStyle = "#b8a391";
    ctx.font = "400 14px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      running ? "Project loop active — ready for gameplay modules" : "Press Start to initialize the loop",
      cx,
      cy + 20
    );
  }

  function loop(now) {
    if (state.running) {
      const dt = Math.min((now - state.lastTime) / 1000, 0.1);
      state.lastTime = now;
      update(dt);
      render();
    }
    requestAnimationFrame(loop);
  }

  startBtn.addEventListener("click", toggleRun);
  resetBtn.addEventListener("click", resetGame);
  window.addEventListener("resize", resizeCanvas);

  updateHUD();
  resizeCanvas();
  requestAnimationFrame(loop);
})();

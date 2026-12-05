/* ==========================================================================
   FREEZE LANTERN CHOIRS - Core Game Engine
   ========================================================================== */

(() => {
  "use strict";

  const LOGICAL_WIDTH = 1200;
  const LOGICAL_HEIGHT = 720;

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const dom = {
    app: document.getElementById("app"),
    startScreen: document.getElementById("start-screen"),
    howtoModal: document.getElementById("howto-modal"),
    levelsModal: document.getElementById("levels-modal"),
    btnPlay: document.getElementById("btn-play"),
    btnLevels: document.getElementById("btn-levels"),
    btnHowto: document.getElementById("btn-howto"),
    btnMenuSound: document.getElementById("btn-menu-sound"),
    menuSoundState: document.getElementById("menu-sound-state"),
    btnHowtoClose: document.getElementById("btn-howto-close"),
    btnLevelsClose: document.getElementById("btn-levels-close")
  };

  const state = {
    screen: "menu", // "menu" | "playing" | "paused" | "win" | "lose"
    time: 0,
    lastFrame: 0,
    dpr: 1,
    soundEnabled: true,
    stars: [],
    menuLanterns: []
  };

  function initStars() {
    state.stars = [];
    for (let i = 0; i < 90; i++) {
      state.stars.push({
        x: Math.random() * LOGICAL_WIDTH,
        y: Math.random() * (LOGICAL_HEIGHT * 0.85),
        radius: 0.7 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8,
        tint: i % 5 === 0 ? "#ffe694" : i % 3 === 0 ? "#a5f3fc" : "#dce8ff"
      });
    }
  }

  function initMenuLanterns() {
    state.menuLanterns = [
      { baseX: 150, baseY: 165, ampX: 28, ampY: 16, speed: 0.9, phase: 0.2, color: "#64d2ff", size: 1.05 },
      { baseX: 265, baseY: 460, ampX: 22, ampY: 20, speed: 0.75, phase: 1.8, color: "#c084fc", size: 0.9 },
      { baseX: 1030, baseY: 195, ampX: 30, ampY: 18, speed: 0.85, phase: 3.1, color: "#f5c34b", size: 1.1 },
      { baseX: 935, baseY: 500, ampX: 24, ampY: 15, speed: 0.7, phase: 4.5, color: "#34d399", size: 0.95 },
      { baseX: 590, baseY: 100, ampX: 35, ampY: 10, speed: 0.65, phase: 2.3, color: "#ffe694", size: 0.85 },
      { baseX: 595, baseY: 615, ampX: 40, ampY: 12, speed: 0.6, phase: 0.9, color: "#64d2ff", size: 0.8 }
    ];
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.dpr = dpr;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  }

  function beginLogicalDraw() {
    const scaleX = canvas.width / LOGICAL_WIDTH;
    const scaleY = canvas.height / LOGICAL_HEIGHT;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  }

  function drawMidnightBackdrop(t) {
    const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    grad.addColorStop(0, "#050a1e");
    grad.addColorStop(0.52, "#0a1638");
    grad.addColorStop(1, "#0d1f47");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Subtle moonlit radial wash
    const aura = ctx.createRadialGradient(600, 180, 20, 600, 280, 620);
    aura.addColorStop(0, "rgba(77, 128, 255, 0.16)");
    aura.addColorStop(0.6, "rgba(38, 72, 168, 0.06)");
    aura.addColorStop(1, "rgba(5, 10, 30, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Twinkling stars
    for (const star of state.stars) {
      const alpha = 0.28 + 0.65 * (0.5 + 0.5 * Math.sin(t * star.speed + star.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = star.tint;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMenuLanterns(t) {
    for (const ml of state.menuLanterns) {
      const x = ml.baseX + Math.sin(t * ml.speed + ml.phase) * ml.ampX;
      const y = ml.baseY + Math.cos(t * ml.speed * 0.8 + ml.phase) * ml.ampY;
      const r = 34 * ml.size;

      const glow = ctx.createRadialGradient(x, y, 4, x, y, r * 2.4);
      glow.addColorStop(0, "rgba(255, 240, 178, 0.55)");
      glow.addColorStop(0.35, ml.color + "55");
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 230, 148, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.45);
      ctx.lineTo(x, y - r * 0.72);
      ctx.stroke();

      ctx.fillStyle = "#102046";
      ctx.strokeStyle = ml.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x - r * 0.42, y - r * 0.6, r * 0.84, r * 1.15, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fff5c8";
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.2, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function update(dt) {
    state.time += dt;
  }

  function render() {
    beginLogicalDraw();
    drawMidnightBackdrop(state.time);
    if (state.screen === "menu") {
      drawMenuLanterns(state.time);
    }
  }

  function bindMenuEvents() {
    dom.app.classList.add("menu-active");

    dom.btnHowto.addEventListener("click", () => {
      dom.howtoModal.classList.remove("hidden");
    });
    dom.btnHowtoClose.addEventListener("click", () => {
      dom.howtoModal.classList.add("hidden");
    });
    dom.btnLevels.addEventListener("click", () => {
      dom.levelsModal.classList.remove("hidden");
    });
    dom.btnLevelsClose.addEventListener("click", () => {
      dom.levelsModal.classList.add("hidden");
    });
    dom.btnMenuSound.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      dom.menuSoundState.textContent = state.soundEnabled ? "ON" : "OFF";
    });
  }

  function gameLoop(timestamp) {
    if (!state.lastFrame) state.lastFrame = timestamp;
    const dt = Math.min((timestamp - state.lastFrame) / 1000, 0.05);
    state.lastFrame = timestamp;

    update(dt);
    render();
    requestAnimationFrame(gameLoop);
  }

  function init() {
    initStars();
    initMenuLanterns();
    bindMenuEvents();
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    requestAnimationFrame(gameLoop);
  }

  init();
})();

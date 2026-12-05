/* ==========================================================================
   FREEZE LANTERN CHOIRS - Core Game Engine
   ========================================================================== */

(() => {
  "use strict";

  const LOGICAL_WIDTH = 1200;
  const LOGICAL_HEIGHT = 720;

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const state = {
    screen: "menu", // "menu" | "playing" | "paused" | "win" | "lose"
    time: 0,
    lastFrame: 0,
    dpr: 1,
    stars: []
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

  function update(dt) {
    state.time += dt;
  }

  function render() {
    beginLogicalDraw();
    drawMidnightBackdrop(state.time);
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
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    requestAnimationFrame(gameLoop);
  }

  init();
})();

/* ==========================================================================
   FREEZE LANTERN CHOIRS - Core Game Engine
   ========================================================================== */

(() => {
  "use strict";

  const LOGICAL_WIDTH = 1200;
  const LOGICAL_HEIGHT = 720;

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const SoundEngine = (() => {
    let audioCtx = null;
    let musicTimer = null;
    let stepIndex = 0;
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const melodyPattern = [0, 2, 4, 5, 4, 3, 2, 1];

    function ensureContext() {
      if (!state.soundEnabled) return null;
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      startAmbientMusic();
      return audioCtx;
    }

    function playTone(freq, duration, type = "sine", gainPeak = 0.08, delay = 0) {
      const ac = ensureContext();
      if (!ac || !state.soundEnabled) return;
      try {
        const now = ac.currentTime + delay;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + duration + 0.03);
      } catch (_) {
        // Ignore audio scheduling failures
      }
    }

    function startAmbientMusic() {
      if (musicTimer) return;
      musicTimer = window.setInterval(() => {
        if (!state.soundEnabled || !audioCtx || audioCtx.state !== "running") return;
        const note = scale[melodyPattern[stepIndex % melodyPattern.length]];
        stepIndex++;
        playTone(note * 0.5, 1.5, "sine", 0.022, 0);
        if (stepIndex % 2 === 0) {
          playTone(note, 1.1, "triangle", 0.018, 0.14);
        }
      }, 1150);
    }

    function stopAmbientMusic() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    }

    return {
      unlock: ensureContext,
      setEnabled(enabled) {
        if (!enabled) {
          stopAmbientMusic();
        } else {
          ensureContext();
        }
      },
      playButton() {
        playTone(580, 0.08, "triangle", 0.045, 0);
      },
      playSelect() {
        playTone(440, 0.12, "sine", 0.04, 0);
        playTone(659.25, 0.14, "sine", 0.03, 0.03);
      },
      playFreeze() {
        playTone(1046.5, 0.28, "sine", 0.075, 0);
        playTone(1567.98, 0.34, "triangle", 0.045, 0.035);
      },
      playUnfreeze() {
        playTone(392.0, 0.18, "triangle", 0.055, 0);
        playTone(523.25, 0.24, "sine", 0.05, 0.05);
      },
      playLanternLit(index = 0) {
        const notes = [523.25, 659.25, 783.99, 987.77];
        const base = notes[index % notes.length];
        playTone(base, 0.45, "sine", 0.08, 0);
        playTone(base * 1.5, 0.4, "triangle", 0.04, 0.04);
      },
      playVictory() {
        const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
        chord.forEach((f, idx) => playTone(f, 0.75, "sine", 0.075, idx * 0.09));
      },
      playLose() {
        playTone(392.0, 0.32, "triangle", 0.065, 0);
        playTone(311.13, 0.36, "triangle", 0.06, 0.15);
        playTone(261.63, 0.5, "sine", 0.055, 0.32);
      }
    };
  })();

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
    btnLevelsClose: document.getElementById("btn-levels-close"),
    tutorialBanner: document.getElementById("tutorial-banner"),
    tutorialBadge: document.getElementById("tutorial-step-badge"),
    tutorialText: document.getElementById("tutorial-text"),
    feedbackToast: document.getElementById("feedback-toast"),
    gameHud: document.getElementById("game-hud"),
    controlDeck: document.getElementById("control-deck"),
    hudEnergyPill: document.getElementById("hud-energy-pill"),
    hudEnergyBar: document.getElementById("hud-energy-bar"),
    hudEnergyValue: document.getElementById("hud-energy-value"),
    hudLevelValue: document.getElementById("hud-level-value"),
    hudLitValue: document.getElementById("hud-lit-value"),
    hudSelectedValue: document.getElementById("hud-selected-value"),
    hudScoreValue: document.getElementById("hud-score-value"),
    btnHudSound: document.getElementById("btn-hud-sound"),
    hudSoundIcon: document.getElementById("hud-sound-icon"),
    hudSoundText: document.getElementById("hud-sound-text"),
    btnHudRestart: document.getElementById("btn-hud-restart"),
    btnHudPause: document.getElementById("btn-hud-pause"),
    choirSelectors: document.getElementById("choir-selectors"),
    btnFreezeToggle: document.getElementById("btn-freeze-toggle"),
    freezeBtnIcon: document.getElementById("freeze-btn-icon"),
    freezeBtnLabel: document.getElementById("freeze-btn-label"),
    transitionOverlay: document.getElementById("transition-overlay"),
    pauseScreen: document.getElementById("pause-screen"),
    winScreen: document.getElementById("win-screen"),
    loseScreen: document.getElementById("lose-screen"),
    winMessage: document.getElementById("win-message"),
    winScoreValue: document.getElementById("win-score-value"),
    winScoreBreakdown: document.getElementById("win-score-breakdown"),
    loseReason: document.getElementById("lose-reason"),
    btnResume: document.getElementById("btn-resume"),
    btnPauseRestart: document.getElementById("btn-pause-restart"),
    btnPauseMenu: document.getElementById("btn-pause-menu"),
    btnNextLevel: document.getElementById("btn-next-level"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnWinMenu: document.getElementById("btn-win-menu"),
    btnRetry: document.getElementById("btn-retry"),
    btnLoseMenu: document.getElementById("btn-lose-menu")
  };

  const LEVELS = [
    {
      id: 0,
      number: 1,
      name: "Learn the Rhythm",
      subtitle: "Two gentle choirs, unlimited freeze energy.",
      unlimitedEnergy: true,
      maxEnergy: Infinity,
      freezeCost: 0,
      drainPerSec: 0,
      winHoldTime: 0.25,
      winMessage: "You harmonized your first Lantern Choir! Ready for the Chorus Challenge?",
      choirs: [
        {
          id: "c1",
          name: "Choir I · Azure",
          shortName: "Azure",
          color: "#64d2ff",
          startX: 280,
          startY: 105,
          endX: 980,
          endY: 105,
          sweetT: 0.5,
          period: 4.6,
          initialPhase: -0.9,
          rhythmCurve: "harmonic",
          beamDir: { x: 0, y: 1 }
        },
        {
          id: "c2",
          name: "Choir II · Violet",
          shortName: "Violet",
          color: "#c084fc",
          startX: 145,
          startY: 185,
          endX: 145,
          endY: 585,
          sweetT: 0.5,
          period: 6.1,
          initialPhase: 1.2,
          rhythmCurve: "pendulum",
          beamDir: { x: 1, y: 0 }
        }
      ],
      targets: [
        { id: "t1", x: 630, y: 235, radius: 24, requiredChoirIds: ["c1"], tolerance: 34, label: "Azure Shrine" },
        { id: "t2", x: 920, y: 385, radius: 24, requiredChoirIds: ["c2"], tolerance: 34, label: "Violet Shrine" },
        { id: "t3", x: 630, y: 385, radius: 30, requiredChoirIds: ["c1", "c2"], tolerance: 34, label: "Chorus Heart" }
      ],
      blockers: []
    },
    {
      id: 1,
      number: 2,
      name: "The Chorus Challenge",
      subtitle: "Three rhythms, moving shadow blockers, finite freeze energy.",
      unlimitedEnergy: false,
      maxEnergy: 100,
      freezeCost: 8,
      drainPerSec: 4.5,
      winHoldTime: 0.28,
      winMessage: "Masterful! All three Choirs and the Grand Chorus shine in perfect harmony!",
      choirs: [
        {
          id: "c1",
          name: "Choir I · Azure",
          shortName: "Azure",
          color: "#64d2ff",
          startX: 250,
          startY: 105,
          endX: 950,
          endY: 105,
          sweetT: 0.5,
          period: 4.0,
          initialPhase: -0.7,
          rhythmCurve: "harmonic",
          beamDir: { x: 0, y: 1 }
        },
        {
          id: "c2",
          name: "Choir II · Violet",
          shortName: "Violet",
          color: "#c084fc",
          startX: 140,
          startY: 175,
          endX: 140,
          endY: 585,
          sweetT: 0.5,
          period: 5.2,
          initialPhase: 1.1,
          rhythmCurve: "pendulum",
          beamDir: { x: 1, y: 0 }
        },
        {
          id: "c3",
          name: "Choir III · Emerald",
          shortName: "Emerald",
          color: "#34d399",
          startX: 245,
          startY: 625,
          endX: 965,
          endY: 625,
          sweetT: 0.8333,
          period: 4.7,
          initialPhase: -1.4,
          rhythmCurve: "harmonic",
          beamDir: { x: -1, y: -1 }
        }
      ],
      targets: [
        { id: "t1", x: 600, y: 225, radius: 22, requiredChoirIds: ["c1"], tolerance: 21, label: "Azure Spire" },
        { id: "t2", x: 320, y: 380, radius: 22, requiredChoirIds: ["c2"], tolerance: 21, label: "Violet Spire" },
        { id: "t3", x: 740, y: 520, radius: 22, requiredChoirIds: ["c3"], tolerance: 21, label: "Emerald Spire" },
        { id: "t4", x: 600, y: 380, radius: 30, requiredChoirIds: ["c1", "c2", "c3"], tolerance: 21, label: "Grand Chorus" }
      ],
      blockers: [
        {
          id: "b1",
          startX: 430,
          startY: 300,
          endX: 770,
          endY: 300,
          width: 92,
          height: 22,
          period: 4.6,
          initialPhase: 0.4
        },
        {
          id: "b2",
          startX: 460,
          startY: 250,
          endX: 460,
          endY: 510,
          width: 22,
          height: 88,
          period: 5.8,
          initialPhase: 2.1
        }
      ]
    }
  ];

  const state = {
    screen: "menu", // "menu" | "playing" | "paused" | "win" | "lose"
    currentLevelIndex: 0,
    levelElapsed: 0,
    score: 0,
    freezeEnergy: Infinity,
    maxEnergy: Infinity,
    unlimitedEnergy: true,
    freezeCount: 0,
    tutorial: {
      selectedOnce: false,
      frozeOnce: false,
      litOnce: false
    },
    time: 0,
    lastFrame: 0,
    dpr: 1,
    soundEnabled: true,
    stars: [],
    floatingObjects: [],
    menuLanterns: [],
    choirs: [],
    targets: [],
    blockers: [],
    particles: [],
    shockwaves: [],
    beams: new Map(),
    selectedChoirId: null,
    harmonyHoldTimer: 0,
    winTriggered: false,
    toastTimer: 0,
    keysDown: new Set()
  };

  function createChoirSystem(cfg) {
    const period = cfg.period || 4.0;
    const choir = {
      id: cfg.id,
      name: cfg.name,
      shortName: cfg.shortName,
      color: cfg.color,
      startX: cfg.startX,
      startY: cfg.startY,
      endX: cfg.endX,
      endY: cfg.endY,
      arcAmp: cfg.arcAmp || 0,
      sweetT: cfg.sweetT,
      period,
      angularSpeed: (Math.PI * 2) / period,
      phase: cfg.initialPhase || 0,
      rhythmCurve: cfg.rhythmCurve || "harmonic",
      beamDir: cfg.beamDir || { x: 0, y: 1 },
      frozen: false,
      localTime: 0,
      x: cfg.startX,
      y: cfg.startY
    };
    evaluateChoirPosition(choir);
    return choir;
  }

  function evaluateChoirPosition(choir) {
    let t;
    if (choir.rhythmCurve === "pendulum") {
      // Smooth pendulum dwell at endpoints
      const s = Math.sin(choir.phase);
      t = 0.5 + 0.5 * Math.sin((s * Math.PI) / 2);
    } else {
      t = 0.5 + 0.5 * Math.sin(choir.phase);
    }
    const x = choir.startX + (choir.endX - choir.startX) * t;
    const y = choir.startY + (choir.endY - choir.startY) * t;
    const arcLift = choir.arcAmp ? Math.sin(t * Math.PI) * choir.arcAmp : 0;
    choir.t = t;
    choir.x = x;
    choir.y = y + arcLift;
  }

  function updateChoirs(dt) {
    for (const choir of state.choirs) {
      if (choir.frozen) continue;
      choir.localTime += dt;
      choir.phase += choir.angularSpeed * dt;
      evaluateChoirPosition(choir);
    }
  }

  function getSelectedChoir() {
    return state.choirs.find((c) => c.id === state.selectedChoirId) || null;
  }

  function spawnParticles(x, y, color, count = 16, kind = "spark") {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = kind === "frost" ? 35 + Math.random() * 75 : 40 + Math.random() * 110;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (kind === "gold" ? 24 : 0),
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
        radius: 2 + Math.random() * 3,
        color,
        kind
      });
    }
  }

  function spawnShockwave(x, y, color, maxRadius = 72) {
    state.shockwaves.push({
      x,
      y,
      color,
      radius: 14,
      maxRadius,
      life: 0.48,
      maxLife: 0.48
    });
  }

  function showFeedbackToast(text) {
    if (!dom.feedbackToast) return;
    dom.feedbackToast.textContent = text;
    dom.feedbackToast.classList.remove("hidden");
    state.toastTimer = 2.0;
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
      }
    }
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        state.shockwaves.splice(i, 1);
      }
    }
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0 && dom.feedbackToast) {
        dom.feedbackToast.classList.add("hidden");
      }
    }
    // Gentle rising golden embers from lit targets
    for (const target of state.targets) {
      if (target.lit && Math.random() < 0.25) {
        state.particles.push({
          x: target.x + (Math.random() - 0.5) * 24,
          y: target.y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 14,
          vy: -22 - Math.random() * 28,
          life: 0.7,
          maxLife: 0.7,
          radius: 1.8 + Math.random() * 2,
          color: "#ffe694",
          kind: "gold"
        });
      }
    }
  }

  function drawParticles() {
    for (const sw of state.shockwaves) {
      const progress = 1 - sw.life / sw.maxLife;
      const r = sw.radius + (sw.maxRadius - sw.radius) * progress;
      ctx.save();
      ctx.globalAlpha = 1 - progress;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of state.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.kind === "frost") {
        ctx.translate(p.x, p.y);
        ctx.rotate(state.time * 4);
        ctx.fillRect(-p.radius, -1, p.radius * 2, 2);
        ctx.fillRect(-1, -p.radius, 2, p.radius * 2);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function triggerLevelTransition() {
    if (!dom.transitionOverlay) return;
    dom.transitionOverlay.classList.add("active");
    window.setTimeout(() => {
      dom.transitionOverlay.classList.remove("active");
    }, 260);
  }

  function loadLevel(levelIndex) {
    const def = LEVELS[levelIndex] || LEVELS[0];
    state.currentLevelIndex = def.id;
    state.levelElapsed = 0;
    state.score = 0;
    state.unlimitedEnergy = !!def.unlimitedEnergy;
    state.maxEnergy = def.maxEnergy;
    state.freezeEnergy = def.maxEnergy;
    state.freezeCount = 0;
    state.harmonyHoldTimer = 0;
    state.winTriggered = false;
    state.particles = [];
    state.shockwaves = [];
    state.toastTimer = 0;
    dom.feedbackToast?.classList.add("hidden");
    state.tutorial = { selectedOnce: false, frozeOnce: false, litOnce: false };

    state.choirs = def.choirs.map((c) => createChoirSystem(c));
    state.targets = def.targets.map((t) => ({
      ...t,
      lit: false,
      pulseTimer: 0
    }));
    state.blockers = (def.blockers || []).map((b) => {
      const blocker = {
        ...b,
        phase: b.initialPhase || 0,
        angularSpeed: (Math.PI * 2) / (b.period || 5),
        x: b.startX,
        y: b.startY
      };
      evaluateBlockerPosition(blocker);
      return blocker;
    });
    state.selectedChoirId = state.choirs[0] ? state.choirs[0].id : null;
    buildChoirControlPills();
    evaluateTargets(0);
    updateEnergyHud();
    updateHud();
    updateTutorialBanner();
  }

  function loadBestScore(levelIndex) {
    try {
      const val = localStorage.getItem(`flc_best_${levelIndex}`);
      return val ? Number(val) : 0;
    } catch (_) {
      return 0;
    }
  }

  function saveBestScore(levelIndex, score) {
    try {
      const prev = loadBestScore(levelIndex);
      if (score > prev) {
        localStorage.setItem(`flc_best_${levelIndex}`, String(score));
      }
    } catch (_) {
      // Ignore storage errors in restricted contexts
    }
  }

  function refreshLevelSelectionBadges() {
    for (const lvl of LEVELS) {
      const el = document.getElementById(`best-score-${lvl.id}`);
      if (el) {
        const best = loadBestScore(lvl.id);
        el.textContent = best > 0 ? `Best: ${best}` : "Best: —";
      }
    }
  }

  function hideAllGameOverlays() {
    dom.pauseScreen?.classList.add("hidden");
    dom.winScreen?.classList.add("hidden");
    dom.loseScreen?.classList.add("hidden");
    state.toastTimer = 0;
    dom.feedbackToast?.classList.add("hidden");
  }

  function returnToMainMenu() {
    clearInputState();
    hideAllGameOverlays();
    triggerLevelTransition();
    state.screen = "menu";
    dom.app.classList.add("menu-active");
    dom.gameHud.classList.add("hidden");
    dom.controlDeck.classList.add("hidden");
    dom.tutorialBanner.classList.add("hidden");
    dom.startScreen.classList.remove("hidden");
    refreshLevelSelectionBadges();
    resizeCanvas();
  }

  function triggerWin() {
    if (state.winTriggered) return;
    state.winTriggered = true;
    clearInputState();
    state.screen = "win";

    const def = LEVELS[state.currentLevelIndex];
    const litBonus = state.targets.length * 300;
    const energyBonus = state.unlimitedEnergy ? 250 : Math.round(state.freezeEnergy * 8);
    const timeBonus = Math.max(50, Math.round(600 - state.levelElapsed * 12));
    const finalScore = litBonus + energyBonus + timeBonus;
    state.score = finalScore;
    saveBestScore(state.currentLevelIndex, finalScore);

    SoundEngine.playVictory();
    for (const t of state.targets) {
      spawnParticles(t.x, t.y, "#ffe694", 26, "gold");
      spawnShockwave(t.x, t.y, "#f5c34b", 96);
    }

    if (dom.winMessage) dom.winMessage.textContent = def.winMessage;
    if (dom.winScoreValue) dom.winScoreValue.textContent = String(finalScore);
    if (dom.winScoreBreakdown) {
      dom.winScoreBreakdown.textContent =
        `Lantern Harmony: +${litBonus} · Energy Bonus: +${energyBonus} · Time Bonus: +${timeBonus}`;
    }

    const hasNext = state.currentLevelIndex + 1 < LEVELS.length;
    if (dom.btnNextLevel) {
      dom.btnNextLevel.disabled = !hasNext;
      dom.btnNextLevel.textContent = hasNext ? "Next Level" : "All Levels Complete";
    }

    updateHud();
    dom.tutorialBanner.classList.add("hidden");
    state.toastTimer = 0;
    dom.feedbackToast?.classList.add("hidden");
    dom.winScreen?.classList.remove("hidden");
    resizeCanvas();
  }

  function triggerLose(reason) {
    if (state.screen === "lose" || state.winTriggered) return;
    clearInputState();
    state.screen = "lose";
    SoundEngine.playLose();
    if (dom.loseReason) {
      dom.loseReason.textContent = reason;
    }
    dom.tutorialBanner.classList.add("hidden");
    state.toastTimer = 0;
    dom.feedbackToast?.classList.add("hidden");
    dom.loseScreen?.classList.remove("hidden");
    resizeCanvas();
  }

  function buildChoirControlPills() {
    if (!dom.choirSelectors) return;
    dom.choirSelectors.innerHTML = "";
    for (const choir of state.choirs) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choir-pill";
      btn.dataset.choirId = choir.id;
      btn.innerHTML = `
        <span class="choir-dot" style="background:${choir.color}; box-shadow: 0 0 10px ${choir.color};"></span>
        <span class="choir-pill-name">${choir.shortName}</span>
        <span class="choir-status-tag">MOVING</span>
      `;
      btn.addEventListener("click", () => {
        selectChoir(choir.id);
        btn.blur();
      });
      dom.choirSelectors.appendChild(btn);
    }
  }

  function computeLiveScore() {
    const litCount = state.targets.filter((t) => t.lit).length;
    const baseLit = litCount * 250;
    const energyBonus = state.unlimitedEnergy ? 200 : Math.round(state.freezeEnergy * 6);
    const timeBonus = Math.max(0, Math.round(500 - state.levelElapsed * 10));
    return baseLit + energyBonus + timeBonus;
  }

  function updateHud() {
    const def = LEVELS[state.currentLevelIndex];
    if (dom.hudLevelValue && def) {
      dom.hudLevelValue.textContent = `${def.number} · ${def.name}`;
    }
    const litCount = state.targets.filter((t) => t.lit).length;
    if (dom.hudLitValue) {
      dom.hudLitValue.textContent = `${litCount} / ${state.targets.length}`;
    }
    const selected = getSelectedChoir();
    if (dom.hudSelectedValue) {
      dom.hudSelectedValue.textContent = selected ? selected.name : "None";
    }
    if (dom.hudScoreValue) {
      state.score = computeLiveScore();
      dom.hudScoreValue.textContent = String(state.score);
    }
    if (dom.btnFreezeToggle && selected) {
      dom.btnFreezeToggle.classList.toggle("is-frozen", selected.frozen);
      dom.freezeBtnIcon.textContent = selected.frozen ? "🔥" : "❄";
      dom.freezeBtnLabel.textContent = selected.frozen ? `UNFREEZE ${selected.shortName.toUpperCase()}` : `FREEZE ${selected.shortName.toUpperCase()}`;
    }
    if (dom.choirSelectors) {
      const pills = dom.choirSelectors.querySelectorAll(".choir-pill");
      pills.forEach((pill) => {
        const choir = state.choirs.find((c) => c.id === pill.dataset.choirId);
        if (!choir) return;
        pill.classList.toggle("selected", choir.id === state.selectedChoirId);
        pill.classList.toggle("frozen", choir.frozen);
        const tag = pill.querySelector(".choir-status-tag");
        if (tag) {
          tag.textContent = choir.frozen ? "FROZEN ❄" : "MOVING";
        }
      });
    }
  }

  function startLevel(levelIndex) {
    triggerLevelTransition();
    hideAllGameOverlays();
    loadLevel(levelIndex);
    state.screen = "playing";
    dom.app.classList.remove("menu-active");
    dom.startScreen.classList.add("hidden");
    dom.howtoModal.classList.add("hidden");
    dom.levelsModal.classList.add("hidden");
    dom.gameHud.classList.remove("hidden");
    dom.controlDeck.classList.remove("hidden");
    resizeCanvas();
  }

  function clearInputState() {
    state.keysDown.clear();
  }

  function restartCurrentLevel() {
    clearInputState();
    startLevel(state.currentLevelIndex);
  }

  function togglePause() {
    clearInputState();
    if (state.screen === "playing") {
      state.screen = "paused";
      document.getElementById("pause-screen")?.classList.remove("hidden");
    } else if (state.screen === "paused") {
      state.screen = "playing";
      document.getElementById("pause-screen")?.classList.add("hidden");
    }
  }

  function clientToLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      y: ((clientY - rect.top) / rect.height) * LOGICAL_HEIGHT
    };
  }

  function handleCanvasSelect(clientX, clientY, isTouch = false) {
    if (state.screen !== "playing") return;
    const pt = clientToLogical(clientX, clientY);
    const hitRadius = isTouch ? 68 : 48;
    const hit = findChoirAtPoint(pt.x, pt.y, hitRadius);
    if (hit) {
      selectChoir(hit.id);
    }
  }

  function bindMouseAndHudControls() {
    if (window.PointerEvent) {
      canvas.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        handleCanvasSelect(e.clientX, e.clientY, e.pointerType === "touch");
      });
    } else {
      canvas.addEventListener("click", (e) => {
        handleCanvasSelect(e.clientX, e.clientY, false);
      });
    }

    dom.btnFreezeToggle?.addEventListener("click", () => {
      toggleFreezeSelected();
      dom.btnFreezeToggle.blur();
    });

    dom.btnHudRestart?.addEventListener("click", () => {
      SoundEngine.playButton();
      restartCurrentLevel();
      dom.btnHudRestart.blur();
    });

    dom.btnHudPause?.addEventListener("click", () => {
      SoundEngine.playButton();
      togglePause();
      dom.btnHudPause.blur();
    });

    dom.btnHudSound?.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      syncSoundButtons();
      SoundEngine.playButton();
      dom.btnHudSound.blur();
    });
  }

  function syncSoundButtons() {
    SoundEngine.setEnabled(state.soundEnabled);
    if (dom.menuSoundState) {
      dom.menuSoundState.textContent = state.soundEnabled ? "ON" : "OFF";
    }
    if (dom.hudSoundIcon) {
      dom.hudSoundIcon.textContent = state.soundEnabled ? "🔊" : "🔇";
    }
    if (dom.hudSoundText) {
      dom.hudSoundText.textContent = state.soundEnabled ? "ON" : "OFF";
    }
  }

  function bindKeyboardControls() {
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" && state.screen === "playing") {
        e.preventDefault();
      }
      if (e.repeat) return;
      state.keysDown.add(e.code);

      if (e.code === "Escape") {
        if (state.screen === "menu") {
          dom.howtoModal.classList.add("hidden");
          dom.levelsModal.classList.add("hidden");
        } else if (state.screen === "playing" || state.screen === "paused") {
          togglePause();
        }
        return;
      }

      if (e.key && e.key.toLowerCase() === "r" && state.screen !== "menu") {
        e.preventDefault();
        restartCurrentLevel();
        return;
      }

      if (state.screen !== "playing") return;

      if (e.code === "ArrowLeft" || e.code === "ArrowUp") {
        e.preventDefault();
        cycleSelectedChoir(-1);
      } else if (e.code === "ArrowRight" || e.code === "ArrowDown") {
        e.preventDefault();
        cycleSelectedChoir(1);
      } else if (e.code === "Space") {
        if (document.activeElement && document.activeElement !== document.body) {
          document.activeElement.blur();
        }
        toggleFreezeSelected();
      }
    });

    window.addEventListener("keyup", (e) => {
      state.keysDown.delete(e.code);
    });

    window.addEventListener("blur", clearInputState);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) clearInputState();
    });
  }

  function setTutorialVisibility(visible, badgeText, bodyText) {
    const wasHidden = dom.tutorialBanner.classList.contains("hidden");
    if (visible) {
      dom.tutorialBanner.classList.remove("hidden");
      dom.tutorialBadge.textContent = badgeText;
      dom.tutorialText.textContent = bodyText;
      if (wasHidden) resizeCanvas();
    } else {
      dom.tutorialBanner.classList.add("hidden");
      if (!wasHidden) resizeCanvas();
    }
  }

  function updateTutorialBanner() {
    if (state.screen !== "playing") {
      setTutorialVisibility(false);
      return;
    }
    if (state.currentLevelIndex === 1) {
      if (state.levelElapsed < 9) {
        setTutorialVisibility(
          true,
          "CHALLENGE",
          "Coordinate all 3 Choirs onto the Grand Chorus! Watch shadow blockers & conserve Freeze Energy."
        );
      } else {
        setTutorialVisibility(false);
      }
      return;
    }
    if (state.currentLevelIndex !== 0) {
      setTutorialVisibility(false);
      return;
    }
    const frozenAny = state.choirs.some((c) => c.frozen);
    const litCount = state.targets.filter((t) => t.lit).length;

    if (!state.tutorial.frozeOnce && !frozenAny) {
      if (!state.tutorial.selectedOnce) {
        setTutorialVisibility(
          true,
          "STEP 1 / 3",
          "Click a Choir lantern (or press ← / →) to choose a Choir. Watch Azure's beam sweep across the Azure Shrine."
        );
      } else {
        setTutorialVisibility(
          true,
          "STEP 2 / 3",
          "Wait for Azure's beam to align with the Azure Shrine, then press SPACE (or click FREEZE) to lock it in place!"
        );
      }
    } else if (litCount < state.targets.length) {
      setTutorialVisibility(
        true,
        "STEP 3 / 3",
        "The other Choir keeps moving! Wait for Violet's horizontal beam to cross the Chorus Heart — or freeze it on target too!"
      );
    } else {
      setTutorialVisibility(true, "HARMONY", "All lanterns aligned! Hold the chord...");
    }
  }

  function selectChoir(choirId) {
    const target = state.choirs.find((c) => c.id === choirId);
    if (!target) return false;
    if (state.selectedChoirId !== target.id) {
      SoundEngine.playSelect();
    }
    state.selectedChoirId = target.id;
    state.tutorial.selectedOnce = true;
    updateHud();
    updateTutorialBanner();
    return true;
  }

  function cycleSelectedChoir(dir) {
    if (!state.choirs.length) return;
    const idx = state.choirs.findIndex((c) => c.id === state.selectedChoirId);
    const nextIdx = idx === -1 ? 0 : (idx + dir + state.choirs.length) % state.choirs.length;
    state.selectedChoirId = state.choirs[nextIdx].id;
    SoundEngine.playSelect();
    state.tutorial.selectedOnce = true;
    updateHud();
    updateTutorialBanner();
  }

  function findChoirAtPoint(lx, ly, maxDist = 48) {
    let best = null;
    let bestDist = maxDist;
    for (const choir of state.choirs) {
      const dist = Math.hypot(lx - choir.x, ly - choir.y);
      if (dist <= bestDist) {
        bestDist = dist;
        best = choir;
      }
    }
    return best;
  }

  function freezeChoir(choir) {
    if (!choir || choir.frozen) return false;
    const def = LEVELS[state.currentLevelIndex];
    if (!state.unlimitedEnergy) {
      if (state.freezeEnergy <= 0) {
        return false;
      }
      state.freezeEnergy = Math.max(0, state.freezeEnergy - def.freezeCost);
    }
    choir.frozen = true;
    choir.frozenAtX = choir.x;
    choir.frozenAtY = choir.y;
    choir.freezeStamp = state.time;
    state.freezeCount++;
    state.tutorial.frozeOnce = true;
    SoundEngine.playFreeze();
    spawnParticles(choir.x, choir.y, "#a5f3fc", 18, "frost");
    spawnShockwave(choir.x, choir.y, "#7dd3fc", 68);
    updateTutorialBanner();
    updateEnergyHud();
    return true;
  }

  function updateEnergy(dt) {
    if (state.unlimitedEnergy) return;
    const def = LEVELS[state.currentLevelIndex];
    const frozenCount = state.choirs.filter((c) => c.frozen).length;
    if (frozenCount > 0) {
      state.freezeEnergy = Math.max(0, state.freezeEnergy - frozenCount * def.drainPerSec * dt);
    }
    updateEnergyHud();

    const allLit = state.targets.length > 0 && state.targets.every((t) => t.lit);
    if (!allLit && (state.freezeEnergy <= 0 || (state.freezeEnergy < def.freezeCost && frozenCount === 0))) {
      unfreezeAllChoirs();
      onEnergyExhausted();
    }
  }

  function onEnergyExhausted() {
    triggerLose("Your Freeze Energy ran out before all target lanterns could harmonize.");
  }

  function updateEnergyHud() {
    if (!dom.hudEnergyBar || !dom.hudEnergyValue) return;
    if (state.unlimitedEnergy) {
      dom.hudEnergyBar.style.width = "100%";
      dom.hudEnergyValue.textContent = "∞";
      dom.hudEnergyPill.classList.remove("energy-low", "energy-mid");
      dom.hudEnergyPill.classList.add("energy-infinite");
      return;
    }
    const pct = Math.max(0, Math.min(100, (state.freezeEnergy / state.maxEnergy) * 100));
    dom.hudEnergyBar.style.width = `${pct.toFixed(1)}%`;
    dom.hudEnergyValue.textContent = `${Math.ceil(state.freezeEnergy)}%`;
    dom.hudEnergyPill.classList.remove("energy-infinite");
    dom.hudEnergyPill.classList.toggle("energy-low", pct <= 25);
    dom.hudEnergyPill.classList.toggle("energy-mid", pct > 25 && pct <= 55);
  }

  function unfreezeChoir(choir, silent = false) {
    if (!choir || !choir.frozen) return false;
    choir.frozen = false;
    choir.unfreezeStamp = state.time;
    if (!silent) {
      SoundEngine.playUnfreeze();
      spawnParticles(choir.x, choir.y, choir.color, 12, "spark");
    }
    return true;
  }

  function unfreezeAllChoirs(silent = true) {
    for (const choir of state.choirs) {
      unfreezeChoir(choir, silent);
    }
  }

  function toggleFreezeChoir(choir) {
    if (!choir || state.screen !== "playing") return false;
    if (choir.frozen) {
      return unfreezeChoir(choir);
    }
    return freezeChoir(choir);
  }

  function toggleFreezeSelected() {
    return toggleFreezeChoir(getSelectedChoir());
  }

  function distancePointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    return Math.hypot(px - projX, py - projY);
  }

  function computeRoomRayLength(ox, oy, dx, dy) {
    let minT = 1400;
    if (dx > 1e-6) minT = Math.min(minT, (LOGICAL_WIDTH - 24 - ox) / dx);
    if (dx < -1e-6) minT = Math.min(minT, (24 - ox) / dx);
    if (dy > 1e-6) minT = Math.min(minT, (LOGICAL_HEIGHT - 24 - oy) / dy);
    if (dy < -1e-6) minT = Math.min(minT, (24 - oy) / dy);
    return Math.max(0, minT);
  }

  function evaluateBlockerPosition(blocker) {
    const t = 0.5 + 0.5 * Math.sin(blocker.phase);
    blocker.x = blocker.startX + (blocker.endX - blocker.startX) * t;
    blocker.y = blocker.startY + (blocker.endY - blocker.startY) * t;
  }

  function updateBlockers(dt) {
    for (const blocker of state.blockers) {
      blocker.phase += blocker.angularSpeed * dt;
      evaluateBlockerPosition(blocker);
    }
  }

  function intersectRayAABB(ox, oy, dx, dy, minX, minY, maxX, maxY) {
    let tmin = 0;
    let tmax = Infinity;

    if (Math.abs(dx) < 1e-8) {
      if (ox < minX || ox > maxX) return Infinity;
    } else {
      const invD = 1 / dx;
      let t1 = (minX - ox) * invD;
      let t2 = (maxX - ox) * invD;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return Infinity;
    }

    if (Math.abs(dy) < 1e-8) {
      if (oy < minY || oy > maxY) return Infinity;
    } else {
      const invD = 1 / dy;
      let t1 = (minY - oy) * invD;
      let t2 = (maxY - oy) * invD;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return Infinity;
    }

    return tmin >= 0 && tmin < Infinity ? tmin : Infinity;
  }

  function computeChoirBeam(choir) {
    const len = Math.hypot(choir.beamDir.x, choir.beamDir.y) || 1;
    const dx = choir.beamDir.x / len;
    const dy = choir.beamDir.y / len;
    let minLen = computeRoomRayLength(choir.x, choir.y, dx, dy);
    let hitBlocker = false;

    for (const b of state.blockers) {
      const hitT = intersectRayAABB(
        choir.x,
        choir.y,
        dx,
        dy,
        b.x - b.width / 2,
        b.y - b.height / 2,
        b.x + b.width / 2,
        b.y + b.height / 2
      );
      if (hitT < minLen) {
        minLen = hitT;
        hitBlocker = true;
      }
    }

    return {
      choirId: choir.id,
      startX: choir.x,
      startY: choir.y,
      endX: choir.x + dx * minLen,
      endY: choir.y + dy * minLen,
      dirX: dx,
      dirY: dy,
      length: minLen,
      hitBlocker
    };
  }

  function evaluateTargets(dt) {
    state.beams.clear();
    for (const choir of state.choirs) {
      state.beams.set(choir.id, computeChoirBeam(choir));
    }

    let litCount = 0;
    for (const target of state.targets) {
      const wasLit = target.lit;
      let aligned = true;
      for (const reqId of target.requiredChoirIds) {
        const beam = state.beams.get(reqId);
        if (!beam) {
          aligned = false;
          break;
        }
        const dist = distancePointToSegment(
          target.x,
          target.y,
          beam.startX,
          beam.startY,
          beam.endX,
          beam.endY
        );
        if (dist > target.tolerance) {
          aligned = false;
          break;
        }
      }

      target.lit = aligned;
      if (aligned) litCount++;

      if (!wasLit && aligned) {
        target.pulseTimer = 0.65;
        onTargetActivated(target);
      }
      if (target.pulseTimer > 0) {
        target.pulseTimer = Math.max(0, target.pulseTimer - dt);
      }
    }

    const def = LEVELS[state.currentLevelIndex];
    if (state.targets.length > 0 && litCount === state.targets.length) {
      state.harmonyHoldTimer += dt;
      if (state.harmonyHoldTimer >= (def.winHoldTime || 0.25)) {
        triggerWin();
      }
    } else {
      state.harmonyHoldTimer = 0;
    }
  }

  function onTargetActivated(target) {
    const litCount = state.targets.filter((t) => t.lit).length;
    SoundEngine.playLanternLit(Math.max(0, litCount - 1));
    spawnParticles(target.x, target.y, "#ffe694", 22, "gold");
    spawnShockwave(target.x, target.y, "#f5c34b", 82);
    showFeedbackToast(`✦ ${target.label} Illuminated!`);
  }

  function drawChoirBeam(choir, beam) {
    if (!beam) return;
    ctx.save();
    ctx.lineCap = "round";

    // Soft outer beam aura
    ctx.strokeStyle = choir.frozen ? "rgba(165, 243, 252, 0.25)" : choir.color + "38";
    ctx.lineWidth = choir.frozen ? 18 : 22;
    ctx.beginPath();
    ctx.moveTo(beam.startX, beam.startY);
    ctx.lineTo(beam.endX, beam.endY);
    ctx.stroke();

    // Inner bright core
    ctx.strokeStyle = choir.frozen ? "rgba(224, 247, 255, 0.85)" : choir.color + "cc";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(beam.startX, beam.startY);
    ctx.lineTo(beam.endX, beam.endY);
    ctx.stroke();

    // Center white-gold filament
    ctx.strokeStyle = "#fff9df";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(beam.startX, beam.startY);
    ctx.lineTo(beam.endX, beam.endY);
    ctx.stroke();

    // Animated traveling light pulses along the beam
    const pulseSpacing = 90;
    const speed = choir.frozen ? 75 : 155;
    const offset = (state.time * speed) % pulseSpacing;
    for (let d = offset; d < beam.length; d += pulseSpacing) {
      const px = beam.startX + beam.dirX * d;
      const py = beam.startY + beam.dirY * d;
      ctx.fillStyle = "#fff9d6";
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Impact spark when stopped by a moving shadow blocker
    if (beam.hitBlocker) {
      const flare = ctx.createRadialGradient(beam.endX, beam.endY, 1, beam.endX, beam.endY, 18);
      flare.addColorStop(0, "#ffffff");
      flare.addColorStop(0.45, choir.color + "cc");
      flare.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(beam.endX, beam.endY, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawBlocker(blocker) {
    ctx.save();
    // Subtle track guide for blocker
    ctx.strokeStyle = "rgba(244, 63, 94, 0.22)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(blocker.startX, blocker.startY);
    ctx.lineTo(blocker.endX, blocker.endY);
    ctx.stroke();
    ctx.setLineDash([]);

    const x = blocker.x - blocker.width / 2;
    const y = blocker.y - blocker.height / 2;
    const grad = ctx.createLinearGradient(x, y, x + blocker.width, y + blocker.height);
    grad.addColorStop(0, "#1e1638");
    grad.addColorStop(0.5, "#331e54");
    grad.addColorStop(1, "#160f2b");

    ctx.shadowColor = "rgba(244, 63, 94, 0.45)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = grad;
    ctx.strokeStyle = "#fb7185";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, blocker.width, blocker.height, 8);
    ctx.fill();
    ctx.stroke();

    // Inner rune line
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(253, 164, 175, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 4, blocker.width - 8, blocker.height - 8, 5);
    ctx.stroke();
    ctx.restore();
  }

  function drawTargetLantern(target) {
    ctx.save();
    // Receptor alignment ring showing required choir colors
    const reqCount = target.requiredChoirIds.length;
    const ringRadius = target.radius + 14;
    for (let i = 0; i < reqCount; i++) {
      const choir = state.choirs.find((c) => c.id === target.requiredChoirIds[i]);
      const segColor = choir ? choir.color : "#f5c34b";
      const a0 = (Math.PI * 2 * i) / reqCount - Math.PI / 2;
      const a1 = (Math.PI * 2 * (i + 1)) / reqCount - Math.PI / 2 - 0.14;
      ctx.strokeStyle = target.lit ? "#ffe694" : segColor + "aa";
      ctx.lineWidth = target.lit ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.arc(target.x, target.y, ringRadius, a0, a1);
      ctx.stroke();
    }

    if (target.pulseTimer > 0) {
      const progress = 1 - target.pulseTimer / 0.65;
      ctx.strokeStyle = `rgba(255, 230, 148, ${1 - progress})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(target.x, target.y, ringRadius + progress * 34, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    drawOrnateLantern({
      x: target.x,
      y: target.y,
      radius: target.radius,
      color: "#f5c34b",
      lit: target.lit,
      frozen: false,
      selected: false,
      isTarget: true,
      label: target.label || ""
    });
  }

  function drawChoirTrack(choir) {
    const isSelected = choir.id === state.selectedChoirId;
    ctx.save();
    ctx.strokeStyle = isSelected ? choir.color + "aa" : choir.color + "44";
    ctx.lineWidth = isSelected ? 4 : 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (choir.arcAmp) {
      const midX = (choir.startX + choir.endX) / 2;
      const midY = (choir.startY + choir.endY) / 2 + choir.arcAmp * 2;
      ctx.moveTo(choir.startX, choir.startY);
      ctx.quadraticCurveTo(midX, midY, choir.endX, choir.endY);
    } else {
      ctx.moveTo(choir.startX, choir.startY);
      ctx.lineTo(choir.endX, choir.endY);
    }
    ctx.stroke();

    // Endpoint anchors
    for (const pt of [
      { x: choir.startX, y: choir.startY },
      { x: choir.endX, y: choir.endY }
    ]) {
      ctx.fillStyle = choir.color + "88";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sweet-spot harmonic notch on track
    if (typeof choir.sweetT === "number") {
      const sx = choir.startX + (choir.endX - choir.startX) * choir.sweetT;
      const sy = choir.startY + (choir.endY - choir.startY) * choir.sweetT +
        (choir.arcAmp ? Math.sin(choir.sweetT * Math.PI) * choir.arcAmp : 0);
      ctx.strokeStyle = "rgba(255, 230, 148, 0.55)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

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

  function initFloatingObjects() {
    state.floatingObjects = [];
    for (let i = 0; i < 24; i++) {
      state.floatingObjects.push({
        x: 60 + Math.random() * (LOGICAL_WIDTH - 120),
        y: 60 + Math.random() * (LOGICAL_HEIGHT - 120),
        radius: 2 + Math.random() * 4.5,
        phase: Math.random() * Math.PI * 2,
        driftSpeed: 0.35 + Math.random() * 0.6,
        kind: i % 4 === 0 ? "diamond" : "orb",
        color: i % 3 === 0 ? "#ffe694" : i % 2 === 0 ? "#8be9fd" : "#d8b4fe"
      });
    }
  }

  function resizeCanvas() {
    const frame = document.getElementById("canvas-frame");
    const stage = frame ? frame.parentElement : null;
    if (frame && stage) {
      const availW = stage.clientWidth;
      const availH = stage.clientHeight;
      if (availW > 0 && availH > 0) {
        if (state.screen === "menu") {
          frame.style.width = `${Math.floor(availW)}px`;
          frame.style.height = `${Math.floor(availH)}px`;
          frame.style.maxWidth = "none";
          frame.style.aspectRatio = "auto";
        } else {
          const aspect = LOGICAL_WIDTH / LOGICAL_HEIGHT;
          let targetW = availW;
          let targetH = targetW / aspect;
          if (targetH > availH) {
            targetH = availH;
            targetW = targetH * aspect;
          }
          frame.style.width = `${Math.floor(targetW)}px`;
          frame.style.height = `${Math.floor(targetH)}px`;
          frame.style.maxWidth = "none";
          frame.style.aspectRatio = "5 / 3";
        }
      }
    }

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.dpr = dpr;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  }

  function beginLogicalDraw() {
    if (state.screen === "menu") {
      // Uniform cover transform so menu lanterns fill any portrait/landscape screen without stretching
      const scale = Math.max(canvas.width / LOGICAL_WIDTH, canvas.height / LOGICAL_HEIGHT);
      const offsetX = (canvas.width - LOGICAL_WIDTH * scale) / 2;
      const offsetY = (canvas.height - LOGICAL_HEIGHT * scale) / 2;
      ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
      return;
    }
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

  function drawSanctuaryRoom(t) {
    // Distant cathedral arches & mystical pillars
    ctx.save();
    ctx.strokeStyle = "rgba(130, 170, 255, 0.1)";
    ctx.lineWidth = 2;
    const archPositions = [200, 600, 1000];
    for (const ax of archPositions) {
      ctx.beginPath();
      ctx.moveTo(ax - 135, LOGICAL_HEIGHT);
      ctx.lineTo(ax - 135, 250);
      ctx.quadraticCurveTo(ax, 65, ax + 135, 250);
      ctx.lineTo(ax + 135, LOGICAL_HEIGHT);
      ctx.stroke();
    }

    // Mystical floor reflection band
    const floorGrad = ctx.createLinearGradient(0, 620, 0, LOGICAL_HEIGHT);
    floorGrad.addColorStop(0, "rgba(18, 36, 82, 0)");
    floorGrad.addColorStop(1, "rgba(26, 52, 114, 0.42)");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 620, LOGICAL_WIDTH, 100);

    // Subtle harmonic rose-ring in center background
    ctx.translate(600, 380);
    ctx.rotate(t * 0.04);
    ctx.strokeStyle = "rgba(245, 195, 75, 0.08)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 190, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 130, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Magical floating wisps & diamonds
    for (const obj of state.floatingObjects) {
      const fx = obj.x + Math.sin(t * obj.driftSpeed + obj.phase) * 14;
      const fy = obj.y + Math.cos(t * obj.driftSpeed * 0.75 + obj.phase) * 18;
      const pulse = 0.4 + 0.45 * Math.sin(t * 1.6 + obj.phase);

      ctx.save();
      ctx.globalAlpha = pulse * 0.65;
      const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, obj.radius * 4.5);
      glow.addColorStop(0, obj.color);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, obj.radius * 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      if (obj.kind === "diamond") {
        ctx.translate(fx, fy);
        ctx.rotate(t * 0.8 + obj.phase);
        ctx.beginPath();
        ctx.moveTo(0, -obj.radius * 1.4);
        ctx.lineTo(obj.radius * 1.1, 0);
        ctx.lineTo(0, obj.radius * 1.4);
        ctx.lineTo(-obj.radius * 1.1, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(fx, fy, obj.radius * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawOrnateLantern(opts) {
    const {
      x,
      y,
      radius = 24,
      color = "#64d2ff",
      lit = true,
      frozen = false,
      selected = false,
      isTarget = false,
      label = ""
    } = opts;

    ctx.save();
    ctx.translate(x, y);

    // Outer ambient glow
    if (lit || frozen) {
      const glowRadius = radius * (lit ? 2.9 : 2.1);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, glowRadius);
      if (frozen) {
        glow.addColorStop(0, "rgba(186, 230, 253, 0.72)");
        glow.addColorStop(0.45, "rgba(56, 189, 248, 0.34)");
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        glow.addColorStop(0, "rgba(255, 244, 188, 0.78)");
        glow.addColorStop(0.38, color + "66");
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      }
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Selection reticle
    if (selected) {
      const pulse = 1 + 0.08 * Math.sin(state.time * 5);
      ctx.save();
      ctx.rotate(state.time * 0.9);
      ctx.strokeStyle = frozen ? "#a5f3fc" : "#ffe694";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.65 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Lantern brass cap & finial
    const w = radius * 1.15;
    const h = radius * 1.45;
    ctx.fillStyle = frozen ? "#93c5fd" : "#d9a441";
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -h * 0.54);
    ctx.lineTo(w * 0.42, -h * 0.54);
    ctx.lineTo(w * 0.25, -h * 0.78);
    ctx.lineTo(-w * 0.25, -h * 0.78);
    ctx.closePath();
    ctx.fill();

    // Lantern glass chamber
    ctx.fillStyle = lit ? "#122552" : "#0b1430";
    ctx.strokeStyle = frozen ? "#a5f3fc" : lit ? color : "rgba(154, 186, 255, 0.45)";
    ctx.lineWidth = isTarget ? 2.6 : 2.2;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.52, w, h, 8);
    ctx.fill();
    ctx.stroke();

    // Inner crystal / flame core
    if (lit) {
      const flicker = isTarget ? 1 + 0.06 * Math.sin(state.time * 8 + x) : 1;
      ctx.fillStyle = frozen ? "#e0f7ff" : "#fff5c8";
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.23 * flicker, h * 0.28 * flicker, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = frozen ? "#38bdf8" : color;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.36, h * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = "rgba(148, 173, 224, 0.2)";
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.16, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bottom base
    ctx.fillStyle = frozen ? "#7dd3fc" : "#b8872c";
    ctx.beginPath();
    ctx.roundRect(-w * 0.38, h * 0.48, w * 0.76, h * 0.14, 3);
    ctx.fill();

    if (label) {
      ctx.font = "600 12px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = frozen ? "#a5f3fc" : "#e8efff";
      ctx.fillText(frozen ? `${label} ❄` : label, 0, -h * 0.92);
    }

    if (frozen && !isTarget) {
      // Crystalline ice hexagon halo around frozen choir lantern
      ctx.save();
      ctx.strokeStyle = "rgba(165, 243, 252, 0.85)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const hr = radius * 1.42;
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i + Math.PI / 6;
        const px = Math.cos(ang) * hr;
        const py = Math.sin(ang) * hr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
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
    if (state.screen === "playing") {
      state.levelElapsed += dt;
      updateChoirs(dt);
      updateBlockers(dt);
      evaluateTargets(dt);
      updateEnergy(dt);
      updateParticles(dt);
      updateHud();
      updateTutorialBanner();
    } else if (state.screen === "win" || state.screen === "lose") {
      updateParticles(dt);
    }
  }

  function render() {
    beginLogicalDraw();
    drawMidnightBackdrop(state.time);
    drawSanctuaryRoom(state.time);
    if (state.screen === "menu") {
      drawMenuLanterns(state.time);
    } else if (state.screen === "playing" || state.screen === "paused" || state.screen === "win" || state.screen === "lose") {
      for (const choir of state.choirs) {
        drawChoirTrack(choir);
      }
      for (const choir of state.choirs) {
        drawChoirBeam(choir, state.beams.get(choir.id));
      }
      for (const blocker of state.blockers) {
        drawBlocker(blocker);
      }
      for (const target of state.targets) {
        drawTargetLantern(target);
      }
      for (const choir of state.choirs) {
        drawOrnateLantern({
          x: choir.x,
          y: choir.y,
          radius: 23,
          color: choir.color,
          lit: true,
          frozen: choir.frozen,
          selected: choir.id === state.selectedChoirId,
          label: choir.shortName
        });
      }
      drawParticles();
    }
  }

  function bindMenuEvents() {
    dom.app.classList.add("menu-active");

    window.addEventListener("pointerdown", () => SoundEngine.unlock(), { once: true });
    window.addEventListener("keydown", () => SoundEngine.unlock(), { once: true });

    dom.btnPlay.addEventListener("click", () => {
      SoundEngine.playButton();
      startLevel(0);
    });
    document.querySelectorAll(".btn-select-level").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundEngine.playButton();
        const idx = Number(btn.dataset.level) || 0;
        startLevel(idx);
      });
    });
    dom.btnHowto.addEventListener("click", () => {
      SoundEngine.playButton();
      dom.howtoModal.classList.remove("hidden");
    });
    dom.btnHowtoClose.addEventListener("click", () => {
      SoundEngine.playButton();
      dom.howtoModal.classList.add("hidden");
    });
    dom.btnLevels.addEventListener("click", () => {
      SoundEngine.playButton();
      refreshLevelSelectionBadges();
      dom.levelsModal.classList.remove("hidden");
    });
    dom.btnLevelsClose.addEventListener("click", () => {
      SoundEngine.playButton();
      dom.levelsModal.classList.add("hidden");
    });
    dom.btnMenuSound.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      syncSoundButtons();
      SoundEngine.playButton();
    });

    // Pause, Win, Lose modal buttons
    dom.btnResume?.addEventListener("click", () => {
      SoundEngine.playButton();
      togglePause();
    });
    dom.btnPauseRestart?.addEventListener("click", () => {
      SoundEngine.playButton();
      restartCurrentLevel();
    });
    dom.btnPauseMenu?.addEventListener("click", () => {
      SoundEngine.playButton();
      returnToMainMenu();
    });
    dom.btnNextLevel?.addEventListener("click", () => {
      SoundEngine.playButton();
      if (state.currentLevelIndex + 1 < LEVELS.length) {
        startLevel(state.currentLevelIndex + 1);
      }
    });
    dom.btnPlayAgain?.addEventListener("click", () => {
      SoundEngine.playButton();
      restartCurrentLevel();
    });
    dom.btnWinMenu?.addEventListener("click", () => {
      SoundEngine.playButton();
      returnToMainMenu();
    });
    dom.btnRetry?.addEventListener("click", () => {
      SoundEngine.playButton();
      restartCurrentLevel();
    });
    dom.btnLoseMenu?.addEventListener("click", () => {
      SoundEngine.playButton();
      returnToMainMenu();
    });
    refreshLevelSelectionBadges();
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
    initFloatingObjects();
    initMenuLanterns();
    bindMenuEvents();
    bindMouseAndHudControls();
    bindKeyboardControls();
    syncSoundButtons();
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    requestAnimationFrame(gameLoop);
  }

  init();
})();

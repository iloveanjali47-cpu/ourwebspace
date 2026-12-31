/* =========================================================
   Shivam ♥ Anjali — Interactive 3D Love Website Script
   (Sprite-cached 60fps hearts, lockscreen, Drive gallery)
   ========================================================= */

/**
 * LOCKSCREEN PASSCODE
 */
const LOCKSCREEN_CODE = "1011";

/**
 * GOOGLE DRIVE GALLERY CONFIG
 * Paste your deployed Google Apps Script Web App URL below
 * (see drive-apps-script.gs in this folder) to load & store
 * all photos and videos directly in your Google Drive folder!
 */
const GOOGLE_DRIVE_CONFIG = {
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbycl_uPs7v1qAnQAdE2x03fWn0hOhgIUkviBPTz1m6Vzu-JWUGhHTAcCMYV8yEM5toqUw/exec",
};

/**
 * CUE CARDS DATA
 * Replace or add questions & answers right here anytime!
 */
const CUE_CARDS = [
  {
    emoji: "💭",
    question: "Who makes Shivam smile even on the hardest days?",
    answer: "Always you, mera bache! Just one message or smile from you turns my whole day bright. ♥",
  },
  {
    emoji: "🌸",
    question: "What is my favourite thing about you?",
    answer: "Everything — your laugh, your kindness, your cute little expressions, and the way you make everything feel like home.",
  },
  {
    emoji: "✨",
    question: "If I could relive one moment with you, which would it be?",
    answer: "Every single moment we've laughed together — and honestly, I'm even more excited for all the memories still ahead of us but if you ask me one it will be bnb!",
  },
  {
    emoji: "💌",
    question: "What's one promise Shivam will always keep?",
    answer: "To always be with you,to always listen to you, cheer for you, hold your hand, and remind you every day how deeply you are loved.",
  },
  {
    emoji: "🧸",
    question: "How much does Shivam love Anjali?",
    answer: "More than all the stars in the sky, more than yesterday, and a little less than tomorrow. I LOVE U mere bache! 💖",
  },
  {
    emoji: "🎀",
    question: "ookk!!",
    answer: "theek haiii💕",
  },
];

/* =========================================================
   1. ULTRA-SMOOTH 60FPS DIAGONAL FALLING DARK PINK HEARTS
   Uses pre-rendered offscreen heart sprites (10x faster than bezier fills)
   ========================================================= */
(function initFallingHearts() {
  const canvas = document.getElementById("hearts-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });

  const HEART_COLORS = [
    "#d81b60",
    "#c2185b",
    "#ad1457",
    "#e91e63",
    "#b71c4a",
  ];

  // Pre-render one crisp sprite per color
  const SPRITE_SIZE = 32;
  const heartSprites = HEART_COLORS.map((color) => {
    const off = document.createElement("canvas");
    off.width = SPRITE_SIZE;
    off.height = SPRITE_SIZE;
    const octx = off.getContext("2d");
    const s = 12;
    octx.translate(SPRITE_SIZE / 2, SPRITE_SIZE / 2 - 4);
    octx.fillStyle = color;
    octx.beginPath();
    octx.moveTo(0, s * 0.32);
    octx.bezierCurveTo(-s * 0.5, -s * 0.35, -s * 1.15, s * 0.25, 0, s * 1.05);
    octx.bezierCurveTo(s * 1.15, s * 0.25, s * 0.5, -s * 0.35, 0, s * 0.32);
    octx.closePath();
    octx.fill();
    return off;
  });

  let width = 0;
  let height = 0;
  let hearts = [];
  let burstHearts = [];
  let lastTime = performance.now();

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const targetCount = Math.max(28, Math.min(54, Math.floor((width * height) / 24000)));
    while (hearts.length < targetCount) {
      hearts.push(createFallingHeart(true));
    }
    if (hearts.length > targetCount) {
      hearts.length = targetCount;
    }
  }

  function createFallingHeart(randomAnywhere = false) {
    const scale = 0.42 + Math.random() * 0.55; // Small little hearts
    const speed = 42 + Math.random() * 58; // pixels per second
    const vx = speed * (0.72 + Math.random() * 0.3);
    const vy = speed * (0.85 + Math.random() * 0.35);

    let x, y;
    if (randomAnywhere) {
      x = Math.random() * (width + 80) - 40;
      y = Math.random() * (height + 80) - 40;
    } else if (Math.random() < 0.6) {
      x = Math.random() * (width + 140) - 140;
      y = -24 - Math.random() * 30;
    } else {
      x = -24 - Math.random() * 30;
      y = Math.random() * height;
    }

    return {
      x,
      y,
      scale,
      vx,
      vy,
      sprite: heartSprites[Math.floor(Math.random() * heartSprites.length)],
      alpha: 0.4 + Math.random() * 0.45,
      rotation: (Math.random() - 0.5) * 0.7,
      spin: (Math.random() - 0.5) * 0.6,
      phase: Math.random() * Math.PI * 2,
    };
  }

  function spawnHeartBurst(originX, originY, count = 20) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 130 + Math.random() * 230;
      burstHearts.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        gravity: 340,
        scale: 0.48 + Math.random() * 0.55,
        sprite: heartSprites[Math.floor(Math.random() * heartSprites.length)],
        alpha: 1,
        rotation: (Math.random() - 0.5) * 0.9,
      });
    }
  }

  window.spawnHeartBurst = spawnHeartBurst;

  function animate(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < hearts.length; i++) {
      const h = hearts[i];
      h.phase += dt * 1.6;
      h.x += (h.vx + Math.sin(h.phase) * 10) * dt;
      h.y += h.vy * dt;
      h.rotation += h.spin * dt;

      if (h.y > height + 30 || h.x > width + 30) {
        hearts[i] = createFallingHeart(false);
        continue;
      }

      const drawSize = SPRITE_SIZE * h.scale;
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rotation);
      ctx.globalAlpha = h.alpha;
      ctx.drawImage(h.sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    }

    for (let i = burstHearts.length - 1; i >= 0; i--) {
      const b = burstHearts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += b.gravity * dt;
      b.alpha -= dt * 1.15;

      if (b.alpha <= 0) {
        burstHearts.splice(i, 1);
        continue;
      }

      const drawSize = SPRITE_SIZE * b.scale;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rotation);
      ctx.globalAlpha = Math.max(0, b.alpha);
      ctx.drawImage(b.sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    }

    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  requestAnimationFrame(animate);
})();

/* =========================================================
   2. RAF-THROTTLED 3D MOUSE TILT FOR FLOATING CARDS
   ========================================================= */
function init3DTilt() {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  document.querySelectorAll(".tilt-card").forEach((card) => {
    const maxTilt = Number(card.dataset.tiltMax) || 6;
    let rafId = null;
    let lastEvent = null;

    card.addEventListener("mousemove", (e) => {
      lastEvent = e;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (!lastEvent) return;
        const rect = card.getBoundingClientRect();
        const relX = (lastEvent.clientX - rect.left) / rect.width - 0.5;
        const relY = (lastEvent.clientY - rect.top) / rect.height - 0.5;
        const rotateY = (relX * maxTilt * 2).toFixed(2);
        const rotateX = (-relY * maxTilt * 2).toFixed(2);
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });
    });

    card.addEventListener("mouseleave", () => {
      lastEvent = null;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      card.style.transform = "";
    });
  });
}

/* =========================================================
   3. RENDER & ANIMATE 3D CUE CARDS
   ========================================================= */
function renderCueCards() {
  const grid = document.getElementById("cue-grid");
  if (!grid) return;

  grid.innerHTML = "";
  CUE_CARDS.forEach((item, index) => {
    const wrap = document.createElement("div");
    wrap.className = "cue-card-wrap reveal";
    wrap.style.transitionDelay = `${index * 60}ms`;
    wrap.setAttribute("role", "listitem");

    const card = document.createElement("div");
    card.className = "cue-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-pressed", "false");
    card.setAttribute("aria-label", `Cue card ${index + 1}: ${item.question}`);

    card.innerHTML = `
      <div class="cue-face cue-front">
        <div class="cue-top">
          <span class="cue-num">Card #${index + 1}</span>
          <span class="cue-emoji" aria-hidden="true">${item.emoji}</span>
        </div>
        <h3 class="cue-question">${escapeHtml(item.question)}</h3>
        <span class="cue-tap-hint">Tap to see answer 💌</span>
      </div>
      <div class="cue-face cue-back">
        <div class="cue-top">
          <span class="cue-num">Answer #${index + 1}</span>
          <span class="cue-emoji" aria-hidden="true">💖</span>
        </div>
        <p class="cue-answer">${escapeHtml(item.answer)}</p>
        <span class="cue-tap-hint">Tap to flip back ↺</span>
      </div>
    `;

    const toggleFlip = (e) => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
      if (flipped) {
        const rect = card.getBoundingClientRect();
        const x = e?.clientX || rect.left + rect.width / 2;
        const y = e?.clientY || rect.top + rect.height / 2;
        window.spawnHeartBurst?.(x, y, 10);
      }
    };

    card.addEventListener("click", toggleFlip);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      }
    });

    wrap.appendChild(card);
    grid.appendChild(wrap);
  });

  const flipAllBtn = document.getElementById("flip-all-btn");
  const resetBtn = document.getElementById("reset-cards-btn");

  flipAllBtn?.addEventListener("click", () => {
    grid.querySelectorAll(".cue-card").forEach((c, idx) => {
      setTimeout(() => {
        c.classList.add("is-flipped");
        c.setAttribute("aria-pressed", "true");
      }, idx * 90);
    });
  });

  resetBtn?.addEventListener("click", () => {
    grid.querySelectorAll(".cue-card").forEach((c, idx) => {
      setTimeout(() => {
        c.classList.remove("is-flipped");
        c.setAttribute("aria-pressed", "false");
      }, idx * 70);
    });
  });
}

/* =========================================================
   4. HERO INTERACTIONS, SCROLL REVEAL & NAV OBSERVER
   ========================================================= */
function initInteractions() {
  let loveTaps = 0;
  const loveBtn = document.getElementById("send-love-btn");
  const loveCounter = document.getElementById("love-counter");
  const loveLine = document.querySelector(".love-line");
  const coupleBadge = document.querySelector(".couple-badge");

  const loveMessages = [
    "Sending a giant hug to Anjali! 🤗💖",
    "I LOVE U ANJALI — infinity times! 💕",
    "Shivam's heart beats for Anjali ♥",
    "You are the cutest person ever, Anjali! 🌸",
    "Forever & always, Shivam ♥ Anjali ✨",
  ];

  function triggerLoveTap(x, y) {
    loveTaps += 1;
    window.spawnHeartBurst?.(x, y, 22);
    const msg = loveMessages[(loveTaps - 1) % loveMessages.length];
    if (loveCounter) {
      loveCounter.innerHTML = `${msg} <strong>(${loveTaps} ♥)</strong>`;
      loveCounter.classList.add("is-bumped");
      setTimeout(() => loveCounter.classList.remove("is-bumped"), 240);
    }
  }

  loveBtn?.addEventListener("click", (e) => {
    const rect = loveBtn.getBoundingClientRect();
    triggerLoveTap(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2);
  });

  // Make the "I LOVE U ANJALI" title & couple badge interactive too!
  loveLine?.addEventListener("click", (e) => {
    loveLine.classList.remove("is-popped");
    void loveLine.offsetWidth;
    loveLine.classList.add("is-popped");
    triggerLoveTap(e.clientX, e.clientY);
  });

  coupleBadge?.addEventListener("click", (e) => {
    triggerLoveTap(e.clientX, e.clientY);
  });

  // Make all 4 floating cute charms pop & burst hearts on click
  document.querySelectorAll(".cute-charm").forEach((charm) => {
    charm.addEventListener("click", (e) => {
      charm.classList.remove("is-popped");
      void charm.offsetWidth;
      charm.classList.add("is-popped");
      window.spawnHeartBurst?.(e.clientX, e.clientY, 14);
    });
  });

  // Scroll Reveal Observer
  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  // Active Nav Link via IntersectionObserver (zero scroll layout thrashing!)
  const navLinks = document.querySelectorAll(".nav-link");
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  ["hero", "cue-cards", "love-meter", "gallery-widget", "message-for-u"].forEach((id) => {
    const sec = document.getElementById(id);
    if (sec) navObserver.observe(sec);
  });
}

/* =========================================================
   4A. CUTE 3D LOCKSCREEN (PASSCODE: 1011)
   ========================================================= */
function initLockscreen() {
  const overlay = document.getElementById("lockscreen");
  const card = document.getElementById("lockscreen-card");
  const dots = document.querySelectorAll("#pin-dots .pin-dot");
  const feedback = document.getElementById("lockscreen-feedback");
  const badge = document.getElementById("lock-icon-badge");
  const keypad = document.getElementById("lockscreen-keypad");

  if (!overlay || !card) return;

  let entered = "";
  let unlocked = false;
  document.body.classList.add("is-locked");

  function renderDots(isError = false) {
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-filled", idx < entered.length);
      dot.classList.toggle("is-error", isError);
    });
  }

  function unlockSuccess() {
    unlocked = true;
    if (badge) {
      badge.textContent = "💖";
      badge.classList.add("is-open");
    }
    if (feedback) feedback.textContent = "Unlocked! Welcome Anjali 💖";

    const rect = card.getBoundingClientRect();
    window.spawnHeartBurst?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.35, 32);

    setTimeout(() => {
      overlay.classList.add("is-unlocked");
      document.body.classList.remove("is-locked");
    }, 420);
  }

  function wrongCode() {
    renderDots(true);
    card.classList.remove("is-wrong");
    void card.offsetWidth;
    card.classList.add("is-wrong");
    if (feedback) feedback.textContent = "Wrong code 💔 Try again!";

    setTimeout(() => {
      entered = "";
      renderDots(false);
    }, 480);
  }

  function pushDigit(digit) {
    if (unlocked || entered.length >= 4) return;
    entered += digit;
    renderDots(false);
    if (feedback) feedback.textContent = "Type or tap the 4-digit code";

    if (entered.length === 4) {
      if (entered === LOCKSCREEN_CODE) {
        unlockSuccess();
      } else {
        wrongCode();
      }
    }
  }

  function handleAction(action) {
    if (unlocked) return;
    if (action === "clear") {
      entered = "";
      renderDots(false);
    } else if (action === "back") {
      entered = entered.slice(0, -1);
      renderDots(false);
    }
  }

  keypad?.addEventListener("click", (e) => {
    const btn = e.target.closest(".key-btn");
    if (!btn) return;
    const key = btn.dataset.key;
    if (key === "clear" || key === "back") {
      handleAction(key);
    } else if (/^\d$/.test(key)) {
      pushDigit(key);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (unlocked) return;
    if (/^\d$/.test(e.key)) {
      pushDigit(e.key);
    } else if (e.key === "Backspace") {
      handleAction("back");
    } else if (e.key === "Escape") {
      handleAction("clear");
    }
  });
}

/* =========================================================
   4B. SHIVAM'S LOVE METER (JS RAF-ANIMATED NEEDLE)
   ========================================================= */
function initLoveMeter() {
  const form = document.getElementById("love-meter-form");
  const input = document.getElementById("love-meter-input");
  const card = document.getElementById("love-meter-card");
  const needleWrap = document.getElementById("gauge-needle-wrap");
  const gaugeArc = document.getElementById("gauge-arc");
  const scoreEl = document.getElementById("meter-score");
  const resultEl = document.getElementById("meter-result-text");
  const readoutEl = document.getElementById("meter-readout");

  if (!form || !input || !needleWrap || !gaugeArc) return;

  let currentAngle = -90; // -90deg = 0%, +90deg = max/∞
  let needleAnimId = null;

  function animateNeedle(fromDeg, toDeg, durationMs, onTick, onDone) {
    if (needleAnimId) cancelAnimationFrame(needleAnimId);
    const start = performance.now();

    function step(now) {
      const t = Math.min((now - start) / durationMs, 1);
      // Smooth ease-out quintic so it starts spinning super fast and decelerates cleanly
      const eased = 1 - Math.pow(1 - t, 3.2);
      currentAngle = fromDeg + (toDeg - fromDeg) * eased;
      needleWrap.style.transform = `rotate(${currentAngle.toFixed(2)}deg)`;
      onTick?.(t);

      if (t < 1) {
        needleAnimId = requestAnimationFrame(step);
      } else {
        needleAnimId = null;
        onDone?.();
      }
    }

    needleAnimId = requestAnimationFrame(step);
  }

  function popReadout() {
    if (!readoutEl) return;
    readoutEl.classList.remove("is-popping");
    void readoutEl.offsetWidth;
    readoutEl.classList.add("is-popping");
    setTimeout(() => readoutEl.classList.remove("is-popping"), 320);
  }

  function triggerOverload(scoreText, messageText) {
    readoutEl?.classList.remove("is-zero");
    card?.classList.remove("is-overloaded", "is-rejected");
    void card?.offsetWidth;
    card?.classList.add("is-overloaded");

    gaugeArc.style.strokeDashoffset = "0";
    if (resultEl) resultEl.textContent = "OVERLOADING!! Meter is spinning out of control! 💘";

    const rect = card.getBoundingClientRect();
    window.spawnHeartBurst?.(rect.left + rect.width * 0.25, rect.top + rect.height * 0.45, 20);
    window.spawnHeartBurst?.(rect.left + rect.width * 0.75, rect.top + rect.height * 0.45, 20);

    // Normalize start angle and spin fast 8 full rotations to land on +90deg (∞)
    const startDeg = currentAngle % 360;
    const targetDeg = startDeg + 360 * 8 + (90 - (startDeg % 360));
    const wildReadings = ["120%", "450%", "999%", "4200%", "99999%", "MAX!!", "∞??"];

    animateNeedle(
      startDeg,
      targetDeg,
      2000,
      (t) => {
        if (scoreEl && t < 0.92) {
          const idx = Math.floor(t * 24) % wildReadings.length;
          scoreEl.textContent = wildReadings[idx];
        }
      },
      () => {
        if (scoreEl) scoreEl.textContent = scoreText;
        if (resultEl) resultEl.textContent = messageText;
        popReadout();
        const r = card.getBoundingClientRect();
        window.spawnHeartBurst?.(r.left + r.width * 0.5, r.top + r.height * 0.42, 28);
      }
    );
  }

  function triggerZero() {
    card?.classList.remove("is-overloaded", "is-rejected");
    void card?.offsetWidth;
    card?.classList.add("is-rejected");
    readoutEl?.classList.add("is-zero");

    gaugeArc.style.strokeDashoffset = "393";

    // Funny quick wobble back to -90deg (0%) so interaction is clearly felt
    const startDeg = ((currentAngle + 90) % 360) - 90;
    animateNeedle(
      startDeg === -90 ? -74 : startDeg,
      -90,
      420,
      null,
      () => {
        currentAngle = -90;
        needleWrap.style.transform = "rotate(-90deg)";
      }
    );

    if (scoreEl) scoreEl.textContent = "0%";
    if (resultEl) resultEl.textContent = "fuck off";
    popReadout();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const cleaned = input.value.trim().toLowerCase();
    if (!cleaned) return;

    if (cleaned === "anjali") {
      triggerOverload("∞ INFINITE", "OVERLOAD! Shivam's love for Anjali is INFINITE 💖");
    }
    else {
      triggerZero();
    }
  });
}

/* =========================================================
   5. PHOTO & VIDEO GALLERY WITH INDEXEDDB PERSISTENCE
   ========================================================= */
const DB_NAME = "ShivamAnjaliGalleryDB";
const DB_VERSION = 1;
const STORE_NAME = "media";
const SEED_FLAG = "shivam_anjali_gallery_seeded_v1";

let dbInstance = null;
let mediaItems = [];
let currentFilter = "all";
let lightboxIndex = -1;

function openMediaDB() {
  return new Promise((resolve) => {
    if (!("indexedDB" in window)) {
      resolve(null);
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

function dbGetAll(db) {
  return new Promise((resolve) => {
    if (!db) return resolve([]);
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => resolve([]);
  });
}

function dbPut(db, record) {
  return new Promise((resolve) => {
    if (!db) return resolve(false);
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

function dbDelete(db, id) {
  return new Promise((resolve) => {
    if (!db) return resolve(false);
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

function createKeepsakeImageBlob(title, subtitle, gradA, gradB) {
  return new Promise((resolve) => {
    const c = document.createElement("canvas");
    c.width = 960;
    c.height = 720;
    const ctx = c.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, gradA);
    grad.addColorStop(1, gradB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.fillStyle = "rgba(255,255,255,0.22)";
    [
      [130, 120, 26],
      [830, 140, 32],
      [170, 590, 28],
      [790, 570, 24],
      [480, 110, 20],
    ].forEach(([x, y, s]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.3);
      ctx.bezierCurveTo(-s * 0.5, -s * 0.35, -s * 1.15, s * 0.25, 0, s * 1.05);
      ctx.bezierCurveTo(s * 1.15, s * 0.25, s * 0.5, -s * 0.35, 0, s * 0.3);
      ctx.fill();
      ctx.restore();
    });

    ctx.fillStyle = "rgba(255,255,255,0.92)";
    roundRect(ctx, 110, 185, 740, 350, 44);
    ctx.fill();

    ctx.fillStyle = "#c2185b";
    ctx.font = "700 62px 'Fredoka', 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, c.width / 2, 345);

    ctx.fillStyle = "#8a4363";
    ctx.font = "600 30px 'Quicksand', 'Segoe UI', sans-serif";
    ctx.fillText(subtitle, c.width / 2, 415);

    c.toBlob((blob) => resolve(blob), "image/png");
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function seedStarterMemoriesIfNeeded() {
  if (localStorage.getItem(SEED_FLAG)) return;
  localStorage.setItem(SEED_FLAG, "1");

  const blob1 = await createKeepsakeImageBlob(
    "I LOVE U ANJALI ♥",
    "Forever yours — Shivam",
    "#ff9ec4",
    "#e91e63"
  );
  const blob2 = await createKeepsakeImageBlob(
    "Shivam ♥ Anjali",
    "Add our favourite photos & videos here!",
    "#ffc1da",
    "#f06292"
  );

  const starters = [
    {
      id: `seed-${Date.now()}-1`,
      name: "I-Love-U-Anjali.png",
      type: "image",
      mimeType: "image/png",
      caption: "I LOVE U ANJALI ♥",
      createdAt: Date.now() - 2000,
      blob: blob1,
    },
    {
      id: `seed-${Date.now()}-2`,
      name: "Shivam-and-Anjali.png",
      type: "image",
      mimeType: "image/png",
      caption: "Our Cute Memory Box 🌸",
      createdAt: Date.now() - 1000,
      blob: blob2,
    },
  ];

  for (const item of starters) {
    if (item.blob) {
      await dbPut(dbInstance, item);
      mediaItems.push({ ...item, url: URL.createObjectURL(item.blob) });
    }
  }
}

function isDriveEnabled() {
  return Boolean(GOOGLE_DRIVE_CONFIG.APPS_SCRIPT_URL && GOOGLE_DRIVE_CONFIG.APPS_SCRIPT_URL.trim());
}

function updateDriveStatusPill(label) {
  const pill = document.getElementById("drive-status-pill");
  if (pill) pill.textContent = label;
}

async function fetchDriveMedia() {
  const url = `${GOOGLE_DRIVE_CONFIG.APPS_SCRIPT_URL}?action=list&_t=${Date.now()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Drive list request failed");
  const data = await res.json();
  if (!Array.isArray(data.items)) return [];

  return data.items.map((item) => ({
    id: item.id,
    name: item.name,
    type: item.mimeType && item.mimeType.startsWith("video/") ? "video" : "image",
    mimeType: item.mimeType || "image/jpeg",
    caption: item.caption || item.name.replace(/\.[^/.]+$/, ""),
    createdAt: item.createdAt || Date.now(),
    url: item.viewUrl,
    downloadUrl: item.downloadUrl,
    isDrive: true,
  }));
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

async function uploadFileToDrive(file, caption) {
  const base64 = await fileToBase64(file);
  const res = await fetch(GOOGLE_DRIVE_CONFIG.APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      action: "upload",
      name: file.name,
      mimeType: file.type,
      caption,
      data: base64,
    }),
  });
  if (!res.ok) throw new Error("Drive upload failed");
  const result = await res.json();
  if (!result.item) throw new Error(result.error || "Upload failed");
  const item = result.item;
  return {
    id: item.id,
    name: item.name,
    type: item.mimeType && item.mimeType.startsWith("video/") ? "video" : "image",
    mimeType: item.mimeType || file.type,
    caption: item.caption || caption,
    createdAt: item.createdAt || Date.now(),
    url: item.viewUrl,
    downloadUrl: item.downloadUrl,
    isDrive: true,
  };
}

async function deleteFileFromDrive(id) {
  await fetch(GOOGLE_DRIVE_CONFIG.APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "delete", id }),
  });
}

async function initGallery() {
  bindGalleryEvents();

  if (isDriveEnabled()) {
    updateDriveStatusPill("☁️ Loading Google Drive...");
    try {
      mediaItems = await fetchDriveMedia();
      updateDriveStatusPill("☁️ Synced with Google Drive");
    } catch {
      updateDriveStatusPill("⚠️ Drive error — using local mode");
      showToast("Couldn't reach Google Drive right now");
    }
    updateGalleryStatsAndPreview();
    renderGalleryGrid();
    return;
  }

  updateDriveStatusPill("💾 Local mode (add Drive URL to sync)");
  dbInstance = await openMediaDB();
  const stored = await dbGetAll(dbInstance);

  mediaItems = stored
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((item) => ({
      ...item,
      url: URL.createObjectURL(item.blob),
    }));

  if (mediaItems.length === 0) {
    await seedStarterMemoriesIfNeeded();
  }

  updateGalleryStatsAndPreview();
  renderGalleryGrid();
}

function getFilteredItems() {
  if (currentFilter === "all") return mediaItems;
  return mediaItems.filter((item) => item.type === currentFilter);
}

function updateGalleryStatsAndPreview() {
  const photos = mediaItems.filter((m) => m.type === "image");
  const videos = mediaItems.filter((m) => m.type === "video");

  const photoCountEl = document.getElementById("photo-count");
  const videoCountEl = document.getElementById("video-count");
  const floatingCountEl = document.getElementById("floating-gallery-count");

  if (photoCountEl) photoCountEl.textContent = String(photos.length);
  if (videoCountEl) videoCountEl.textContent = String(videos.length);
  if (floatingCountEl) floatingCountEl.textContent = String(mediaItems.length);

  const frontPolaroid = document.getElementById("widget-front-polaroid");
  if (frontPolaroid) {
    const art = frontPolaroid.querySelector(".mini-photo-art");
    const label = frontPolaroid.querySelector("span");
    if (photos.length > 0) {
      const latest = photos[0];
      if (art) {
        art.innerHTML = `<img src="${latest.url}" alt="${escapeHtml(latest.caption)}" />`;
      }
      if (label) {
        label.textContent = latest.caption || "Shivam ♥ Anjali";
      }
    } else {
      if (art) art.textContent = "💕";
      if (label) label.textContent = "Shivam ♥ Anjali";
    }
  }
}

function renderGalleryGrid() {
  const grid = document.getElementById("gallery-grid");
  const emptyEl = document.getElementById("gallery-empty");
  if (!grid || !emptyEl) return;

  const filtered = getFilteredItems();
  grid.innerHTML = "";

  if (filtered.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  filtered.forEach((item, idx) => {
    const card = document.createElement("article");
    card.className = "media-card";

    const thumb = document.createElement("div");
    thumb.className = "media-thumb";
    thumb.title = "Click to view full screen";

    if (item.type === "video") {
      thumb.innerHTML = `
        <video src="${item.url}" muted playsinline preload="metadata"></video>
        <span class="media-badge">🎬 Video</span>
        <div class="media-play-badge">
          <span class="media-play-circle">▶</span>
        </div>
      `;
    } else {
      thumb.innerHTML = `
        <img src="${item.url}" alt="${escapeHtml(item.caption)}" loading="lazy" />
        <span class="media-badge">📷 Photo</span>
      `;
    }

    thumb.addEventListener("click", () => openLightbox(idx));

    const info = document.createElement("div");
    info.className = "media-info";
    info.innerHTML = `<p class="media-caption" title="${escapeHtml(item.caption)}">${escapeHtml(item.caption)}</p>`;

    const actions = document.createElement("div");
    actions.className = "media-card-actions";

    const dlBtn = document.createElement("button");
    dlBtn.type = "button";
    dlBtn.className = "card-action-btn action-download";
    dlBtn.textContent = "⬇ Download";
    dlBtn.addEventListener("click", () => downloadMediaItem(item));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "card-action-btn action-delete";
    delBtn.title = "Delete memory";
    delBtn.textContent = "🗑";
    delBtn.addEventListener("click", () => deleteMediaItem(item.id));

    actions.append(dlBtn, delBtn);
    card.append(thumb, info, actions);
    grid.appendChild(card);
  });
}

async function handleFilesAdded(fileList) {
  const files = Array.from(fileList || []).filter(
    (f) => f.type.startsWith("image/") || f.type.startsWith("video/")
  );

  if (files.length === 0) {
    showToast("Please select photo or video files 💕");
    return;
  }

  const captionInput = document.getElementById("caption-input");
  const customCaption = captionInput ? captionInput.value.trim() : "";

  let addedCount = 0;

  if (isDriveEnabled()) {
    showToast(`Uploading ${files.length} file${files.length > 1 ? "s" : ""} to Google Drive... ☁️`);
    for (const file of files) {
      const type = file.type.startsWith("video/") ? "video" : "image";
      const cleanBaseName = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
      const caption = customCaption || cleanBaseName || (type === "video" ? "Our Cute Video 🎬" : "Sweet Memory 💖");
      try {
        const uploaded = await uploadFileToDrive(file, caption);
        mediaItems.unshift(uploaded);
        addedCount += 1;
      } catch {
        showToast(`Failed to upload "${file.name}" to Drive`);
      }
    }
  } else {
    for (const file of files) {
      const type = file.type.startsWith("video/") ? "video" : "image";
      const cleanBaseName = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
      const record = {
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        type,
        mimeType: file.type,
        caption: customCaption || cleanBaseName || (type === "video" ? "Our Cute Video 🎬" : "Sweet Memory 💖"),
        createdAt: Date.now() + addedCount,
        blob: file,
      };

      await dbPut(dbInstance, record);
      mediaItems.unshift({ ...record, url: URL.createObjectURL(file) });
      addedCount += 1;
    }
  }

  if (captionInput) captionInput.value = "";
  updateGalleryStatsAndPreview();
  renderGalleryGrid();
  if (addedCount > 0) {
    showToast(
      isDriveEnabled()
        ? `Saved ${addedCount} ${addedCount === 1 ? "memory" : "memories"} to Google Drive! ☁️✨`
        : `Added ${addedCount} cute ${addedCount === 1 ? "memory" : "memories"}! ✨`
    );
  }
}

function downloadMediaItem(item) {
  const a = document.createElement("a");
  a.href = item.downloadUrl || item.url;
  if (item.isDrive) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  a.download = item.name || `shivam-anjali-memory.${item.type === "video" ? "mp4" : "png"}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast(`Downloading "${item.caption}" ⬇`);
}

async function deleteMediaItem(id) {
  const idx = mediaItems.findIndex((m) => m.id === id);
  if (idx === -1) return;

  const [removed] = mediaItems.splice(idx, 1);
  if (removed?.isDrive) {
    try {
      await deleteFileFromDrive(id);
    } catch {
      showToast("Could not delete from Google Drive");
    }
  } else {
    if (removed?.url) URL.revokeObjectURL(removed.url);
    await dbDelete(dbInstance, id);
  }

  updateGalleryStatsAndPreview();
  renderGalleryGrid();
  showToast("Removed from gallery");
}

/* =========================================================
   6. GALLERY MODAL & LIGHTBOX CONTROLS
   ========================================================= */
function openGalleryModal() {
  const modal = document.getElementById("gallery-modal");
  if (!modal) return;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeGalleryModal() {
  const modal = document.getElementById("gallery-modal");
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function openLightbox(filteredIdx) {
  const filtered = getFilteredItems();
  if (!filtered[filteredIdx]) return;

  lightboxIndex = filteredIdx;
  renderLightboxContent();

  const lb = document.getElementById("lightbox-modal");
  if (lb) {
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
  }
}

function closeLightbox() {
  const lb = document.getElementById("lightbox-modal");
  const wrap = document.getElementById("lightbox-media-wrap");
  if (wrap) wrap.innerHTML = "";
  if (lb) {
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
  }
  lightboxIndex = -1;
}

function renderLightboxContent() {
  const filtered = getFilteredItems();
  const item = filtered[lightboxIndex];
  if (!item) {
    closeLightbox();
    return;
  }

  const wrap = document.getElementById("lightbox-media-wrap");
  const captionEl = document.getElementById("lightbox-caption");
  const dateEl = document.getElementById("lightbox-date");

  if (wrap) {
    wrap.innerHTML =
      item.type === "video"
        ? `<video src="${item.url}" controls autoplay playsinline></video>`
        : `<img src="${item.url}" alt="${escapeHtml(item.caption)}" />`;
  }
  if (captionEl) captionEl.textContent = item.caption;
  if (dateEl) {
    const d = new Date(item.createdAt);
    dateEl.textContent = `${item.type === "video" ? "Video" : "Photo"} • ${d.toLocaleDateString()}`;
  }
}

function bindGalleryEvents() {
  const fileInput = document.getElementById("media-upload-input");
  const triggerUpload = () => fileInput?.click();

  [
    "nav-open-gallery",
    "hero-open-gallery",
    "widget-open-gallery",
    "floating-gallery-btn",
    "widget-preview-stack",
  ].forEach((id) => {
    const el = document.getElementById(id);
    el?.addEventListener("click", openGalleryModal);
    if (id === "widget-preview-stack") {
      el?.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openGalleryModal();
        }
      });
    }
  });

  document.getElementById("widget-quick-upload")?.addEventListener("click", () => {
    openGalleryModal();
    triggerUpload();
  });

  document.getElementById("modal-upload-btn")?.addEventListener("click", triggerUpload);
  document.getElementById("empty-upload-btn")?.addEventListener("click", triggerUpload);

  fileInput?.addEventListener("change", (e) => {
    handleFilesAdded(e.target.files);
    e.target.value = "";
  });

  const dropzone = document.getElementById("gallery-dropzone");
  if (dropzone) {
    dropzone.addEventListener("click", triggerUpload);
    ["dragenter", "dragover"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove("is-dragover");
      });
    });
    dropzone.addEventListener("drop", (e) => {
      handleFilesAdded(e.dataTransfer?.files);
    });
  }

  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      currentFilter = tab.dataset.filter || "all";
      document.querySelectorAll(".filter-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderGalleryGrid();
    });
  });

  document.getElementById("close-gallery-btn")?.addEventListener("click", closeGalleryModal);
  document.getElementById("gallery-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "gallery-modal") closeGalleryModal();
  });

  document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
  document.getElementById("lightbox-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "lightbox-modal") closeLightbox();
  });

  document.getElementById("lightbox-prev")?.addEventListener("click", () => {
    const len = getFilteredItems().length;
    if (!len) return;
    lightboxIndex = (lightboxIndex - 1 + len) % len;
    renderLightboxContent();
  });

  document.getElementById("lightbox-next")?.addEventListener("click", () => {
    const len = getFilteredItems().length;
    if (!len) return;
    lightboxIndex = (lightboxIndex + 1) % len;
    renderLightboxContent();
  });

  document.getElementById("lightbox-download-btn")?.addEventListener("click", () => {
    const item = getFilteredItems()[lightboxIndex];
    if (item) downloadMediaItem(item);
  });

  document.getElementById("lightbox-delete-btn")?.addEventListener("click", async () => {
    const item = getFilteredItems()[lightboxIndex];
    if (!item) return;
    await deleteMediaItem(item.id);
    const remaining = getFilteredItems();
    if (remaining.length === 0) {
      closeLightbox();
    } else {
      lightboxIndex = Math.min(lightboxIndex, remaining.length - 1);
      renderLightboxContent();
    }
  });

  window.addEventListener("keydown", (e) => {
    const lbOpen = document.getElementById("lightbox-modal")?.classList.contains("is-open");
    const galOpen = document.getElementById("gallery-modal")?.classList.contains("is-open");

    if (lbOpen) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") document.getElementById("lightbox-prev")?.click();
      if (e.key === "ArrowRight") document.getElementById("lightbox-next")?.click();
      return;
    }

    if (galOpen && e.key === "Escape") {
      closeGalleryModal();
    }
  });
}

/* =========================================================
   UTILITIES
   ========================================================= */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    toast.style.transition = "all 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 2400);
}

/* =========================================================
   NEW YEAR MESSAGE SWIPE INTERACTION
   ========================================================= */
function initNewYearMessage() {
  const swipeBtn = document.getElementById("swipe-btn");
  const newYearCard = document.getElementById("new-year-card");
  const closeBtn = document.getElementById("close-new-year-btn");

  if (!swipeBtn || !newYearCard || !closeBtn) return;

  let touchStartX = 0;
  let touchEndX = 0;
  let isDragging = false;

  // Click to reveal
  swipeBtn.addEventListener("click", () => {
    swipeBtn.classList.add("is-hidden");
    newYearCard.classList.add("is-visible");
    showToast("Happy New Year! 🎉");
  });

  // Touch/Mouse swipe to reveal
  const handleStart = (e) => {
    isDragging = true;
    touchStartX = e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
  };

  const handleMove = (e) => {
    if (!isDragging) return;
    const currentX = e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
    const diff = currentX - touchStartX;

    // Visual feedback while dragging
    if (diff < 0) {
      swipeBtn.style.transform = `translateX(${Math.max(diff, -100)}px)`;
      swipeBtn.style.opacity = `${Math.max(1 - Math.abs(diff) / 200, 0.5)}`;
    }
  };

  const handleEnd = (e) => {
    if (!isDragging) return;
    isDragging = false;
    touchEndX = e.type.includes("mouse") ? e.clientX : e.changedTouches[0].clientX;

    const swipeDistance = touchStartX - touchEndX;

    // If swiped left more than 100px, reveal the card
    if (swipeDistance > 100) {
      swipeBtn.classList.add("is-hidden");
      newYearCard.classList.add("is-visible");
      showToast("Happy New Year! 🎉");
    } else {
      // Reset button position
      swipeBtn.style.transform = "";
      swipeBtn.style.opacity = "";
    }
  };

  // Add touch events
  swipeBtn.addEventListener("touchstart", handleStart, { passive: true });
  swipeBtn.addEventListener("touchmove", handleMove, { passive: true });
  swipeBtn.addEventListener("touchend", handleEnd, { passive: true });

  // Add mouse events for desktop
  swipeBtn.addEventListener("mousedown", handleStart);
  swipeBtn.addEventListener("mousemove", handleMove);
  swipeBtn.addEventListener("mouseup", handleEnd);
  swipeBtn.addEventListener("mouseleave", () => {
    if (isDragging) {
      isDragging = false;
      swipeBtn.style.transform = "";
      swipeBtn.style.opacity = "";
    }
  });

  // Close button
  closeBtn.addEventListener("click", () => {
    newYearCard.classList.remove("is-visible");
    setTimeout(() => {
      swipeBtn.classList.remove("is-hidden");
      swipeBtn.style.transform = "";
      swipeBtn.style.opacity = "";
    }, 600);
  });
}

/* =========================================================
   BOOT
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  initLockscreen();
  renderCueCards();
  init3DTilt();
  initInteractions();
  initLoveMeter();
  initGallery();
  initNewYearMessage();
});

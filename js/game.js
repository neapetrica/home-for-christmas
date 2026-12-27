let awards = [];
try {
  awards = JSON.parse(localStorage.getItem("hfc-awards") || "[]");
} catch {}
if (!Array.isArray(awards)) awards = [];
function award(id) {
  if (g?.mode === "sandbox" || g?.mode === "snow") return;
  if (!awards.includes(id)) {
    awards.push(id);
    try {
      localStorage.setItem("hfc-awards", JSON.stringify(awards));
    } catch {}
    showAwards();
    $("event").textContent = tr("Realizare: ", "Achievement: ") + id;
    sfx("award");
  }
}
function showAwards() {
  $("awards").textContent = awards.join(" · ") || "—";
}
function say(n) {
  let a = personalities[n.kind].lines;
  n.line = a[Math.floor(random("lineSeed") * a.length)];
  n.talk = g.t + 4;
  murmur(n.kind);
}
let en = false,
  muted = false,
  audio,
  state = "menu",
  last = 0,
  keys = {},
  dir = 0,
  g,
  best = 0;
try {
  best = +localStorage.getItem("hfc-best") || 0;
} catch {}
const tr = (a, b) => (en ? b : a);
function log(a, b) {
  message = [a, b];
  $("log").textContent = tr(a, b);
  if (isDay()) dayMessage(tr(a, b));
}
function start(force = false) {
  if (force !== true && $("mode").value === "day" && readDay()) {
    $("replaceDay").showModal();
    return;
  }
  film = null;
  unlockSound();
  resetInput();
  last = 0;
  saveSettings();
  window.scrollTo(0, 0);
  $("event").textContent = "";
  g = {
    ...appearance(),
    inv: new Set(),
    tricks: new Set(),
    chain: [],
    mult: 1,
    fx: [],
    secret: false,
    candy: false,
    stink: 0,
    usedWC: false,
    snow: 0,
    snowHits: 0,
    snowAt: 0,
    t: 0,
    x: 520,
    f: 0,
    target: 520,
    face: 1,
    sus: 0,
    energy: 100,
    score: 0,
    clients: [],
    spawn: 1,
    arrivals: 0,
    orders: 0,
    sales: 0,
    guard: { x: 65, goal: 255, d: 1 },
    cashier: { x: 869, d: -1 },
    manager: { mode: "patrol", x: 820, f: 1, d: -1 },
    tasks: new Set(),
    cd: [],
    hidden: false,
    distraction: 0,
    redirect: 0,
    combo: 0,
    lastTrick: -100,
    seen: 0,
    eventAt: 25,
    coffee: 0,

    level: +$("difficulty").value,
  };
  setupMode();
  g.initialLevel = g.level;
  g.throws = 0;
  state = "play";
  $("overlay").classList.add("hidden");
  if (isDay()) {
    initDay(+$("minutes").value);
    setDayView();
    saveDay();
    if (seenIntro()) {
      localize();
      sceneFocus();
      dayMessage(dayHint());
    } else startDayIntro();
    return;
  }
  log(
    "Managerul patrulează. Ai trei sarcini de terminat.",
    "Manager is patrolling. Finish three tasks.",
  );
  if (g.mode !== "snow") for (let i = 0; i < 3; i++) spawn();
  if (g.mode === "story") return roll("intro");
  localize();
  sceneFocus();
  sfx("door");
}
function spawn() {
  const cap = noDeadline() ? 12 : [4, 6, 8][g.level];
  if (
    g.stink > 0 ||
    g.clients.length >= cap ||
    (!noDeadline() && g.t >= [282, 296, 300][g.level])
  )
    return;
  if (g.t > 0) sfx("door");
  let kind =
      g.t === 0 && g.clients.length
        ? (g.clients[0].kind + g.clients.length) % 4
        : Math.floor(random() * 4),
    p = personalities[kind],
    n = {
      x: g.t === 0 ? 125 + g.clients.length * 100 : 90 + random() * 65,

      pat: p.pat + random() * 12,
      type: 4 + kind,
      kind,
      leaving: false,
      talk: 0,
    };
  enterShop(n);
  g.clients.push(n);
  say(n);
}
function visible() {
  let m = g.manager;
  return (
    !g.distraction &&
    !g.hidden &&
    m.f === g.f &&
    Math.abs(m.x - g.x) < 190 &&
    (g.x - m.x) * m.d > 0
  );
}
function near(z) {
  return g.f === z.f && Math.abs(g.x - z.x) < 95;
}
function basic(i) {
  if (state !== "play") return;
  let z = zones[i];
  if (!near(z) || g.cd[i] > g.t) return;
  g.hidden = false;
  if (i >= 7) {
    special(i);
    renderUI();
    return;
  }
  let risky = [0, 1, 5].includes(i);
  if (risky && g.energy < 8) {
    log("Ai nevoie de cafea.", "You need coffee.");
    return;
  }
  if (risky) {
    incident();
    if (visible()) g.seen++;
    g.energy -= 8;
    g.sus = Math.min(100, g.sus + (visible() ? 32 : 7));
    g.cd[i] = g.t + z.cd;
  }
  if (i === 0 || i === 1) {
    let targets = g.clients
      .filter((n) => !n.leaving)
      .sort(
        (a, b) =>
          (i === 0 ? [0, 3, 1, 2] : [1, 2, 0, 3]).indexOf(a.kind) -
          (i === 0 ? [0, 3, 1, 2] : [1, 2, 0, 3]).indexOf(b.kind),
      )
      .slice(0, i === 0 ? 2 : 1);
    targets.forEach((n) => {
      reactCustomer(n, "prank");
    });
    if (targets.length) {
      if (g.t - g.lastTrick < 35) {
        g.combo++;
        g.score += 150;
        award("Ctrl + Alt + Christmas");
      }
      g.lastTrick = g.t;
    }
    log(
      "Clienții au găsit altceva de făcut!",
      "Customers found something else to do!",
    );
  }
  if ([2, 3, 6].includes(i) && !g.tasks.has(i)) {
    gesture(g, 0.95);
    g.tasks.add(i);
    g.score += 150;
    g.sus = Math.max(0, g.sus - 10);
    log("Sarcină finalizată.", "Task completed.");
  }
  if (i === 4) {
    g.coffee++;
    if (g.coffee >= 5) award("Coffee IV");
    g.energy = Math.min(100, g.energy + 35);
    g.cd[i] = g.t + 30;
    log("Cafea. Acum ești aproape om.", "Coffee. Almost human again.");
  }
  if (i === 5) {
    g.distraction = Math.max(12, g.distraction);
    log("Managerul are un apel urgent.", "Manager has an urgent call.");
  }
  sfx(i === 4 ? "coffee" : i === 5 ? "phone" : "task");
  renderUI();
}
function special(i) {
  if (i === 7) {
    if (g.candy || g.usedWC) return;
    g.candy = true;
    log(
      "Bomboane suspecte! Stomacul protestează. Fugi la WC!",
      "Suspicious candy! Your stomach protests. Find the restroom!",
    );
    sfx("candy");
  }
  if (i === 8) {
    if (!g.candy || g.usedWC) {
      log(
        "Ai nevoie de bomboanele de la recepție.",
        "Find the reception candy first.",
      );
      return;
    }
    gesture(g.guard);
    gesture(g.cashier);
    g.usedWC = true;
    g.candy = false;
    g.stink = 18;
    if (visible()) g.seen++;
    register(13);
    g.sus = Math.min(100, g.sus + 20);
    g.clients.forEach((n) => {
      if (n.leaving) return;
      reactCustomer(n, "wc");
      n.mult ??= g.mult;
      n.line = ["Nu mai am nevoie de nimic!", "I suddenly need nothing!"];
      n.talk = g.t + 5;
    });
    g.distraction = Math.max(g.distraction, 8);
    award("Silent but Deadly");
    log(
      "Ușa WC rămâne deschisă. Evacuare generală!",
      "Restroom door stays open. Everybody out!",
    );
    sfx("wc");
  }
  if (i === 9) {
    if (g.snow > 0) return;
    resetInput();
    g.target = g.x;
    g.pending = null;
    g.action = null;
    register(14);
    g.snow = 15;
    g.throws = 0;
    sceneFocus();
    g.snowHits = 0;
    g.snowAt = g.t;
    g.shots = [];
    g.onScreen = null;
    log(
      "Pauză de țigară: lovește țintele de zăpadă din parcare!",
      "Smoke break: hit the snow targets in the parking lot!",
    );
    sfx("snow");
  }
}
function stairs() {
  if (g?.snow) return;
  if (state === "play" && Math.abs(g.x - 700) < 100) {
    g.pending = null;
    g.action = null;
    sfx("stairs");
    g.stairAt = g.t;
    g.f = 1 - g.f;
    g.x = g.target = 700;
    g.hidden = false;
  } else if (state === "play") log("Mergi lângă scări.", "Go near the stairs.");
}
function hide() {
  if (g?.snow) return;
  if (state === "play") {
    if (
      !g.hidden &&
      !((g.f === 1 && g.x < 350) || (g.f === 0 && g.x > 520 && g.x < 650))
    ) {
      log("Ascunde-te lângă cutii sau brad.", "Hide near boxes or the tree.");
      return;
    }
    g.pending = null;
    g.action = null;
    g.hidden = !g.hidden;
    g.target = g.x;
    log(
      g.hidden ? "Te ascunzi." : "Ai ieșit.",
      g.hidden ? "Hiding." : "Back out.",
    );
  }
}
function clock() {
  if (noDeadline())
    return (
      (g.mode === "endless" ? tr("Val ", "Wave ") + g.wave + " · " : "∞ ") +
      elapsed(g.t)
    );
  let m = 840 + Math.floor((g.t * 2) / 3);
  return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
}
function perform(i) {
  if (state !== "play" || !near(zones[i]) || g.cd[i] > g.t) return;
  if (i < lootStart) {
    basic(i);
    return;
  }
  if (i < prankStart) {
    let item = loot[i - lootStart];
    if (!g.inv.has(item.key)) {
      g.inv.add(item.key);
      log("Ai colectat: " + item.ro, "Collected: " + item.en);
      sfx("pick");
    }
    renderUI();
    return;
  }
  let k = i - prankStart,
    p = pranks[k];
  if (p[4] && !g.inv.has(p[4])) {
    log("Colectează obiectul necesar.", "Collect the required item.");
    return;
  }
  if (k === 12 && (g.chain.length < 3 || g.secret)) {
    log(
      "Descoperă trei diversiuni diferite.",
      "Discover three different pranks.",
    );
    return;
  }
  if (g.energy < 6) return log("Ai nevoie de cafea.", "You need coffee.");
  g.energy -= 6;
  g.hidden = false;
  incident();
  let seen = visible();
  g.sus = Math.min(100, g.sus + (seen ? p[7] * 2 : p[7]));
  if (seen) g.seen++;
  g.lastTrick = g.t;
  g.cd[i] = g.t + p[6];
  register(k);
  if (k === 12) {
    g.secret = true;
    award("Christmas Apocalypse");
    g.stink = Math.max(g.stink, 12);
  }
  if (k === 8 || k === 11) g.distraction = 20;
  if (k === 9) g.energy = Math.min(100, g.energy + 35);
  let targets = g.clients.filter((n) => !n.leaving).slice(0, p[5]);
  targets.forEach((n) => {
    reactCustomer(n, "prank");
    n.mult = g.mult;
  });
  g.score += 50 * g.mult;
  gesture(g, 0.8);
  gesture(g.cashier, 1.1);
  gesture(g.guard, 1.25);
  g.fx.push({ x: zones[i].x, f: zones[i].f, t: g.t, k });
  log(p[8], p[9]);
  sfx(
    k === 7 || k === 12
      ? "confetti"
      : k === 1 || k === 10
        ? "intro"
        : k === 8 || k === 11
          ? "phone"
          : "laugh",
    k % 5,
  );
  renderUI();
}
let uiTick = 0;
function update(dt) {
  if (isDay()) {
    if (state === "play") dayTick(dt);
    return;
  }
  if (state !== "play") return;
  if (g.sus >= 100) return finish(false);
  if (g.mode === "snow") {
    g.t = Math.min(60, g.t + dt);
    g.snow = 60 - g.t;
    if (!g.snow) return finish(true);
    uiTick += dt;
    if (uiTick > 0.1) {
      uiTick = 0;
      modeHud();
    }
    return;
  }
  g.t = noDeadline() ? g.t + dt : Math.min(360, g.t + dt);
  if (g.mode === "endless" && g.t >= g.nextWave) {
    nextWave();
    if (state !== "play") return;
  }
  {
    expireChain();
    g.fx = g.fx.filter((a) => g.t - a.t < 3);
  }
  g.stink = Math.max(0, g.stink - dt);
  if (g.snow > 0 && (g.snow = Math.max(0, g.snow - dt)) === 0)
    log("Timp expirat!", "Time is up!");
  if (g.t >= g.eventAt && (g.t < 290 || noDeadline())) {
    g.eventAt = g.t + 35 + random("eventSeed") * 25;
    let e = Math.floor(random("eventSeed") * 4);
    if (e === 0) {
      g.distraction = Math.max(10, g.distraction);
      log(
        "Directorul sună. Managerul e ocupat!",
        "Head office calls. Boss is busy!",
      );
    }
    if (e === 1) {
      const before = g.clients.length;
      spawn();
      spawn();
      if (g.clients.length > before)
        log("Surpriză! Promoție de ultimă oră.", "Surprise! Last-minute sale.");
      else
        log(
          "Promoția s-a încheiat fără clienți noi.",
          "Sale over. No new arrivals.",
        );
    }
    if (e === 2) {
      g.energy = Math.min(100, g.energy + 20);
      log("Casierița ți-a adus cozonac.", "The cashier brought you cake.");
    }
    if (e === 3) {
      g.clients.forEach((n) => (n.pat -= 12));
      log(
        "Colindul se repetă pentru a 99-a oară.",
        "The same carol plays for the 99th time.",
      );
    }
    $("event").textContent = tr("Eveniment neașteptat!", "Random event!");
  }
  let move =
    dir || (keys.d || keys.ArrowRight ? 1 : keys.a || keys.ArrowLeft ? -1 : 0);
  if (move) {
    g.pending = null;
    g.action = null;
    g.target = Math.max(65, Math.min(1190, g.x + move * 125 * dt));
    g.hidden = false;
  }
  let delta = g.target - g.x;
  g.moving = Math.abs(delta) > 0.001;
  if (g.moving) {
    g.face = Math.sign(delta);
    const oldStep = Math.floor((g.distance || 0) / 42);
    travel(g, g.target, 125, dt);
    if (Math.floor(g.distance / 42) !== oldStep) sfx("step", g.f ? 6 : 0);
    g.hidden = false;
  }
  if (g.pending && Math.abs(g.x - 700) < 3) {
    let p = g.pending;
    stairs();
    g.action = p.action;
    g.target = Math.max(65, Math.min(1190, p.x));
  }
  if (g.action != null && Math.abs(g.target - g.x) < 0.01) {
    let i = g.action;
    g.action = null;
    openChoices(i);
    if (choice.open || state !== "play") return;
  }
  g.spawn -= dt;
  if (g.spawn <= 0 && (g.t < 300 || noDeadline()) && g.clients.length < 12) {
    spawn();
    g.spawn =
      Math.max(8, 19 - g.level * 4 - (g.wave - 1) * 0.6) +
      random("arrivalSeed") * 8;
  }
  let m = g.manager;
  g.distraction = Math.max(0, g.distraction - dt);
  g.sus = Math.max(0, g.sus - dt * (g.hidden ? 2 : 0.45));
  patrol(m, dt);
  if (visible() && g.t - g.lastTrick < 4) {
    g.sus = Math.min(100, g.sus + dt * 4);
    g.seen += dt;
  }
  shopStep(dt);
  g.clients = g.clients.filter((n) => {
    if (n.mode === "exit" && n.x < 65) {
      if (n.redirect) {
        g.score += 100 * (n.mult || 1);
        g.redirect++;
        if (g.redirect >= 10) award("Just browsing");
      }
      return false;
    }
    return true;
  });
  if (!g.moving && g.energy < 20 && g.t - g.lastTrick > 5)
    g.energy = Math.min(20, g.energy + dt);
  if (g.mode === "sandbox") {
    g.sus = 0;
    g.energy = 100;
  }
  if (g.sus >= 100) finish(false);
  else if (
    !noDeadline() &&
    g.t >= 300 &&
    g.t < 360 &&
    g.tasks.size === 3 &&
    !g.clients.length
  )
    finish(true);
  else if (!noDeadline() && g.t >= 360) finish(false);
  if (state !== "play") return;
  uiTick += dt;
  if (uiTick > 0.12) {
    uiTick = 0;
    renderUI();
  }
}
function snowTarget() {
  return {
    x: 110 + ((g.snowHits * 137 + Math.floor((g.t - g.snowAt) / 2) * 71) % 740),
    y: 365,
  };
}
function hit(x, y, p = snowTarget(), miss = false) {
  if (state !== "play" || !g.snow) return;
  g.throws++;
  const landed = !miss && Math.hypot(x - p.x, y - p.y) < targetRadius();
  g.shots = [
    ...(g.shots || []).slice(-3),
    { at: g.t, x: landed ? p.x : x, y: landed ? p.y : y, landed },
  ];
  if (landed) {
    g.snowHits++;
    g.score += 75;
    sfx("hit");
    let n = g.clients.find((n) => !n.leaving);
    if (n) {
      reactCustomer(n, "snow");
      n.mult = g.mult;
    }
    g.spawn = Math.max(g.spawn, 5);
    if (g.snowHits >= 3) award("Snowball Break");
    if (g.mode === "snow") {
      modeHud();
      return;
    }
    if (g.snowHits >= 5) {
      g.snow = 0;
      log("Pauză terminată!", "Break over!");
    }
  } else sfx("miss");
  describe();
  return;
}
function expireChain() {
  g.chain = g.chain.filter((a) => g.t - a.t < 25);
  g.mult = Math.min(4, 1 + Math.floor(g.chain.length / 2));
}
function register(k) {
  if (typeof startVignette === "function") {
    const witness = g.clients.find(n => !n.leaving);
    startVignette(false, k, witness ? witness.type - 4 : -1);
  }
  g.tricks.add(k);
  g.chain = g.chain.filter((a) => a.k !== k);
  g.chain.push({ k, t: g.t });
  expireChain();
  if (g.chain.length >= 3) award("Christmas Combo");
  if (g.tricks.size >= 8) award("Prank Master");
}
function act(i) {
  if (state !== "play" || g.snow > 0) return;
  perform(i);
  if (g.mode === "sandbox") {
    g.energy = 100;
    g.sus = 0;
    g.cd[i] = 0;
    renderUI();
  }
  if (g.sus >= 100) return finish(false);
  if (g.mode === "story" && !g.snow) {
    if (g.tasks.size === 1 && g.chapter === 0) {
      g.chapter = 1;
      roll("first");
    } else if (g.tasks.size === 3 && g.chapter === 1) {
      g.chapter = 2;
      roll("ready");
    }
  }
}
function finish(win) {
  if (state !== "play") return;
  if (win && g.mode !== "snow") {
    award("Home for Christmas");
    if (g.sus < 10) award("Retail Ninja");
    if (!g.seen) award("Silent Night");
  }
  g.ending = win ? (g.t < 330 ? 0 : 1) : g.sus >= 100 ? 2 : 3;
  state = "end";
  window.scrollTo(0, 0);
  resetInput();
  storeBest();
  captureResult(g.ending);
  sfx(win ? "win" : "loss");
  if (g.mode === "story") return roll(g.ending);
  $("overlay").classList.remove("hidden");
  localize();
  sceneFocus();
}

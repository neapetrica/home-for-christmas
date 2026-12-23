// Distances, timers and gestures all use simulation time. No wall-clock callbacks.
function gesture(actor, seconds = 1.2, delay = 0) {
  actor.emoteAt = g.t + delay;
  actor.emoteEnd = actor.emoteAt + seconds;
}
function reacting(actor) {
  return actor && g.t >= actor.emoteAt && g.t < actor.emoteEnd;
}
function travel(actor, goal, speed, dt) {
  const dx = goal - actor.x;
  const step = Math.min(Math.abs(dx), speed * dt);
  actor.moving = step > 0;
  if (step) {
    actor.d = Math.sign(dx);
    actor.x += actor.d * step;
    actor.distance = (actor.distance || 0) + step;
  }
  return Math.abs(goal - actor.x) < 0.001;
}
// Browser visits the tree, hunter compares two prices, handyman seeks help,
// rushed shopper takes the shortest route to the till.
const visits = [
  {
    route: [340, 585, 455],
    wait: 4.2,
    response: ["Asta n-am mai văzut!", "That's a first!"],
  },
  {
    route: [530, 335, 570],
    wait: 2.6,
    response: ["Așa ceva nu scrie în ofertă!", "That wasn't in the offer!"],
  },
  {
    route: [410, 480],
    wait: 4,
    response: ["Ha! Îmi trebuie și mie una!", "Ha! I need one too!"],
  },
  {
    route: [610],
    wait: 1.1,
    response: ["Am întârziat deja!", "I'm already late!"],
  },
];
function enterShop(n) {
  n.stop = 0;
  n.mode = "approach";
  n.d = 1;
  n.offset = ((g.arrivals % 3) - 1) * 38;
  n.target = visits[n.kind].route[0] + n.offset;
  n.ticket = ++g.arrivals;
}
function reactCustomer(n, cause) {
  murmur(n.kind);
  n.redirect = n.leaving = true;
  n.mode = "react";
  n.moving = false;
  n.d = Math.sign(g.x - n.x) || 1;
  n.line =
    cause === "wc"
      ? ["Deschideți geamul!", "Open a window!"]
      : cause === "snow"
        ? ["Ninge!", "Snow!"]
        : visits[n.kind].response;
  gesture(n, [1.15, 1.35, 1.55, 0.9][n.kind], (n.ticket % 3) * 0.1);
  n.talk = g.t + 2.6;
}
function routeNext(n) {
  const plan = visits[n.kind];
  if (++n.stop < plan.route.length) {
    n.target = plan.route[n.stop] + n.offset;
    n.mode = "approach";
  } else {
    n.mode = "queue";
    n.order = ++g.orders;
  }
}
function customerStep(n, dt, queue) {
  n.moving = false;
  if (n.mode === "react" && n.emoteEnd > g.t) return;
  n.pat -= dt;
  if (n.pat <= 0 && !n.leaving) {
    n.line = ["Revin după sărbători.", "I'll be back after Christmas."];
    n.talk = g.t + 2;
    n.leaving = true;
  }
  if (n.leaving) {
    n.mode = "exit";
    n.target = 55;
    travel(n, 55, personalities[n.kind].speed, dt);
    return;
  }
  const plan = visits[n.kind],
    speed = personalities[n.kind].speed;
  switch (n.mode) {
    case "approach":
      if (travel(n, n.target, speed, dt)) {
        n.mode = "browse";
        n.until = g.t + plan.wait;
        say(n);
      }
      break;
    case "browse":
      if (g.t >= n.until) {
        if (n.kind === 2 && !n.stop) {
          n.mode = "seek";
          n.until = g.t + 6;
          n.line = ["Mă ajutați cu un șurub?", "Can you help me find a screw?"];
          n.talk = g.t + 4;
        } else routeNext(n);
      }
      break;
    case "seek":
      if (g.t >= n.until || g.f || g.hidden) {
        routeNext(n);
        break;
      }
      n.d = Math.sign(g.x - n.x) || 1;
      if (Math.abs(g.x - n.x) < 70) {
        n.line = ["Mulțumesc, l-am găsit!", "Thanks, found it!"];
        n.talk = g.t + 2;
        routeNext(n);
      } else travel(n, g.x, speed * 1.35, dt);
      break;
    case "queue": {
      const place = queue.indexOf(n);
      if (place < 0) break;
      n.target = 802 - place * 64;
      if (travel(n, n.target, speed, dt) && place === 0) {
        n.mode = "pay";
        n.until = g.t + 2.25;
        n.d = 1;
        n.line = ["Plătesc cu cardul.", "I'll pay by card."];
        n.talk = g.t + 2;
      }
      break;
    }
    case "pay":
      if (g.t >= n.until) {
        n.leaving = true;
        n.mode = "exit";
        g.sales++;
        g.cashier.receiptAt = g.t;
        sfx("coin");
        gesture(g.cashier, 0.95);
        n.line = ["Sărbători fericite!", "Happy holidays!"];
        n.talk = g.t + 2;
      }
      break;
  }
}
function shopStep(dt) {
  const queue = g.clients
    .filter((n) => !n.leaving && ["queue", "pay"].includes(n.mode))
    .sort((a, b) => a.order - b.order);
  for (const n of g.clients) customerStep(n, dt, queue);
  const clerk = g.cashier;
  if (reacting(clerk)) clerk.moving = false;
  else travel(clerk, queue.length ? 869 : 925, 26, dt);
  if (g.level === 2) {
    const guard = g.guard;
    if (!reacting(guard) && travel(guard, guard.goal, 34, dt))
      guard.goal = guard.goal === 65 ? 255 : 65;
    else if (reacting(guard)) guard.moving = false;
  }
}
const managerLines = {
  notice: ["?  Ce se aude?", "?  What was that?"],
  investigate: ["Verifică zona", "Investigating"],
  warning: ["!  La muncă!", "!  Back to work!"],
  return: ["Înapoi la patrulă", "Returning"],
  busy: ["☎  Ocupat", "☎  Busy"],
};
function incident() {
  const m = g.manager;
  if (!visible() || m.mode === "warning") return;
  if (!["notice", "investigate"].includes(m.mode)) {
    m.home = m.x;
    m.savedDirection = m.d;
    m.mode = "notice";
    m.until = g.t + 0.85;
    m.moving = false;
  }
  m.spot = g.x;
}
function patrol(m, dt) {
  m.moving = false;
  const speed = 45 + g.level * 12;
  if (g.distraction > 0) {
    m.mode = "busy";
    m.emoteEnd = 0;
    m.returning = false;
    if (travel(m, m.f ? 825 : 700, 90, dt) && !m.f) {
      m.stairAt = g.t;
      m.f = 1;
      m.d = 1;
    }
    return;
  }
  if (m.mode === "busy") {
    m.mode = "patrol";
    m.d = -1;
  }
  if (m.mode === "notice") {
    if (g.t >= m.until) m.mode = "investigate";
    return;
  }
  if (m.mode === "investigate") {
    const close = Math.abs(m.x - m.spot) < 62;
    if (close || travel(m, m.spot, speed * 1.65, dt)) {
      if (!g.hidden && g.f === m.f && Math.abs(g.x - m.x) < 100) {
        m.mode = "warning";
        m.d = Math.sign(g.x - m.x) || m.d;
        m.until = g.t + 1.6;
        gesture(m, 1.6);
        sfx("warning");
        g.sus = Math.min(100, g.sus + 8);
        g.seen++;
        log(
          "Managerul te-a găsit! +8 suspiciune.",
          "Manager found you! +8 suspicion.",
        );
      } else m.mode = "return";
      m.moving = false;
    }
    return;
  }
  if (m.mode === "warning") {
    if (g.t >= m.until) m.mode = "return";
    return;
  }
  if (m.mode === "return") {
    if (travel(m, m.home, speed, dt)) {
      m.mode = "patrol";
      m.d = m.savedDirection;
    }
    return;
  }
  m.mode = "patrol";
  if (!travel(m, m.returning ? 700 : m.d > 0 ? 900 : 100, speed, dt)) return;
  if (m.returning) {
    m.stairAt = g.t;
    m.f = 1 - m.f;
    m.returning = false;
  } else {
    m.d *= -1;
    m.returning = true;
  }
}

// Both the overview and the live camera draw the same miniature set.
let followX = null,
  followTime = 0;
function resetDayCamera() {
  followX = null;
  followTime = 0;
}
function drawDayView() {
  const r = c.parentElement.getBoundingClientRect();
  const aspect = Math.max(0.31, r.width / Math.max(1, r.height));
  const h = clamp(
    Math.round(r.height * Math.min(2, devicePixelRatio || 1)),
    480,
    1250,
  );
  const w = Math.min(2200, Math.round(h * aspect));
  const height = Math.round(w / aspect);
  if (c.width !== w || c.height !== height) {
    c.width = w;
    c.height = height;
  }
  const alpha = reduced ? 1 : clamp((g.t - (g.stairAt ?? -1)) / 0.6, 0, 1);
  const ease = alpha * alpha * (3 - 2 * alpha);
  const up = g.f ? ease : 1 - ease;
  const worldH = Math.min(
    1250 / aspect,
    aspect < 0.85 ? 440 : aspect < 1.3 ? 405 : aspect < 2 ? 375 : 325,
  );
  const worldW = worldH * aspect;
  const target = g.day.focus && dayTarget(g.day.focus);
  const look = target
    ? (target.x - g.x) * 0.5
    : g.moving
      ? g.face * worldW * 0.105
      : 0;
  const x = clamp(g.x + look - worldW / 2, 0, 1250 - worldW);
  const elapsed = Math.max(0, g.t - followTime);
  if (followX == null || reduced || Math.abs(x - followX) > worldW * 0.65)
    followX = x;
  else followX += (x - followX) * (1 - Math.exp(-elapsed * 12));
  followTime = g.t;
  camera = {
    x: clamp(followX, 0, 1250 - worldW),
    y: Math.max(0, 500 - worldH) * (1 - up),
    w: worldW,
    h: worldH,
  };
  rasterScale = w / 1250;
  ctx.setTransform(
    w / worldW,
    0,
    0,
    height / worldH,
    (-camera.x * w) / worldW,
    (-camera.y * height) / worldH,
  );
  paintDay(false);
}
function drawMap(canvas) {
  const old = { camera, ctx, zoomed };
  try {
    ctx = canvas.getContext("2d");
    camera = { x: 0, y: 0, w: 1250, h: 500 };
    zoomed = false;
    paintDay(true);
  } finally {
    ctx = old.ctx;
    camera = old.camera;
    zoomed = old.zoomed;
  }
}
function paintDay(map) {
  const d = g.day,
    t = Math.floor(g.t * 12) / 12;
  ctx.clearRect(0, 0, 1250, 500);
  setLayer(t);
  drawDaySet(t);
  const worker = d.worker,
    manager = stagePose(g.manager);
  puppet(
    ctx,
    0,
    worker.x,
    450,
    151,
    worker.d,
    { ...worker, dayProp: worker.mode === "carry" },
    { hue: 135, glasses: true, hat: 2 },
  );
  puppet(ctx, 1, manager.x, manager.y, 154, manager.dir, manager.actor);
  cashierLayer(g.cashier);
  drawDayCandy(t);
  for (const n of g.clients) {
    if (n.x < camera.x - 90 || n.x > camera.x + camera.w + 90) continue;
    puppet(ctx, n.type, n.x, 455, n.type === 5 ? 128 : 138, n.d, n);
    payCard(n, t);
  }
  const player = stagePose(g);
  const prop =
    !!d.box ||
    !!(
      d.job &&
      ![
        "wc",
        "hint",
        "inspect",
        "check",
        "prepare",
        "assist",
        "talk",
        "help",
      ].includes(d.job.id)
    );
  if (prop) player.actor = { ...player.actor, dayProp: true };
  if (!g.moving && !climbing(g)) {
    const a = d.focus || d.job?.target;
    player.actor = {
      ...g,
      dayProp: prop,
      serving: !!a && !prop,
      speaking: !!d.job,
    };
    if (a && dayTarget(a))
      player.dir = Math.sign(dayTarget(a).x - g.x) || g.face;
  }
  puppet(ctx, 0, player.x, player.y, 159, player.dir, player.actor, g);
  oval(ctx, player.x, player.y + 1, 19, 3, "#a3ffdb");
  atmosphere(t);
  drawDayEffects(t);
  lightFrame();
  foreground(t);
  if (map) {
    for (const id of dayPlaces) {
      const a = dayTarget(id);
      oval(ctx, a.x, floor(a.f) - 25, 12, 12, "#ffe2a8");
      oval(ctx, a.x, floor(a.f) - 25, 6, 6, "#452318");
    }
    return;
  }
  const route = d.route,
    loc = route?.id ? dayTarget(route.id) : route;
  if (loc) {
    const x = loc.f !== g.f ? 700 : loc.x;
    const inView = x >= camera.x + 12 && x <= camera.x + camera.w - 12;
    const y = floor(g.f) - 10;
    if (inView) {
      oval(ctx, x, y, 17, 5, "#26130f91");
      oval(ctx, x, y, 12, 3, "#ffdd9d");
      glow(ctx, x, y, 31, "#ffb937aa");
    } else
      badge(
        x < camera.x ? "‹" : "›",
        clamp(x, camera.x + 24, camera.x + camera.w - 24),
        y - 13,
        "#56371b",
        "white",
        22,
      );
  }
  if (d.job) {
    const span = d.job.until - (d.actingAt ?? g.t);
    const f = clamp(1 - (d.job.until - g.t) / Math.max(span, 0.01), 0, 1);
    ctx.fillStyle = "#101d26";
    ctx.fillRect(g.x - 32, player.y - 173, 64, 7);
    ctx.fillStyle = "#ffd886";
    ctx.fillRect(g.x - 31, player.y - 172, 62 * f, 5);
  }
  for (const n of g.clients) {
    if (n.asking && !n.leaving && n.x > camera.x && n.x < camera.x + camera.w) {
      const y = 303 + (reduced ? 0 : Math.sin(t * 3) * 2);
      oval(ctx, n.x, y, 14, 14, "#522915");
      oval(ctx, n.x, y, 12, 12, "#ffda88");
      ctx.fillStyle = "#432216";
      ctx.font = "bold 19px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("?", n.x, y + 6);
    }
  }
  const speaker = [g.manager, g.cashier, worker, ...g.clients].find(
    (n) =>
      n.talk > g.t &&
      Array.isArray(n.line) &&
      n.x > camera.x &&
      n.x < camera.x + camera.w,
  );
  if (speaker && !choice.open) {
    const y = floor(speaker.f || 0) - 183;
    badge(
      tr(...speaker.line),
      speaker.x,
      y,
      "#ffefd8",
      "#261911",
      Math.max(13, Math.min(18, camera.w * 0.047)),
    );
  }
}
function targetAtDay(x, y, f) {
  const h = floor(f) - y,
    stories = dayPeople().filter((i) => dayTarget(i).f === f);
  const nearest = (ids) =>
    ids.sort(
      (a, b) => Math.abs(dayTarget(a).x - x) - Math.abs(dayTarget(b).x - x),
    )[0];
  const actor = nearest(stories);
  if (actor && h > 28 && h < 170 && Math.abs(dayTarget(actor).x - x) < 38)
    return actor;
  const loc = nearest(dayPlaces.filter((i) => dayTarget(i).f === f));
  if (loc && h > 14 && h < 200 && Math.abs(dayTarget(loc).x - x) < 62)
    return loc;
  return null;
}
function tapDay(x, y, map = false) {
  if (g.day.job) {
    dayMessage(tr("Încă lucrez aici.", "Still working on this."));
    return;
  }
  const f = y < 250 ? 1 : 0;
  const id = targetAtDay(x, y, f);
  if (id) return gotoDay(id);
  if (Math.abs(x - 700) < 51 && y > 178 && y < 463)
    return walkDay(700, 1 - g.f);
  if (
    !map &&
    f === g.f &&
    Math.abs(x - g.x) < 23 &&
    Math.abs(floor(f) - y) < 160
  ) {
    const ids = [...dayPeople(), ...dayPlaces].filter(
      (id) => dayTarget(id).f === g.f && Math.abs(dayTarget(id).x - g.x) < 100,
    );
    ids.sort(
      (a, b) => Math.abs(dayTarget(a).x - g.x) - Math.abs(dayTarget(b).x - g.x),
    );
    if (ids.length) return gotoDay(ids[0]);
  }
  walkDay(x, f);
}

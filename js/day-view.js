// Both the overview and the live camera draw the same miniature set.
let stageSize;
window.addEventListener("resize", () => {
  stageSize = null;
});
if ("ResizeObserver" in window) {
  new ResizeObserver(() => {
    stageSize = null;
  }).observe(c.parentElement);
}
let followX = null,
  followTime = 0;
function resetDayCamera() {
  resetStageTravel();
  stageSize = null;
  followX = null;
  followTime = 0;
}
function drawDayView() {
  const r = stageSize || (stageSize = c.parentElement.getBoundingClientRect());
  if (!r.width || !r.height) return;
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
  const cast = stageCast();
  const subject = g.day.focus || g.day.job?.target;
  const target = subject && dayTarget(subject);
  const look = target
    ? clamp(
        (castX(subject, target.x) - g.x) * 0.5,
        -worldW * 0.24,
        worldW * 0.24,
      )
    : g.moving
      ? g.face * worldW * 0.105
      : 0;
  const x = clamp(g.x + look - worldW / 2, 0, 1250 - worldW);
  const elapsed = Math.max(0, g.t - followTime);
  if (followX == null || reduced || Math.abs(x - followX) > worldW * 0.65)
    followX = x;
  else followX += (x - followX) * (1 - Math.exp(-elapsed * 12));
  followTime = g.t;
  // In portrait, leave the bottom controls below the actors' boots.
  const apron = aspect < 0.85 ? clamp((77 * worldH) / r.height - 37, 0, 45) : 0;
  camera = {
    x: clamp(followX, 0, 1250 - worldW),
    y: Math.max(0, 500 - worldH + apron) * (1 - up),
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
  paintDay(false, cast);
}
function drawMap(canvas) {
  const old = { camera, ctx, zoomed, rasterScale };
  try {
    ctx = canvas.getContext("2d");
    rasterScale = canvas.width / 1250;
    ctx.setTransform(rasterScale, 0, 0, canvas.height / 500, 0, 0);
    camera = { x: 0, y: 0, w: 1250, h: 500 };
    zoomed = false;
    paintDay(true);
  } finally {
    ctx = old.ctx;
    camera = old.camera;
    zoomed = old.zoomed;
    rasterScale = old.rasterScale;
  }
}
function paintDay(map, cast = stageCast()) {
  const d = g.day,
    t = Math.floor(g.t * 12) / 12;
  ctx.clearRect(0, 0, 1250, 545);
  setLayer(t);
  if (!map && camera.y + camera.h > 500 && ready(art[0])) {
    scenicPart("apron", 0, 499, 1250, 46, (q) => {
      const a = art[0];
      q.drawImage(a, 0, a.height - 10, a.width, 10, 0, 0, 1250, 46);
      const fade = q.createLinearGradient(0, 0, 0, 46);
      fade.addColorStop(0, "#11202a00");
      fade.addColorStop(1, "#11202add");
      q.fillStyle = fade;
      q.fillRect(0, 0, 1250, 46);
    });
  }
  drawDaySet(t);
  if (!map && typeof drawWinterSet === "function") drawWinterSet(ctx, t, false);
  const {player}=cast;
  drawAisle(cast,t);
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
      player.dir = Math.sign(castX(a, dayTarget(a).x) - player.x) || g.face;
  }
  puppet(ctx, 0, player.x, player.y, 159, player.dir, player.actor, g);
  oval(ctx, player.x, player.y + 1, 19, 3, "#a3ffdb");
  atmosphere(t);
  drawDayEffects(t);
  lightFrame();
  foreground(t);
  if (!map && typeof drawWinterSet === "function") drawWinterSet(ctx, t, true);
  if (map) {
    for (const id of dayPlaces) {
      const a = dayTarget(id);
      oval(ctx, a.x, floor(a.f) - 25, 12, 12, "#ffe2a8");
      oval(ctx, a.x, floor(a.f) - 25, 6, 6, "#452318");
    }
    // Larger than the other pins even on a 300 px map. Mark the player's
    // feet so the pin never obscures a face or an object.
    oval(ctx, player.x, player.y + 1, 37, 17, "#052829");
    oval(ctx, player.x, player.y + 1, 30, 11, "#8affdb");
    for (const { actor: n, x, markerY } of cast.clients) {
      if (!n.asking || n.leaving) continue;
      const y=Math.max(256,markerY-9);
      oval(ctx, x, y, 25, 25, "#361c13");
      oval(ctx, x, y, 20, 20, "#ffda88");
      ctx.fillStyle = "#35180c";
      ctx.font = "bold 35px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("?", x, y+12);
    }
    return;
  }
  const route = d.route,
    loc = route?.id ? dayTarget(route.id) : route;
  if (loc) {
    const x = loc.f !== g.f ? 700 : castX(route.id, loc.x);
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
  for (const { actor: n, x, markerY } of cast.clients) {
    if (
      n.asking &&
      !n.leaving &&
      x >= camera.x + 14 &&
      x <= camera.x + camera.w - 14
    ) {
      const y = markerY + (reduced ? 0 : Math.sin(t * 3) * 2);
      oval(ctx, x, y, 14, 14, "#522915");
      oval(ctx, x, y, 12, 12, "#ffda88");
      ctx.fillStyle = "#432216";
      ctx.font = "bold 19px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("?", x, y + 6);
    }
  }
  castSpeech(cast);
}
function targetAtDay(x, y, f, canvas) {
  const pos = (id) =>
    canvas ? castX(id, dayTarget(id).x, canvas) : dayTarget(id).x;
  const h = floor(f) - y,
    stories = dayPeople().filter((i) => dayTarget(i).f === f);
  const nearest = (ids) =>
    ids.sort((a, b) => Math.abs(pos(a) - x) - Math.abs(pos(b) - x))[0];
  // The question mark extends above the puppet and can overlap a shelf.
  const view=canvas && castViews.get(canvas);
  if(view?.owner===g){
    const signs = view.clients.filter(p=>p.source.asking && dayCustomer(p.id) &&
      Math.abs(x-p.x)<=30 && Math.abs(y-(canvas===c?p.markerY:Math.max(256,p.markerY-9)))<=26);
    if(signs.length)return nearest(signs.map(p=>p.id));
    // Keep the glass itself tappable at the counter when a shopper walks
    // through the gap. Outside the jar, the puppet keeps its full hit area.
    if (canvas === c && f === 0 && g.f === 0 &&
        Math.abs(g.x - dayLocations.candy[0]) <= 65 &&
        Math.abs(x - dayLocations.candy[0]) <= 18 && y >= 327 && y <= 363)
      return "candy";
    const hit=stories.filter(id=>{
      const p=view.points.get(id);
      if(!p)return false;
      const feet=p.y-y;
      return feet>15 && feet<170*p.scale && Math.abs(x-p.x)<38;
    });
    if(hit.length) {
      const distance=id=>{
        const p=view.points.get(id);
        return Math.hypot(x-p.x,y-(p.y-104*p.scale));
      };
      return hit.sort((a,b)=>distance(a)-distance(b))[0];
    }
  } else if (!f && y >= 268 && y <= 321) {
    const marker = nearest(stories.filter((id) => dayCustomer(id)?.asking));
    if (marker && Math.abs(pos(marker) - x) <= 30) return marker;
  }
  const actor = nearest(stories);
  if (!view && actor && h > 28 && h < 170 && Math.abs(pos(actor) - x) < 38) return actor;
  const loc = nearest(dayPlaces.filter((i) => dayTarget(i).f === f));
  if (loc && h > 14 && h < 200 && Math.abs(dayTarget(loc).x - x) < 62)
    return loc;
  return null;
}
function dayPress(canvas, event, view) {
  const r = canvas.getBoundingClientRect();
  const x = view.x + ((event.clientX - r.left) * view.w) / r.width;
  const y = view.y + ((event.clientY - r.top) * view.h) / r.height;
  const f = y < 250 ? 1 : 0;
  return { x, y, f, id: targetAtDay(x, y, f, canvas) };
}
function tapDay(x, y, map = false) {
  const f = y < 250 ? 1 : 0;
  return useDayPress(
    { x, y, f, id: targetAtDay(x, y, f, map ? null : c) },
    map,
  );
}
function useDayPress({ x, y, f, id }, map = false) {
  if (g.day.job) {
    dayMessage(tr("Încă lucrez aici.", "Still working on this."));
    return;
  }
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

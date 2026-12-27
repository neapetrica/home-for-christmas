let lastFrame = -1,
  swipe = null,
  dragged = false;
function loop(t) {
  let dt = last ? Math.max(0, Math.min(0.2, (t - last) / 1000)) : 0;
  last = t;
  if (document.hidden || $("mixer").open) {
    requestAnimationFrame(loop);
    return;
  }
  const screenDt = dt;
  if (choice.open) dt *= 0.1;
  if (
    state === "menu" &&
    !reduced &&
    !document.hidden &&
    !$("mixer").open &&
    !$("shareDialog").open &&
    !navigator.connection?.saveData
  ) {
    const frame = Math.floor(t * 0.008) / 8;
    if (windowBeat !== frame) {
      windowBeat = frame;
      draw(true);
    }
  }
  if (state === "film") {
    if (film.day) dayFilmTick(dt);
    else runFilm(dt);
  } else if (state === "play") {
    if (g.mode === "daily") {
      g.accumulator = (g.accumulator || 0) + dt;
      while (g.accumulator >= 1 / 60 && state === "play") {
        g.accumulator -= 1 / 60;
        update(1 / 60);
      }
    } else {
      // Catch up after a slow frame without jumping over the stairs.
      while (dt > 0 && state === "play") {
        const step = Math.min(dt, 0.05);
        update(step);
        dt -= step;
      }
    }
  }
  if (isDay() && state === "play") dayFrame(t);
  if (typeof tickVignette === "function") tickVignette(screenDt);
  if (typeof scoreTick === "function") scoreTick(t);
  // The rendered shop behind a modal does not need the walking frame rate.
  // Keep the game clock, route tracking, deadlines and autosave independent.
  const rate = isDay() ? (choice.open || bookPage ? 8 : 30) : 12;
  const frame = Math.floor(t * rate / 1000);
  if ((state === "play" || state === "film") && frame !== lastFrame) {
    draw();
    lastFrame = frame;
  }
  requestAnimationFrame(loop);
}
$("start").onclick = start;
$("stairs").onclick = () => {
  if (state !== "play" || g.snow) return;
  if (Math.abs(g.x - 700) < 100) stairs();
  else walkTo(1 - g.f, 700, null, true);
};
$("hide").onclick = hide;
function resetInput() {
  swipe = null;
  pressedDay = null;
  keys = {};
  dir = 0;
}
function pause() {
  if (isDay()) {
    dayOverlayClose();
    saveDay();
  }
  if (choice.open) dismissChoice();
  if (!["paused", "play", "film"].includes(state)) return;
  state = state === "paused" ? (film ? "film" : "play") : "paused";
  setMix();
  $("caption").hidden = state !== "film";
  resetInput();
  last = 0;
  localize();
  sceneFocus();
}
$("pause").onclick = $("paused").onclick = pause;
$("lang").onclick = () => {
  en = !en;
  $("event").textContent = "";
  localize();
  saveSettings();
};
$("sound").onclick = () => {
  muted = !muted;
  if (muted) setMix();
  else {
    unlockSound();
    sfx("pick");
  }
  localize();
  saveSettings();
};
$("zoom").onclick = () => {
  manualZoom = true;
  zoomed = !zoomed;
  $("zoom").setAttribute("aria-pressed", String(zoomed));
  $("zoom").textContent = zoomed ? "−" : "＋";
  draw();
};
$("zoom").textContent = zoomed ? "−" : "＋";
for (const id of options)
  $(id).onchange = () => {
    saveSettings();
    localize();
  };
// A horizontal drag steers until release. Let the browser own vertical
// scrolling, pinching and pointer cancellation. A fresh tap still walks.
let pressedSnow = null, pressedDay = null;
c.onpointerdown = (e) => {
  if (!e.isPrimary) {
    pressedDay = null;
    if (swipe) {
      dir = 0;
      swipe = null;
      dragged = true;
    }
    return;
  }
  dragged = false;
  // Capture the rendered target before a step, a turn, or a camera pan.
  pressedDay = state === "play" && isDay() && e.button === 0
    ? dayPress(c, e, camera)
    : null;
  pressedSnow = state === "play" && g.snow && e.isPrimary ? g.onScreen : null;
  if (state === "play" && !g.snow && e.isPrimary && e.pointerType === "touch") {
    c.setPointerCapture(e.pointerId);
    swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
};
c.onpointermove = (e) => {
  if (!swipe || e.pointerId !== swipe.id || state !== "play" || g.snow) return;
  const dx = e.clientX - swipe.x;
  if (
    !dragged &&
    (Math.abs(dx) < 15 || Math.abs(dx) < Math.abs(e.clientY - swipe.y))
  )
    return;
  dragged = true;
  pressedDay = null;
  dir = Math.abs(dx) < 10 ? 0 : Math.sign(dx);
};
c.onpointerup =
  c.onpointercancel =
  c.onlostpointercapture =
    (e) => {
      if (e.type === "pointercancel") {
        pressedDay = null;
        dragged = true;
      }
      if (swipe?.id !== e.pointerId) return;
      if (dragged) dir = 0;
      swipe = null;
    };
c.onclick = (e) => {
  if (dragged) {
    dragged = false;
    return;
  }
  if (state !== "play") return;
  const r = c.getBoundingClientRect(),
    x = camera.x + ((e.clientX - r.left) * camera.w) / r.width,
    y = camera.y + ((e.clientY - r.top) * camera.h) / r.height,
    f = zoomed && !g.snow && !climbing(g) ? g.f : y < 255 ? 1 : 0;
  if (isDay()) {
    const press = pressedDay;
    pressedDay = null;
    return press && e.detail ? useDayPress(press) : tapDay(x, y);
  }
  if (g.snow > 0) {
    hit(x, y, (e.detail && pressedSnow) || g.onScreen || snowTarget());
    pressedSnow = null;
    draw();
    return;
  }
  // Hit-test only painted controls. Expanded tap areas pick the nearest centre.
  const pad = phoneView() ? 12 : 4;
  const target = targets
    .filter(
      (b) =>
        b.f === f &&
        Math.abs(x - b.x) <= b.w / 2 + pad &&
        Math.abs(y - b.y) <= (phoneView() ? 24 : 20),
    )
    .sort(
      (a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y),
    )[0];
  const change = target?.action === "stairs";
  const action = change ? undefined : target?.action;
  const goal = change
    ? 700
    : action == null
      ? clamp(x, 65, 1190)
      : zones[action].x;
  if (action != null) return visit(action);
  const point = change
    ? undefined
    : markers.find((i) => zones[i].f === f && Math.abs(zones[i].x - goal) < 35);
  walkTo(f, goal, point, change);
};
window.onkeydown = (e) => {
  if (document.querySelector("dialog[open]")) return;
  if (
    $("mixer").open ||
    $("shareDialog").open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey
  )
    return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === "Escape" && !e.repeat) return pause();
  if (e.target.matches("input,select,textarea")) return;
  const control = e.target.closest("button,summary");
  if (control && (key === " " || key === "Enter")) return;
  if (state === "film" && [" ", "Enter"].includes(key)) {
    e.preventDefault();
    if (!e.repeat) cut();
    return;
  }
  if (state !== "play") return;
  if (isDay() && dayKeys(e, key)) return;
  if (g.snow) {
    if (/^[1-5]$/.test(key) && !e.repeat) throwAt(Number(key));
    return;
  }
  if (key === "m" && !e.repeat) {
    const panel = $("routes");
    panel.open = !panel.open;
    if (panel.open) $("dest0").focus();
    else sceneFocus();
    return;
  }
  if (key === "e" && !e.repeat) {
    if (nearby().length) openChoices();
    else log("Apropie-te de o destinație.", "Move closer to a destination.");
    return;
  }
  if (["a", "d", "ArrowLeft", "ArrowRight"].includes(key) && control)
    sceneFocus();
  keys[key] = true;
  if (["ArrowLeft", "ArrowRight", " ", "ArrowUp", "ArrowDown"].includes(key))
    e.preventDefault();
  if (!e.repeat) {
    if (["w", "s", "ArrowUp", "ArrowDown"].includes(key)) stairs();
    if (key === " ") hide();
  }
};
window.onkeyup = (e) => {
  keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false;
};
document.querySelectorAll("[data-dir]").forEach((b) => {
  let pressedAt, origin;
  b.onclick = (e) => {
    if (e.detail === 0 && state === "play" && !g.snow)
      walkTo(g.f, clamp(g.x + 55 * Number(b.dataset.dir), 65, 1190));
  };
  b.onpointerdown = (e) => {
    if (state === "play" && !g.snow && e.isPrimary && e.button === 0) {
      b.setPointerCapture(e.pointerId);
      pressedAt = e.timeStamp;
      origin = g.x;
      dir = +b.dataset.dir;
    }
  };
  b.onpointerup =
    b.onpointercancel =
    b.onlostpointercapture =
      (e) => {
        if (dir !== +b.dataset.dir || !e.isPrimary) return;
        const step = dir;
        dir = 0;
        if (
          e.type === "pointerup" &&
          e.timeStamp - pressedAt < 150 &&
          state === "play" &&
          !g.snow
        )
          walkTo(g.f, clamp(origin + step * 30, 65, 1190));
      };
});
window.addEventListener("blur", resetInput);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && ["play", "film"].includes(state)) pause();
  setMix();
});
$("mode").onchange = () => {
  if (state === "end") {
    state = "menu";
    g = null;
  }
  localize();
};
$("skip").onclick = cut;
$("exit").onclick = leaveShift;
$("add").onclick = () => {
  if (state === "play" && g.mode === "sandbox") {
    g.stink = 0;
    spawn();
    renderUI();
  }
};
$("resetLab").onclick = resetLab;
$("mix").onclick = () => {
  if (["play", "film"].includes(state)) pause();
  if (typeof trackTitle === "function") trackTitle();
  $("mixer").showModal();
};
$("closeMix").onclick = () => $("mixer").close();
$("muteMix").onclick = () => $("sound").click();
$("mixer").onclose = () => {
  if (state === "paused") sceneFocus();
};
for (const img of art)
  img.addEventListener("load", () => {
    if (state !== "play") draw();
  });
window.addEventListener("resize", () => {
  if (isDay() && (pressedDay || swipe)) {
    resetInput();
    dragged = true;
  }
  if (!manualZoom) {
    zoomed = phoneView();
    $("zoom").textContent = zoomed ? "−" : "＋";
    $("zoom").setAttribute("aria-pressed", String(zoomed));
  }
  draw();
});
volumeControls();
localize();
showAwards();
requestAnimationFrame(loop);

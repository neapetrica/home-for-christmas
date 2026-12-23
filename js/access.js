// A text route through the same map. Travel still consumes normal shift time.
const destinations = [0, 1, 6, 2, 7, 9, 3, 4, 5, 8];
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let reduced = motionQuery.matches,
  highContrast = false;
try {
  const prefs = JSON.parse(localStorage.getItem("hfc-access-v1") || "{}");
  reduced = prefs.reduced ?? reduced;
  highContrast = !!prefs.highContrast;
} catch {}
function setText(node, value) {
  if (node.textContent !== String(value)) node.textContent = value;
}
function nameControl(el, label) {
  el.setAttribute("aria-label", label);
  el.title = label;
}
function accessOptions() {
  document.body.classList.toggle("contrast", highContrast);
  $("contrast").checked = highContrast;
  $("motion").checked = reduced;
}
function accessLabels() {
  accessOptions();
  nameControl($("lang"), tr("Switch to English", "Schimbă în română"));
  nameControl($("sound"), tr("Sunet", "Sound"));
  $("sound").setAttribute("aria-pressed", String(!muted));
  nameControl(
    $("mix"),
    tr("Sunet și accesibilitate", "Sound and accessibility"),
  );
  nameControl(
    $("pause"),
    state === "paused" ? tr("Continuă", "Resume") : tr("Pauză", "Pause"),
  );
  nameControl($("zoom"), tr("Urmărește personajul", "Follow player"));
  $("zoom").setAttribute("aria-pressed", String(zoomed));
  nameControl(
    c,
    tr(
      "Magazinul. Folosește săgețile sau lista de destinații.",
      "Store. Use arrow keys or the destination list.",
    ),
  );
  nameControl(
    document.querySelector('[data-dir="-1"]'),
    tr("Mergi la stânga", "Move left"),
  );
  nameControl(
    document.querySelector('[data-dir="1"]'),
    tr("Mergi la dreapta", "Move right"),
  );
  const voicesAvailable =
    !!window.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined";
  $("voice").disabled = !voicesAvailable;
  if (!voicesAvailable) $("speech").textContent = tr("Fără voci", "No voices");
  $("motionLabel").textContent = tr("Redu mișcarea", "Reduce motion");
  $("contrastLabel").textContent = tr("Contrast ridicat", "High contrast");
  $("mixTitle").textContent = tr("Preferințe", "Preferences");
  $("routeTitle").textContent = tr("Destinații", "Destinations");
  $("routeHelp").textContent = tr(
    "Alege unde vrei să mergi. La sosire apasă E pentru prima acțiune sau Tab pentru a alege.",
    "Choose where to walk. On arrival press E for the first action or Tab to choose.",
  );
  for (const i of destinations) {
    const z = zones[i];
    $("dest" + i).textContent =
      (z.f ? tr("Etaj", "Upstairs") : tr("Parter", "Ground floor")) +
      " · " +
      zoneName(z);
  }
  $("snowHelp").textContent = tr(
    "Alege sectorul țintei cu tastele 1–5 sau cu butoanele de mai jos.",
    "Choose the target sector with keys 1–5 or the buttons below.",
  );
  for (const b of $("sectors").children)
    nameControl(b, tr("Sectorul ", "Sector ") + b.textContent);
  $("help").textContent += tr(
    " M deschide destinațiile. E execută prima acțiune disponibilă.",
    " M opens destinations. E performs the first available action.",
  );
}
function sceneFocus() {
  if (state === "play") c.focus({ preventScroll: true });
  else if (state === "film") $("skip").focus({ preventScroll: true });
  else if (state === "paused") $("paused").focus({ preventScroll: true });
  else if (state === "end") $("heading").focus({ preventScroll: true });
  else $("mode").focus({ preventScroll: true });
}
function walkTo(f, x, action = null, change = false) {
  if (state !== "play" || g.snow) return;
  g.hidden = false;
  g.action = null;
  g.pending = null;
  if (change || f !== g.f) {
    g.pending = { x, action };
    g.target = 700;
  } else {
    g.target = x;
    g.action = action;
  }
  sceneFocus();
}
function sector(p = g.onScreen || snowTarget()) {
  return Math.min(5, 1 + Math.floor((p.x - 110) / 148));
}
function throwAt(n, pressed) {
  if (state !== "play" || !g.snow) return;
  const p = pressed || g.onScreen || snowTarget();
  const wrong = n !== sector(p);
  hit(wrong ? 110 + (n - 0.5) * 148 : p.x, p.y, p, wrong);
  draw();
  describe();
}
function describe() {
  const active = state === "play" && !film;
  const snow = active && g.snow > 0;
  $("snowPanel").hidden = !snow;
  $("routes").hidden = !active || snow;
  if (!active) {
    setText($("position"), "");
    return;
  }
  if (snow) {
    const current = sector();
    for (const b of $("sectors").children) {
      const value = Number(b.textContent) === current ? "true" : "false";
      if (b.getAttribute("aria-current") !== value)
        b.setAttribute("aria-current", value);
    }
    setText(
      $("aim"),
      tr("Ținta ", "Target ") +
        sector() +
        " / 5 · " +
        g.snowHits +
        (g.snowHits === 1 ? tr(" lovitură", " hit") : tr(" lovituri", " hits")),
    );
    setText($("position"), "");
    return;
  }
  const nearest = markers
    .filter((i) => near(zones[i]))
    .sort((a, b) => Math.abs(zones[a].x - g.x) - Math.abs(zones[b].x - g.x))[0];
  const where =
    Math.abs(g.x - 700) < 60
      ? tr("Scară", "Stairs")
      : nearest == null
        ? ""
        : zoneName(zones[nearest]);
  const alert = managerLines[g.manager.mode];
  const risk = g.hidden
    ? tr("Ascuns", "Hidden")
    : alert
      ? tr(...alert)
      : visible()
        ? tr("Managerul te vede", "Manager sees you")
        : "";
  setText(
    $("position"),
    [g.f ? tr("Etaj", "Upstairs") : tr("Parter", "Ground floor"), where, risk]
      .filter(Boolean)
      .join(" · "),
  );
}
for (const i of destinations) {
  const b = document.createElement("button");
  b.id = "dest" + i;
  b.onclick = () => {
    const z = zones[i];
    $("routes").open = false;
    walkTo(z.f, z.x);
    log("Mergi la " + z.ro, "Walking to " + z.en);
    c.scrollIntoView({ block: "nearest" });
  };
  $("destinations").append(b);
}
for (let i = 1; i <= 5; i++) {
  const b = document.createElement("button");
  b.textContent = i;
  let pressed;
  b.onpointerdown = () => {
    pressed = { target: g.onScreen, count: g.throws };
  };
  b.onpointercancel = () => {
    pressed = null;
  };
  b.onclick = (event) => {
    throwAt(i, event.detail && pressed?.count === g.throws && pressed.target);
    pressed = null;
  };
  $("sectors").append(b);
}
$("contrast").onchange = $("motion").onchange = () => {
  reduced = $("motion").checked;
  highContrast = $("contrast").checked;
  try {
    localStorage.setItem(
      "hfc-access-v1",
      JSON.stringify({ reduced, highContrast }),
    );
  } catch {}
  accessOptions();
  draw();
};

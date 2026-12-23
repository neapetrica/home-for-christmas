// The Christmas Eve shift shares the original settings, cast, input and rendering.
const isDay = () => g?.mode === "day",
  saveKey = "hfc-eve-save-v1";
let lastSaved = -10,
  savedSignature = "",
  memoryDay = null,
  persistence = true;
const presets = dayBalance.presets;
function seenIntro() {
  return dayBook.intro;
}
function saveDay() {
  if (!isDay() || g.day.result || state === "dayResult") return;
  // Never restore transient controls or a stale confirmation.
  const session = {
    ...g,
    inv: [...g.inv],
    tasks: [...g.tasks],
    tricks: [...g.tricks],
    day: { ...g.day, focus: null },
  };
  const json = JSON.stringify({ version: 1, session });
  lastSaved = g.t;
  memoryDay = json;
  try {
    localStorage.setItem(saveKey, json);
  } catch {
    persistence = false;
  }
}
function clearDaySave() {
  memoryDay = null;
  try {
    localStorage.removeItem(saveKey);
  } catch {
    persistence = false;
  }
}
function readDay() {
  let json = memoryDay;
  try {
    json ??= localStorage.getItem(saveKey);
  } catch {
    persistence = false;
  }
  if (!json) return null;
  try {
    const { version, session: s } = JSON.parse(json),
      d = s.day;
    const actor = (a) =>
      a && Number.isFinite(a.x) && a.x >= -100 && a.x <= 1450;
    if (
      version !== 1 ||
      s.mode !== "day" ||
      d.result ||
      !presets.includes(d.minutes) ||
      d.duration !== 60 * d.minutes ||
      !Number.isFinite(s.t) ||
      s.t < 0 ||
      s.t >= d.duration ||
      ![0, 1, 2].includes(s.level) ||
      ![0, 1].includes(s.f) ||
      ![s, s.manager, d.worker, s.cashier, ...s.clients].every(actor) ||
      !Array.isArray(s.clients) ||
      s.clients.length > 50 ||
      ![s.tasks, s.tricks, s.inv, s.fx, d.uses, d.progress, d.required].every(
        Array.isArray,
      ) ||
      d.progress.length !== 4 ||
      d.required.length !== 4 ||
      d.uses.length !== 7 ||
      ![
        s.energy,
        s.sus,
        s.sales,
        d.warnings,
        d.complaints,
        d.reputation,
        ...d.required,
        ...d.progress,
        ...d.uses,
      ].every(Number.isFinite) ||
      typeof s.name !== "string" ||
      !s.clients.every(
        (n) =>
          Number.isInteger(n.ticket) &&
          dayProfiles[n.profile] &&
          dayRequests[n.need] &&
          [4, 5, 6, 7].includes(n.type),
      ) ||
      !Number.isInteger(d.seed) ||
      d.cooldowns.length !== 7 ||
      !d.cooldowns.every(Number.isFinite) ||
      ![
        d.eventAt,
        d.nextArrival,
        d.spacing,
        d.duration,
        s.score,
        s.arrivals,
      ].every(Number.isFinite) ||
      !dayRequests[d.mail] ||
      !s.tasks.every(
        (i) => i >= 0 && i < 4 && d.progress[i] >= d.required[i],
      ) ||
      (d.job &&
        (!Number.isFinite(d.job.until) ||
          !Object.hasOwn(dayBalance.jobSeconds, d.job.id.split(":")[0]) ||
          !(
            dayPlaces.includes(d.job.target) ||
            ["worker", "manager", "cashier"].includes(d.job.target) ||
            /^customer:\d+$/.test(d.job.target)
          ))) ||
      (d.route &&
        !d.route.id &&
        (!Number.isFinite(d.route.x) || ![0, 1].includes(d.route.f)))
    )
      throw Error("save");
    for (const key of ["tasks", "inv", "tricks"]) s[key] = new Set(s[key]);
    return s;
  } catch {
    clearDaySave();
    return null;
  }
}
function setDayView() {
  last = 0;
  lastSaved = -10;
  savedSignature = "";
  resetInput();
  resetDayCamera();
  $("overlay").classList.add("hidden");
  $("dayToast").hidden = true;
}
$("continueDay").onclick = () => {
  const session = readDay();
  if (!session) {
    dayMenu();
    return;
  }
  $("mode").value = "day";
  g = session;
  film = null;
  state = "play";
  unlockSound();
  setDayView();
  localize();
  sceneFocus();
  dayMessage(dayHint());
};
$("discard").onclick = () => {
  $("replaceDay").close();
  clearDaySave();
  start(true);
};
$("keep").onclick = () => $("replaceDay").close();
$("tune").onclick = () => $("custom").showModal();
$("honors").onclick = () => dayRecords();
$("custom").onclose = () => {
  saveSettings();
  localize();
};
$("dayPause").onclick = () => pause();
$("shutBook").onclick = () => $("notebook").close();
$("mapKey").onclick = () => book("map");
$("insideCount").onclick = () => book("people");
$("workCount").onclick = () => book("tasks");
$("clockFace").onclick = () => book("tasks");
$("pocketKey").onclick = () => openDayWheel("inventory");
$("hintKey").onclick = () => book("hint");
const dayText = (id, a, b) => setText($(id), tr(a, b));
function dayMenu() {
  const on = isDay(),
    isMain = $("mode").value === "day",
    menu = state === "menu";
  document.body.classList.toggle("inShift", on);
  document.body.classList.toggle("dayPaused", on && state === "paused");
  document.body.classList.toggle("dayFilm", on && !!film);
  $("dayHUD").hidden = !on || !["play", "film"].includes(state);
  $("dayTools").hidden = !on || state !== "play";
  $("continueDay").hidden = !menu || !isMain || !readDay();
  $("honors").hidden = !menu;
  $("record").hidden = isMain;
  $("minutes").disabled = !isMain;
  $("storageNote").hidden = persistence;
  if (!persistence)
    dayText(
      "storageNote",
      "Stocarea e blocată. Progresul rămâne doar în această pagină.",
      "Storage unavailable. Progress lasts until you close this page.",
    );
  if (isMain) dayText("start", "Joacă", "Play");
  dayText("tune", "Personalizare", "Customize");
  dayText("honors", "Recorduri", "Records");
  dayText("customTitle", "Înainte de tură", "Before your shift");
  dayText("doneCustom", "Gata", "Done");
  dayText("lengthTitle", "Durată", "Duration");
  dayText("reactionTitle", "Reacții", "Reactions");
  tr("Naturale|Grave|Oprite", "Natural|Low|Off")
    .split("|")
    .forEach((v, i) => setText($("reaction").options[i], v));
  dayText("continueDay", "Continuă", "Continue");
  dayText("replaceTitle", "Începi altă tură?", "Start a new shift?");
  dayText(
    "replaceText",
    "Tura salvată va fi înlocuită.",
    "This replaces your saved shift.",
  );
  dayText("discard", "Tură nouă", "New shift");
  dayText("keep", "Renunță", "Cancel");
  if (!on) return;
  if (!film?.outro) dayText("exit", "Salvează și ieși", "Save and leave");
  for (const [id, ro, eng] of [
    ["dayPause", "Pauză", "Pause"],
    ["mapKey", "Harta magazinului", "Store map"],
    ["clockFace", "Detaliile turei", "Shift details"],
    ["hintKey", "Indiciu", "Hint"],
    ["pocketKey", "Buzunare", "Inventory"],
    ["shutBook", "Închide", "Close"],
  ])
    nameControl($(id), tr(ro, eng));
  $("mapKey").innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22"/></svg>';
  $("pocketKey").innerHTML = glyph(3);
  nameControl(
    c,
    tr(
      "Atinge un obiect sau o persoană. M deschide harta.",
      "Tap a person or object. M opens the map.",
    ),
  );
  $("panel").hidden = true;
  $("snowPanel").hidden = true;
  $("stats").replaceChildren();
}
let toastUntil = 0,
  bookPage = null,
  bookSignature = "";
function dayMessage(text) {
  setText($("dayToast"), text);
  $("dayToast").hidden = false;
  toastUntil = g.t + 4.4;
}
function dayHUD() {
  if (!isDay()) return;
  setText($("clockFace"), dayClock());
  setText($("insideCount"), tr("Clienți ", "Inside ") + dayInside());
  setText($("workCount"), tr("Sarcini ", "Tasks ") + g.tasks.size + "/4");
  if (g.t >= toastUntil) $("dayToast").hidden = true;
}
const taskWords = [
  ["Rafturi", "Shelves"],
  ["E-mailuri", "Emails"],
  ["Îndrumări", "Directions"],
  ["Vânzări", "Sales"],
];
function dayPeople() {
  return [
    "worker",
    "cashier",
    "manager",
    ...g.clients.map((n) => "customer:" + n.ticket),
  ].filter((id) => dayTarget(id));
}
function gotoDay(id) {
  if ($("notebook").open) $("notebook").close();
  if (g.day.job) {
    dayMessage(tr("Termin întâi ce am început.", "One thing at a time."));
    return;
  }
  const a = dayTarget(id);
  if (!a) {
    dayMessage(tr("Tocmai a plecat.", "Just left."));
    return;
  }
  resetInput();
  g.day.route = { id };
  g.day.focus = null;
  dayMessage(tr("Spre ", "Going to ") + a.name);
  sceneFocus();
}
function book(page) {
  if (!isDay() || state !== "play" || choice.open) return;
  resetInput();
  bookPage = page;
  bookSignature = "";
  paintBook();
  $("notebook").showModal();
  $("notebook").scrollTop = 0;
}
$("notebook").onclose = () => {
  bookPage = null;
  if (state === "play") sceneFocus();
};
function node(tag, text, parent) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
function paintBook() {
  const d = g.day,
    b = $("bookBody");
  const sig = JSON.stringify([
    bookPage,
    d.progress,
    g.sales,
    d.warnings,
    d.complaints,
    Math.floor(g.sus),
    d.positive,
    d.negative,
    // Eligibility changes at the door and checkout, even without a new request.
    g.clients.map((n) => [n.ticket, n.asking, !!dayCustomer("customer:" + n.ticket)]),
    d.box,
    d.flyers,
    d.draft,
    g.candy,
  ]);
  if (sig === bookSignature) return;
  bookSignature = sig;
  const old = document.activeElement?.dataset.dest;
  b.replaceChildren();
  function route(parent, id, title) {
    const loc = dayTarget(id);
    if (!loc) return;
    const btn = node("button", title || loc.name, parent);
    btn.dataset.dest = id;
    btn.onclick = () => gotoDay(id);
    if (id === old) btn.focus({ preventScroll: true });
    return btn;
  }
  function people() {
    const people = node("div", "", b);
    people.className = "destGrid";
    for (const id of dayPeople()) {
      const n = g.clients.find((n) => "customer:" + n.ticket === id);
      route(
        people,
        id,
        (n?.asking ? "!  " : "") +
          dayTarget(id).name +
          (n ? " · " + n.ticket : ""),
      );
    }
  }
  function map() {
    dayText("bookTitle", "Harta magazinului", "Store map");
    const canvas = node("canvas", "", b);
    canvas.width = 1250;
    canvas.height = 500;
    drawMap(canvas);
    canvas.onclick = (e) => {
      const r = canvas.getBoundingClientRect();
      tapDay(
        ((e.clientX - r.left) * 1250) / r.width,
        ((e.clientY - r.top) * 500) / r.height,
        true,
      );
    };
    for (const f of [1, 0]) {
      node(
        "h3",
        f
          ? tr("Etaj", "Upstairs")
          : tr("Parter și exterior", "Ground floor & outside"),
        b,
      );
      const grid = node("div", "", b);
      grid.className = "destGrid";
      for (const id of dayPlaces) if (dayTarget(id)?.f === f) route(grid, id);
    }
    node("h3", tr("Oameni", "People"), b);
    people();
  }
  if (bookPage === "map") map();
  if (bookPage === "people") {
    dayText("bookTitle", "Cine e în magazin?", "Who’s here?");
    people();
  }
  if (bookPage === "hint") {
    dayText("bookTitle", "Un gând", "A thought");
    node("p", dayHint(), b);
    node(
      "p",
      tr(
        "Atinge o persoană sau un obiect, apoi un simbol de pe roată. Citește gândul și confirmă doar ce vrei să faci. Harta te duce și la etaj.",
        "Tap a person or an object, then a symbol on the wheel. Read the thought before confirming. The map can take you upstairs too.",
      ),
      b,
    );
    const btn = node("button", tr("Deschide harta", "Open map"), b);
    btn.onclick = () => {
      bookPage = "map";
      paintBook();
    };
  }
  if (bookPage === "tasks") {
    dayText("bookTitle", "Control la 12:55", "Inspection at 12:55");
    const grid = node("div", "", b);
    grid.className = "destGrid";
    for (const [i, pair] of taskWords.entries()) {
      const text = tr(...pair) + " · " + d.progress[i] + "/" + d.required[i];
      if (i < 2) route(grid, i ? "pc" : d.box ? "shelf" : "warehouse", text);
      else
        node("button", text, grid).onclick = () => {
          bookPage = "people";
          paintBook();
        };
    }
    node("p", dayHint(), b);
    const labels = [
      ["Suspiciune", "Suspicion", Math.floor(g.sus) + "%"],
      ["Avertismente", "Warnings", d.warnings + " / 1"],
      ["Reclamații", "Complaints", d.complaints + " / 2"],
      ["Reputație", "Reputation", d.reputation.toFixed(1) + " ★"],
      ["Clienți ajutați", "Assisted", d.assisted],
      ["Recenzii", "Reviews", "+" + d.positive + " / −" + d.negative],
    ];
    for (const [a, en, n] of labels) {
      const row = node("div", tr(a, en), b);
      row.className = "ledger";
      node("strong", n, row);
    }
    node(
      "p",
      tr(
        "Pentru plecare la 13:00, magazinul trebuie să fie gol, toate sarcinile gata și suspiciunea sub 60%. Sunt permise două reclamații și un singur avertisment.",
        "To leave at 13:00, finish all tasks, leave the shop empty and keep suspicion below 60%. At most two complaints and one warning.",
      ),
      b,
    );
    const config = node(
      "button",
      tr("Sunet și accesibilitate", "Sound and accessibility"),
      b,
    );
    config.onclick = () => {
      $("notebook").close();
      $("mix").click();
    };
  }
}
function dayOverlayClose() {
  if (choice.open) choice.close();
  if ($("notebook").open) $("notebook").close();
  if (g?.mode === "day") g.day.focus = null;
  resetInput();
}
window.addEventListener("pagehide", saveDay);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) saveDay();
});
try {
  localStorage.setItem("hfc-probe", "1");
  localStorage.removeItem("hfc-probe");
} catch {
  persistence = false;
}

// Interaction targets are references, never detached copies of an NPC.
let dayList = [],
  dayChoiceId,
  dayWheelKey = "";
function inventoryActions() {
  const d = g.day;
  return [
    [
      "box",
      3,
      "Cutie",
      "Box",
      d.box ? "shelf" : "warehouse",
      d.box
        ? ["Am o cutie pentru raft.", "I have a box for the shelf."]
        : [
            "Aș putea ridica o cutie din depozit.",
            "I can pick up a box from the warehouse.",
          ],
    ],
    [
      "mail",
      15,
      "Mesaje",
      "Mail",
      "pc",
      ["Cine o fi scris la birou?", "I wonder who wrote to the office."],
    ],
    [
      "paper",
      20,
      "Pliante",
      "Flyers",
      d.flyers ? "flyers" : d.draft ? "printer" : "pc",
      d.flyers
        ? ["Am pliante pentru stand.", "I’ve got flyers for the stand."]
        : d.draft
          ? ["Mai trebuie doar tipărite.", "All I need to do is print them."]
          : [
              "Aș putea desena o ofertă pe calculator.",
              "I could draw up an offer on the computer.",
            ],
    ],
    [
      "sweet",
      7,
      "Bomboane",
      "Candy",
      g.candy ? "wc" : "candy",
      g.candy
        ? [
            "Mă cam strânge cureaua. Unde e WC-ul?",
            "I’m feeling queasy. Where’s the restroom?",
          ]
        : ["O fi ceva dulce pe tejghea?", "Anything sweet on the counter?"],
    ],
  ].map(([id, icon, ro, eng, to, words]) => ({
    id,
    icon,
    label: tr(ro, eng),
    to,
    thought: tr(...words),
  }));
}
function newDayChoices(id) {
  if (id === "inventory") return inventoryActions();
  const loc = dayTarget(id);
  if (!loc || loc.f !== g.f || Math.abs(loc.x - g.x) > 105) return [];
  const items = dayActions(id);
  if (items.length && items.length < 4) {
    const to = {
      wc: "candy",
      phone: "pc",
      printer: "pc",
      flyers: "printer",
      lights: "manager",
      candy: "wc",
      break: "till",
      manager: "pc",
    }[id];
    const loc = dayTarget(to);
    if (to && loc)
      items.push({
        id: "visit",
        label: loc.name,
        icon: 18,
        to,
        thought: tr(
          "Poate ar trebui să trec și pe aici.",
          "Maybe I should stop by here too.",
        ),
      });
  }
  return items;
}
function pickDay(id) {
  const a = dayList.find((a) => a.id === id);
  if (!a) return;
  dayChoiceId = id;
  for (const b of wheel.querySelectorAll("button")) {
    const on = b.value === id;
    b.setAttribute("aria-pressed", String(on));
    b.tabIndex = on ? 0 : -1;
  }
  $("medallion").innerHTML = glyph(a.icon);
  setText($("idea"), a.label);
  setText($("thought"), a.thought);
  setText($("requirement"), a.locked || "");
  $("requirement").hidden = !a.locked;
  $("commitChoice").disabled = !!a.locked;
  setText(
    $("commitChoice"),
    a.to
      ? tr("Mergi la ", "Go to ") + dayTarget(a.to).name
      : a.locked
        ? tr("Indisponibil", "Unavailable")
        : tr("Confirmă", "Confirm"),
  );
}
function refreshDayWheel(initial = false) {
  const id = g.day.focus;
  const list = newDayChoices(id);
  if (!list.length) {
    dismissDay();
    dayMessage(
      tr(
        "S-a îndepărtat. Mai încerc puțin mai târziu.",
        "They moved away. I’ll try later.",
      ),
    );
    return false;
  }
  const key = JSON.stringify(list);
  if (!initial && key === dayWheelKey) return true;
  dayList = list;
  dayWheelKey = key;
  const focus = wheel.contains(document.activeElement);
  const preferred =
    list.find((a) => a.id === dayChoiceId) ||
    list.find((a) => !a.locked) ||
    list[0];
  wheel.querySelectorAll("button").forEach((b) => b.remove());
  list.forEach((a, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.value = a.id;
    b.className = "daySector";
    nameControl(b, a.label + (a.locked ? " · " + a.locked : ""));
    const [x, y] = sectorClip(b, i, list.length);
    const s = node("span", "", b);
    s.style.left = x + "%";
    s.style.top = y + "%";
    s.innerHTML = glyph(a.icon);
    const caption = node("em", a.label, s);
    if (a.locked) b.dataset.locked = 1;
    b.onclick = () => {
      pickDay(a.id);
      b.focus({ preventScroll: true });
    };
    wheel.append(b);
  });
  setText(
    $("decisionLabel"),
    id === "inventory" ? tr("În buzunar", "In my pocket") : dayTarget(id).name,
  );
  dayText("dismiss", "Renunță", "Cancel");
  dayText(
    "wheelHint",
    "Alege un simbol · Timp ×0,1",
    "Select an icon · Time ×0.1",
  );
  pickDay(preferred.id);
  if (focus)
    wheel.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  return true;
}
function openDayWheel(id) {
  if (state !== "play" || g.day.job || choice.open || !id) return;
  resetInput();
  g.day.route = null;
  g.moving = false;
  g.day.focus = id;
  dayChoiceId = null;
  if (!refreshDayWheel(true)) return;
  // A walk can finish while the player is consulting the map or task list.
  if ($("notebook").open) $("notebook").close();
  choice.showModal();
  choice.scrollTop = 0;
  wheel.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
}
function dismissDay() {
  if (isDay()) g.day.focus = null;
  dismissChoice();
}
function submitDay() {
  if (state !== "play" || g.day.job || !choice.open) return;
  const target = g.day.focus;
  const action = newDayChoices(target).find((a) => a.id === dayChoiceId);
  if (!action || action.locked) return refreshDayWheel();
  dismissDay();
  if (action.to) return gotoDay(action.to);
  if (executeDay(target, action.id)) {
    g.day.actingAt = g.t;
    g.day.actingOn = target;
    if (g.day.job) dayMessage(action.label + "…");
    saveDay();
  }
}
function wheelDayKey(e) {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
    e.preventDefault();
    const dir = ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1;
    pickDay(
      dayList[
        (dayList.findIndex((a) => a.id === dayChoiceId) +
          dir +
          dayList.length) %
          dayList.length
      ].id,
    );
    wheel.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  } else if (!e.repeat && e.key === "Enter" && wheel.contains(e.target)) {
    e.preventDefault();
    submitDay();
  }
}
function walkDay(x, f) {
  if (g.day.job) return;
  if ($("notebook").open) $("notebook").close();
  resetInput();
  g.day.route = { x: clamp(x, 65, 1190), f };
  sceneFocus();
}
function moveDay(dt) {
  const d = g.day;
  g.moving = false;
  if (g.stairAt != null && g.t - g.stairAt < 0.6) return;
  const manual =
    !choice.open &&
    !bookPage &&
    (dir ||
      (keys.d || keys.ArrowRight ? 1 : keys.a || keys.ArrowLeft ? -1 : 0));
  if (manual) d.route = null;
  const r = d.route;
  if (!r && !manual) return;
  const loc = manual
    ? { x: clamp(g.x + manual * 160 * dt, 65, 1190), f: g.f }
    : r.id
      ? dayTarget(r.id)
      : r;
  if (!loc) {
    d.route = null;
    dayMessage(tr("Prea târziu. A plecat.", "Too late. They left."));
    return;
  }
  const switchFloor = loc.f !== g.f;
  const offset = r?.id ? (dayPlaces.includes(r.id) ? 50 : 60) : 0;
  const goal = switchFloor
    ? 700
    : clamp(loc.x + (g.x <= loc.x ? -offset : offset), 65, 1190);
  const old = Math.floor((g.distance || 0) / 42);
  const arrived =
    (!switchFloor && r?.id && Math.abs(loc.x - g.x) <= offset + 1) ||
    travel(g, goal, 160, dt);
  if (g.moving) {
    g.face = g.d;
    if (Math.floor(g.distance / 42) !== old) sfx("step", g.f ? 6 : 0);
  }
  if (!arrived || manual) return;
  if (switchFloor) {
    g.stairAt = g.t;
    g.f = loc.f;
    g.x = 700;
    sfx("stairs");
    return;
  }
  d.route = null;
  g.moving = false;
  if (r.id) {
    g.face = Math.sign(loc.x - g.x) || 1;
    openDayWheel(r.id);
  }
}
function dayKeys(e, key) {
  if (
    ["m", "i", "e", "h", "t", "w", "s", "ArrowUp", "ArrowDown", " "].includes(
      key,
    )
  ) {
    e.preventDefault();
    if (e.repeat) return true;
    if (key === "m") book("map");
    else if (key === "i") openDayWheel("inventory");
    else if (key === "t") book("tasks");
    else if (key === "h") book("hint");
    else if (key === "e" || key === " ") {
      const ids = [...dayPeople(), ...dayPlaces]
        .filter((id) => dayTarget(id).f === g.f)
        .sort(
          (a, b) =>
            Math.abs(dayTarget(a).x - g.x) - Math.abs(dayTarget(b).x - g.x),
        );
      gotoDay(ids[0]);
    } else walkDay(700, ["w", "ArrowUp"].includes(key) ? 1 : 0);
    return true;
  }
  return false;
}
let refreshAt = 0;
function dayFrame(t) {
  if (t < refreshAt) return;
  refreshAt = t + 115;
  if (choice.open) refreshDayWheel();
  const alarm = g.sus >= 60 ? 2 : g.sus >= 25 ? 1 : 0;
  if (alarm > (g.day.lastAlarm || 0))
    dayMessage(
      alarm === 2
        ? tr(
            "Șeful bănuiește ceva. Mai bine mă ocup de treabă.",
            "The boss suspects something. Better get back to work.",
          )
        : tr("Șeful e cu ochii pe mine.", "The boss is watching me."),
    );
  g.day.lastAlarm = alarm;
  if (bookPage) paintBook();
  dayHUD();
  dayAmbience();
  const d = g.day,
    sig = [
      d.progress,
      d.seed,
      d.warnings,
      d.complaints,
      d.diversions,
      d.job?.id,
      d.box,
      g.candy,
      d.flyers,
    ].join("|");
  if (savedSignature !== sig || g.t - lastSaved > 3) {
    savedSignature = sig;
    saveDay();
  }
}
let ambienceNext = 0,
  lastCount = -1;
function dayAmbience() {
  if (!audio || nativeMusic || muted || !mixer.effects) return;
  if (audio.currentTime > ambienceNext) {
    ambienceNext = audio.currentTime + 1;
    texture(g.x > 1050 && !g.f ? "wind" : "shop", audio.currentTime);
  }
  const remaining = Math.ceil(((g.day.duration - g.t) * 235) / g.day.duration);
  if (remaining <= 1 && lastCount !== Math.floor(g.t)) {
    lastCount = Math.floor(g.t);
    sfx("step", 13);
  }
}

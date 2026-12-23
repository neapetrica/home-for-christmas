let message = ["", ""];
// Keep all previous preference values. Only new players start in navy.
$("uniform").add(new Option("", "310"));
$("uniform").value = "310";
const options = ["name", "difficulty", "uniform", "hat", "glasses", "voice"];
function appearance() {
  return {
    name: $("name").value.trim() || "Alex",
    hat: +$("hat").value,
    hue: +$("uniform").value,
    glasses: $("glasses").checked,
  };
}
function saveSettings() {
  const prefs = { en, muted };
  for (const id of options)
    prefs[id] = $(id).type === "checkbox" ? $(id).checked : $(id).value;
  if ($("difficulty").dataset.previous)
    prefs.difficulty = $("difficulty").dataset.previous;
  try {
    localStorage.setItem("hfc-settings-v1", JSON.stringify(prefs));
  } catch {}
}
try {
  const prefs = JSON.parse(localStorage.getItem("hfc-settings-v1") || "{}");
  en = prefs.en === true;
  muted = prefs.muted === true;
  for (const id of options) {
    const field = $(id);
    if (field.type === "checkbox") field.checked = prefs[id] === true;
    else if (
      typeof prefs[id] === "string" &&
      (!field.options || [...field.options].some((o) => o.value === prefs[id]))
    )
      field.value = prefs[id].slice(0, 20);
  }
} catch {}
const endings = [
  ["Legenda magazinului", "Retail Legend"],
  ["Miracol de Crăciun", "Christmas Miracle"],
  ["Angajatul lunii", "Employee of the Month"],
  ["Campion la ore suplimentare", "Overtime Champion"],
];
function localize() {
  document.documentElement.lang = en ? "en" : "ro";
  const end = state === "end";
  const labels = {
    lang: en ? "RO" : "EN",
    sound: muted ? "♪ ×" : "♫",
    pause: state === "paused" ? "▶" : "Ⅱ",
    paused: tr("Pauză · Continuă", "Paused · Resume"),
    heading: end
      ? tr(...endings[g.ending])
      : tr("Ultima tură", "The last shift"),
    intro: end
      ? g.name +
        " · " +
        clock() +
        " · " +
        tr("Scor ", "Score ") +
        g.score +
        tr(" · Clienți redirecționați ", " · Redirected ") +
        g.redirect
      : tr(
          "Termină cele trei sarcini, trimite clienții acasă și evită managerul. Poți pleca de la 17:20.",
          "Finish three tasks, clear the store and avoid the manager. You can leave from 17:20.",
        ),
    who: tr("Nume", "Name"),
    level: tr("Dificultate", "Difficulty"),
    outfit: tr("Vestă", "Vest"),
    cap: tr("Căciulă", "Hat"),
    specs: tr("Ochelari", "Glasses"),
    speech: tr("Voci", "Voices"),
    start: end
      ? tr("Joacă din nou", "Play again")
      : tr("Începe tura", "Start shift"),
    record: tr("Record ", "Best ") + best,
    stairs: tr("↕ Etaj", "↕ Floor"),
    hide: tr("Ascunde", "Hide"),
    missionTitle: tr("Sarcini și misiuni secrete", "Tasks and secret missions"),
    awardTitle: tr("Realizări", "Achievements"),
    help: tr(
      "Atinge podeaua sau glisează stânga/dreapta pentru mers. Apasă ↕ pentru a merge la scară și a schimba etajul. A/D sau ←/→ pentru mers, W/S la scară, Spațiu lângă brad sau cutii pentru ascundere, Esc pentru pauză.",
      "Tap the floor or drag sideways to walk. Tap ↕ to walk to the stairs and change floors. A/D or ←/→ to walk, W/S at stairs, Space near the tree or crates to hide, Esc to pause.",
    ),
    log: tr(...message),
  };
  for (const [id, value] of Object.entries(labels)) $(id).textContent = value;
  for (const [id, words] of Object.entries({
    difficulty: tr("Ușor|Mediu|Dificil", "Easy|Normal|Hard"),
    uniform: tr("Roșie|Verde|Albastră|Bleumarin", "Red|Green|Blue|Navy"),
    hat: tr("Fără|Moș|Lână", "None|Santa|Wool"),
  }))
    words
      .split("|")
      .forEach((word, i) => ($(id).options[i].textContent = word));
  modeUI();
  $("stairs").title = tr(
    "Mergi la scară și schimbă etajul",
    "Walk to the stairs and switch floors",
  );
  $("sound").title = tr("Sunet", "Sound");
  $("pause").title = tr("Pauză / continuă", "Pause / resume");
  $("zoom").title = tr("Zoom / vedere completă", "Zoom / overview");
  $("pause").disabled = state === "menu" || end;
  $("paused").hidden = state !== "paused";
  accessLabels();
  renderUI();
  draw();
}
zones.forEach((z, i) => {
  let b = document.createElement("button");
  b.id = "a" + i;
  b.onclick = () => {
    act(i);
    if (state === "play" && (b.hidden || b.disabled)) sceneFocus();
  };
  $("actions").append(b);
});
const zoneName = (z) => tr(z.ro, z.en);
// Shortcuts use exactly the same walk/arrival path as scene markers.
const shiftTasks = document.createElement("div");
shiftTasks.id = "shiftTasks";
shiftTasks.setAttribute("role", "group");
$("actions").after(shiftTasks);
const taskButtons = [6, 2, 3].map((id, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.onclick = () => {
    if (state !== "play" || g.snow || g.tasks.has(id)) return;
    const z = zones[id];
    walkTo(z.f, z.x, id);
    refreshTasks();
    c.scrollIntoView({ block: "nearest" });
  };
  shiftTasks.append(b);
  return {
    id,
    b,
    short: [
      ["Raft", "Shelf"],
      ["Casă", "Till"],
      ["Inventar", "Stock"],
    ][i],
  };
});
// Use the same route and arrival checks as an on-stage pickup.
const supplies = document.createElement("details");
supplies.id = "supplies";
const supplyLabel = document.createElement("summary");
const supplyList = document.createElement("div");
supplies.append(supplyLabel, supplyList);
shiftTasks.after(supplies);
const supplyButtons = loot.map((item, k) => {
  const b = document.createElement("button");
  b.type = "button";
  b.onclick = () => {
    if (state !== "play" || g.snow || g.inv.has(item.key)) return;
    walkTo(item.f, item.x, lootStart + k);
    refreshTasks();
    c.scrollIntoView({ block: "nearest" });
  };
  supplyList.append(b);
  return b;
});
function supplyStatus() {
  setText(
    supplyLabel,
    tr("Colectează obiecte", "Collect items") +
      " · " +
      loot.filter((i) => g.inv.has(i.key)).length +
      "/" +
      loot.length,
  );
  supplyButtons.forEach((b, k) => {
    const item = loot[k],
      id = lootStart + k,
      done = g.inv.has(item.key),
      chosen = g.action === id || g.pending?.action === id;
    const title = zoneName(item);
    const label = (done ? "✓ " : chosen ? "➜ " : item.f ? "↑ " : "↓ ") + title;
    if (b.textContent !== label) {
      b.textContent = label;
      b.dataset.status = done ? "done" : chosen ? "moving" : "ready";
      b.setAttribute(
        "aria-label",
        title +
          " · " +
          (done
            ? tr("Colectat", "Collected")
            : chosen
              ? tr("Pe drum", "On the way")
              : item.f
                ? tr("Etaj", "Upstairs")
                : tr("Parter", "Ground floor")),
      );
    }
    b.disabled = done || state !== "play";
  });
}
function refreshTasks() {
  supplies.hidden = shiftTasks.hidden = !!g.snow;
  if (g.snow) return;
  supplyStatus();
  for (const { id, b, short } of taskButtons) {
    const done = g.tasks.has(id);
    const active = !done && (g.action === id || g.pending?.action === id);
    const status = done ? "done" : active ? "moving" : "ready";
    const label = tr(...short);
    const signature = label + status + state;
    if (b.dataset.key === signature) continue;
    b.dataset.key = signature;
    b.dataset.status = status;
    b.disabled = done || state !== "play";
    b.textContent =
      (done ? "✓ " : active ? "➜ " : zones[id].f ? "↑ " : "○ ") + label;
    const desc =
      zoneName(zones[id]) +
      " · " +
      (done
        ? tr("Gata", "Done")
        : active
          ? tr("Pe drum", "On the way")
          : tr("Mergi și execută", "Walk and perform"));
    b.setAttribute("aria-label", desc);
    b.title = desc;
  }
}
function renderUI() {
  const active = state === "play" || state === "paused";
  $("panel").hidden = !active;
  describe();
  if (!active) {
    $("stats").replaceChildren();
    return;
  }
  $("pause").disabled = false;
  modeHud();
  if (g.snow) $("panel").hidden = true;
  if (g.mode === "snow") return;
  if (shiftTasks.lang !== document.documentElement.lang) {
    shiftTasks.lang = document.documentElement.lang;
    shiftTasks.setAttribute(
      "aria-label",
      tr("Sarcini de închidere", "Closing tasks"),
    );
  }
  refreshTasks();
  const stats = [
    ["◷", clock()],
    [tr("Suspiciune", "Suspicion"), Math.floor(g.sus) + "%"],
    [tr("Energie", "Energy"), Math.round(g.energy) + "%"],
    [tr("Sarcini", "Tasks"), g.tasks.size + "/3"],
    [tr("Clienți", "Customers"), g.clients.length],
    [tr("Scor", "Score"), g.score],
    ["Combo", g.combo + " · ×" + g.mult],
  ];
  if (visible()) stats.push(["", tr("Te vede!", "Spotted!")]);
  updateStats(stats);
  setText($("hide"), g.hidden ? tr("Ieși", "Unhide") : tr("Ascunde", "Hide"));
  zones.forEach((z, i) => {
    const b = $("a" + i),
      p = pranks[i - prankStart];
    const missing = p?.[4] && !g.inv.has(p[4]);
    const hidden = !!(
      g.snow ||
      !near(z) ||
      g.tasks.has(i) ||
      (i === 7 && (g.candy || g.usedWC)) ||
      (i === 8 && (!g.candy || g.usedWC)) ||
      (i === 27 && g.secret) ||
      (i >= lootStart && i < prankStart && g.inv.has(z.key))
    );
    if (b.hidden !== hidden) b.hidden = hidden;
    if (hidden) return;
    const disabled = !!(
      state !== "play" ||
      g.cd[i] > g.t ||
      missing ||
      (i === 27 && g.chain.length < 3)
    );
    if (b.disabled !== disabled) b.disabled = disabled;
    setText(
      b,
      (i >= lootStart && i < prankStart ? "+ " : "") +
        zoneName(z) +
        (g.cd[i] > g.t
          ? " · " + Math.ceil(g.cd[i] - g.t) + "s"
          : missing
            ? " · " + zoneName(loot.find((l) => l.key === p[4]))
            : i === 27 && !g.secret
              ? " " + Math.min(3, g.chain.length) + "/3"
              : ""),
    );
  });
  const names = loot.filter((a) => g.inv.has(a.key)).map(zoneName);
  if (g.candy) names.push(zoneName(zones[7]));
  setText(
    $("inventory"),
    g.name +
      " · " +
      tr("Inventar", "Inventory") +
      "  " +
      (names.join(" / ") || "—") +
      "   ·   " +
      tr("Diversiuni ", "Pranks ") +
      g.tricks.size +
      "/15" +
      tr(" · Vânzări ", " · Sales ") +
      g.sales,
  );
  const row = (i, done) => (done ? "✓ " : "○ ") + zoneName(zones[i]);
  setText(
    $("missions"),
    [2, 3, 6].map((i) => row(i, g.tasks.has(i))).join(" · ") +
      " — " +
      tr(
        "Combo secret la 3 diversiuni diferite în 25 s",
        "Secret combo at 3 distinct pranks in 25 s",
      ) +
      " — " +
      [...pranks.map((_, j) => j + prankStart), 8, 9]
        .map((i, j) => row(i, g.tricks.has(j)))
        .join(" · "),
  );
}

function updateStats(rows) {
  const root = $("stats");
  while (root.children.length > rows.length) root.lastElementChild.remove();
  rows.forEach(([label, value], i) => {
    let el = root.children[i];
    if (!el) {
      el = document.createElement("span");
      el.append(document.createTextNode(""), document.createElement("b"));
      root.append(el);
    }
    if (el.firstChild.data !== label + " ") el.firstChild.data = label + " ";
    setText(el.lastChild, value);
    el.classList.toggle("danger", label === "");
  });
}

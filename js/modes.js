const modes = {
  day: [
    "Ajunul în magazin",
    "Christmas Eve",
    "Ședință de urgență la 12:00. Ai până la 12:55 să ajuți clienții. Dacă la 13:00 magazinul e gol, plecați acasă!",
    "Emergency meeting at noon. Help shoppers until 12:55. If the store is empty at 13:00, everyone goes home!",
  ],
  classic: [
    "Tură clasică",
    "Classic shift",
    "Începe la raft. Alege un simbol și citește ce-ți trece prin minte. Cu trei sarcini gata și magazinul gol, poți pleca de la 17:20.",
    "Start at the shelf. Select an icon to read your thoughts. Finish three tasks and leave from 17:20 once the shop is empty.",
  ],
  story: [
    "Poveste",
    "Story",
    "Prinde ultimul tramvai spre casă. Trei sarcini, o promisiune și patru finaluri posibile.",
    "Catch the last tram home. Three tasks, one promise and four possible endings.",
  ],
  endless: [
    "Fără sfârșit",
    "Endless",
    "La fiecare 90 s, fiecare sarcină ratată adaugă 18% suspiciune. Rezistă cât poți!",
    "Every 90s, each missed task adds 18% suspicion. Survive as long as you can!",
  ],
  daily: [
    "Provocarea zilei",
    "Daily challenge",
    "Aceeași tură pentru toți, pe mediu. Pleacă la timp și bate recordul zilei.",
    "Same shift for everyone, on normal. Leave on time and beat today’s best.",
  ],
  snow: [
    "Bulgări",
    "Snowball rush",
    "Ai 60 de secunde în parcare. Fiecare țintă valorează 75 de puncte.",
    "You have 60 seconds in the car park. Each target scores 75 points.",
  ],
  sandbox: [
    "Joc liber",
    "Sandbox",
    "Toate obiectele, energie nelimitată și fără termen. Adaugă clienți și repetă diversiuni fără recorduri.",
    "All items, unlimited energy and no deadline. Add shoppers and repeat pranks without records.",
  ],
};
const dayKey = () => new Date().toISOString().slice(0, 10);
function random(stream = "seed") {
  if (g.mode !== "daily") return Math.random();
  g[stream] = (Math.imul(g[stream], 1664525) + 1013904223) >>> 0;
  return g[stream] / 4294967296;
}
function modeName(mode) {
  return tr(...modes[mode]);
}
function scoreKey(mode, day) {
  return mode === "classic"
    ? "hfc-best"
    : "hfc-best-" + mode + (mode === "daily" ? "-" + day : "");
}
const records = new Map();
function readBest(mode, day = dayKey()) {
  if (mode === "classic") return best;
  const key = scoreKey(mode, day);
  if (!records.has(key)) {
    let value = 0;
    try {
      value = Number(localStorage.getItem(key)) || 0;
    } catch {}
    records.set(key, value);
  }
  return records.get(key);
}
function storeBest() {
  if (g.mode === "sandbox") return;
  const key = scoreKey(g.mode, g.day),
    value = Math.max(readBest(g.mode, g.day), g.score);
  if (g.mode === "classic") best = value;
  records.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {}
}
function setupMode() {
  g.mode = $("mode").value;
  g.day = dayKey();
  g.wave = 1;
  g.nextWave = 90;
  g.chapter = 0;
  if (g.mode === "daily") {
    g.seed = Number(g.day.replaceAll("-", ""));
    g.eventSeed = g.seed + 19;
    g.lineSeed = g.seed + 37;
    g.arrivalSeed = g.seed + 61;
    g.level = 1;
  }
  if (g.mode === "sandbox") g.inv = new Set(loot.map((l) => l.key));
  if (g.mode === "snow") {
    g.snow = 60;
    g.snowAt = 0;
  }
}
function noDeadline() {
  return g.mode === "sandbox" || g.mode === "endless";
}
function elapsed(t) {
  const n = Math.floor(t);
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}
function nextWave() {
  const penalty = (3 - g.tasks.size) * 18;
  g.sus = Math.min(100, g.sus + penalty);
  if (g.sus >= 100) return finish(false);
  g.wave++;
  g.nextWave += 90;
  g.tasks.clear();
  g.level = Math.min(2, g.level + 1);
  g.spawn = 1;
  g.energy = Math.min(100, g.energy + 20);
  log(
    "Valul " +
      g.wave +
      " · Sarcini noi, +20 energie, +" +
      penalty +
      " suspiciune.",
    "Wave " + g.wave + " · New tasks, +20 energy, +" + penalty + " suspicion.",
  );
  sfx("intro");
}
function resetLab() {
  if (state !== "play" || g.mode !== "sandbox" || g.snow) return;
  g.cd = [];
  g.usedWC = false;
  g.candy = false;
  g.stink = 0;
  g.secret = false;
  g.sus = 0;
  g.distraction = 0;
  g.tasks.clear();
  g.manager.mode = "patrol";
  g.manager.emoteEnd = 0;
  log("Poți repeta acțiunile.", "Actions reset.");
  renderUI();
}
function leaveShift() {
  if (isDay() && state === "paused") {
    saveDay();
    $("stage").classList.remove("day-reel");
  }
  if (state !== "paused") return;
  resetInput();
  if (film?.outro) {
    state = "film";
    cut();
    setMix();
    return;
  }
  film = null;
  if (g.mode === "endless") {
    storeBest();
    captureResult(null);
  }
  g = null;
  state = "menu";
  $("overlay").classList.remove("hidden");
  $("event").textContent = "";
  setMix();
  localize();
  sceneFocus();
}
function modeUI() {
  const mode = $("mode").value,
    m = modes[mode];
  const end = state === "end";
  $("mode").setAttribute("aria-label", tr("Mod de joc", "Game mode"));
  for (const o of $("mode").options) o.textContent = modeName(o.value);
  $("difficulty").disabled = ["daily", "snow"].includes(mode);
  const level = $("difficulty");
  if (mode === "daily") {
    if (!level.dataset.previous) level.dataset.previous = level.value;
    level.value = "1";
  } else if (level.dataset.previous) {
    level.value = level.dataset.previous;
    delete level.dataset.previous;
  }
  $("mode").disabled = state !== "menu" && !end;
  if (!end) {
    $("heading").textContent =
      mode === "classic" ? tr("Ultima tură", "The last shift") : modeName(mode);
    $("intro").textContent = tr(m[2], m[3]);
  } else if (g.mode === "snow") {
    $("heading").textContent = tr("Final în parcare", "Snowball results");
    $("intro").textContent =
      g.name +
      " · " +
      g.snowHits +
      tr(" ținte din ", " hits in ") +
      g.throws +
      tr(" încercări · Scor ", " throws · Score ") +
      g.score;
  }
  $("record").textContent =
    mode === "sandbox"
      ? tr("Antrenament", "Practice")
      : tr("Record ", "Best ") +
        readBest(mode, end && g.mode === mode ? g.day : dayKey());
  $("stamp").textContent =
    mode === "daily"
      ? dayKey() + " UTC"
      : mode === "snow"
        ? "60 s"
        : tr("24 DEC", "DEC 24");
  $("skip").textContent = tr("Sari peste ›", "Skip ›");
  $("exit").textContent =
    g?.mode === "endless"
      ? tr("Salvează scorul și ieși", "Save score and exit")
      : tr("Abandonează tura", "Leave shift");
  if (film?.outro) $("exit").textContent = tr("Vezi rezultatul", "View result");
  $("exit").hidden = state !== "paused";
  $("results").hidden = !lastResult || !(end || state === "menu");
  $("results").textContent = end
    ? tr("Partajează rezultatul", "Share result")
    : tr("Ultimul rezultat", "Last result");
  $("skip").hidden = state !== "film";
  $("lab").hidden = state !== "play" || g?.mode !== "sandbox" || !!g?.snow;
  $("add").textContent = tr("+ Client", "+ Shopper");
  $("resetLab").textContent = tr("Resetează acțiunile", "Reset actions");
  $("mix").title = tr("Volum", "Volume");
  $("mixTitle").textContent = tr("Sunet", "Sound");
  $("musicLabel").textContent = tr("Muzică", "Music");
  $("effectsLabel").textContent = tr("Efecte", "Effects");
  if ($("ambienceLabel")) $("ambienceLabel").textContent = tr("Ambianță", "Ambience");
  if (typeof trackTitle === "function") trackTitle();
  $("closeMix").textContent = tr("Închide", "Close");
  $("muteMix").textContent = muted
    ? tr("Pornește sunetul", "Enable audio")
    : tr("Oprește sunetul", "Mute audio");
}
function modeHud() {
  $("lab").hidden = state !== "play" || g.mode !== "sandbox" || !!g.snow;
  $("controls").hidden = g.mode === "snow";
  $("panel").hidden = g.mode === "snow";
  if (g.mode === "snow") {
    describe();
    updateStats([
      ["❄", modeName("snow")],
      ["◷", Math.ceil(g.snow) + " s"],
      ["◎", g.snowHits + " / " + g.throws],
      [tr("Scor", "Score"), g.score],
    ]);
  }
}

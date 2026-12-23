// The inspection result is captured before a single frame of its film plays.
const shiftEndings = [
  ["Prins în flagrant", "Caught in the Act"],
  ["Crăciun de o stea", "One Star Christmas"],
  ["Campion la ore suplimentare", "Overtime Champion"],
  ["Miracol de Crăciun", "Christmas Miracle"],
  ["Angajatul anului", "Employee of the Year"],
  ["Fără urme", "The Perfect Crime"],
  ["Acasă de Crăciun", "Home for Christmas"],
];
const dayPrologue = [
  [
    "brief",
    "24 decembrie · 09:00",
    "December 24 · 09:00",
    "„Azi lucrăm până la 18:00. Dar am o propunere.”",
    "“We’re open until 18:00. But I have a proposal.”",
  ],
  [
    "review",
    "Șeful",
    "Manager",
    "„La 12:55 vreau toate cele patru sarcini gata, magazinul gol și fără probleme mari.”",
    "“At 12:55 I want all four jobs done, an empty store and no serious trouble.”",
  ],
  [
    "brief",
    "Șeful",
    "Manager",
    "„Atunci plecăm la 13:00. Poate primiți și o primă de Crăciun!”",
    "“Then we leave at 13:00. There might even be a Christmas bonus!”",
  ],
  [
    "stock",
    "Prima oprire",
    "First stop",
    "Atinge depozitul pe hartă. Mergi automat la cutii.",
    "Tap the warehouse on the map. You’ll walk to the boxes automatically.",
  ],
  [
    "think",
    "La depozit",
    "At the warehouse",
    "Alege o idee de pe roată. Citește gândul și confirmă doar ce vrei să faci.",
    "Choose an idea on the wheel. Read the thought, then confirm only what you want to do.",
  ],
];
const dayEpilogues = [
  [
    [
      "caught",
      "„Două avertismente. Ai vrut să pleci înaintea mea?”",
      "“Two warnings. You thought you’d leave before me?”",
    ],
    [
      "night",
      "Am rămas până la șase. Șeful mi-a dat și cheile.",
      "I stayed until six. The boss even left me the keys.",
    ],
  ],
  [
    [
      "star",
      "„O singură stea… și asta pentru brad.”",
      "“One star… and that was for the tree.”",
    ],
    [
      "desk",
      "Am petrecut după-amiaza răspunzând la reclamații.",
      "I spent the afternoon answering complaints.",
    ],
  ],
  [
    [
      "stock",
      "„Mai avem cinci ore. Sortăm șuruburile după culoare?”",
      "“Five hours left. Shall we sort the screws by colour?”",
    ],
    [
      "night",
      "Încă o cutie. Și uite că s-a făcut șase.",
      "One more box. And just like that, it’s six.",
    ],
  ],
  [
    [
      "magic",
      "„Nu mă întrebați cum, dar a ieșit bine. Iar plicul ăsta e pentru tine.”",
      "“Don’t ask me how, but we pulled it off. This envelope’s for you.”",
    ],
    [
      "ride",
      "Am prins tramvaiul, prima și ultima felie de cozonac.",
      "I caught the tram, the bonus and the last slice of cake.",
    ],
  ],
  [
    [
      "prize",
      "„Ai făcut totul ca la carte. Anul viitor te pun pe coperta catalogului!”",
      "“You did it by the book. Next year you’re on the catalogue cover!”",
    ],
    [
      "ride",
      "Prima e în buzunar. Cadourile sunt următoarele pe listă.",
      "Bonus in my pocket. Presents next on the list.",
    ],
  ],
  [
    [
      "secret",
      "„A fost prea liniște azi. Tu știi ceva?”",
      "“It was awfully quiet today. Know anything about that?”",
    ],
    [
      "escape",
      "Cine, eu? Scuzați-mă, tocmai vine tramvaiul.",
      "Who, me? Sorry, that’s my tram.",
    ],
  ],
  [
    [
      "bye",
      "„Trage ușa după tine. Și sărbători fericite!”",
      "“Pull the door shut behind you. Merry Christmas!”",
    ],
    [
      "ride",
      "Prima oprire? Acasă. Am promis că eu pun steaua în brad.",
      "First stop? Home. I promised I’d put the star on the tree.",
    ],
  ],
];
const dayBookKey = "hfc-day-book-v1";
const dayBook = { best: {}, endings: [], intro: false };
let bookSaved = true;
try {
  const data = JSON.parse(localStorage.getItem(dayBookKey) || "{}");
  for (const [key, value] of Object.entries(data.best || {})) {
    if (
      /^[012]-\d{1,3}$/.test(key) &&
      Number.isSafeInteger(value) &&
      value >= 0
    )
      dayBook.best[key] = value;
  }
  if (Array.isArray(data.endings))
    dayBook.endings = [
      ...new Set(
        data.endings.filter((n) => Number.isInteger(n) && n >= 0 && n < 7),
      ),
    ];
  dayBook.intro = data.intro === true;
} catch {
  /* A damaged record book should never block a new game. */
}
function writeDayBook() {
  try {
    localStorage.setItem(dayBookKey, JSON.stringify(dayBook));
    bookSaved = true;
  } catch {
    bookSaved = false;
  }
}
function startDayIntro() {
  const shots = dayBook.intro
    ? [
        [
          "brief",
          "24 decembrie · 09:00",
          "December 24 · 09:00",
          "„Controlul e la 12:55. Dacă totul e în ordine, plecăm la 13:00!”",
          "“Inspection at 12:55. If all’s well, we leave at 13:00!”",
        ],
      ]
    : dayPrologue;
  beginDayFilm(shots, false);
}
function endDay() {
  if (!g.day.result || state !== "play") return;
  const d = g.day,
    r = d.result,
    level = g.initialLevel ?? g.level,
    key = level + "-" + d.minutes;
  const previous = dayBook.best[key] ?? -1;
  dayBook.best[key] = Math.max(previous, g.score);
  if (!dayBook.endings.includes(r.ending)) dayBook.endings.push(r.ending);
  lastResult = Object.freeze({
    mode: "day",
    level,
    minutes: d.minutes,
    ending: r.ending,
    bonus: r.bonus,
    win: r.win,
    time: r.win ? "13:00" : "18:00",
    tasks: g.tasks.size,
    sales: g.sales,
    complaints: d.complaints,
    reputation: d.reputation,
    warnings: d.warnings,
    score: g.score,
    diversions: d.diversions,
    best: dayBook.best[key],
    highScore: g.score > previous,
    assisted: d.assisted,
    sus: Math.floor(g.sus),
    positive: d.positive,
    negative: d.negative,
    reasons: r.reasons,
  });
  writeDayBook();
  clearDaySave();
  dayOverlayClose();
  const shots = [
    [
      "review",
      "12:55 · Controlul final",
      "12:55 · Final inspection",
      r.win
        ? "„Bun. Magazin gol, treaba gata. Arătați-mi registrul!”"
        : "„Ia să vedem de ce mai avem de lucru…”",
      r.win
        ? "“Good. Store empty, work done. Let’s see the ledger!”"
        : "“Let’s see what’s keeping us here…”",
    ],
  ];
  for (const [scene, ro, eng] of dayEpilogues[r.ending])
    shots.push([
      scene,
      lastResult.time + " · " + shiftEndings[r.ending][0],
      lastResult.time + " · " + shiftEndings[r.ending][1],
      ro,
      eng,
    ]);
  beginDayFilm(shots, true);
}
function beginDayFilm(shots, outro) {
  resetInput();
  film = { day: true, time: 0, shots, outro, hold: outro ? 3.5 : 4.2 };
  state = "film";
  $("stage").classList.add("day-reel");
  $("overlay").classList.add("hidden");
  localize();
  sceneFocus();
  sfx(outro ? "task" : "intro");
}
function skipDayFilm() {
  if (!film?.day || state !== "film") return;
  const { outro } = film;
  film = null;
  last = 0;
  $("stage").classList.remove("day-reel");
  $("caption").hidden = $("skip").hidden = true;
  $("caption").removeAttribute("data-scene");
  resetInput();
  if (!outro) {
    dayBook.intro = true;
    writeDayBook();
    state = "play";
    dayMessage(
      tr(
        "Deschide harta și alege depozitul din stânga.",
        "Open the map and select the warehouse on the left.",
      ),
    );
    localize();
    sceneFocus();
    saveDay();
  } else {
    state = "dayResult";
    dayMenu();
    dayRecords(lastResult);
  }
}
function dayFilmTick(dt) {
  if (state !== "film" || document.hidden) return;
  const before = Math.floor(film.time / film.hold);
  film.time += dt;
  if (film.time >= film.shots.length * film.hold) return skipDayFilm();
  const next = Math.floor(film.time / film.hold);
  if (next !== before)
    sfx(
      film.outro
        ? next === 1
          ? lastResult.win
            ? "win"
            : "loss"
          : lastResult.bonus
            ? "award"
            : "door"
        : "pick",
    );
}

// For a portrait shot, keep faces together and show the gallery overhead.
// Camera interpolation runs separately from the stepped puppet poses.
function drawDayFilm() {
  const ratio = clamp(
    innerWidth / Math.max(260, innerHeight - 172),
    0.92,
    2.85,
  );
  const width = clamp(
    Math.round(innerWidth * Math.min(devicePixelRatio || 1, 2)),
    640,
    1560,
  );
  const height = Math.round(width / ratio);
  if (c.width !== width || c.height !== height) {
    c.width = width;
    c.height = height;
    c.style.aspectRatio = width + " / " + height;
  }
  const i = Math.floor(film.time / film.hold);
  const [scene, titleRO, titleEN, ro, eng] = film.shots[i];
  const p = reduced ? 0.52 : film.time / film.hold - i;
  const t = reduced ? 0 : Math.floor(film.time * 12) / 12;
  const phase = reduced ? 0.52 : clamp(t / film.hold - i, 0, 1);
  const outside = scene === "ride" || scene === "escape";
  const stock = scene === "stock" || scene === "think";
  const desk = scene === "desk";
  const night = scene === "night" || desk;
  const middle = outside
    ? 612
    : stock
      ? 283
      : scene === "bye"
        ? 1060
        : desk
          ? 245
          : 779;
  const viewH = Math.min(
    500,
    Math.max(
      (outside ? 421 : 249) - p * 15,
      (scene === "brief" ? 374 : 285) / ratio,
    ),
  );
  const viewW = viewH * ratio;
  const x = clamp(middle + 25 * (p - 0.5) - viewW / 2, 0, 1250 - viewW);
  const y = clamp(
    (desk ? 130 : outside ? 280 : 371) - viewH * 0.5,
    0,
    500 - viewH,
  );
  const s = width / viewW;
  ctx.save();
  ctx.setTransform(s, 0, 0, s, -x * s, -y * s);
  ctx.fillStyle = "#132430";
  ctx.fillRect(0, 0, 1250, 500);
  const look = { hue: g.hue, hat: g.hat, glasses: g.glasses };
  const idle = { displayTime: t, observing: true };
  const talking = { displayTime: t, speaking: p < 0.9 };
  const relieved = { emoteAt: g.t - 0.1 - 0.65 * phase, emoteEnd: g.t + 1 };
  const stride = (distance) => ({
    displayTime: t,
    observing: true,
    moving: true,
    distance: Math.max(0, distance),
  });
  if (outside) {
    if (ready(art[3])) ctx.drawImage(art[3], 0, 0, 1250, 500);
    ctx.fillStyle = "#39425c";
    ctx.fillRect(0, 415, 1250, 4);
    ctx.fillRect(0, 92, 1250, 3);
    const running = scene === "escape";
    tram(running ? 721 : 590 + Math.pow(p, 3) * 920, !running);
    if (running)
      puppet(ctx, 0, 430 + phase * 225, 438, 158, 1, stride(phase * 225), look);
    if (!reduced)
      for (let k = 0; k < 95; k++)
        oval(
          ctx,
          (k * 353 + t * 18) % 1250,
          (k * 53 + t * (45 + (k % 27))) % 500,
          (k % 3) + 1,
          (k % 3) + 1,
          "#e9f6ffcf",
        );
  } else {
    setLayer(t);
    drawDaySet(t);
    const stockClerk = { hue: 135, hat: 2, glasses: true };
    const bonus = scene === "magic" || scene === "prize";
    if (!desk && !stock && scene !== "bye") {
      cashierLayer({ ...idle, x: 909, d: -1 });
      drawDayCandy(t);
    }
    if (scene === "bye") {
      puppet(ctx, 2, 990, 446, 146, 1, talking);
      puppet(ctx, 0, 1064 + phase * 98, 460, 160, 1, stride(phase * 98), look);
    } else if (desk) {
      puppet(ctx, 0, 180, 218, 162, 1, talking, look);
      puppet(ctx, 1, 294, 218, 157, -1, { ...idle, mode: "notice" });
    } else if (stock) {
      puppet(
        ctx,
        0,
        220 - phase * 25,
        451,
        151,
        1,
        stride(phase * 25),
        stockClerk,
      );
      puppet(
        ctx,
        0,
        367 - phase * 58,
        463,
        163,
        -1,
        scene === "think" ? talking : stride(phase * 58),
        look,
      );
    } else if (night) {
      puppet(
        ctx,
        0,
        850 - 124 * phase,
        464,
        160,
        -1,
        stride(124 * phase),
        look,
      );
    } else {
      const brief = scene === "brief",
        review = scene === "review";
      const boss =
        scene === "caught"
          ? { ...talking, mode: "warning" }
          : scene === "secret" || review
            ? { ...talking, mode: "notice" }
            : talking;
      const staff = scene === "star" ? 5 : 1;
      if (brief)
        puppet(
          ctx,
          0,
          628 + 18 * phase,
          448,
          151,
          1,
          stride(18 * phase),
          stockClerk,
        );
      puppet(ctx, staff, 843, 459, staff === 1 ? 164 : 145, -1, boss);
      puppet(
        ctx,
        0,
        703 + 20 * Math.min(1, phase * 3),
        463,
        162,
        1,
        bonus && phase > 0.4
          ? relieved
          : phase < 0.33
            ? stride(60 * phase)
            : idle,
        look,
      );
      if (bonus || review) {
        const reach = bonus ? 24 * Math.sin(phase * Math.PI) : 0;
        const envelopeX = 801 - reach,
          envelopeY = 394 - 8 * Math.sin(phase * Math.PI);
        const handX = envelopeX + 14,
          handY = envelopeY + 8;
        limb(ctx, [818, 403], [handX, handY], 12, "#4b3737", "#241a1d");
        ctx.save();
        ctx.translate(envelopeX, envelopeY);
        ctx.rotate(-0.08);
        ctx.fillStyle = bonus ? "#ffdfa6" : "#faedd0";
        ctx.fillRect(-18, -12, 36, bonus ? 24 : 42);
        if (bonus) {
          ctx.strokeStyle = "#c88237";
          ctx.beginPath();
          ctx.moveTo(-18, -12);
          ctx.lineTo(0, 2);
          ctx.lineTo(18, -12);
          ctx.stroke();
          oval(ctx, 0, 1, 5, 5, "#9f271f");
        } else {
          ctx.fillStyle = "#7e6240";
          for (let k = 0; k < 5; k++) ctx.fillRect(-13, -6 + 6 * k, 26, 1);
        }
        ctx.restore();
        ctx.save();
        ctx.translate(handX, handY);
        ctx.scale(-0.33, 0.33);
        mitt(ctx, 0, 0, 0.2, false);
        ctx.restore();
      }
      if (scene === "star" || scene === "prize") {
        ctx.save();
        ctx.translate(781, 316);
        glow(ctx, 0, 0, 26, "#fdb9439a");
        ctx.fillStyle = "#ffdb7b";
        ctx.beginPath();
        for (let j = 0; j < 10; j++) {
          const r = j % 2 ? 7 : 15;
          ctx.lineTo(
            Math.sin((j * Math.PI) / 5) * r,
            -Math.cos((j * Math.PI) / 5) * r,
          );
        }
        ctx.fill();
        ctx.restore();
      }
      if (scene === "magic" && !reduced)
        for (let j = 0; j < 24; j++) {
          ctx.fillStyle = j % 2 ? "#ffec9c" : "#f16138";
          ctx.fillRect(
            593 + ((j * 79) % 362),
            245 + ((j * 17 + t * 66) % 216),
            3,
            5,
          );
        }
    }
    if (night) {
      ctx.fillStyle = "#14244484";
      ctx.fillRect(0, 0, 1250, 500);
      glow(ctx, desk ? 205 : 792, desk ? 131 : 378, 143, "#ffb14f5d");
    }
  }
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const edge = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    width * 0.2,
    width * 0.5,
    height * 0.48,
    Math.hypot(width, height) * 0.58,
  );
  edge.addColorStop(0, "#17242b00");
  edge.addColorStop(1, "#0a111981");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, width, height);
  if (!reduced) {
    ctx.fillStyle =
      "rgba(2,7,14," + Math.max(0, 0.78 - Math.min(p, 1 - p) * 13) + ")";
    ctx.fillRect(0, 0, width, height);
  }
  const caption = $("caption");
  caption.hidden = state !== "film";
  const label = tr(titleRO, titleEN);
  if (caption.dataset.scene !== label) caption.dataset.scene = label;
  setText(caption, tr(ro, eng));
}

function dayLevelLabel(level) {
  return tr(
    ...[
      ["Ușor", "Easy"],
      ["Mediu", "Normal"],
      ["Dificil", "Hard"],
    ][level],
  );
}
function dayRecordLabel(level, minutes) {
  return dayLevelLabel(level) + " · " + minutes + " min";
}
function dayResultLines(r) {
  return [
    "Home for Christmas",
    dayRecordLabel(r.level, r.minutes),
    tr(...shiftEndings[r.ending]),
    tr("Scor ", "Score ") +
      r.score +
      "   ·   " +
      tr("Plecare ", "Left at ") +
      r.time,
    tr("Sarcini ", "Tasks ") +
      r.tasks +
      "/4   ·   " +
      tr("Vânzări ", "Sales ") +
      r.sales,
    tr("Reclamații ", "Complaints ") +
      r.complaints +
      "   ·   " +
      tr("Reputație ", "Reputation ") +
      r.reputation.toFixed(1) +
      " ★",
    r.bonus
      ? tr("Am primit prima de Crăciun!", "I got the Christmas bonus!")
      : tr(...dayEpilogues[r.ending][1].slice(1)),
  ];
}
function dayRecords(result = null) {
  // If called directly by an event handler, the event is not a game result.
  const r = result?.mode === "day" ? result : null;
  if ($("dayLedger")?.open) return;
  const dialog = document.createElement("dialog");
  dialog.id = "dayLedger";
  dialog.setAttribute("aria-labelledby", "ledgerHeading");
  const add = (parent, tag, text = "", className = "") => {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    parent.append(el);
    return el;
  };
  const page = add(dialog, "div", "", "ledgerPage");
  add(
    page,
    "p",
    r
      ? tr("24 DEC", "DEC 24") + "  ·  " + dayRecordLabel(r.level, r.minutes)
      : "Home for Christmas",
    "ledgerDate",
  );
  add(
    page,
    "h2",
    r
      ? tr(...shiftEndings[r.ending])
      : tr("Recorduri personale", "Personal records"),
  ).id = "ledgerHeading";
  if (r) {
    const status = add(
      page,
      "p",
      tr("Plecare la ", "Clock out at ") + r.time,
      "ledgerStatus",
    );
    if (r.bonus)
      add(status, "strong", tr("★ Primă de Crăciun", "★ Christmas bonus"));
    else add(status, "span", tr("Fără primă de Crăciun", "No Christmas bonus"));
    const reasons = add(page, "ul", "", "ledgerReasons");
    if (r.win)
      add(
        reasons,
        "li",
        tr(
          "La 12:55 toate sarcinile erau gata, magazinul era gol și ai trecut controlul.",
          "At 12:55 all jobs were done, the shop was empty and you passed inspection.",
        ),
      );
    for (const pair of r.reasons) add(reasons, "li", tr(...pair));
    const grid = add(page, "dl", "", "ledgerGrid");
    for (const [label, value] of [
      [tr("Sarcini", "Tasks"), r.tasks + "/4"],
      [tr("Vânzări", "Sales"), r.sales],
      [tr("Reputație", "Reputation"), r.reputation.toFixed(1) + " ★"],
      [tr("Reclamații", "Complaints"), r.complaints],
      [tr("Avertismente", "Warnings"), r.warnings],
      [tr("Suspiciune", "Suspicion"), r.sus + "%"],
      [tr("Diversiuni", "Diversions"), r.diversions],
      [tr("Scor", "Score"), r.score],
      [
        r.highScore ? tr("Record nou", "New best") : tr("Record", "Best"),
        r.best,
      ],
    ]) {
      const cell = add(grid, "div");
      add(cell, "dt", label);
      add(cell, "dd", String(value));
    }
  } else {
    const rows = Object.entries(dayBook.best).sort(([a], [b]) =>
      a.localeCompare(b, "en", { numeric: true }),
    );
    if (!rows.length)
      add(
        page,
        "p",
        tr(
          "Termină o tură de Ajun ca să apară primul record.",
          "Complete a Christmas Eve shift to set your first record.",
        ),
      );
    for (const [key, value] of rows) {
      const [level, minutes] = key.split("-").map(Number);
      add(
        add(page, "p", dayRecordLabel(level, minutes), "ledgerStatus"),
        "strong",
        String(value),
      );
    }
  }
  const found = add(page, "details", "", "ledgerFound");
  add(
    found,
    "summary",
    tr("Finaluri descoperite", "Endings discovered") +
      " · " +
      dayBook.endings.length +
      "/7",
  );
  found.open = !r;
  const list = add(found, "ol");
  shiftEndings.forEach((name, i) =>
    add(
      list,
      "li",
      dayBook.endings.includes(i)
        ? tr(...name)
        : tr("Încă nedescoperit", "Not yet discovered"),
      dayBook.endings.includes(i) ? "" : "locked",
    ),
  );
  if (!bookSaved)
    add(
      page,
      "p",
      tr(
        "Browserul nu a putut salva recordurile pe acest dispozitiv.",
        "The browser could not save records on this device.",
      ),
    );
  const buttons = add(dialog, "div", "", "ledgerFoot");
  const exit = (replay = false) => {
    dialog.close();
    if (r) {
      state = "paused";
      leaveShift();
      if (replay) {
        $("mode").value = "day";
        // Continue may have restored a different shift from the current menu.
        $("difficulty").value = String(r.level);
        $("minutes").value = String(r.minutes);
        start(true);
      }
    }
  };
  if (r) {
    add(
      buttons,
      "button",
      tr("Joacă din nou", "Play again"),
      "ledgerPlay",
    ).onclick = () => exit(true);
    add(buttons, "button", tr("Partajează", "Share")).onclick = () =>
      $("results").click();
  }
  add(
    buttons,
    "button",
    r ? tr("Meniu", "Menu") : tr("Închide", "Close"),
  ).onclick = () => exit();
  dialog.oncancel = (e) => {
    e.preventDefault();
    exit();
  };
  dialog.onclose = () => dialog.remove();
  dialog.onkeydown = (e) => e.stopPropagation();
  document.body.append(dialog);
  dialog.showModal();
  page.scrollTop = 0;
}

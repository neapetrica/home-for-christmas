// The same indices as zones. These are the employee's private thoughts.
const thoughts = [
  [
    "Dacă anunț că ultimul autobuz pleacă în cinci minute, oare câți își amintesc că au venit pe jos?",
    "If I announce the last bus leaves in five minutes, who’ll remember they walked here?",
  ],
  [
    "Scrie «silențioasă» pe cutie. Hai să vedem dacă bormașina asta se aude peste colinde.",
    "The box says ‘quiet’. Let’s see if this drill can drown out the carols.",
  ],
  [
    "Număr banii, scot raportul și închid sertarul. Poate prind și eu tramvaiul de 17:20.",
    "Count the cash, print the report, shut the drawer. I might just catch the 17:20 tram.",
  ],
  [
    "Dacă număr cutiile acum, scap de ultima foaie de inventar înainte să vină șeful.",
    "If I count these boxes now, I can finish the stock sheet before the boss gets here.",
  ],
  [
    "Mai e o ceașcă pe fundul ibricului. După asta poate reușesc să țin amândoi ochii deschiși.",
    "One cup left in the pot. Maybe I can keep both eyes open after this.",
  ],
  [
    "Aș putea suna de la sediu. Șeful nu lasă niciodată telefonul să sune de două ori.",
    "I could call from head office. The boss never lets that phone ring twice.",
  ],
  [
    "Pun cutiile mari jos și etichetele la vedere. Măcar un raft să arate bine când trece șeful.",
    "Big boxes down low, labels facing out. At least one shelf will look good when the boss walks by.",
  ],
  [
    "Cred că bomboanele astea sunt expirate. Dacă mai iau un pumn, iar fug la WC. Ultima dată a mirosit în tot magazinul și n-a mai rămas niciun client.",
    "I think this candy’s gone off. Another handful and I’ll be running upstairs to the restroom. Last time the whole shop smelled so bad everyone left.",
  ],
  [
    "Nu mai rezist. Sper că au reparat ventilatorul. Și că de data asta se închide ușa…",
    "I can’t hold it. I hope they fixed the fan. And that the door actually shuts this time…",
  ],
  [
    "Aer rece și zăpadă numai bună de bulgări. Pun pariu că nimeresc cinci ținte înainte să mă cheme înapoi.",
    "Fresh air and perfect snow. Bet I can hit five targets before they call me back.",
  ],
  [
    "Telecomanda asta pornește și calculatorul de la casă. Mai ales când are actualizări de făcut.",
    "This remote wakes up the till computer. Especially when it’s due for an update.",
  ],
  [
    "Cutia zice «A se deschide la petrecere». N-a scris nimeni la care petrecere.",
    "The box says ‘Open at the party’. It doesn’t say which party.",
  ],
  [
    "O felie de cozonac în buzunar. Dacă o împart cu ceilalți, poate facem o pauză împreună.",
    "Cake for later. If I share it, maybe we can all take a break.",
  ],
  [
    "Microfonul e încă legat la toate boxele. Inclusiv la cea ascunsă în brad.",
    "This mic is still wired to every speaker. Even the one in the tree.",
  ],
  [
    "Bateria asta pare bună. Parcă robotul și Moșul folosesc același model.",
    "Still some charge in this battery. I think it fits both the robot and Santa.",
  ],
  [
    "Dacă apăs «Instalează acum», poate termină până la Paște. Noroc că n-am nimic de cumpărat.",
    "If I press ‘Install now’, it might be done by Easter. Good thing I’m not buying anything.",
  ],
  [
    "A câta oară e colindul ăsta azi? Dacă mai apăs o dată pe repetare, aflăm cine știe toate versurile.",
    "How many times have we heard this today? One more repeat and we’ll see who knows every word.",
  ],
  [
    "Cu o baterie bună, Moșul dansează până îi sar ghetele. Anul trecut una a aterizat în vitrină.",
    "With a good battery, Santa dances his boots off. Last year one landed in the window.",
  ],
  [
    "Pot să număr și șuruburile. Unul câte unul. Cei care așteaptă o ofertă au timp, nu?",
    "I could count the screws too. One at a time. Anyone waiting for a quote has time, right?",
  ],
  [
    "Robotul de probă încă are modul «urmărește clientul». Cine i-o fi scos bateria?",
    "The demo robot is still set to follow shoppers. Who took its battery out?",
  ],
  [
    "Dacă pun eticheta invers, 69 devine 96. Oare cine observă primul?",
    "Turn the price tag upside down and 69 becomes 96. Who’ll notice first?",
  ],
  [
    "Dacă șoptesc în microfon, o să pară că bradul le cere puțină liniște.",
    "If I whisper into the mic, it’ll sound like the tree is asking for some peace and quiet.",
  ],
  [
    "Oare cât de departe aruncă suflanta o mână de confetti? Mai bine închid gura.",
    "How far can a leaf blower launch a handful of confetti? Better keep my mouth shut.",
  ],
  [
    "O ședință urgentă despre ședințele prea lungi. Șeful sigur are ceva de spus.",
    "An urgent meeting about long meetings. The boss will have plenty to say.",
  ],
  [
    "Scot cozonacul. Cine prinde felia cu cea mai multă nucă îmi ține locul cinci minute.",
    "Time for cake. Whoever gets the most walnuts can cover for me for five minutes.",
  ],
  [
    "Dacă pornesc microfonul de afară, corul de la intrare o să se audă până în depozit.",
    "Switch on the outside mic and they’ll hear the choir all the way in the stockroom.",
  ],
  [
    "Butonul de asistență merge și din birou. Să vedem cât îi ia șefului să găsească un client invizibil.",
    "The help bell works from the office too. How long will it take the boss to find an invisible customer?",
  ],
  [
    "Trei năzdrăvănii la rând și se aprinde butonul roșu. Oare chiar pornește toate decorațiunile deodată?",
    "Three different tricks and the red button lights up. Does it really start every decoration at once?",
  ],
];
const symbols = [
  "M3 10H8L20 4V20L8 14H3ZM7 14L9 21H13L11 16",
  "M2 5H14V13H8V20H4L5 13H2ZM14 7H18V11H14M18 9H23",
  "M3 15H21V21H3ZM5 15L7 9H17L19 15M9 9V3H16V6H9M10 18H14",
  "M3 7L12 3L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22M8 5L16 10V14",
  "M3 9H17V13Q17 19 10 19T3 13ZM17 10H20Q24 14 17 15M2 22H19M7 6L6 3M12 6L11 3",
  "M4 3H8L10 8L7 10Q9 15 14 17L16 14L21 16V20Q19 23 12 19Q3 14 3 6Z",
  "M3 3V22M21 3V22M3 11H21M3 20H21M6 11V5H12V11M10 20V14H18V20",
  "M7 12A5 5 0 1 1 17 12A5 5 0 1 1 7 12M7 12L2 8V16ZM17 12L22 8V16ZM10 16L14 8",
  "M3 3H10V12H3ZM3 12H21Q21 19 12 19H9Q4 19 3 12M10 19L8 22H17L15 19",
  "M12 2V22M3 7L21 17M3 17L21 7M9 4L12 7L15 4M9 20L12 17L15 20",
  "M7 2H17V22H7ZM10 6H14M10 11H11M14 11H15M10 15H11M14 15H15",
  "M3 21L7 8L16 17ZM10 9L14 4M16 12L21 9M6 4L5 2M18 5L20 3M20 17L22 18",
  "M3 11Q12 1 20 7L22 18Q13 14 4 21ZM6 13L9 12M13 10L16 9",
  "M9 5Q12 0 15 5V12Q12 17 9 12ZM5 10Q5 18 12 18T19 10M12 18V22M8 22H16",
  "M3 7H19V17H3ZM20 10H22V14H20M8 12H14M11 9V15",
  "M3 4H21V17H3ZM12 17V21M8 21H16M15 8L11 12L9 10",
  "M8 17V6L20 3V14M8 17A3 3 0 1 1 7 15M20 14A3 3 0 1 1 19 12",
  "M4 12L9 3Q15 1 20 8L15 6L18 12ZM4 12V15H19V12M6 15Q12 28 18 15",
  "M3 8Q7 1 12 12T21 12Q18 3 12 12T3 8Z",
  "M4 7H20V20H4ZM12 7V3M10 3H14M8 12H9M15 12H16M9 16H15M2 11V16M22 11V16",
  "M3 3H12L22 13L13 22L3 12ZM7 7H8M13 10Q18 10 14 14M13 17H13.1",
  "M12 2L5 11H8L3 18H21L16 11H19ZM12 18V22",
  "M3 21L7 8L16 17ZM10 9L14 4M16 12L21 9M6 4L5 2M18 5L20 3M20 17L22 18",
  "M3 17H21L19 14V9Q12 -2 5 9V14ZM10 20Q12 23 14 20",
  "M3 11Q12 1 20 7L22 18Q13 14 4 21ZM6 13L9 12M13 10L16 9",
  "M8 17V6L20 3V14M8 17A3 3 0 1 1 7 15M20 14A3 3 0 1 1 19 12",
  "M4 21V10A8 8 0 0 1 20 10V21L16 18L12 21L8 18ZM9 10V12M15 10V12",
  "M12 2L15 9H22L17 14L19 22L12 17L5 22L7 14L2 9H9Z",
];
const choice = $("choice"),
  wheel = $("wheel");
const glyph = (i) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  symbols[i] +
  '"/></svg>';
const closing = [6, 2, 3];
function nearby() {
  return zones
    .map((z, i) => i)
    .filter(
      (i) =>
        near(zones[i]) &&
        !g.tasks.has(i) &&
        !(i === 7 && (g.candy || g.usedWC)) &&
        !(i === 8 && g.usedWC) &&
        !(i === 27 && g.secret) &&
        !(i >= lootStart && i < prankStart && g.inv.has(zones[i].key)),
    );
}
function need(i) {
  const p = pranks[i - prankStart];
  if (g.cd[i] > g.t)
    return [tr("Mai aștept ", "Wait ") + Math.ceil(g.cd[i] - g.t) + " s"];
  if (i === 8 && !g.candy)
    return [tr("Bomboanele sunt la casă.", "The candy is by the till."), 7];
  if (p?.[4] && !g.inv.has(p[4])) {
    const k = loot.findIndex((a) => a.key === p[4]);
    return [tr("Îmi lipsește un obiect", "I need an item"), lootStart + k];
  }
  if (i === 27 && g.chain.length < 3)
    return [
      tr("Idei diferite în 25 s", "Different tricks in 25 s") +
        " · " +
        g.chain.length +
        "/3",
    ];
  if (g.energy < (p ? 6 : [0, 1, 5].includes(i) ? 8 : 0))
    return [tr("Îmi prinde bine o cafea.", "I could use a coffee."), 4];
  return [];
}
function guide() {
  const here = nearby();
  const goal = g.candy
    ? 8
    : g.energy < 8
      ? 4
      : closing.find((i) => !g.tasks.has(i));
  const route = g.pending?.action ?? g.action;
  const returning = g.resumeIdea != null && !need(g.resumeIdea).length;
  const hint = route ?? (returning ? g.resumeIdea : goal);
  const hereButton = $("here"),
    next = $("next");
  hereButton.disabled = !here.length;
  setText(
    hereButton,
    here.length
      ? tr("Alege aici", "Choose here") + " · " + here.length
      : tr("Nimic aici", "Nothing here"),
  );
  next.disabled = hint == null;
  const prefix =
    route != null
      ? tr("Pe drum", "Walking")
      : hint == null
        ? tr("Tură", "Shift")
        : here.includes(hint)
          ? tr("Acum", "Now")
          : tr("Mergi la", "Go to");
  setText(
    $("guideLabel"),
    prefix +
      (hint == null
        ? ""
        : "  ·  " +
          (zones[hint].f
            ? tr("Etaj", "Upstairs")
            : tr("Parter", "Ground floor"))),
  );
  setText(
    $("guideTitle"),
    hint != null
      ? zoneName(zones[hint])
      : noDeadline()
        ? tr("Explorează magazinul", "Explore the store")
        : g.clients.length
          ? tr("Mai sunt clienți în magazin", "Shoppers still inside")
          : tr("Plecare de la 17:20", "Leave from 17:20"),
  );
  next.onclick = () => {
    if (hint != null) visit(hint);
  };
}
function visit(i) {
  if (state !== "play" || g.snow) return;
  const z = zones[i];
  if (near(z)) openChoices(i);
  else {
    walkTo(z.f, z.x, i);
    c.scrollIntoView({ block: "nearest" });
  }
}
$("here").onclick = () => openChoices();
let selected,
  choices = [];
function choose(i) {
  selected = i;
  for (const b of wheel.querySelectorAll("button")) {
    const on = +b.value === i;
    b.setAttribute("aria-pressed", String(on));
    b.tabIndex = on ? 0 : -1;
  }
  $("medallion").innerHTML = glyph(i);
  setText($("idea"), zoneName(zones[i]));
  setText($("thought"), tr(...thoughts[i]));
  const [reason, fetch] = need(i);
  setText($("requirement"), reason || "");
  $("requirement").hidden = !reason;
  $("commitChoice").disabled = !!reason && fetch == null;
  setText(
    $("commitChoice"),
    fetch != null
      ? tr("Mergi la ", "Go to ") + zoneName(zones[fetch])
      : reason
        ? tr("Indisponibil", "Unavailable")
        : closing.includes(i)
          ? tr("Rezolvă", "Do it")
          : i >= lootStart && i < prankStart
            ? tr("Ia obiectul", "Pick up")
            : tr("Încearcă", "Try it"),
  );
}
function openChoices(preferred) {
  if (state !== "play" || g.snow || choice.open || film) return;
  choices = nearby();
  if (!choices.length) return;
  resetInput();
  g.action = null;
  g.pending = null;
  g.target = g.x;
  g.moving = false;
  const list = choices;
  const start = list.includes(preferred)
    ? preferred
    : (list.find((i) => closing.includes(i)) ??
      list.find((i) => !need(i).length) ??
      list[0]);
  wheel.querySelectorAll("button").forEach((b) => b.remove());
  list.forEach((i, k) => {
    const b = document.createElement("button");
    b.value = i;
    b.type = "button";
    b.id = "a" + i;
    b.title = zoneName(zones[i]);
    b.setAttribute(
      "aria-label",
      b.title + (need(i).length ? tr(", indisponibil", ", unavailable") : ""),
    );
    const [x, y] = sectorClip(b, k, list.length);
    b.innerHTML =
      '<span style="left:' +
      x +
      "%;top:" +
      y +
      '%">' +
      glyph(i) +
      (need(i).length ? "<small>•</small>" : "") +
      "</span>";
    b.onclick = () => {
      choose(i);
      b.focus({ preventScroll: true });
    };
    wheel.append(b);
  });
  setText($("decisionLabel"), tr("Ce fac aici?", "What now?"));
  setText($("dismiss"), tr("Lasă pe altădată", "Maybe later"));
  setText(
    $("wheelHint"),
    tr("Alege un simbol · Timp ×0,1", "Select an icon · Time ×0.1"),
  );
  choose(start);
  draw();
  choice.showModal();
  choice.scrollTop = 0;
  $("a" + start).focus({ preventScroll: true });
}
function dismissChoice() {
  choice.close();
  last = 0;
  resetInput();
  sceneFocus();
}
$("dismiss").onclick = () => (isDay() ? dismissDay() : dismissChoice());
choice.oncancel = (e) => {
  e.preventDefault();
  if (isDay()) dismissDay();
  else dismissChoice();
};
choice.onclick = (e) => {
  if (e.target === choice) isDay() ? dismissDay() : dismissChoice();
};
$("commitChoice").onclick = () => {
  if (isDay()) return submitDay();
  const [reason, fetch] = need(selected);
  if (reason && fetch == null) return;
  dismissChoice();
  if (fetch != null) {
    g.resumeIdea = selected;
    visit(fetch);
  } else if (nearby().includes(selected)) {
    if (g.resumeIdea === selected) g.resumeIdea = null;
    act(selected);
    if (state === "play") {
      renderUI();
      draw();
    }
  }
};
choice.onkeydown = (e) => {
  e.stopPropagation();
  if (isDay()) return wheelDayKey(e);
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
    e.preventDefault();
    const dir = ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1;
    choose(
      choices[
        (choices.indexOf(selected) + dir + choices.length) % choices.length
      ],
    );
    $("a" + selected).focus({ preventScroll: true });
  } else if (!e.repeat && e.key === "Enter" && wheel.contains(e.target)) {
    e.preventDefault();
    $("commitChoice").click();
  }
};
function pin(i, f, x, y) {
  if (
    x < camera.x + 15 ||
    x > camera.x + camera.w - 15 ||
    y < camera.y + 14 ||
    y > camera.y + camera.h - 14
  )
    return;
  const current = g.f === f && near(zones[i]) && !g.tasks.has(i),
    done = g.tasks.has(i);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = current ? "#ffe1a3" : "#132936f5";
  ctx.strokeStyle = done ? "#81ebbc" : "#e7bb78";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = current ? "#362215" : done ? "#81ebbc" : "#fff0d6";
  ctx.lineWidth = 2;
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.translate(-10, -10);
  ctx.scale(20 / 24, 20 / 24);
  ctx.stroke(new Path2D(done ? "M4 13L10 19L21 5" : symbols[i]));
  ctx.restore();
  targets.push({ x, y, w: 34, action: i, f });
}

function sectorClip(b, k, count) {
  const step = (2 * Math.PI) / count;
  const point = (a, r) => [50 + Math.sin(a) * r, 50 - Math.cos(a) * r];

  const angle = k * step,
    points = [];
  for (const radius of [49, 27]) {
    for (let j = 0; j <= 54; j++) {
      const a =
        angle + (radius === 49 ? 1 : -1) * (step - 0.027) * (j / 54 - 0.5);
      points.push(
        point(a, radius)
          .map((x) => x + "%")
          .join(" "),
      );
    }
  }
  b.style.clipPath = "polygon(" + points.join(",") + ")";
  return point(angle, 38);
}

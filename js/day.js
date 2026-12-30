// One clock for the whole Christmas Eve shift. Every deadline is a simulation
// timestamp, so a save needs no wall-clock correction, timer handles or callbacks.
const dayBalance = {
  presets: [5, 8, 12, 15],
  maxComplaints: 2,
  maxWarnings: 1,
  maxSuspicion: 60,
  bonusSuspicion: 25,
  arrivals: [6, 10, 14],
  advisedShare: [0.46, 0.53, 0.56],
  capacity: [2, 4, 5],
  patrol: [48, 59, 68],
  vision: [132, 165, 208],
  loadScale: [0.72, 1, 1.22],
  patienceScale: [1.18, 1, 0.84],
  lastArrival: 78,
  sceneDelay: [16, 33, 40, 47, 22, 4, 28],
  risk: [7, 12, 10, 12, 9, 6, 8],
  jobSeconds: {
    load: 3,
    stock: 3,
    mail: 3.5,
    guide: 1.8,
    advise: 2.5,
    hand: 1.6,
    help: 2,
    prepare: 1,
    check: 1,
    assist: 1,
    phone: 2,
    news: 2.5,
    draft: 2,
    print: 2,
    distribute: 1.2,
    lights: 0.8,
    snow: 1,
    candy: 1,
    wc: 2.2,
    refuse: 1,
    talk: 1,
    inspect: 1,
    hint: 0.6,
  },
};
const dayLocations = {
  warehouse: [225, 0, "Depozit", "Warehouse"],
  shelf: [420, 0, "Raft de scule", "Tool shelf"],
  flyers: [570, 0, "Stand de oferte", "Offer stand"],
  till: [840, 0, "Casa de marcat", "Register"],
  candy: [940, 0, "Borcanul de bomboane", "Candy jar"],
  break: [1130, 0, "În zăpadă", "Snowbank"],
  pc: [220, 1, "Calculator", "Computer"],
  printer: [395, 1, "Imprimantă", "Printer"],
  phone: [540, 1, "Telefon", "Telephone"],
  lights: [845, 1, "Întrerupător", "Light switch"],
  wc: [1130, 1, "WC", "Restroom"],
};
const dayPlaces = Object.keys(dayLocations);
const dayProfiles = [
  // patience, walking speed, chance to buy independently, complain and believe a diversion
  ["Grăbit", "Impatient", 39, 62, 0.32, 0.5, 0.92],
  ["Nehotărât", "Undecided", 68, 39, 0.2, 0.24, 0.8],
  ["Pretențios", "Demanding", 47, 50, 0.46, 0.74, 0.54],
  ["Fidel", "Regular", 74, 45, 0.8, 0.13, 0.38],
  ["Curios", "Curious", 64, 41, 0.37, 0.19, 0.63],
  ["Pe ultima sută", "Last minute", 36, 70, 0.7, 0.4, 0.86],
];
const dayRequests = [
  {
    otherQuestion: [
      "Prind o consolă în beton. Ce unealtă să iau?",
      "I need to anchor a bracket in concrete. Which tool?",
    ],
    otherMail: [
      "«Trebuie să găuresc un stâlp de beton. Cu ce încep?»",
      "“I have to drill into a concrete post. What should I use?”",
    ],
    question: [
      "Peretele e din beton. Cum prind raftul?",
      "How do I put up a shelf on concrete?",
    ],
    area: ["La burghie", "Drill aisle"],
    product: ["Rotopercutor", "Hammer drill"],
    x: 402,
    mail: [
      "«Dau o gaură în beton. Ce sculă să-i cer Moșului?»",
      "“A hole in concrete. What should Santa bring?”",
    ],
  },
  {
    otherQuestion: [
      "Vreau să tai o creangă din brad. Cu ce?",
      "I need to cut a branch off my tree. What should I use?",
    ],
    otherMail: [
      "«Vreau să tai lemne subțiri pentru șemineu. Ce-mi recomandați?»",
      "“How can I cut kindling for the fireplace?”",
    ],
    question: [
      "Am o scândură prea lungă. Cu ce o scurtez?",
      "My plank’s too long. How can I shorten it?",
    ],
    area: ["La fierăstraie", "Saw aisle"],
    product: ["Fierăstrău", "Hand saw"],
    x: 322,
    mail: [
      "«Am o poliță prea lungă pentru nișă. Ce să folosesc?»",
      "“My shelf’s wider than the alcove. What should I use?”",
    ],
  },
  {
    otherQuestion: [
      "Câți metri de ghirlandă îmi trebuie la balcon? Cum măsor?",
      "How do I measure the balcony for a garland?",
    ],
    otherMail: [
      "«Vreau să măsor fereastra pentru instalația de Crăciun.»",
      "“I need to measure my window for Christmas lights.”",
    ],
    question: [
      "Oare îmi încape bradul în hol?",
      "Will the tree fit in my hallway?",
    ],
    area: ["La măsurători", "Measuring aisle"],
    product: ["Ruletă", "Tape measure"],
    x: 505,
    mail: [
      "«Vreau să măsor ușa înainte să aduc bradul.»",
      "“I need to measure the door before bringing the tree in.”",
    ],
  },
];
function shopperQuestion(n) {
  const request = dayRequests[n.need];
  return n.alternate ? request.otherQuestion : request.question;
}
function dayRandom() {
  const d = g.day;
  d.seed = (Math.imul(1664525, d.seed) + 1013904223) >>> 0;
  return d.seed / 4294967296;
}
function initDay(minutes, seed = Date.now()) {
  const m = dayBalance.presets.includes(+minutes) ? +minutes : 8;
  const scale = (m / 8) ** 0.72 * dayBalance.loadScale[g.level];
  // Tie assisted sales to expected footfall. A player can miss several
  // shoppers without losing, and longer shifts still need attention late on.
  const volume = Math.max(4, Math.round(dayBalance.arrivals[g.level] * m / 8));
  const assisted = Math.min(volume - 2, Math.round(volume * dayBalance.advisedShare[g.level]));
  const jobs = Math.max(1, Math.round(3 * scale));
  const required = [jobs, jobs, Math.max(1, assisted - 1), assisted];
  g.t =
    g.sus =
    g.sales =
    g.score =
    g.arrivals =
    g.orders =
    g.stink =
    g.distraction =
      0;
  g.candy = g.hidden = g.moving = false;
  g.tasks = new Set();
  g.clients = [];
  g.manager = { x: 850, f: 1, d: -1, mode: "busy", until: 12 };
  g.cashier = { x: 889, f: 0, d: -1, mode: "idle", restUntil: 0, helpUntil: 0 };
  g.day = {
    minutes: m,
    duration: m * 60,
    lastVisit: false,
    seed: seed >>> 0,
    required,
    progress: [0, 0, 0, 0],
    warnings: 0,
    complaints: 0,
    positive: 0,
    negative: 0,
    reputation: 5,
    satisfaction: 100,
    assisted: 0,
    uses: Array(7).fill(0),
    cooldowns: Array(7).fill(0),
    diversions: 0,
    box: false,
    flyers: 0,
    draft: false,
    lightsUntil: 0,
    snowUntil: 0,
    snowAt: -99,
    helpUntil: 0,
    quietUntil: 0,
    printerUntil: 0,
    prepared: 0,
    worker: { x: 175, f: 0, d: 1, mode: "stock", until: 5, task: null },
    mail: 0,
    job: null,
    result: null,
    incident: null,
    effect: null,
    focus: null,
    volume,
    spacing: (m * 60 - dayBalance.lastArrival) / (volume - 1),
    eventAt: Math.max(12, m * 3.3),
    nextArrival: 0,
  };
  const d = g.day;
  d.mail = Math.floor(dayRandom() * 3);
  d.startProfile = Math.floor(dayRandom() * 6);
  dayArrival();
  // The customer in the briefing is already through the entrance.
  if (g.clients[0]) Object.assign(g.clients[0],{x:984,inside:true});
  d.nextArrival = d.spacing * (0.56 + 0.42 * dayRandom());
}
function dayClock() {
  const minutes = 720 + Math.min(55, Math.floor(55 * g.t / g.day.duration));
  return (
    String(Math.floor(minutes / 60)).padStart(2, "0") +
    ":" +
    String(minutes % 60).padStart(2, "0")
  );
}
function dayInside() {
  return g.clients.filter((n) => n.inside).length;
}
function dayCustomer(target) {
  if (typeof target !== "string" || !target.startsWith("customer:"))
    return null;
  return (
    g.clients.find(
      (n) =>
        "customer:" + n.ticket === target &&
        !n.leaving &&
        n.inside &&
        !["pay", "queue", "complain"].includes(n.mode),
    ) || null
  );
}
function dayTarget(target) {
  if (Object.hasOwn(dayLocations, target)) {
    const [x, f, ro, en] = dayLocations[target];
    return { x, f, name: tr(ro, en) };
  }
  const actor =
    target === "manager"
      ? g.manager
      : target === "worker"
        ? g.day.worker
        : target === "cashier"
          ? g.cashier
          : null;
  if (actor)
    return {
      x: actor.x,
      f: actor.f,
      name:
        target === "manager"
          ? tr("Șeful", "Manager")
          : target === "worker"
            ? tr("Colegul de la depozit", "Stock clerk")
            : tr("Casierița", "Cashier"),
    };
  const n = dayCustomer(target);
  return n
    ? {
        x: n.x,
        f: 0,
        name: tr("Client", "Shopper") + " · " + tr(...dayProfiles[n.profile]),
      }
    : null;
}
function dayHint() {
  const d = g.day;
  if (g.clients.some(n => n.lastVisit && !n.guided && !n.advised && dayCustomer("customer:" + n.ticket)))
    return tr("Ultimul client așteaptă ajutor. Atinge-l, alege raionul și apoi recomandă-i o unealtă.",
      "The last shopper needs help. Tap them, choose the aisle, then recommend a tool.");
  if (g.candy)
    return tr(
      "WC-ul e sus, după biroul șefului…",
      "Restroom upstairs, past the boss’s desk…",
    );
  if (d.box)
    return tr(
      "Cutiile cu scule ar sta bine la raftul cu bormașini.",
      "These boxes belong on the shelf by the drills.",
    );
  if (d.draft)
    return tr(
      "Oare imprimanta de lângă birou mai are hârtie?",
      "Does the printer by the desk have any paper?",
    );
  if (d.flyers)
    return tr(
      "Standul de lângă brad are loc pentru pliante.",
      "There’s room for flyers on the stand by the tree.",
    );
  if (
    g.clients.some((n) => n.guided && !n.advised && !n.leaving && n.asking)
  )
    return tr(
      "Am găsit raionul. Clientul mai așteaptă să-i recomand o sculă.",
      "We found the aisle. The shopper still needs a recommendation.",
    );
  if (
    g.clients.some((n) => n.asking && !n.leaving) &&
    (!g.tasks.has(2) || !g.tasks.has(3))
  )
    return tr(
      "Cineva are o întrebare. Întâi un raion, apoi o recomandare.",
      "Someone has a question. First the aisle, then a recommendation.",
    );
  if (!g.tasks.has(0))
    return tr(
      "Mai sunt cutii pentru raft în depozit, jos în stânga.",
      "More boxes for the shelf in the downstairs stockroom on the left.",
    );
  if (!g.tasks.has(1))
    return tr(
      "Mesajele mă așteaptă la calculator, sus în stânga.",
      "My inbox is waiting upstairs on the left.",
    );
  if (!g.tasks.has(2) || !g.tasks.has(3))
    return tr(
      "Pot să ajut un client să găsească raionul și scula potrivită.",
      "I could show a shopper the right aisle and suggest a tool.",
    );
  if (dayInside())
    return tr(
      "O mână de ajutor la casă ar scurta coada.",
      "An extra pair of hands at the till would speed things up.",
    );
  return tr(
    "E liniște. La 12:55 închidem intrarea. La 13:00 numărăm clienții.",
    "It’s quiet. Doors close at 12:55. At 13:00 we count shoppers.",
  );
}
function evaluateDay() {
  const d = g.day,
    b = dayBalance,
    reasons = [];
  const caught = d.warnings > b.maxWarnings,
    bad = d.complaints > b.maxComplaints;
  if (d.warnings && !caught) reasons.push(["Un avertisment.", "One warning."]);
  if (caught)
    reasons.push(["Două avertismente sau mai multe.", "Two or more warnings."]);
  if (d.complaints && !bad) reasons.push(["Reclamații înregistrate.", "Complaints received."]);
  if (bad) reasons.push(["Prea multe reclamații.", "Too many complaints."]);
  if (!d.required.every((r, i) => d.progress[i] >= r))
    reasons.push(["Sarcinile sunt incomplete.", "Unfinished tasks."]);
  if (dayInside())
    reasons.push(["Mai sunt clienți în magazin.", "Customers still inside."]);
  if (g.sus >= b.bonusSuspicion && g.sus < b.maxSuspicion) reasons.push(["Pentru primă, suspiciunea trebuie să fie sub 25%.", "Bonus requires less than 25% suspicion."]);
  if (g.sus >= b.maxSuspicion)
    reasons.push([
      "Șeful are prea multe suspiciuni.",
      "The boss is too suspicious.",
    ]);
  // The promise is about the shop floor. Work and conduct determine the bonus.
  const win = dayInside() === 0;
  const bonus =
    win && !reasons.length &&
    !d.complaints &&
    !d.warnings &&
    g.sus < b.bonusSuspicion &&
    g.sales >= d.required[3];
  const ending = !win && caught
    ? 0
    : !win && bad
      ? 1
      : !win
        ? 2
        : bonus
          ? d.diversions
            ? 3
            : 4
          : d.diversions && !d.warnings
            ? 5
            : 6;
  return { ending, win, bonus, reasons };
}

// Context is rebuilt from the authoritative state, including during slow time.
function dayActions(target) {
  const d = g.day;
  if (!dayTarget(target)) return [];
  const n = dayCustomer(target),
    actions = [];
  const offer = (id, icon, label, thought, lock, k) => {
    const locked =
      lock ||
      (k != null && d.cooldowns[k] > g.t
        ? tr("Mai aștept puțin.", "I’ll wait a moment.")
        : null);
    actions.push({ id, label, icon, thought, ...(locked ? { locked } : {}) });
  };
  const done = tr("Am terminat deja.", "Already done.");
  const busy = tr("Mai durează puțin.", "Still busy.");
  const menu = (id, icon, label, thought, lock, k) =>
    offer(id, icon, tr(...label), tr(...thought), lock, k);
  const workerBusy = d.worker.mode === "rest" || d.worker.task;
  const canHand = g.clients.find(
    (a) => a.advised && !a.leaving && a.mode === "decide",
  );
  if (n) {
    const request = tr(...shopperQuestion(n));
    const area = !n.guided && !n.advised;
    if (!n.advised)
      dayRequests.forEach((v, i) =>
        offer(
          (area ? "guide:" : "advise:") + i,
          [1, 6, 3][i],
          tr(...(area ? v.area : v.product)),
          request +
            " " +
            (area
              ? tr("Îl conduc ", "I’ll show them ")
              : tr("Îi recomand ", "I’d suggest ")) +
            tr(...(area ? v.area : v.product)).toLowerCase() +
            "?",
        ),
      );
    if (n.advised)
      menu(
        "hand",
        2,
        ["La casă", "Checkout"],
        [
          "Îi țin loc la rând până se hotărăște.",
          "I’ll hold a place in line while they decide.",
        ],
      );
    menu(
      "refuse",
      25,
      ["Nu avem", "No stock"],
      [
        "Dacă spun că nu mai avem, poate încearcă peste drum…",
        "If I say we’re out, maybe they’ll try across the road…",
      ],
      null,
      5,
    );
    if (d.flyers)
      menu(
        "distribute",
        20,
        ["Un pliant", "Flyer"],
        [
          "La Șurubul Vesel e reducere chiar azi.",
          "Happy Screw has a sale today.",
        ],
        null,
        6,
      );
    offer("talk", 13, tr("Ascultă", "Listen"), request);
    return actions;
  }
  switch (target) {
    case "warehouse":
      menu(
        "load",
        3,
        ["Ia cutia", "Take box"],
        [
          "Pe etichetă e o bormașină. Raftul e la dreapta depozitului.",
          "The label shows a drill. That shelf is to the right of the stockroom.",
        ],
        d.box
          ? tr("Am deja o cutie.", "Already carrying a box.")
          : g.tasks.has(0)
            ? done
            : null,
      );
    // The stock clerk can prepare the next box while the player is away.
    case "worker":
      menu(
        "prepare",
        18,
        ["Pregătire", "Prepare"],
        [
          "Îl rog să pregătească o cutie cât mă ocup eu de altceva.",
          "He could pack a box while I do something else.",
        ],
        workerBusy ? busy : d.prepared || g.tasks.has(0) ? done : null,
      );
      menu(
        "check",
        15,
        ["Verifică", "Check"],
        [
          "Poate colegul știe câte cutii mai lipsesc.",
          "Maybe my colleague can check how many boxes are missing.",
        ],
        workerBusy ? busy : null,
      );
      break;
    case "shelf":
      menu(
        "stock",
        6,
        ["Pune la raft", "Stock"],
        [
          "Bormașinile jos, etichetele drept. Așa încape încă o cutie.",
          "Drills low, labels straight. Room for another box.",
        ],
        g.tasks.has(0)
          ? done
          : !d.box
            ? tr("Iau o cutie din depozit.", "I need a box from the warehouse.")
            : null,
      );
      menu(
        "check",
        15,
        ["Stoc", "Stock check"],
        [
          "O fi rămas vreo cutie prin depozit?",
          "Any boxes left in the stockroom?",
        ],
        workerBusy ? busy : null,
      );
      break;
    case "till":
    case "cashier":
      menu(
        "hand",
        2,
        ["Încasează", "Checkout"],
        [
          "Pot prelua eu un client care s-a hotărât deja.",
          "I could take over a customer who has made up their mind.",
        ],
        !canHand &&
          !g.clients.some((a) => a.mode === "queue" || a.mode === "pay")
          ? tr("Încă nu e nimeni la rând.", "No one in line yet.")
          : null,
      );
      menu(
        "help",
        23,
        ["Ajut la casă", "Help out"],
        [
          "Eu împachetez, ea încasează. Mai bine în doi.",
          "I’ll wrap, she’ll ring them up. Teamwork.",
        ],
        d.helpUntil > g.t ? busy : null,
      );
      menu(
        "assist",
        13,
        ["Cer ajutor", "Ask help"],
        [
          "Poate răspunde ea la câteva întrebări cât lucrez eu.",
          "Maybe she can answer questions while I work.",
        ],
        g.cashier.restUntil > g.t || g.cashier.helpUntil > g.t ? busy : null,
      );
      if (target === "cashier") break;
    case "candy":
      menu(
        "candy",
        7,
        ["Bomboane", "Candy"],
        [
          "Cred că sunt de Crăciunul trecut. Data trecută am fugit la WC și s-a simțit în tot magazinul…",
          "These might be from last Christmas. Last time I ran to the restroom, the whole shop knew…",
        ],
        g.candy ? tr("Mi-ajunge!", "That’s plenty!") : null,
        1,
      );
      break;
    case "wc":
      menu(
        "wc",
        8,
        ["Deschid ușa", "Open door"],
        [
          "Ventilatorul tot nu merge. Sper să nu rămână ușa deschisă…",
          "The fan’s still broken. Hope the door doesn’t stick open…",
        ],
        !g.candy
          ? tr(
              "Nu mă grăbesc. Bomboanele sunt la casă.",
              "No hurry. The candy is by the till.",
            )
          : null,
        1,
      );
      break;
    case "pc":
      if (!g.tasks.has(1))
        dayRequests.forEach((r, i) =>
          offer(
            "mail:" + i,
            [1, 6, 3][i],
            tr(...r.product),
            tr(...(d.progress[1] % 2 ? dayRequests[d.mail].otherMail : dayRequests[d.mail].mail)) +
              " " +
              tr("Răspund cu ", "Reply with ") +
              tr(...r.product).toLowerCase() +
              "?",
          ),
        );
      menu(
        "news",
        15,
        ["Buletin", "Newsletter"],
        [
          "Dacă scriu «Închis azi», poate lumea citește mesajul înainte să iasă din casă.",
          "What if I write ‘Closed today’? Someone might read it before setting off.",
        ],
        null,
        3,
      );
      menu(
        "draft",
        20,
        ["Compun", "Design"],
        [
          "Un pliant cu reduceri la Șurubul Vesel. Imprimanta e chiar aici.",
          "A flyer for Happy Screw’s sale. The printer’s right here.",
        ],
        d.draft || d.flyers ? done : null,
      );
      break;
    case "printer":
      menu(
        "print",
        15,
        ["Tipăresc", "Print"],
        [
          "Trag câteva exemplare. Ar merge pe standul de lângă brad.",
          "A few copies would look good by the tree.",
        ],
        d.printerUntil > g.t
          ? tr("Se încălzește imprimanta.", "Printer warming up.")
          : !d.draft
            ? tr(
                "Compun întâi un pliant pe calculator.",
                "Design a flyer on the computer first.",
              )
            : null,
      );
      break;
    case "flyers":
      menu(
        "distribute",
        20,
        ["Pliante", "Flyers"],
        [
          "Cine vine după oferte ar aprecia o hartă până la concurență.",
          "Bargain hunters might appreciate directions to our rival.",
        ],
        !d.flyers
          ? tr(
              "Am nevoie de pliante de la imprimantă.",
              "I need flyers from the printer.",
            )
          : null,
        6,
      );
      break;
    case "lights":
      menu(
        "lights",
        21,
        ["Sting lumina", "Lights off"],
        [
          "De afară, pe întuneric, parcă am închis deja…",
          "With the lights out it might look like we’ve closed…",
        ],
        null,
        4,
      );
      break;
    case "phone":
      menu(
        "phone",
        5,
        ["Mesaj vocal", "Voicemail"],
        [
          "Ce-ar fi să schimb mesajul în «Ne revedem după Crăciun»?",
          "How about a new greeting? ‘See you after Christmas!’",
        ],
        null,
        2,
      );
      break;
    case "break":
      menu(
        "snow",
        9,
        ["Bulgăre", "Snowball"],
        [
          "Dacă nimeresc creanga aia, cine stă dedesubt se face om de zăpadă.",
          "If I hit that branch, someone underneath might turn into a snowman.",
        ],
        null,
        0,
      );
      break;
    case "manager":
      menu(
        "inspect",
        18,
        ["Verificare", "Review"],
        [
          "Câte sarcini am terminat pentru primă?",
          "How many tasks have I finished for the bonus?",
        ],
      );
      break;
  }
  if (actions.length < 5)
    menu(
      "talk",
      13,
      ["Observă", "Look"],
      dayObservations[target] || [
        "Îmi iau o clipă să mă uit în jur.",
        "A moment to look around.",
      ],
    );
  offer("hint", 27, tr("O idee", "Hint"), dayHint());
  return actions;
}
const dayObservations = {
  warehouse: [
    "Eticheta de pe cutie trebuie să se potrivească cu raftul.",
    "Match the box label with the shelf.",
  ],
  worker: [
    "Când colegul pregătește cutia, eu doar o ridic.",
    "If my colleague packs the box, I only need to collect it.",
  ],
  cashier: [
    "Ea poate încasa singură. Recomandările le fac eu.",
    "She can ring up sales. I’ll advise the shoppers.",
  ],
  candy: [
    "Nu văd anul pe ambalaj. Poate e mai bine așa.",
    "Can’t read the year on the wrapper. Perhaps for the best.",
  ],
  break: [
    "Clopoțelul de la intrare se aude tocmai până aici.",
    "I can hear the doorbell from out here.",
  ],
  lights: [
    "Un întrerupător pentru toată sala. Curajos proiectant.",
    "One switch for the whole showroom. Bold design.",
  ],
  phone: [
    "Mesajele rămân înregistrate. Șeful le mai ascultă.",
    "Messages are recorded. The boss sometimes checks.",
  ],
  printer: [
    "Motorul ăsta se aude până în biroul șefului.",
    "The boss can hear this motor from the office.",
  ],
  wc: [
    "Bomboanele sunt jos, lângă casă. Aici e doar curent.",
    "The candy’s downstairs by the till. All we have here is a draught.",
  ],
};
function executeDay(target, id) {
  const d = g.day;
  if (state !== "play" || d.result || d.job || g.t >= d.duration) return false;
  const pos = dayTarget(target);
  if (!pos || pos.f !== g.f || Math.abs(pos.x - g.x) > 105) return false;
  const a = dayActions(target).find((a) => a.id === id);
  if (!a || a.locked) return false;
  const kind = id.split(":")[0];
  const seconds =
    kind === "load" && d.prepared ? 0.7 : dayBalance.jobSeconds[kind];
  d.job = { target, id, start: g.t, until: g.t + seconds };
  g.action = null;
  g.pending = null;
  g.moving = false;
  g.target = g.x;
  g.face = Math.sign(pos.x - g.x) || g.face;
  if (kind === "mail" || kind === "draft" || kind === "news") sfx("keyboard");
  if (kind === "print") sfx("printer");
  if (kind === "phone") sfx("phone");
  return true;
}
function dayCredit(i) {
  const d = g.day;
  if (d.progress[i] < d.required[i]) {
    d.progress[i]++;
    g.score += 100;
    if (d.progress[i] === d.required[i]) g.tasks.add(i);
  }
  g.sus = Math.max(0, g.sus - 3);
}
function dayComplete(job) {
  const d = g.day,
    n = dayCustomer(job.target),
    [kind, index] = job.id.split(":");
  if (!dayTarget(job.target)) {
    log("A plecat între timp.", "They’ve already left.");
    return;
  }
  switch (kind) {
    case "load":
      d.prepared = 0;
      d.box = true;
      sfx("pick");
      log("Cutie cu scule pentru raft.", "Tools for the shelf.");
      break;
    case "stock":
      d.box = false;
      dayCredit(0);
      sfx("task");
      log("Raftul arată mai bine.", "Looking neater already.");
      break;
    case "mail":
      if (+index !== d.mail) {
        log(
          "Nu asta mă întreba. Mai citesc o dată.",
          "Wrong tool. Better read that again.",
        );
        break;
      }
      dayCredit(1);
      d.mail = (d.mail + 1 + Math.floor(dayRandom() * 2)) % 3;
      sfx("task");
      log("Răspuns trimis.", "Reply sent.");
      break;
    case "check":
    case "prepare":
      d.worker.task = kind;
      d.worker.mode = "stock";
      d.worker.until = g.t + 5;
      log("Mă ocup imediat.", "I’m on it.");
      break;
    case "assist":
      g.cashier.helpUntil = g.t + 19;
      log("Îi preiau eu o vreme.", "I’ll cover for you.");
      break;
    case "help":
      d.helpUntil = g.t + 24;
      g.cashier.restUntil = g.t;
      log("Împachetăm împreună.", "Wrapping together.");
      break;
    case "hand": {
      const buyer =
        n || g.clients.find((a) => a.advised && a.mode === "decide");
      if (buyer) dayQueue(buyer);
      d.helpUntil = Math.max(d.helpUntil, g.t + 10);
      const paying = g.clients.find((a) => a.mode === "pay");
      if (paying) paying.until = Math.min(paying.until, g.t + 0.45);
      log("Urmează plata.", "Ready for checkout.");
      break;
    }
    case "guide":
    case "advise": {
      if (+index !== n.need) {
        n.pat = Math.max(1, n.pat - 6);
        gesture(n);
        dayLine(n, ["Nu prea se potrivește…", "That doesn’t sound right…"]);
        break;
      }
      if (!n.assisted) {
        n.assisted = true;
        d.assisted++;
      }
      // Include time to reach the aisle. A slow shopper at the entrance
      // should still have time to ask a follow-up when they reach the shelf.
      const walk = Math.abs(n.x - dayRequests[n.need].x) / dayProfiles[n.profile][3];
      n.pat = Math.max(18 + walk, n.pat);
      n.asking = false;
      if (kind === "guide") {
        dayCredit(2);
        n.guided = true;
        n.mode = "guided";
        n.target = dayRequests[n.need].x;
        dayLine(n, ["Mulțumesc! Și ce model aleg?", "Thanks! Which model?"]);
      } else {
        n.advised = true;
        n.mode = "decide";
        n.until = g.t + 2 + n.profile * 0.25;
        dayLine(n, ["Exact ce căutam!", "That’s the one!"]);
      }
      sfx("task");
      break;
    }
    case "candy":
      g.candy = true;
      sfx("candy");
      gesture(g);
      log("O, nu. WC-ul e sus!", "Oh no. Restroom upstairs!");
      break;
    case "draft":
      d.draft = true;
      log("Pliant gata de tipar.", "Flyer ready for printing.");
      break;
    case "print":
      d.draft = false;
      d.flyers = 3;
      log("Trei pliante gata.", "Three flyers ready.");
      break;
    case "inspect":
      log(
        "Șeful a bifat " + g.tasks.size + "/4 sarcini.",
        "Boss signed off " + g.tasks.size + "/4 tasks.",
      );
      break;
    case "talk":
    case "hint": {
      const line = n
        ? shopperQuestion(n)
        : kind === "hint"
          ? [dayHint(), dayHint()]
          : dayObservations[job.target] || [dayHint(), dayHint()];
      if (n) dayLine(n, line);
      log(...line);
      break;
    }
    default:
      dayMischief(
        [
          "snow",
          "wc",
          "phone",
          "news",
          "lights",
          "refuse",
          "distribute",
        ].indexOf(kind),
        n,
      );
  }
}

// Evidence belongs to one incident. A search can never confirm it twice.
function dayMischief(k, n) {
  const d = g.day;
  if (k < 0) return;
  const count = ++d.uses[k],
    m = g.manager;
  d.diversions++;
  d.cooldowns[k] = g.t + dayBalance.sceneDelay[k];
  d.effect = { k, x: g.x, f: g.f, t: g.t, ticket: n?.ticket ?? null };
  if (typeof startVignette === "function") {
    const witness = n || g.clients.find(a => !a.leaving && !!a.inside === (k !== 0));
    startVignette(true, k, witness?.profile);
  }
  const direct =
    m.f === g.f &&
    Math.abs(m.x - g.x) < dayBalance.vision[g.level] &&
    (Math.abs(m.x - g.x) < 64 || m.d === Math.sign(g.x - m.x)) &&
    m.mode !== "busy";
  const evidence = [1, 2, 3, 4, 6].includes(k),
    heard = m.f === g.f && Math.abs(g.x - m.x) < 315;
  const risk = dayBalance.risk[k] + Math.min(18, (count - 1) * 4);
  if (direct || heard || evidence) {
    g.sus = Math.min(100, g.sus + risk * (direct ? 1.6 : 1));
    const inc = {
      id: d.diversions,
      x: g.x,
      f: g.f,
      k,
      repeat: count,
      until: g.t + 24,
    };
    if (direct) dayWarn(inc);
    else if (!d.incident) {
      d.incident = inc;
      if (m.mode !== "warning") {
        m.mode = "notice";
        m.until = g.t + 1;
      }
    }
  }
  const chance = Math.max(0.18, 1 / (1 + (count - 1) * 0.52));
  const startled = (customer, line) => {
    if (
      customer.leaving ||
      customer.mode === "pay" ||
      customer.mode === "queue"
    )
      return;
    const leaves = dayRandom() < chance * dayProfiles[customer.profile][6];
    dayLine(
      customer,
      leaves
        ? line
        : ["Data asta nu mă păcăliți.", "Not falling for it this time."],
    );
    gesture(customer);
    customer.moving = false;
    if (leaves) dayLeave(customer, "react", 1.35);
    else customer.pat = Math.max(2, customer.pat - 2);
  };
  switch (k) {
    case 0:
      d.snowAt = g.t;
      d.snowUntil = g.t + 12 * chance;
      sfx("snow");
      log(
        "A nins dintr-o singură creangă!",
        "A whole blizzard from one branch!",
      );
      for (const a of g.clients)
        if (!a.inside && !a.leaving)
          startled(a, ["Ups, ce ninsoare!", "Whoa, snow shower!"]);
      break;
    case 1:
      g.candy = false;
      g.stink = 15 * chance;
      gesture(g.cashier);
      sfx("wc");
      log("S-a blocat ușa!", "The door’s stuck!");
      for (const a of g.clients)
        if (a.inside)
          startled(a, ["Ia să iau puțin aer!", "I could use some fresh air!"]);
      break;
    case 2:
    case 3:
      d.quietUntil = g.t + (k === 2 ? 49 : 63) * chance;
      d.quietChance = 0.85 * chance;
      log(
        "Mesajul anunță program de sărbători.",
        "The message says holiday hours.",
      );
      break;
    case 4:
      d.lightsUntil = g.t + 11 * chance;
      sfx("task");
      log("S-a stins lumina în sală.", "The showroom lights went out.");
      for (const a of g.clients)
        if (a.inside) startled(a, ["Ați închis deja?", "Already closed?"]);
      break;
    case 5:
      n.refused = true;
      n.pat = Math.max(1, n.pat - 9);
      if (
        dayRandom() <
        Math.min(0.94, dayProfiles[n.profile][5] + (count - 1) * 0.13)
      ) {
        dayReview(n, -1, true);
        dayLine(n, ["Îl chem pe șef!", "I want the manager!"]);
        dayLeave(n, "complain", 3);
      } else if (dayRandom() < chance * dayProfiles[n.profile][6]) {
        dayReview(n, -1);
        dayLeave(n, "react", 1.5);
        dayLine(n, ["Caut în altă parte.", "I’ll look elsewhere."]);
      } else {
        n.mode = "browse";
        n.until = g.t + 3;
        n.asking = false;
        dayLine(n, ["Întreb la casă.", "I’ll ask at the till."]);
        n.asksCashier = true;
      }
      gesture(n);
      break;
    case 6:
      d.flyers--;
      sfx("pick");
      log("O ofertă de la Șurubul Vesel.", "An offer from Happy Screw.");
      for (const a of n
        ? [n]
        : g.clients.filter((a) => a.inside && Math.abs(a.x - g.x) < 310))
        startled(a, [
          "Au reduceri? Mă duc să văd!",
          "A sale? I’ll take a look!",
        ]);
  }
}
function dayWarn(inc) {
  const d = g.day,
    m = g.manager;
  if (inc.id <= (d.confirmed || 0)) return;
  d.confirmed = inc.id;
  d.warnings++;
  d.incident = null;
  m.mode = "warning";
  m.until = g.t + 3;
  m.moving = false;
  m.d = Math.sign(g.x - m.x) || m.d;
  gesture(m, 1.8);
  sfx("warning");
  log(
    d.warnings === 1
      ? "Primul avertisment. Încă poți pleca la 13:00."
      : "Încă un avertisment. Adio, primă de Crăciun!",
    d.warnings === 1
      ? "First warning. You can still leave at 13:00."
      : "Another warning. There goes the bonus!",
  );
}
function dayReview(n, sign, formal = false) {
  const d = g.day;
  if (!n.reviewed) {
    n.reviewed = true;
    if (sign > 0) d.positive++;
    else d.negative++;
  }
  if (formal && !n.complaint) {
    n.complaint = true;
    d.complaints++;
    g.sus = Math.min(100, g.sus + 6);
    d.complaintAt = { x: n.x, until: g.t + 12 };
    log("Reclamație la manager.", "Complaint filed with the manager.");
  }
  d.satisfaction = Math.round(
    (100 * (d.positive + 2)) / (d.positive + d.negative + 2),
  );
  d.reputation = Math.round((1 + (4 * d.satisfaction) / 100) * 10) / 10;
}
function dayLine(n, line) {
  n.line = line;
  n.talk = g.t + 4;
  murmur(n.kind % 4);
}
function dayLeave(n, mode = "exit", hold = 0) {
  n.leaving = true;
  n.mode = mode;
  n.until = g.t + hold;
  n.asking = false;
  n.moving = false;
  n.d = 1;
}
function dayQueue(n) {
  n.mode = "queue";
  n.asking = false;
  n.order = ++g.orders;
  n.moving = false;
}
function dayArrival(lastVisit = false) {
  const d = g.day;
  if (
    (!lastVisit && g.t >= d.duration - dayBalance.lastArrival) ||
    g.clients.length >= dayBalance.capacity[g.level]
  )
    return;
  if (g.t < d.quietUntil && dayRandom() < d.quietChance) return;
  const profile = lastVisit ? 5 : (d.startProfile + g.arrivals) % 6;
  const n = {
    x: 1210,
    f: 0,
    d: -1,
    inside: false,
    profile,
    kind: profile % 4,
    type: 4 + (profile % 4),
    ticket: ++g.arrivals,
    lastVisit,
    pat: dayProfiles[profile][2] * dayBalance.patienceScale[g.level],
    target: 342 + Math.floor(dayRandom() * 290),
    need: Math.floor(dayRandom() * dayRequests.length),
    mode: "approach",
    leaving: false,
    moving: true,
    talk: 0,
    asking: false,
  };
  // Alternate phrasing separately for each item, even if requests repeat.
  d.requestVariants ??= [false, false, false];
  n.alternate = d.requestVariants[n.need];
  d.requestVariants[n.need] = !n.alternate;
  if (lastVisit) n.pat = d.duration-g.t+2;
  g.clients.push(n);
  if (d.snowUntil > g.t && dayRandom() < 0.85 / d.uses[0]) {
    dayLeave(n, "react", 1.3);
    gesture(n);
    dayLine(n, ["Ce ninsoare!", "What a snowstorm!"]);
    n.x = 1168;
  }
  return n;
}
function dayShopper(n, dt, queue, closing=false) {
  const d = g.day,
    profile = dayProfiles[n.profile],
    cash = g.cashier;
  n.moving = false;
  if (n.leaving) {
    if (g.t >= n.until) {
      n.mode = "exit";
      if (travel(n, 1220, Math.max(profile[3], 64), dt)) return false;
      n.inside = n.x < 1050;
    }
    return true;
  }
  const held = !closing && d.job?.target === "customer:" + n.ticket;
  if (n.inside && !held && !["queue", "pay", "decide"].includes(n.mode)) {
    n.pat -= dt;
    if (n.pat <= 0) {
      if (n.refused || (n.asking && !n.colleague)) {
        dayReview(n, -1, dayRandom() < profile[5] * 0.55);
      }
      dayLeave(n);
      dayLine(n, ["Revin mâine.", "I’ll be back tomorrow."]);
      return true;
    }
  }
  if (held || (!closing && d.focus === "customer:" + n.ticket)) {
    n.d = Math.sign(g.x - n.x) || n.d;
    return true;
  }
  switch (n.mode) {
    case "approach": {
      const reached = travel(n, n.target, profile[3], dt);
      if (!n.inside && n.x < 1050) {
        n.inside = true;
        sfx("door");
      }
      if (reached) {
        n.mode = "browse";
        n.until = g.t + 2 + n.profile * 0.55;
      }
      break;
    }
    case "browse":
      if (n.asksCashier) {
        if (!travel(n, 826, profile[3], dt)) break;
        n.asksCashier = false;
        n.pat += 6;
        if (cash.restUntil <= g.t && dayRandom() < profile[4]) {
          dayQueue(n);
          break;
        }
      }
      if (g.t >= n.until) {
        n.mode = "ask";
        n.asking = true;
        n.until = g.t + 12 + profile[2] * 0.38;
        dayLine(n, shopperQuestion(n));
      }
      break;
    case "guided":
      if (travel(n, n.target, profile[3], dt)) {
        n.mode = "ask";
        n.asking = true;
        n.until = g.t + 14;
        dayLine(n, ["Ce îmi recomandați?", "What would you recommend?"]);
      }
      break;
    case "ask":
      if (cash.helpUntil > g.t && !n.colleague) {
        n.pat += 12;
        n.colleague = true;
        dayLine(n, ["Mi-a explicat casierița.", "The cashier helped me."]);
      }
      if (g.t >= n.until && (!n.lastVisit || n.refused || n.colleague)) {
        if (dayRandom() < profile[4]) dayQueue(n);
        else {
          if (!n.colleague && !n.assisted) {
            dayReview(n, -1, dayRandom() < profile[5] * 0.35);
          }
          dayLeave(n, n.complaint ? "complain" : "exit", n.complaint ? 2 : 0);
        }
      }
      break;
    case "decide":
      if (g.t >= n.until) dayQueue(n);
      break;
    case "queue": {
      const place = queue.indexOf(n);
      if (
        place >= 0 &&
        travel(n, 801 - place * 61, 54, dt) &&
        place === 0 &&
        cash.restUntil <= g.t
      ) {
        n.mode = "pay";
        n.d = 1;
        n.until = g.t + (g.t < d.helpUntil ? 1.5 : 2.25);
        cash.mode = "pay";
        if (!closing) dayLine(n, ["Cu cardul, vă rog.", "Card, please."]);
      }
      break;
    }
    case "pay":
      if (g.t >= n.until) {
        g.sales++;
        g.score += 40;
        if (n.advised) dayCredit(3);
        dayReview(n, 1);
        cash.receiptAt = g.t;
        cash.mode = "idle";
        gesture(cash, 0.55);
        if (!closing) {
          sfx("coin");
          dayLine(n, ["Sărbători fericite!", "Happy holidays!"]);
        }
        dayLeave(n);
        if (!closing) log(
          n.advised ? "Vânzare finalizată!" : "Casierița a încasat.",
          n.advised ? "Sale complete!" : "Cashier rang up a sale.",
        );
      }
  }
  return true;
}

function dayStaff(dt) {
  const d = g.day,
    w = d.worker,
    cash = g.cashier;
  if (d.focus !== "worker" && d.job?.target !== "worker") {
    if (w.task && g.t >= w.until) {
      if (w.task === "prepare") {
        d.prepared = 1;
        log("Cutie gata de ridicat.", "Box ready to collect.");
      } else {
        const missing = d.required[0] - d.progress[0];
        log(
          "Cutii rămase pentru raft: " + missing,
          "Boxes still needed: " + missing,
        );
      }
      w.task = null;
    }
    if (w.mode === "carry") {
      if (travel(w, w.goal, 35, dt)) {
        w.mode = "stock";
        w.until = g.t + 5;
        w.moving = false;
      }
    } else if (g.t >= w.until && !w.task) {
      w.goal = w.x < 215 ? 294 : 153;
      w.mode = "carry";
    } else w.moving = false;
  } else w.moving = false;
  if (cash.mode !== "pay")
    cash.mode =
      g.t < cash.restUntil ? "rest" : g.t < cash.helpUntil ? "help" : "idle";
  if (d.lightsUntil > g.t && cash.mode === "idle" && d.lightsUntil - g.t < 4)
    d.lightsUntil = g.t;
  const m = g.manager;
  m.moving = false;
  if (m.mode === "warning" && g.t < m.until) return;
  if (d.focus === "manager" || d.job?.target === "manager") return;
  if (d.incident && g.t >= d.incident.until) d.incident = null;
  if (d.complaintAt && g.t >= d.complaintAt.until) d.complaintAt = null;
  if (m.mode === "notice" && g.t < m.until) return;
  const walk = (x, f) => {
    if (g.t - (m.stairAt ?? -10) < 0.5) return false;
    if (
      !travel(
        m,
        m.f === f ? x : 700,
        dayBalance.patrol[g.level] + (g.sus > 24 ? 12 : 0),
        dt,
      )
    )
      return false;
    if (f !== m.f) {
      m.stairAt = g.t;
      m.f = f;
      return false;
    }
    m.moving = false;
    return true;
  };
  if (d.incident) {
    const inc = d.incident;
    m.mode = "investigate";
    if (walk(inc.x, inc.f)) {
      d.incident = null;
      const witness = m.f === g.f && Math.abs(g.x - m.x) < 95;
      const record =
        [2, 3, 6].includes(inc.k) &&
        dayRandom() < 0.22 + g.level * 0.08 + inc.repeat * 0.08;
      if (witness || record) {
        dayWarn(inc);
        return;
      }
      m.mode = "inspect";
      m.until = g.t + 2;
    }
  } else if (d.complaintAt) {
    m.mode = "investigate";
    if (walk(d.complaintAt.x, 0)) {
      d.complaintAt = null;
      m.mode = "inspect";
      m.until = g.t + 4;
    }
  } else if (g.t >= d.duration - 18) {
    m.mode = "inspect";
    walk(836, 0);
  } else if (m.mode === "busy" || m.mode === "inspect") {
    if (g.t >= m.until) m.mode = "patrol";
  } else {
    const tour = [
      [422, 0],
      [221, 0],
      [863, 0],
      [830, 1],
    ];
    m.stop = m.stop || 0;
    m.mode = "patrol";
    if (walk(...tour[m.stop])) {
      m.stop = (m.stop + 1) % tour.length;
      m.mode = m.stop ? "inspect" : "busy";
      m.until = g.t + (m.stop ? 3 : 12);
    }
  }
}
function dayEvent() {
  const d = g.day;
  d.eventAt = g.t + (27 + dayRandom() * 15) * Math.sqrt(d.minutes / 8);
  const k = Math.floor(dayRandom() * 7);
  if (
    k === 0 &&
    !d.lastVisit &&
    d.duration - g.t > dayBalance.lastArrival &&
    g.clients.length < dayBalance.capacity[g.level]
  ) {
    if(dayArrival()) log("Mai vine cineva.", "Someone else is coming.");
  } else if (k === 1 && !d.worker.task) {
    d.worker.mode = "rest";
    d.worker.until = g.t + 7;
    d.worker.moving = false;
    log("Pauză scurtă la depozit.", "Quick break in the stockroom.");
  } else if (k === 2 && g.cashier.mode === "idle") {
    g.cashier.restUntil = g.t + 5;
    log("Casierița a ieșit puțin.", "The cashier stepped away.");
  } else if (k === 3 && d.job?.id !== "print") {
    d.printerUntil = g.t + 6;
    log("Imprimanta își face de lucru.", "The printer needs a moment.");
  } else if (k === 4 && g.manager.mode === "patrol") {
    g.manager.mode = "busy";
    g.manager.until = g.t + 9;
    sfx("phone");
    log("Șeful răspunde la telefon.", "The boss takes a call.");
  } else if (k === 5 && g.clients.some((n) => n.asking)) {
    const n = g.clients.find((a) => a.asking);
    n.pat += 5;
    dayLine(n, shopperQuestion(n));
    log("O întrebare la raft.", "A question on the shop floor.");
  } else {
    d.flurryUntil = g.t + 10;
    log("Ninge mai tare.", "The snow is picking up.");
  }
}
// At 12:55 lock player actions. In the last five shop minutes the cashier
// can finish existing sales and those already leaving can cross the door.
// Shoppers still browsing or waiting for advice stay for the headcount.
// Resolve once before the cutscene, irrespective of skip or reduced motion.
function settleClose() {
  const d=g.day;
  const before=dayInside();
  const paid=g.sales;
  const until=d.duration*60/55;
  const moving=n=>n.inside && (n.leaving || ["queue","pay","decide"].includes(n.mode));
  while (g.t<until && g.clients.some(moving)) {
    const dt=Math.min(.1,until-g.t);
    g.t+=dt;
    const queue=g.clients.filter(n=>n.mode==="pay"||n.mode==="queue").sort((a,b)=>a.order-b.order);
    g.clients=g.clients.filter(n=>!moving(n) || dayShopper(n,dt,queue,true));
  }
  g.t=d.duration;
  d.close={before, after:dayInside(),paid:g.sales-paid};
  if (d.close.after===0) g.score+=200;
  g.score=Math.max(0,g.score-40*d.warnings-20*d.complaints);
}

function finalCall() {
  const d=g.day;
  if (d.lastVisit || g.t<d.duration*45/55) return;
  // No retry after a successful diversion. A full floor is already a challenge.
  d.lastVisit=true;
  const n=dayArrival(true);
  if (n && !n.leaving) {
    log("Ultimul client! Are nevoie de ajutor înainte de închidere.",
        "Last shopper! They need help before closing.");
    sfx("door");
  } else log("Nu mai așteptăm alți clienți.", "No more arrivals today.");
}
function dayTick(dt) {
  const d = g.day;
  if (state !== "play" || d.result || !(dt > 0) || !Number.isFinite(dt)) return;
  // Substeps also keep the exact order stable on low refresh rate phones.
  while (dt > 1e-8 && !d.result && state === "play") {
    const step = Math.min(0.05, dt, d.duration - g.t);
    dt -= step;
    g.t += step;
    if (g.t + 1e-8 >= d.duration) {
      g.t = d.duration;
      // Work whose timer ends exactly on the bell has not been handed in yet.
      settleClose();
      d.result = evaluateDay();
      endDay();
      return;
    }
    if (d.job) {
      if (g.t >= d.job.until) {
        const job = d.job;
        d.job = null;
        dayComplete(job);
      }
    } else if (!d.focus) moveDay(step);
    if (!d.lastVisit) finalCall();
    if (!d.lastVisit && g.t >= d.nextArrival && g.t < d.duration - dayBalance.lastArrival) {
      if (g.clients.length >= dayBalance.capacity[g.level])
        d.nextArrival = g.t + 3;
      else {
        dayArrival();
        d.nextArrival = g.t + d.spacing * (0.78 + dayRandom() * 0.44);
      }
    }
    if (g.t >= d.eventAt && g.t < d.duration - 40) dayEvent();
    const queue = g.clients
      .filter((n) => n.mode === "queue" || n.mode === "pay")
      .sort((a, b) => a.order - b.order);
    g.clients = g.clients.filter((n) => dayShopper(n, step, queue));
    dayStaff(step);
    g.stink = Math.max(0, g.stink - step);
    if (!d.incident && g.manager.mode !== "warning")
      g.sus = Math.max(0, g.sus - step * 0.045);
  }
}

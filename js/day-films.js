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
const dayPrologue = [[
  "brief", "12:00  ·  Ședință de urgență", "12:00  ·  Emergency meeting",
  "„Dacă la 13:00 nu mai avem clienți în magazin, plecăm cu toții acasă!”",
  "“If the store is empty at 13:00, we all get to go home!”"
]];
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
      /^(?:hour-)?[012]-\d{1,3}$/.test(key) &&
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
  beginDayFilm(dayPrologue, false);
}
function meetingUI() {
  const box=$("briefing");
  if (!box) return;
  const meeting=!!(film?.day && !film.outro);
  $("stage").classList.toggle("meeting",meeting);
  box.hidden=!meeting;
  if (!meeting) return;
  const [,a,b,ro,eng]=dayPrologue[0];
  setText($("meetingTitle"),tr(a,b));
  setText($("promise"),tr(ro,eng));
  dayText("handover","Ai până la 12:55. Apoi casierița termină plățile. Cu ce începi?",
    "You have until 12:55. Then the cashier finishes checkout. Where will you start?");
  setText($("meetClient").lastElementChild,tr("Ajut clientul","Help a shopper"));
  setText($("meetBox").lastElementChild,tr("Iau o cutie","Pick up a box"));
  dayText("skip","Aleg pe loc","Free start");
  $("caption").hidden=true;
}
function beginRoute(id) {
  if (!film?.day || film.outro || state!=="film") return;
  skipDayFilm();
  if (state==="play" && dayTarget(id)) {
    gotoDay(id);
    dayHUD();
    saveDay();
  }
}
if ($("meetClient")) {
  $("meetClient").onclick=()=>beginRoute("customer:"+g.clients[0]?.ticket);
  $("meetBox").onclick=()=>beginRoute("warehouse");
}
function endDay() {
  if (!g.day.result || state !== "play") return;
  const d = g.day,
    r = d.result,
    level = g.initialLevel ?? g.level,
    key = "hour-" + level + "-" + d.minutes;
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
    close: d.close,
  });
  writeDayBook();
  clearDaySave();
  dayOverlayClose();
  const shots = [
    ["closing", "12:55 · Închidem intrarea", "12:55 · Doors closed",
      "Casierița termină plățile. Șeful se uită la ceas…",
      "The cashier finishes checkout. The boss checks his watch…"],
    ["review", "13:00 · Ultima verificare", "13:00 · Final headcount",
      r.win ? "„Niciun client! V-am promis. Hai acasă!”" :
        "„Încă avem clienți. Rămânem până la șase.”",
      r.win ? "“No shoppers left! A promise is a promise. Let’s go home!”" :
        "“We still have shoppers. We’re staying until six.”"]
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
  film = { day: true, time: 0, shots, outro, hold: outro ? 2.85 : 5 };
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
    dayMessage(tr("Atinge un client sau alege prima oprire.", "Tap a shopper or choose your first stop."));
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
  if (!film.outro && $("briefing")) {
    film.time += dt;
    return;
  }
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

// The brass timepiece stays in shop coordinates, including the final sweep.
function meetingClock(q,x,y,r,minute) {
  q.save();
  q.translate(x,y);
  q.scale(r/50,r/50);
  oval(q,1,5,52,52,"#160d0cd0");
  const rim=q.createLinearGradient(-34,-43,32,49);
  ["#fce0a2","#b06c34","#67321e","#e4a95c","#4e2c22"].forEach((col,i)=>rim.addColorStop(i/4,col));
  oval(q,0,0,51,51,rim);
  oval(q,0,0,46,46,"#492418");
  const dial=q.createRadialGradient(-12,-14,8,0,0,45);
  dial.addColorStop(0,"#fff9d8");dial.addColorStop(1,"#e2bf86");
  oval(q,0,0,43,43,dial);
  for(let i=0;i<60;i++){
    q.rotate(Math.PI/30);
    q.fillStyle=i%5?"#a37750":"#582e24";
    q.fillRect(i%5?-.6:-1.6,-40,i%5?1.2:3.2,i%5?3:7);
  }
  q.lineCap="round";
  for(const [a,w,h,col] of [[minute/720,5,21,"#482619"],[minute/60,3,31,"#752523"]]){
    q.save();
    q.rotate(a*2*Math.PI);
    q.beginPath();q.moveTo(0,5);q.lineTo(0,-h);
    q.lineWidth=w;q.strokeStyle=col;q.stroke();
    q.restore();
  }
  oval(q,0,0,4,4,"#9f541f");
  oval(q,-1,-1,1.8,1.8,"#ffe7a4");
  q.restore();
}
function meetingTable(q,t) {
  const edge=q.createLinearGradient(0,420,0,500);
  edge.addColorStop(0,"#ca9056");
  edge.addColorStop(.31,"#9f582d");
  edge.addColorStop(.34,"#e1a165");
  edge.addColorStop(.37,"#5b2b1d");
  edge.addColorStop(1,"#251918");
  q.fillStyle=edge;
  q.beginPath();q.moveTo(277,420);q.lineTo(681,420);q.lineTo(752,448);
  q.lineTo(752,500);q.lineTo(203,500);q.lineTo(203,448);q.closePath();q.fill();
  for(let j=0;j<68;j++) {
    q.fillStyle=j%3?"#ffd09824":"#3517143f";
    q.fillRect(283+(j*47)%322,421+(j*13.4)%66,14+(j*39)%64,.45);
  }
  // The rota, pencil and a steaming enamel mug.
  q.save();
  q.translate(472,433);q.scale(1,.38);q.rotate(-.16);
  q.fillStyle="#592c1b";q.fillRect(-50,-24,100,58);
  q.fillStyle="#ffe7bd";q.fillRect(-47,-22,95,52);
  q.fillStyle="#72533d";
  for(let i=0;i<4;i++) q.fillRect(-41,-15+i*11,47+i%2*13,1.5);
  q.rotate(.35);q.fillStyle="#8b2722";q.fillRect(2,7,60,5);
  q.restore();
  q.save();q.translate(382,427);
  oval(q,1,0,21,4,"#2f181877");
  q.strokeStyle="#521a15";q.lineWidth=4;q.beginPath();q.arc(-11,-13,7,0,Math.PI*2);q.stroke();
  const red=q.createLinearGradient(-11,0,12,0);
  red.addColorStop(0,"#6e201e");red.addColorStop(.28,"#dc5940");red.addColorStop(1,"#79211d");
  q.fillStyle=red;q.beginPath();q.roundRect(-12,-24,24,24,4);q.fill();
  oval(q,0,-23,12,3,"#ffecca");oval(q,0,-23,10,2,"#421a12");
  if (!reduced) for(let j=0;j<5;j++) {
    const u=(t*.48+j*.2)%1;
    oval(q,Math.sin(t*2+u*5)*4,-26-u*24,2.4+u*4,4,"rgba(255,244,217,"+(.12*(1-u))+")");
  }
  q.restore();
  scenicPart("meeting-swags",275,449,404,45,p=>garland(p,404,12));
}
function drawMeeting() {
  const w=c.clientWidth,h=c.clientHeight;
  if(!w||!h) return;
  const scale=Math.min(2,devicePixelRatio||1,1720/w,1280/h);
  const width=Math.round(w*scale),height=Math.round(h*scale);
  if(c.width!==width||c.height!==height){c.width=width;c.height=height}
  const t=reduced ? 0 : Math.floor(film.time*12)/12;
  const entry=reduced ? 1 : Math.min(1,t/2);
  const z=Math.max(width/1250,height/500,Math.min(width/310,height/291))*(1+.035*entry*(2-entry));
  const x=clamp(471-width/(2*z),0,1250-width/z);
  const y=clamp(328-height/(2*z),0,500-height/z);
  ctx.save();
  ctx.setTransform(z,0,0,z,-x*z,-y*z);
  ctx.fillStyle="#412920";ctx.fillRect(0,0,1250,500);
  setLayer(t);drawDaySet(t);
  if(typeof drawWinterSet==="function")drawWinterSet(ctx,t,false);
  meetingClock(ctx,472,232,36,0);
  const listen={displayTime:t,observing:true};
  if (width/z>410) {
    puppet(ctx,2,256,447,166,1,listen);
    puppet(ctx,0,690,447,168,-1,listen,{hue:135,hat:2,glasses:true});
  }
  puppet(ctx,0,391,461,190,1,{...listen,expression:"curious"},g);
  puppet(ctx,1,553,462,188,-1,{displayTime:t,mode:"briefing",speaking:t%6<3.6});
  meetingTable(ctx,t);
  ctx.setTransform(1,0,0,1,0,0);
  const vign=ctx.createRadialGradient(width*.5,height*.55,height*.2,width*.5,height*.55,Math.hypot(width,height)*.58);
  vign.addColorStop(0,"#38180500");vign.addColorStop(1,"#04101fbb");
  ctx.fillStyle=vign;ctx.fillRect(0,0,width,height);
  ctx.restore();
}
// For a portrait shot, keep faces together and show the gallery overhead.
// Camera interpolation runs separately from the stepped puppet poses.
function drawDayFilm() {
  if (!film.outro && $("briefing")) return drawMeeting();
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
    if (typeof drawWinterSet==="function") drawWinterSet(ctx,t,false);
    const stockClerk = { hue: 135, hat: 2, glasses: true };
    const bonus = scene === "magic" || scene === "prize";
    if (!desk && !stock && scene !== "bye") {
      cashierLayer({ ...idle, x: 909, d: -1 });
      drawDayCandy(t);
    }
    if (scene === "closing") {
      puppet(ctx,0,670,461,150,1,idle,look);
      puppet(ctx,1,854,463,163,-1,{...idle,mode:"inspect"});
      // Five shop minutes are compressed into this one shot.
      const progress = reduced ? 0 : clamp((p - .08) / .76, 0, 1);
      meetingClock(ctx,763,332,41,55+5*progress);
    } else if (scene === "bye") {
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
  const label = scene==="closing" && !reduced ?
    (p>=.84 ? "13:00" : "12:"+Math.min(59,55+Math.floor(clamp((p-.08)/.76,0,1)*5))) +
      tr("  ·  Ultimele plăți","  ·  Last payments") : tr(titleRO, titleEN);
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
    if (r.close) {
      add(reasons,"li",tr("Clienți la 12:55 · ","Inside at 12:55 · ")+r.close.before+
        "  →  13:00 · "+r.close.after);
      if (r.close.paid) add(reasons,"li",tr("Ultimele plăți preluate de casieră · ","Final sales at checkout · ")+r.close.paid);
    }
    if (r.win) add(reasons,"li",tr("Magazin gol la 13:00. Pleci acasă!","Empty at 13:00. Time to go home!"));
    if (r.win && !r.bonus && r.reasons.length)
      add(reasons,"li",tr("Ai pierdut prima din următoarele motive","Reasons for missing the bonus"),"bonusHeading");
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
      const [level, minutes] = key.replace(/^hour-/,"").split("-").map(Number);
      const old = key.startsWith("hour-") ? "" : tr(" · anterior"," · previous");
      add(
        add(page, "p", dayRecordLabel(level, minutes)+old, "ledgerStatus"),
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

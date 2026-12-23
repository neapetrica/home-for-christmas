// Film time is separate from the shift clock. All shots are staged live.
let film = null;
const scenes = {
  intro: [
    [
      "street",
      "24 decembrie. Ultimul tramvai pleacă la 18:00.",
      "December 24. The last tram leaves at 18:00.",
    ],
    [
      "boss",
      "„Înainte să pleci, vreau casa, raftul și inventarul gata.”",
      "“Till, shelf and stock check before you go.”",
    ],
    [
      "shop",
      "„Am promis că ajung acasă la cină.”",
      "“I promised I’d be home for dinner.”",
    ],
  ],
  first: [
    [
      "shop",
      "„Una gata. Două de făcut. Și uite un alt client…”",
      "“One down, two to go. And here comes another shopper…”",
    ],
    [
      "boss",
      "„Apropo, ai văzut telecomanda?”",
      "“By the way, have you seen the remote?”",
    ],
  ],
  ready: [
    [
      "shop",
      "„Totul e gata. Mai trebuie să iasă și ultimul client.”",
      "“All done. Just need the last customer to leave.”",
    ],
    [
      "street",
      "De la 17:20, poți pleca dacă magazinul e gol.",
      "From 17:20 you can leave once the store is empty.",
    ],
  ],
  0: [
    [
      "shop",
      "„Cheile sunt la casă. Sărbători fericite!”",
      "“Keys are by the till. Merry Christmas!”",
    ],
    [
      "ride",
      "Ai prins tramvaiul și un loc la geam.",
      "You caught the tram and got a window seat.",
    ],
  ],
  1: [
    ["run", "„Stați! Mai e un pasager!”", "“Wait! One more passenger!”"],
    [
      "ride",
      "Ușile se închid. La timp pentru cină.",
      "The doors close. Just in time for dinner.",
    ],
  ],
  2: [
    [
      "boss",
      "„Am văzut tot. Mai ales confetti.”",
      "“I saw everything. Especially the confetti.”",
    ],
    [
      "late",
      "Premiul angajatului lunii? O tură în plus.",
      "Employee of the month wins… another shift.",
    ],
  ],
  3: [
    [
      "late",
      "18:00. Tramvaiul pleacă fără tine.",
      "18:00. The tram leaves without you.",
    ],
    [
      "boss",
      "„Dacă tot ești aici, numărăm șuruburile?”",
      "“Since you’re here, shall we count the screws?”",
    ],
  ],
};
function roll(key) {
  resetInput();
  stopSpeech();
  film = { shots: scenes[key], time: 0, outro: typeof key === "number" };
  state = "film";
  $("overlay").classList.add("hidden");
  localize();
  sceneFocus();
  if (!film.outro) sfx("intro");
  draw();
}
function cut() {
  if (state !== "film") return;
  state = film.outro ? "end" : "play";
  film = null;
  resetInput();
  if (state === "end") $("overlay").classList.remove("hidden");
  $("caption").hidden = true;
  localize();
  sceneFocus();
  draw();
}
function runFilm(dt) {
  const shot = Math.floor(film.time / 3.6);
  film.time += dt;
  if (film.time >= film.shots.length * 3.6) return cut();
  if (shot !== Math.floor(film.time / 3.6)) sfx("door");
}
function tram(x, aboard) {
  if (!ready(art[4])) return;
  ctx.save();
  ctx.translate(x, 87);
  oval(ctx, 0, 328, 322, 10, "#0e122464");
  ctx.drawImage(art[4], -344, 0, 688, 344);
  if (aboard) {
    ctx.beginPath();
    ctx.roundRect(-14, 174, 58, 36, 3);
    ctx.clip();
    puppet(ctx, 0, 12, 261, 90, 1, null, g);
    ctx.fillStyle = "#ffae4e40";
    ctx.fillRect(-14, 174, 58, 36);
  }
  ctx.restore();
}
function drawFilm() {
  const idx = Math.floor(film.time / 3.6),
    [shot, ro, eng] = film.shots[idx];
  const t = Math.floor(film.time * 12) / 12,
    p = reduced ? 0.55 : clamp((t - idx * 3.6) / 3.6, 0, 1);
  ctx.setTransform(rasterScale, 0, 0, rasterScale, 0, 0);
  ctx.fillStyle = "#102239";
  ctx.fillRect(0, 0, 1250, 500);
  const walking = { moving: true, distance: p * 275 };
  if (shot === "shop" || shot === "boss") {
    const boss = shot === "boss",
      z = 1.65 + p * 0.27;
    ctx.save();
    ctx.scale(z, z);
    ctx.translate(625 / z - (boss ? 820 : 636), 250 / z - (boss ? 133 : 369));
    setLayer(t);
    if (boss)
      puppet(ctx, 1, 826, 224, 142, -1, {
        emoteAt: g.t - 0.1,
        emoteEnd: g.t + 1,
      });
    else {
      cashierLayer(null);
      puppet(
        ctx,
        0,
        528 + Math.min(p * 160, 108),
        462,
        153,
        1,
        p < 0.68 ? walking : null,
        g,
      );
      puppet(ctx, 4, 422 + p * 90, 455, 118, 1, walking);
    }
    ctx.restore();
  } else {
    if (ready(art[3])) ctx.drawImage(art[3], 0, 0, 1250, 500);
    ctx.fillStyle = "#273650";
    ctx.fillRect(0, 92, 1250, 4);
    ctx.fillRect(0, 419, 1250, 5);
    const aboard = shot === "ride",
      late = shot === "late",
      running = shot === "run";
    tram(
      aboard
        ? 536 + 1000 * p * p
        : late
          ? 470 + p * 1160
          : running
            ? 970
            : 743 - 1095 * (1 - p) ** 2,
      aboard,
    );
    if (!aboard)
      puppet(
        ctx,
        0,
        running ? 170 + p * 545 : late ? 304 : 202 + p * 125,
        430,
        155,
        1,
        late ? null : { moving: true, distance: p * (running ? 545 : 125) },
        g,
      );
    for (let i = 0; i < (reduced ? 0 : 120); i++)
      oval(
        ctx,
        (i * 183 + 17 * t) % 1250,
        (i * 69 + 55 * t) % 500,
        1 + (i % 3),
        1 + (i % 3),
        "#fffdf5c9",
      );
  }
  ctx.fillStyle = "#08131d";
  ctx.fillRect(0, 0, 1250, 34);
  ctx.fillRect(0, 445, 1250, 55);
  ctx.fillStyle =
    "rgba(5,12,22," + Math.max(0, 1 - Math.min(p, 1 - p) * 15) + ")";
  ctx.fillRect(0, 0, 1250, 500);
  $("caption").hidden = state !== "film";
  setText($("caption"), tr(ro, eng));
}

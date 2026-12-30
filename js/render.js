let windowBeat = 0;
function pendant(q) {
  // Turned metal shade, brass socket and a warm, shallow glass diffuser.
  q.strokeStyle = "#291715";
  q.lineWidth = 2;
  q.beginPath();
  q.moveTo(38, 0);
  q.lineTo(38, 18);
  q.stroke();
  const bronze = q.createLinearGradient(10, 0, 66, 0);
  for (const [p, color] of [
    [0, "#160f13"],
    [0.23, "#684832"],
    [0.36, "#96714f"],
    [0.53, "#48332c"],
    [0.85, "#25181a"],
    [1, "#98734e"],
  ])
    bronze.addColorStop(p, color);
  q.fillStyle = bronze;
  q.fillRect(31, 13, 14, 12);
  q.beginPath();
  q.moveTo(10, 39);
  q.bezierCurveTo(15, 15, 61, 15, 66, 39);
  q.closePath();
  q.fill();
  oval(q, 38, 39, 28, 5, "#af6129");
  oval(q, 38, 39, 26, 3.8, "#ffdf88");
  oval(q, 38, 39, 19, 3.2, "#fffde4");
  glow(q, 38, 41, 33, "#ffc46eaa");
}
function stageLighting() {
  const warm = [
    [212, 46],
    [510, 73],
    [880, 46],
    [310, 282],
    [411, 282],
    [503, 282],
  ];
  for (const [x, y] of warm) {
    if (
      !film &&
      (x + 90 < camera.x ||
        x - 90 > camera.x + camera.w ||
        y > camera.y + camera.h ||
        y + 182 < camera.y)
    )
      continue;
    scenicPart("pendant", x - 38, y - 39, 76, 71, pendant);
    scenicPart("beam", x - 83, y, 166, 182, (q) => {
      const pool = q.createLinearGradient(0, 0, 0, 182);
      pool.addColorStop(0, "#ffd58943");
      pool.addColorStop(0.4, "#ffbd681f");
      pool.addColorStop(1, "#f4b24e00");
      q.fillStyle = pool;
      q.beginPath();
      q.moveTo(61, 1);
      q.lineTo(105, 1);
      q.lineTo(166, 182);
      q.lineTo(0, 182);
      q.fill();
    });
  }
  // Blue hour through the front door and an icy rim at the edge of the lot.
  scenicPart("frost", 1047, 249, 203, 220, (q) => {
    const dusk = q.createLinearGradient(0, 0, 185, 0);
    dusk.addColorStop(0, "#445eab00");
    dusk.addColorStop(1, "#263d7459");
    q.fillStyle = dusk;
    q.fillRect(0, 0, 203, 212);
    for (let i = 0; i < 40; i++) {
      const x = 12 + i * 5,
        y = 2 + ((i * 17) % 6);
      oval(q, x, y, 9, 5, i % 2 ? "#dedcea" : "#c7cddd");
      if (i % 4 === 0) {
        q.fillStyle = "#eff9ffbd";
        q.beginPath();
        q.moveTo(x - 3, y);
        q.lineTo(x + 2, y);
        q.lineTo(x, y + 13 + (i % 15));
        q.fill();
      }
    }
    glow(q, 65, 41, 41, "#ffe7a890");
  });
}
// A miniature fir built once from layered sprigs, hammered baubles and wire.
function fir(q) {
  let seed = 71;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  oval(q, 75, 179, 55, 7, "#180d0aca");
  q.fillStyle = "#63361e";
  q.fillRect(61, 148, 28, 30);
  for (let row = 8; row >= 0; row--) {
    const y = 24 + row * 16,
      w = 11 + row * 6;
    for (let i = 0; i < 38; i++) {
      const u = rand() * 2 - 1,
        x = 75 + u * w,
        tip = y + rand() * 14 + Math.abs(u) * 7;
      q.strokeStyle = ["#17201a", "#323623", "#424329", "#243129", "#66612f"][
        i % 5
      ];
      q.lineWidth = 3;
      q.beginPath();
      q.moveTo(75, y - 16);
      q.lineTo(x, tip);
      q.stroke();
      for (let j = 0; j < 14; j++) {
        const f = 0.55 + rand() * 0.45;
        q.lineWidth = 0.85 + rand();
        const a = 75 + u * w * f,
          b = y - 16 + (tip - y + 16) * f;
        q.beginPath();
        q.moveTo(a, b);
        q.lineTo(a + rand() * 13 - 6, b + rand() * 9);
        q.stroke();
      }
    }
    if (row % 2 === 0) {
      for (let i = 0; i <= row + 2; i++) {
        const u = (i / (row + 2)) * 2 - 1,
          x = 75 + u * w * 0.94,
          b = y + 14 - u * u * 11;
        glow(q, x, b, 12, "#ff9a19ec");
        oval(q, x, b, 1.8, 2.1, "#fff4bf");
      }
    } else
      for (let i = 0; i < row / 2 + 1; i++) {
        const x = 75 + (rand() * 2 - 1) * w,
          yb = y + rand() * 10;
        oval(q, x, yb, 5, 5, "#351410");
        oval(q, x - 1, yb - 1, 4, 4, i % 2 ? "#cb3820" : "#df9238");
        oval(q, x - 2, yb - 3, 1.4, 1.4, "#fff2cd");
      }
  }
  glow(q, 75, 17, 17, "#ffb420df");
  q.fillStyle = "#ffeda4";
  q.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 5 : 12;
    q.lineTo(
      75 + r * Math.sin((i * Math.PI) / 5),
      17 - r * Math.cos((i * Math.PI) / 5),
    );
  }
  q.fill();
}
function galleryTree(t) {
  if (!onStage(749, 38, 150, 188)) return;
  scenicPart("fir", 749, 38, 150, 188, fir);
  for (let i = 0; i < 5; i++) {
    const x = 824 + ((((i * 37) % 57) - 28) * i) / 4,
      y = 55 + i * 35;
    glow(ctx, x, y, 10 + 6 * Math.cos(t * 2 + i * 3), "#ffcb71bb");
  }
}
function displayCast(t) {
  const phase = t % 7;
  const seller = {
    displayTime: t,
    speaking: phase > 3.2 && phase < 6.4,
    serving: true,
  };
  puppet(ctx, 4, 584, 223, 148, 1, { displayTime: t, speaking: phase < 3 });
  puppet(ctx, 0, 704, 223, 164, -1, seller, appearance());
  function patrol(id, left, right, y, h, speed, offset) {
    const span = right - left,
      d = (t * speed + offset) % (2 * span);
    puppet(ctx, id, left + Math.min(d, 2 * span - d), y, h, d < span ? 1 : -1, {
      displayTime: t,
      moving: !reduced,
      distance: d,
    });
  }
  patrol(7, 931, 1160, 222, 146, 52, 330);
  if (camera.h === 250) return;
  cashierLayer({ x: 893, d: -1, displayTime: t });
  puppet(
    ctx,
    0,
    613,
    459,
    164,
    1,
    { displayTime: t, observing: true },
    { ...appearance(), hue: 310, hat: 2, glasses: true },
  );
  const buyer = {
    displayTime: t,
    mode: "pay",
    type: 5,
    x: 802,
    until: t + 2.25 - (t % 2.25),
  };
  puppet(ctx, 5, 802, 455, 132, 1, buyer);
  payCard(buyer, t);
  patrol(1, 685, 1020, 478, 179, 65, 310);
  puppet(ctx, 3, 1140, 458, 146, -1, { displayTime: t });
  if (!reduced) breathCloud(t, 1140, 359, -1);
}

function floorShadow(q, id, x, y, height) {
  if (highContrast || y < 430 || q !== ctx || film) return;
  const side = x < 600 ? 0.62 : -0.52;
  q.save();
  q.translate(x, y);
  q.transform(1, 0, side, -0.26, 0, 0);
  q.globalAlpha = 0.16;
  const scale = height / 430;
  q.scale(scale, scale);
  q.drawImage(
    art[1],
    atlasX(id),
    atlasY(id),
    443,
    442,
    -rigs[id][0],
    -434,
    443,
    442,
  );
  q.restore();
}

// The stair pose is visual only: the simulation retains its original timings.
function stairPhase(actor) {
  if (reduced || actor.stairAt == null) return 1;
  return clamp(Math.floor((g.t - actor.stairAt) * 12) / 7, 0, 1);
}
function climbing(actor) {
  return stairPhase(actor) < 1;
}
function stagePose(actor) {
  const step = stairPhase(actor);
  if (step === 1)
    return { x: actor.x, y: floor(actor.f), dir: actor.face || actor.d, actor };
  const up = actor.f ? step : 1 - step;
  return {
    x: 700 + Math.sin(Math.PI * up) * 27 + (actor.x - 700) * step,
    y: 463 - 239 * up - 5 * Math.abs(Math.sin(up * Math.PI * 3)),
    dir: actor.f ? 1 : -1,
    actor: { moving: true, distance: step * 246 },
  };
}
function winterFloor(q) {
  // Perspective grout lines and warm highlights reflected from the hanging lamps.
  const stone = q.createLinearGradient(0, 0, 0, 52);
  stone.addColorStop(0, "#82635144");
  stone.addColorStop(0.4, "#e0c3ad77");
  stone.addColorStop(1, "#735348a6");
  q.fillStyle = stone;
  q.fillRect(0, 0, 1250, 52);
  for (let i = 0; i < 20; i++) {
    const x = i * 68 - 15;
    q.strokeStyle = "#38181375";
    q.lineWidth = 1.3;
    q.beginPath();
    q.moveTo(x, 0);
    q.lineTo(x + (x - 625) * 0.125, 52);
    q.stroke();
  }
  for (const y of [2, 17, 38]) {
    q.fillStyle = "#54342591";
    q.fillRect(0, y, 1250, 1);
    q.fillStyle = "#ffdda77a";
    q.fillRect(0, y + 1, 1250, 1);
  }
  for (const x of [124, 315, 412, 505, 586, 850, 951, 1114]) {
    q.save();
    q.translate(x, 19);
    q.scale(0.55, 1.3);
    glow(q, 0, 0, 39, "#ffca73ad");
    q.restore();
  }
  for (let i = 0; i < 130; i++) {
    const x = 1043 + ((i * 19.23) % 208),
      y = 6 + Math.sin(x * 0.05) * 5 + (x - 1040) * 0.05;
    oval(
      q,
      x,
      y + Math.sin(i) * 6,
      6 + (i % 10),
      2 + (i % 4),
      i % 3 ? "#dce4efc4" : "#a5acc8ba",
    );
  }
}
function baskets(q) {
  for (let j = 0; j < 4; j++) {
    q.save();
    q.translate(0, 21 - j * 6);
    q.fillStyle = "#75170e";
    q.beginPath();
    q.moveTo(2, 1);
    q.lineTo(42, 1);
    q.lineTo(38, 28);
    q.lineTo(7, 28);
    q.fill();
    for (let i = 0; i < 8; i++) {
      q.fillStyle = "#ca3820";
      q.fillRect(7 + i * 4, 2, 1.5, 24);
    }
    q.fillStyle = "#5d1510";
    q.fillRect(1, 0, 42, 5);
    q.fillStyle = "#ee5530";
    q.fillRect(1, 0, 42, 2);
    q.restore();
  }
}
function gallery(q) {
  const timber = q.createLinearGradient(0, 0, 0, 9);
  timber.addColorStop(0, "#fed799");
  timber.addColorStop(0.24, "#a5683b");
  timber.addColorStop(0.57, "#6e371f");
  timber.addColorStop(1, "#291912");
  for (const [x, w] of [
    [15, 630],
    [757, 483],
  ]) {
    for (let i = x + 2; i < x + w; i += 25) {
      const thick = (i - x - 2) % 125 === 0 ? 8 : 3.5;
      q.fillStyle = "#321e19";
      q.fillRect(i, 7, thick, 30);
      q.fillStyle = "#ca8b555c";
      q.fillRect(i, 7, 1.4, 29);
    }
    q.fillStyle = timber;
    q.fillRect(x, 0, w, 9);
  }
}
function storeDetails() {
  // Another row of tiles under the rear lane. Keep the stair, counter
  // and shelf plinths in contact with the floor at the back of the shop.
  if (ready(art[0])) scenicPart("rearTiles", 0, 420, 1045, 28, (q) => {
    const set = art[0];
    q.drawImage(set, 0, set.height * .902, set.width * 1045 / 1250,
      set.height * .066, 0, 5, 1045, 23);
    const shade = q.createLinearGradient(0, 0, 0, 28);
    shade.addColorStop(0, "#1c090300");
    shade.addColorStop(.14, "#321913");
    shade.addColorStop(.2, "#512a1b");
    shade.addColorStop(.24, "#291307c9");
    shade.addColorStop(1, "#b46a3820");
    q.fillStyle = shade;
    q.fillRect(0, 0, 1045, 28);
    q.fillStyle = "#48281a6a";
    for (let i=0; i<16; i++) {
      const x = i * 68 - 15;
      q.beginPath();
      q.moveTo(x, 28);
      q.lineTo(x - (x - 625) * .047, 5);
      q.lineTo(x - (x - 625) * .047 + 1, 5);
      q.lineTo(x + 1.3, 28);
      q.fill();
    }
  });
  scenicPart("floor", 0, 447, 1250, 52, winterFloor);
  scenicPart("baskets", 604, 394, 45, 52, baskets);
  // Warm, narrow overhead string lights with individual sockets.
  scenicPart("wire", 0, 0, 1250, 60, (q) => {
    for (const x of [35, 320, 680, 1060]) {
      const width = x === 1060 ? 170 : x === 35 ? 270 : 348;
      q.strokeStyle = "#201e19";
      q.lineWidth = 2;
      q.beginPath();
      q.moveTo(x, 10);
      q.quadraticCurveTo(x + width / 2, 47, x + width, 10);
      q.stroke();
      for (let i = 1; i < width / 19; i++) {
        const p = (i * 19) / width,
          lx = x + p * width,
          ly = 15 + 74 * p * (1 - p);
        q.fillStyle = "#29170c";
        q.fillRect(lx - 1.6, ly - 5, 3.2, 5);
        glow(q, lx, ly, 10, "#ffc467e6");
        oval(q, lx, ly, 1.7, 2.7, "#ffefb0");
      }
    }
  });
}

// Scenery in stage coordinates. Paint the individual sprigs, bulbs and
// woodwork once. The drawing loop only changes their light and occlusion.
const sceneryCache = new Map();
function onStage(x, y, w, h) {
  return (
    film ||
    (x + w >= camera.x &&
      x <= camera.x + camera.w &&
      y + h >= camera.y &&
      y <= camera.y + camera.h)
  );
}
function scenicPart(key, x, y, w, h, paint) {
  if (!onStage(x, y, w, h)) return;
  let tile = sceneryCache.get(key);
  if (!tile) {
    tile = document.createElement("canvas");
    tile.width = w * 2;
    tile.height = h * 2;
    const q = tile.getContext("2d");
    q.scale(2, 2);
    paint(q);
    sceneryCache.set(key, tile);
  }
  ctx.drawImage(tile, x, y, w, h);
}
function glow(q, x, y, r, center, edge = "#ff901000") {
  const grad = q.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, center);
  grad.addColorStop(1, edge);
  q.fillStyle = grad;
  q.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function ribbon(q, x, y) {
  q.save();
  q.translate(x, y);
  const silk = q.createLinearGradient(0, -11, 0, 20);
  silk.addColorStop(0, "#ff6240");
  silk.addColorStop(0.24, "#b41512");
  silk.addColorStop(0.48, "#630913");
  silk.addColorStop(0.72, "#d02d1b");
  silk.addColorStop(1, "#690817");
  for (const d of [-1, 1]) {
    q.save();
    q.scale(d, 1);
    q.fillStyle = silk;
    q.beginPath();
    q.moveTo(0, 1);
    q.lineTo(13, 20);
    q.lineTo(13, 14);
    q.lineTo(20, 15);
    q.lineTo(6, 0);
    q.fill();
    q.beginPath();
    q.moveTo(1, -2);
    q.bezierCurveTo(22, -18, 23, -7, 19, 6);
    q.quadraticCurveTo(16, 12, 1, 2);
    q.fill();
    oval(q, 14, 4, 5, 1.8, "#460a11");
    q.restore();
  }
  oval(q, 0, 0, 5, 6, "#a91a17");
  oval(q, -1, -3, 3, 1.4, "#ff7450");
  q.restore();
}
function garland(q, width, dip) {
  const yAt = (x) => 12 + dip * Math.sin((Math.PI * x) / width);
  for (let x = 6; x < width - 6; x += 2) {
    const y = yAt(x);
    oval(q, x, y + 3, 7, 6, "#241608a8");
    for (let j = 0; j < 4; j++) {
      const a = 2.4 * x + j * 1.6;
      q.save();
      q.translate(x, y);
      q.rotate(a);
      oval(q, 4, 0, 6, 1.9, ["#112713", "#284521", "#49652d", "#34451b"][j]);
      q.restore();
    }
  }
  for (let x = 10; x < width - 5; x += 12) {
    const y = yAt(x) + 3 * Math.sin(x);
    if (x % 36 === 10) {
      oval(q, x, y, 4, 4, "#a31810");
      oval(q, x - 1, y - 2, 1.5, 1, "#ff9b63");
    } else {
      glow(q, x, y, 10, "#ffa735e0");
      oval(q, x, y, 1.8, 2, "#ffffd3");
    }
  }
  ribbon(q, width / 2, yAt(width / 2));
}
function door(q) {
  q.fillStyle = "#35180f";
  q.fillRect(0, 0, 100, 154);
  for (let i = 0; i < 5; i++) {
    const x = 3 + i * 19;
    const wood = q.createLinearGradient(x, 0, x + 19, 0);
    wood.addColorStop(0, "#c17b44");
    wood.addColorStop(0.08, "#96552b");
    wood.addColorStop(1, "#643018");
    q.fillStyle = wood;
    q.fillRect(x, 3, 18.5, 149);
    for (let j = 1; j < 17; j += 2) {
      q.strokeStyle = j % 3 ? "#42180452" : "#eda3583d";
      q.lineWidth = 0.6;
      q.beginPath();
      q.moveTo(x + j, 4);
      q.bezierCurveTo(x + j - 3, 60, x + j + 4, 110, x + j, 150);
      q.stroke();
    }
  }
  for (const y of [6, 85]) {
    q.strokeStyle = "#431d0f";
    q.lineWidth = 4;
    q.strokeRect(9, y + 3, 82, 59);
    q.strokeStyle = "#cf8951";
    q.lineWidth = 1.5;
    q.strokeRect(10, y + 5, 80, 56);
  }
  for (const y of [18, 122]) {
    q.fillStyle = "#291816";
    q.fillRect(0, y, 15, 7);
    oval(q, 11, y + 3, 1, 1, "#ce9b59");
  }
  oval(q, 86, 79, 7, 10, "#43210f");
  oval(q, 85, 76, 6, 6, "#ad6c2a");
  oval(q, 84, 74, 4, 3, "#ffe096");
}
function cashierLayer(actor) {
  if (!onStage(765, 270, 250, 147)) return;
  const x = actor?.x ?? 869;
  ctx.save();
  ctx.beginPath();
  ctx.rect(765, 270, 243, 102);
  ctx.clip();
  puppet(ctx, 2, x, actor?.displayY ?? 417, 125, actor?.moving ? actor.d : -1, actor);
  ctx.restore();
  scenicPart(isDay() ? "counterDay" : "counter", 779, 323, 233, 64, (q) => {
    const edge = q.createLinearGradient(0, 44, 0, 57);
    edge.addColorStop(0, "#ffca85");
    edge.addColorStop(0.21, "#a05a33");
    edge.addColorStop(0.53, "#663418");
    edge.addColorStop(1, "#321911");
    q.fillStyle = edge;
    q.fillRect(0, 45, 233, 12);
    // Brass till stand, angled monitor and a glass candy jar.
    q.fillStyle = "#292127";
    q.fillRect(53, 26, 6, 17);
    q.fillRect(38, 42, 37, 3);
    q.save();
    q.translate(39, 10);
    q.rotate(-0.16);
    q.fillStyle = "#18191e";
    q.beginPath();
    q.roundRect(0, 0, 39, 26, 3);
    q.fill();
    q.fillStyle = "#55484a";
    q.fillRect(2, 2, 35, 20);
    q.fillStyle = "#ffe1a6";
    q.fillRect(2, 1, 35, 1);
    q.restore();
    if (isDay()) return;
    q.fillStyle = "#daefff50";
    q.beginPath();
    q.roundRect(93, 20, 20, 25, 5);
    q.fill();
    for (let i = 0; i < 12; i++)
      oval(
        q,
        97 + 5 * (i % 3),
        41 - 4 * Math.floor(i / 3) + Math.sin(i),
        2.6,
        2.4,
        ["#bd1c0c", "#ffbd3c", "#ffdcb2", "#de4c18"][i % 4],
      );
    q.fillStyle = "#fffbe4b0";
    q.fillRect(95, 18, 16, 3);
    q.fillRect(96, 23, 2, 18);
  });
  scenicPart("till", 786, 373, 219, 57, (q) => garland(q, 219, 17));
  if (actor?.receiptAt != null && g.t - actor.receiptAt < 1.6) {
    const age = Math.floor((g.t - actor.receiptAt) * 12) / 12;
    const h = reduced ? 24 : Math.min(24, 5 + age * 38);
    ctx.save();
    ctx.translate(856, 368);
    ctx.rotate(-0.08);
    ctx.fillStyle = "#fff3cf";
    ctx.fillRect(-6, -h, 12, h);
    ctx.fillStyle = "#775849";
    for (let i = 3; i < h - 1; i += 3)
      ctx.fillRect(-4, i - h, i % 2 ? 7 : 5, 1);
    ctx.restore();
  }
}
function fairyLights(t) {
  scenicPart("stairs", 680, 217, 380, 46, (q) => garland(q, 380, 11));
  scenicPart("store", 25, 216, 265, 50, (q) => garland(q, 265, 14));
  for (const [x, y] of [
    [212, 46],
    [510, 73],
    [880, 46],
    [310, 282],
    [411, 282],
    [503, 282],
    [1112, 289],
  ]) {
    if (!onStage(x - 79, y - 79, 158, 158)) continue;
    glow(
      ctx,
      x,
      y,
      79,
      "rgba(255,176,68," + (0.31 + 0.045 * Math.sin(t * 2 + x)) + ")",
    );
    glow(ctx, x, y, 18, "#ffe3a2aa");
  }
  // Lights on the tree and frost on the street lamp.
  if (!onStage(518, 264, 104, 144)) return;
  // Four alternating circuits of bulbs. Their warm halos are invariant.
  for (let circuit = 0; circuit < 4; circuit++) {
    ctx.globalAlpha = 0.5 + 0.48 * Math.cos(t * 2 + circuit * 11);
    scenicPart("bulbs" + circuit, 518, 264, 104, 144, (q) => {
      for (let i = circuit; i < 21; i += 4) {
        const y = 11 + i * 6,
          x = 52 + Math.sin(i * 2.7) * (6 + i * 1.55);
        glow(q, x, y, 9, "#ffb334");
        oval(q, x, y, 1.6, 1.6, "#fff9ce");
      }
    });
  }
  ctx.globalAlpha = 1;
}
function atmosphere(t) {
  if (!g || state === "end" || reduced) return;
  // A short puff of condensation in the outdoor smoking area.
  if (!g.f && g.x > 1060 && !g.moving) breathCloud(t, g.x, 355, g.face);
}
function breathCloud(t, x, y, dir) {
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const p = (t * 0.63 + i * 0.044) % 1;
    ctx.globalAlpha = 0.22 * Math.sin(Math.PI * p);
    oval(
      ctx,
      x + dir * (24 + p * 36),
      y - p * 34 + Math.sin(i * 3) * 3,
      4 + 10 * p,
      3 + 6 * p,
      "#fff9f3",
    );
  }
  ctx.restore();
}
function lightFrame() {
  if (highContrast) return;
  const { x, y, w, h } = camera;
  const shade = ctx.createRadialGradient(
    x + w * 0.5,
    y + h * 0.46,
    w * 0.22,
    x + w * 0.5,
    y + h * 0.46,
    Math.hypot(w, h) * 0.54,
  );
  shade.addColorStop(0, "#13091700");
  shade.addColorStop(1, "#0a0c227a");
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);
}

const art = ["store", "idle", "reactions", "parking", "tram"].map((name) => {
  const img = new Image();
  img.src = "./assets/" + name + ".webp";
  return img;
});
const preview = $("preview").getContext("2d");
let zoomed = phoneView(),
  camera = { x: 0, y: 0, w: 1250, h: 500 };
const markerX = (i) => (i === 2 ? 829 : i === 7 ? 952 : zones[i].x);
const markers = [0, 1, 6, 2, 7, 9, 3, 4, 5, 8];
const ready = (img) => img.complete && img.naturalWidth;
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
function oval(q, x, y, w, h, color) {
  q.fillStyle = color;
  q.beginPath();
  q.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  q.fill();
}
function badge(text, x, y, bg = "#102432ed", color = "#fff1cf", size = 15) {
  ctx.font = "bold " + size + "px system-ui";
  const w = Math.min(camera.w - 8, ctx.measureText(text).width + 18);
  // Keep the text inside the camera. Never move a clickable label away
  // from its hit box when the destination is off screen.
  if (zoomed && !film && g && state !== "end" && !g.snow) {
    const left = camera.x,
      right = left + camera.w;
    if (
      x < left ||
      x > right ||
      y < camera.y + 13 ||
      y > camera.y + camera.h - 13
    )
      return;
    if (size === 13 || size === 14 || text === "↕") {
      if (x - w / 2 < left || x + w / 2 > right) return;
    } else x = clamp(x, left + w / 2 + 3, right - w / 2 - 3);
  }
  x = clamp(x, w / 2 + 2, 1248 - w / 2);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 13, w, 26, 8);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 5, w - 14);
  return { x, y, w };
}
const targets = [];
function marker(action, f, ...args) {
  const box = badge(...args);
  if (box) targets.push({ ...box, action, f });
}
function costume(q, look, stride) {
  if (look.glasses) {
    q.strokeStyle = "#271919";
    q.lineWidth = 4;
    const y = stride ? 86 : 98;
    for (let x of [255, 286]) {
      q.beginPath();
      q.ellipse(x, y, x === 255 ? 18 : 12, 20, -0.26, 0, 7);
      q.stroke();
    }
    q.beginPath();
    q.moveTo(238, y);
    q.lineTo(193, y + 16);
    q.stroke();
  }
  if (!look.hat) return;
  q.save();
  q.translate(221, stride ? 26 : 33);
  q.rotate(-0.29);
  const santa = look.hat === 1;
  const wool = q.createLinearGradient(-84, 0, 80, 0);
  wool.addColorStop(0, santa ? "#6a171e" : "#101d33");
  wool.addColorStop(0.7, santa ? "#cf332b" : "#3e5a80");
  wool.addColorStop(1, santa ? "#f0653c" : "#6583a0");
  oval(q, 0, 0, 76, 52, wool);
  for (let i = -68; i < 75; i += 9) {
    q.fillStyle = "#ffffff15";
    q.fillRect(i, -21, 3, 35);
  }
  oval(q, santa ? -52 : 0, -48, 18, 18, "#fff0cf");
  q.fillStyle = santa ? "#ffebc5" : "#1a2e47";
  q.beginPath();
  q.roundRect(-81, 0, 162, 26, 13);
  q.fill();
  for (let i = -72; i < 76; i += 5) {
    q.fillStyle = santa ? "#9f663434" : "#ffffff27";
    q.fillRect(i, 4, 2, 18);
  }
  q.restore();
}
const windowsAndLot = [
  [1064, 252, 186, 194],
  [65, 300, 126, 126],
  [443, 67, 133, 78],
  [818, 57, 139, 65],
];
// Snowy vestibule. The two leaves run on separate tracks behind the jambs.
function entrance(t) {
  if (!film && (camera.x > 263 || camera.y + camera.h < 250)) return;
  const live = g && state !== "end" && !film;
  const distance = live
    ? g.clients.reduce((d, n) => Math.min(d, Math.abs(n.x - 135)), 200)
    : 200;
  const open = reduced
    ? 0
    : Math.round(clamp((110 - distance) / 65, 0, 1) * 8) / 8;
  ctx.save();
  ctx.beginPath();
  ctx.rect(53, 270, 166, 175);
  ctx.clip();
  ctx.fillStyle = "#32425e";
  ctx.fillRect(53, 270, 166, 175);
  if (ready(art[3])) ctx.drawImage(art[3], -8, 258, 482, 192);
  ctx.fillStyle = "#819acf42";
  ctx.fillRect(53, 270, 166, 175);
  for (let i = 0; i < 35; i++) {
    const x = 55 + ((i * 137 + t * 10) % 165),
      y = 270 + ((i * 37 + t * (26 + (i % 12))) % 172);
    oval(ctx, x, y, 1 + (i % 2), 1 + (i % 2), "#f1f6ffe0");
  }
  for (const d of [-1, 1]) {
    ctx.save();
    ctx.translate(136 + d * open * 66, 270);
    ctx.scale(d, 1);
    glassLeaf();
    ctx.restore();
  }
  ctx.restore();
  scenicPart("portal", 27, 237, 220, 224, (q) => {
    for (const x of [18, 190]) {
      q.fillStyle = "#241a1e";
      q.fillRect(x, 26, 12, 181);
      q.fillStyle = "#865236";
      q.fillRect(x + 2, 29, 2, 178);
      q.save();
      q.translate(x + 17, 30);
      q.rotate(Math.PI / 2);
      garland(q, 130, 2);
      q.restore();
    }
    q.fillStyle = "#20181a";
    q.fillRect(20, 25, 181, 13);
    q.fillStyle = "#70412c";
    q.fillRect(20, 26, 181, 3);
    q.save();
    q.translate(6, 0);
    garland(q, 206, 6);
    q.restore();
    q.save();
    q.translate(109, 16);
    q.scale(1.64, 1.52);
    ribbon(q, 0, 0);
    q.restore();
    q.fillStyle = "#312526";
    q.beginPath();
    q.moveTo(24, 207);
    q.lineTo(193, 207);
    q.lineTo(202, 221);
    q.lineTo(15, 221);
    q.fill();
    q.fillStyle = "#aa897866";
    for (let i = 24; i < 198; i += 4) q.fillRect(i, 209, 1, 11);
  });
  if (open)
    glow(
      ctx,
      136,
      438,
      100,
      "rgba(177,208,255," + open * 0.35 + ")",
      "#89aaff00",
    );
}
function glassLeaf() {
  const q = ctx;
  q.fillStyle = "#36496866";
  q.fillRect(0, 0, 84, 175);
  q.fillStyle = "#d6ebff25";
  q.beginPath();
  q.moveTo(9, 86);
  q.lineTo(65, 10);
  q.lineTo(79, 10);
  q.lineTo(9, 110);
  q.fill();
  q.strokeStyle = "#20191d";
  q.lineWidth = 7;
  q.strokeRect(3, 3, 78, 169);
  q.strokeStyle = "#bf875c";
  q.lineWidth = 1;
  q.strokeRect(6, 6, 71, 163);
  q.fillStyle = "#21191b";
  q.fillRect(0, 89, 82, 6);
  q.fillStyle = "#ad805d";
  q.fillRect(2, 89, 78, 1.5);
  q.fillStyle = "#130f13";
  q.fillRect(9, 72, 7, 43);
  q.fillStyle = "#d19863";
  q.fillRect(10, 73, 2, 41);
  for (let j = 0; j < 20; j++)
    oval(q, 8 + 3.5 * j, 166, 3, 1 + (j % 4), "#d4dfec91");
}
// A foreground payment gesture follows the 2.25 second checkout beat.
function payCard(n, t, center = n.x) {
  if (n.mode !== "pay" || n.moving) return;
  const u = reduced
    ? 1
    : clamp(Math.min((2.25 - n.until + t) * 2.5, (n.until - t) * 2.5), 0, 1);
  const x = center + 23 + u * 23,
    y = 401 - 29 * u;
  const cloth = ["#594031", "#c88e39", "#862c29", "#28354a"][n.type - 4];
  limb(ctx, [center + 7, 389], [center + 18, 404], 11, cloth, "#291c21");
  limb(ctx, [center + 18, 404], [x, y], 10, cloth, "#291c21");
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.16 - u * 0.24);
  ctx.fillStyle = "#152433";
  ctx.fillRect(-1, -10, 21, 14);
  ctx.fillStyle = "#368581";
  ctx.fillRect(0, -10, 19, 12);
  ctx.fillStyle = "#ffe39b";
  ctx.fillRect(12, -7, 4, 4);
  oval(ctx, 0, 0, 6, 5, "#db9865");
  ctx.restore();
  if (u === 1) glow(ctx, x + 17, y - 8, 12, "#59ffb8ad", "#2cffa100");
}

function setLayer(t) {
  if (reduced) t = 0;
  if (ready(art[0])) ctx.drawImage(art[0], 0, 0, 1250, 500);
  storeDetails();
  fairyLights(t);
  stageLighting();
  if (film || camera.y <= 226) galleryTree(t);
  // Snow behind glass and outside the shop
  ctx.save();
  ctx.beginPath();
  for (const box of windowsAndLot) ctx.rect(...box);
  ctx.clip();
  if (!reduced)
    windowsAndLot.forEach(([left, top, w, h], i) => {
      if (isDay() && i === 1) return;
      if (
        !film &&
        (left > camera.x + camera.w ||
          left + w < camera.x ||
          top > camera.y + camera.h ||
          top + h < camera.y)
      )
        return;
      const count = i === 0 ? 48 : 13;
      for (let j = 0; j < count; j++) {
        const x = left + ((j * 173 + 12 + Math.sin(j + t) * 9) % w);
        const y = top + ((j * 71 + t * (19 + (j % 35))) % h);
        const r = 0.7 + (j % 4) * 0.43;
        oval(ctx, x, y, r, r, j % 2 ? "#fffef3cf" : "#ddeeffa8");
      }
    });
  ctx.restore();
  if (!isDay()) entrance(t);
  if (!g?.usedWC || state === "end") {
    scenicPart("door", 1096, 66, 100, 154, door);
    if (!isDay()) badge("WC", 1145, 110);
  }
}
// A separate projection for each canvas. Never feed display positions back
// into the shop clock, patrol distances, targeting, RNG or saved actors.
const castViews = new WeakMap();
// Keep one transient trajectory per actual actor, independent of ticket order.
// The overview and live canvas can render at different rates or in either order.
let stageHistory = null;
function resetStageTravel() { stageHistory=null; }
function travelCast(cast) {
  const {player,boss,cashier}=cast;
  const actors = [...cast.points.values()].filter(p=>p!==player);
  for (const p of actors) {
    p.source = p===boss ? g.manager : p.actor;
    p.baseY = p.y;
    p.scale = 1;
    p.dir ??= p.source.d;
  }
  const last = stageHistory;
  // Loading a save, remounting a model or manually setting a new position at
  // a frozen timestamp is an explicit scene change. A second draw is not.
  const resume=last && last.owner===g && last.time<=g.t &&
    (last.time!==g.t || (last.player===player.x && actors.every(p=>{
      const a=last.poses.get(p.source);
      return !a || a.raw===p.source.x;
    })));
  const dt=resume ? Math.min(.12,g.t-last.time) : 0;
  const poses=new Map();
  for(const p of actors){
    const was=resume && last.poses.get(p.source);
    p.raw=p.source.x;
    p.stride=was ? was.stride : (p.actor.distance||0);
    p.step=0;
    p.depth=0;
    poses.set(p.source,p);
    if(!was){
      if(resume && p.source.mode==="approach")p.x=p.raw;
      continue;
    }
    if(!dt) {
      // The HUD, camera, marker picker and map observe the same exposure.
      Object.assign(p,{x:was.x,y:was.y,step:was.step,scale:was.scale,depth:was.depth,dir:was.dir});
      continue;
    }
    const natural=p===boss && climbing(g.manager) ? stagePose(g.manager).x : p.raw;
    // Keep an oncoming shopper near the shelf while the employee passes.
    // Avoid pushing the entire queue ahead of a moving player.
    if(Math.abs(p.baseY-player.y)<120 && Math.abs(natural-player.x)<93 &&
       (g.moving || p.actor.moving) && Math.abs(natural-p.x)<=104) p.x=natural;
    if (p.source.mode==="exit") {
      // Join the actual exit path before the actor leaves the simulation.
      // A departing group should disappear at the door, never at a shelf.
      const remaining=cast.worker ? 1220-p.raw : p.raw-65;
      p.x += (natural-p.x)*clamp((200-remaining)/90,0,1);
    }
    const dx=p.x-was.x;
    const speed=p===cashier?80:185;
    const limit=dt*speed;
    const step=clamp(dx,-limit,limit);
    p.x=was.x+step;
    p.step=step;
    // A sidestep doesn't flip a customer away from the conversation.
    // Only turn around for a sustained detour while walking.
    if(p.source.moving && Math.abs(dx)>50 && p!==cashier && !climbing(p.source))
      p.dir=Math.sign(step);
  }
  // The farther puppet yields a little floor space and appears smaller.
  // Sort by the previous depth, so two passers never swap who's in front
  // simply because a task gained priority or a customer left the queue.
  let towardCamera = 0;
  if(resume && dt) {
    const front=[player];
    const previous=p=>last.poses.get(p.source)?.depth||0;
    actors.sort((a,b)=>previous(a)-previous(b) ||
      Math.abs(a.step)-Math.abs(b.step) || (a.source.ticket||0)-(b.source.ticket||0));
    for(const p of actors) {
      const was=last.poses.get(p.source);
      if(!was){front.push(p);continue}
      const behindTill=p===cashier;
      let amount=0;
      for(const q of front){
        if(q===cashier || q.depth>20 || Math.abs(q.y-p.baseY)>=110)continue;
        const gap=Math.abs(q.x-p.x);
        const ratio=clamp((79-gap)/59,0,1);
        const weight = ratio * ratio * (3 - 2 * ratio);
        amount = Math.max(amount, weight);
        if (q === player && !behindTill && player.y >= 455 && !climbing(g))
          towardCamera = Math.max(towardCamera, weight * 12);
      }
      // Both walkers give way, so the rear puppet stays on the floor.
      // Avoid stepping up the shop wall when passing the register.
      const lift = behindTill ? 70 : p.baseY < 305 ? 17 : clamp(p.baseY - 430, 0, 33);
      const limit = dt * (behindTill ? 220 : 155);
      p.depth=was.depth+clamp(amount*lift-was.depth,-limit,limit);
      p.y=p.baseY+(behindTill?1:-1)*p.depth;
      if(!behindTill) p.scale=1-p.depth*.0008;
      p.stride+=Math.hypot(p.step,p.depth-was.depth);
      if(!behindTill)front.push(p);
    }
  }
  for(const p of actors){
    if (!reduced && p!==cashier && !climbing(p.source) && !reacting(p.source) &&
        p.source.mode!=="pay" && (p.source.moving || Math.abs(p.step)>.15 || p.depth>1))
      p.walk={...p.actor,moving:true,distance:p.stride,d:p.dir};
    p.markerY=Math.max(256,303-p.depth*.82);
  }
  const previousStep = resume ? last.frontStep : 0;
  const frontStep = previousStep + clamp(towardCamera - previousStep, -dt * 76, dt * 76);
  player.y += frontStep;
  stageHistory={owner:g,player:player.x,time:g.t,poses,frontStep};
}

function stageCast() {
  const player = stagePose(g),
    boss = stagePose(g.manager);
  const points = new Map([["player", player]]);
  const clients = g.clients.map((actor, i) => ({
    actor,
    id: "customer:" + (actor.ticket ?? i),
    x: actor.x,
    y: 455,
  }));
  const cashier = { x: g.cashier.x, y: 417, actor: g.cashier };
  const worker = isDay()
    ? { x: g.day.worker.x, y: 450, actor: g.day.worker }
    : null;
  const guard =
    !worker && g.level === 2 ? { x: g.guard.x, y: 445, actor: g.guard } : null;
  const focus = worker && (g.day.focus || g.day.job?.target || g.day.route?.id);
  const cast = {
    owner: g,
    points,
    player,
    boss,
    cashier,
    clients,
    worker,
    guard,
  };
  const slots = [
    { id: "cashier", pose: cashier },
    { id: "manager", pose: boss },
  ];
  if (worker) slots.push({ id: "worker", pose: worker });
  if (guard) slots.push({ id: "guard", pose: guard });
  for (const pose of clients) slots.push({ id: pose.id, pose });
  // Give the person we're talking to the nearest free place by the player.
  // The cashier stays behind her counter even when the player stands at it.
  const rank = ({ id, pose }) =>
    id === "cashier"
      ? 0
      : id === focus
        ? 1
        : id === "manager"
          ? 2
          : pose.actor.mode === "pay"
            ? 3
            : pose.actor.asking
              ? 4
              : 5;
  slots.sort((a, b) => rank(a) - rank(b));
  const lane = [];
  for (const { id, pose } of slots) {
    points.set(id, pose);
    if (pose.y < 315) continue;
    lane.push(pose);
  }
  // At high occupancy, keep enough space for every subsequent puppet.
  // An interval can host floor(length / gap) - 1 people between anchors.
  // Snapping to an interval boundary is only necessary for a packed store.
  const gap = lane.length >= 15 ? 70 : lane.length >= 12 ? 74 : 80;
  const taken = [35 - gap, ...(player.y >= 315 ? [player.x] : []), 1215 + gap];
  const capacity = (width) => Math.max(0, Math.floor((width + 1e-6) / gap) - 1);
  for (let i = 0; i < lane.length; i++) {
    const pose = lane[i],
      till = pose === cashier;
    let room = 0;
    for (let j = 1; j < taken.length; j++)
      room += capacity(taken[j] - taken[j - 1]);
    let distance = Infinity,
      index = 0,
      best = pose.x;
    for (let j = 1; j < taken.length; j++) {
      const a = taken[j - 1],
        b = taken[j];
      const lo = Math.max(a + gap, till ? 805 : 35),
        hi = Math.min(b - gap, till ? 968 : 1215);
      if (hi < lo - 1e-6) continue;
      let x = clamp(pose.x, lo, hi);
      const lost = capacity(b - a) - capacity(x - a) - capacity(b - x);
      if (room - lost < lane.length - i - 1) {
        const left = a + gap * Math.floor((x - a + 1e-6) / gap);
        const right = b - gap * Math.floor((b - x + 1e-6) / gap);
        x = left < lo || (right <= hi && right - x < x - left) ? right : left;
        if (x < lo - 1e-6 || x > hi + 1e-6) continue;
      }
      const d = Math.abs(x - pose.x);
      if (d < distance || (d === distance && pose.actor.d === -1)) {
        best = x;
        distance = d;
        index = j;
      }
    }
    pose.x = best;
    taken.splice(index, 0, best);
  }
  if (
    player.y < 315 &&
    Math.abs(boss.y - player.y) < 122 &&
    Math.abs(boss.x - player.x) < 80
  )
    boss.x =
      player.x +
      ((boss.x < player.x && player.x >= 115) || player.x > 1135 ? -80 : 80);
  travelCast(cast);
  castViews.set(ctx.canvas, cast);
  return cast;
}
function puppetVisible(p) {
  return onStage(p.x - 70, p.y - 178, 140, 188);
}
function castX(id, fallback, canvas = ctx.canvas) {
  const cast = castViews.get(canvas);
  return cast?.owner === g ? (cast.points.get(id)?.x ?? fallback) : fallback;
}
// Depth-sort the puppets, their arms and held items together. Keep the
// employee on the nearest lane. The till has its own mask and apron.
function drawAisle(cast, t) {
  const {cashier,boss,guard,worker}=cast;
  cashierLayer({...g.cashier,x:cashier.x,displayY:cashier.y});
  if(worker)drawDayCandy(t);
  const aisle=[boss,...cast.clients];
  if(worker)aisle.push(worker);
  if(guard)aisle.push(guard);
  aisle.sort((a,b)=>a.y-b.y);
  for(const p of aisle) {
    if(!puppetVisible(p))continue;
    const actor=p.walk||p.actor;
    ctx.save();
    if (actor.mode==="exit") {
      const remaining=worker ? 1220-p.raw : p.raw-65;
      ctx.globalAlpha*=clamp(remaining/42,0,1);
    }
    ctx.translate(p.x,p.y);
    ctx.scale(p.scale,p.scale);
    ctx.translate(-p.x,-p.y);
    if(p===boss)puppet(ctx,1,p.x,p.y,154,p.dir,actor);
    else if (p===guard)puppet(ctx,3,p.x,p.y,134,p.dir,actor);
    else if(p===worker){
      puppet(ctx,0,p.x,p.y,151,p.dir,{...actor,dayProp:actor.mode==="carry"},
        {hue:135,glasses:true,hat:2});
      if(actor.mode==="carry")dayArt.parcel(actor,false,1,p);
    } else {
      puppet(ctx,actor.type,p.x,p.y,actor.type===5?128:138,p.dir,actor);
      if(actor.mode==="pay"){
        ctx.translate(0,p.y-455);
        payCard(actor,t,p.x);
      }
    }
    ctx.restore();
  }
}

// One readable line at a time. HTML wraps with the selected language and
// text size. Only a speaker change writes to the live region.
let speechOwner,
  speechUntil = 0,
  speechId,
  speechLine;
function castSpeech(cast, alert) {
  const el = $("speech");
  if (!el) return false;
  const day = !!cast.worker;
  if (speechOwner !== g) {
    speechOwner = g;
    speechId = null;
  }
  const visible = (p) =>
    p &&
    Math.abs(p.y - cast.player.y) < 125 &&
    p.x >= camera.x &&
    p.x <= camera.x + camera.w;
  const blocked =
    state !== "play" ||
    choice.open ||
    bookPage ||
    climbing(g) ||
    !$("cutaway").hidden ||
    (day && !$("dayToast").hidden);
  const urgent = alert && visible(cast.boss) && !climbing(g.manager);
  let id, line;
  if (urgent) {
    id = "manager";
    line = alert;
  } else {
    let best = -Infinity;
    for (const [key, p] of cast.points) {
      if (key === "player" || !visible(p)) continue;
      const n = p.actor;
      if (!Array.isArray(n.line) || !(n.talk > g.t || (!day && reacting(n))))
        continue;
      const rank =
        (key === g.day?.focus ? 800 : 0) +
        (key === speechId && speechUntil > g.t ? 500 : 0) +
        (n.asking ? 130 : 0) -
        Math.abs(p.x - cast.player.x);
      if (rank > best) {
        best = rank;
        id = key;
        line = n.line;
      }
    }
  }
  if (id && (id !== speechId || speechLine !== line)) {
    speechUntil = g.t + 1.9;
    speechId = id;
    speechLine = line;
  }
  // A cutaway or a notification may have covered the whole utterance.
  if (blocked && id) speechUntil = g.t + 1.9;
  if (
    !id &&
    speechUntil > g.t &&
    visible(cast.points.get(speechId)) &&
    speechLine &&
    cast.points.get(speechId).actor.line === speechLine
  ) {
    id = speechId;
    line = speechLine;
  }
  if (blocked || !id) {
    if (!el.hidden) el.hidden = true;
    return false;
  }
  const label =
    id === "manager"
      ? tr("Șeful", "Boss")
      : id === "worker"
        ? tr("Colegul", "Clerk")
        : id === "cashier"
          ? tr("Casierița", "Cashier")
          : tr("Client", "Shopper") +
            (day ? " " + cast.points.get(id).actor.ticket : "");
  const text = tr(...line);
  if (el.firstElementChild.textContent !== label)
    el.firstElementChild.textContent = label;
  if (el.lastElementChild.textContent !== text)
    el.lastElementChild.textContent = text;
  el.classList.toggle("bossLine", id === "manager");
  el.classList.toggle("upstairs", day && !!g.f);
  if (el.hidden) el.hidden = false;
  const p = cast.points.get(id);
  oval(ctx, p.x, p.y + 1, 17, 3, "#ffca67");
  return true;
}
function actors(t) {
  if (!g || state === "end") {
    displayCast(reduced ? 0 : t);
    return;
  }
  const m = g.manager,
    cast = stageCast();
  const { boss, player } = cast;
  if (!g.distraction && !climbing(m)) {
    ctx.fillStyle = "#ffc56142";
    ctx.beginPath();
    ctx.moveTo(boss.x, boss.y - 101);
    ctx.lineTo(m.x + m.d * 190, boss.y - 127);
    ctx.lineTo(m.x + m.d * 190, boss.y);
    ctx.fill();
  }
  drawAisle(cast,t);
  const guest =
    !g.f &&
    !g.hidden &&
    !g.moving &&
    !climbing(g) &&
    g.clients.find(
      (n) =>
        !n.leaving &&
        n.talk > t &&
        Math.abs(n.x - g.x) < 139 &&
        Math.abs(n.x - g.x) > 47,
    );
  if (guest) {
    player.dir = Math.sign(
      cast.clients.find((p) => p.actor === guest).x - player.x,
    );
    player.actor = {
      ...player.actor,
      serving: true,
      speaking: guest.talk - t < 1,
    };
  }
  puppet(ctx, 0, player.x, player.y, 159, player.dir, player.actor, g);
  const speaking = castSpeech(cast, managerLines[m.mode]);
  if (climbing(g)) return;
  oval(ctx, g.x, floor(g.f), 25, 3, "#89ffca");
  if (!speaking && $("cutaway").hidden && !g.fx.some((a) => g.t - a.t < 1.6))
    badge(g.name, g.x, floor(g.f) - 179, "#184637", "#fffbe7");
}
function foreground(t) {
  if (reduced) t = 0;
  scenicPart("rail", 0, 189, 1250, 37, gallery);
  // Front edge of the wooden gallery
  ctx.fillStyle = "#30161399";
  ctx.fillRect(0, 227, 1250, 5);
  if (onStage(0, 227, 1250, 9))
    for (
      let x = 14 + 27 * Math.max(0, Math.floor((camera.x - 14) / 27));
      x < Math.min(1250, camera.x + camera.w + 3);
      x += 27
    )
      oval(
        ctx,
        x,
        231,
        2.4,
        2.4,
        Math.sin(t * 2 + x) > 0 ? "#ffe9a4" : "#c78342",
      );
  if (!g || state === "end" || isDay()) return;
  if (typeof drawWinterSet === "function") drawWinterSet(ctx, t, true);
  if (climbing(g)) return;
  if (
    $("speech")?.hidden !== false &&
    $("cutaway").hidden &&
    zoomed &&
    g.f === g.manager.f &&
    !g.distraction &&
    !climbing(g.manager)
  ) {
    const x = castX("manager", g.manager.x);
    const left = x < camera.x,
      right = x > camera.x + camera.w;
    if (left || right) {
      const label = tr("Șef", "Boss");
      badge(
        left ? "‹ " + label : label + " ›",
        left ? camera.x + 39 : camera.x + camera.w - 39,
        camera.y + 22,
        "#812d1c",
        "#fff4d8",
        15,
      );
    }
  }
  for (const i of markers) {
    const z = zones[i];
    if (zoomed && z.f !== g.f) continue;
    pin(i, z.f, markerX(i), floor(z.f) + 17);
  }
  for (const f of zoomed ? [g.f] : [0, 1])
    marker("stairs", f, "↕", 700, floor(f) + 17);
  for (const a of g.fx) {
    const age = g.t - a.t;
    ctx.save();
    ctx.globalAlpha = clamp(1 - age / 3, 0, 1);
    if (age < 1.6 && $("cutaway").hidden && $("speech")?.hidden !== false)
      badge(
        "✦ " + tr(pranks[a.k][2], pranks[a.k][3]),
        clamp(
          a.x + (a.x > 620 ? -224 : 224),
          camera.x + 122,
          camera.x + camera.w - 122,
        ),
        floor(a.f) - 156,
        "#16343d",
        "#ffdf97",
      );
    for (let j = 0; j < (reduced ? 0 : 14); j++) {
      ctx.fillStyle = ["#ffd678", "#e64235", "#75e29c"][j % 3];
      ctx.fillRect(
        a.x + Math.cos(j * 2.4) * age * 35,
        floor(a.f) - 65 + Math.sin(j * 2.4) * age * 35,
        6,
        6,
      );
    }
    ctx.restore();
  }
  if (g.stink > 0)
    for (let j = 0; j < 20; j++)
      oval(
        ctx,
        (j * 53 + t * 28) % 1200,
        j % 2 ? 175 : 390,
        22,
        22 + 12 * Math.sin(t + j),
        "#97cc4538",
      );
}
function targetRadius() {
  return clamp((22 * 1250) / Math.max(1, c.clientWidth), 45, 96);
}
function throwScene() {
  const shots = g.shots || [],
    age = shots.length ? g.t - shots[shots.length - 1].at : 1;
  puppet(ctx, 0, 1085, 476, 278, -1, { displayTime: g.t, throwAge: age }, g);
  if (reduced) return;
  breathCloud(g.t, 1070, 284, -1);
  for (const shot of shots) {
    const u = (g.t - shot.at) / 0.36;
    if (u > 2) continue;
    if (u < 1) {
      for (let j = 3; j >= 0; j--) {
        const k = Math.max(0, u - j * 0.046),
          x = 986 + (shot.x - 986) * k,
          y = 292 + (shot.y - 292) * k - 495 * k * (1 - k);
        oval(ctx, x, y, 14 - j * 3, 14 - j * 3, j ? "#e0eeff77" : "#bad4ef");
        if (!j) oval(ctx, x - 1, y - 3, 13, 11, "#fff");
      }
    } else {
      const v = u - 1;
      ctx.save();
      ctx.globalAlpha = 1 - v;
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4,
          r = (46 + (i % 5) * 14) * v;
        oval(
          ctx,
          shot.x + Math.cos(a) * r,
          shot.y + Math.sin(a) * r - 55 * v + 86 * v * v,
          6,
          5,
          shot.landed ? "#fff" : "#b9d1ef",
        );
      }
      if (shot.landed)
        badge(
          "+75",
          shot.x,
          shot.y - 64 - v * 60,
          "#195341",
          "white",
          phoneView() ? 39 : 24,
        );
      ctx.restore();
    }
  }
}
function drawSnow() {
  ctx.fillStyle = "#092033ed";
  ctx.fillRect(0, 0, 1250, 500);
  if (ready(art[3])) ctx.drawImage(art[3], 0, 0, 1250, 500);
  ctx.fillStyle = "#162c4844";
  ctx.fillRect(0, 0, 1250, 500);
  const p = (g.onScreen = snowTarget());
  describe();
  throwScene();
  const radius = targetRadius();
  oval(ctx, p.x, p.y + radius, radius, 0.14 * radius, "#15223587");
  oval(ctx, p.x, p.y, radius + 6, radius + 6, "#54221d");
  for (const r of [45, 33, 23, 11])
    oval(
      ctx,
      p.x,
      p.y,
      (r * radius) / 45,
      (r * radius) / 45,
      r === 45 || r === 23 ? "white" : "#c63933",
    );
  badge(
    tr("Parcare · Lovește ținta", "Parking · Hit the target") +
      "   " +
      Math.ceil(g.snow) +
      "s   " +
      g.snowHits +
      (g.mode === "snow"
        ? g.snowHits === 1
          ? tr(" țintă", " hit")
          : tr(" ținte", " hits")
        : "/5"),
    625,
    90,
    "#142839",
    "white",
    phoneView() ? 36 : 24,
  );
}
// Full scenes, film and parking retain the original coordinate system.
// Close-up views keep a complete floor in frame on both phone orientations.
let rasterScale = 1,
  manualZoom = false;
function phoneView() {
  return innerWidth <= 600 || (innerHeight <= 500 && innerWidth <= 1000);
}
function sizeScene(close = false) {
  const portrait = close && innerWidth <= 600 && innerHeight > innerWidth;
  const wide = close && innerHeight <= 500 && innerWidth > innerHeight;
  const ratio = portrait
    ? 1.52
    : wide
      ? clamp(innerWidth / (innerHeight * 0.59), 2.5, 4)
      : 2.5;
  const width = phoneView()
    ? Math.min(
        1250,
        Math.max(
          720,
          Math.ceil((innerWidth * Math.min(devicePixelRatio || 1, 2.4)) / 5) *
            5,
        ),
      )
    : 1250;
  const height = Math.round(width / ratio);
  if (c.width !== width || c.height !== height) {
    c.width = width;
    c.height = height;
    c.style.aspectRatio = width + " / " + height;
  }
  rasterScale = width / 1250;
}
function draw(animatedMenu = false) {
  targets.length = 0;
  if ((film || state!=="play" || !g || g.snow) && $("speech")?.hidden===false)
    $("speech").hidden=true;
  if (film?.day) return drawDayFilm();
  if (isDay()) return drawDayView();
  const active = g && state !== "end";
  const close = !!(active && zoomed && !g.snow && !film);
  sizeScene(close);
  if (film) return drawFilm();
  camera.h = close ? 264 : 500;
  camera.w = close ? (camera.h * c.width) / c.height : 1250;
  camera.x = close ? clamp(g.x - camera.w / 2, 0, 1250 - camera.w) : 0;
  camera.y = close
    ? (500 - camera.h) * (g.f ? 1 - stairPhase(g) : stairPhase(g))
    : 0;
  if (!active && phoneView() && innerHeight > innerWidth) {
    camera.w = 625;
    camera.h = 250;
    camera.x = 420;
    camera.y = 0;
  }
  const rasterZoom = c.width / camera.w;
  ctx.setTransform(
    rasterZoom,
    0,
    0,
    rasterZoom,
    -camera.x * rasterZoom,
    -camera.y * rasterZoom,
  );
  ctx.clearRect(0, 0, 1250, 500);
  const t = active ? Math.floor(g.t * 12) / 12 : windowBeat;
  if (active && g.snow) return drawSnow();
  setLayer(t);
  if (active && typeof drawWinterSet === "function") drawWinterSet(ctx,t,false);
  actors(t);
  atmosphere(t);
  lightFrame();
  foreground(t);
  if (!active && !animatedMenu) {
    preview.clearRect(0, 0, 180, 260);
    puppet(preview, 0, 90, 244, 207, 1, false, appearance());
  }
}

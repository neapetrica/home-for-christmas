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
function scenicPart(key, x, y, w, h, paint) {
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
  if (!film && g && state !== "end" && !inCamera(870, 0)) return;
  const x = actor?.x ?? 869;
  ctx.save();
  ctx.beginPath();
  ctx.rect(765, 270, 243, 102);
  ctx.clip();
  puppet(ctx, 2, x, 417, 125, actor?.moving ? actor.d : -1, actor);
  ctx.restore();
  scenicPart("counter", 779, 323, 233, 64, (q) => {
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
  for (let i = 0; i < 21; i++) {
    const y = 275 + i * 6,
      x = 570 + Math.sin(i * 2.7) * (6 + i * 1.55);
    const a = 0.5 + 0.48 * Math.cos(t * 2 + i * 11);
    ctx.globalAlpha = a;
    glow(ctx, x, y, 9, "#ffb334");
    oval(ctx, x, y, 1.6, 1.6, "#fff9ce");
  }
  ctx.globalAlpha = 1;
}
function atmosphere(t) {
  if (!g || state === "end" || reduced) return;
  // A short puff of condensation in the outdoor smoking area.
  if (!g.f && g.x > 1060 && !g.moving) {
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.63 + i * 0.044) % 1;
      ctx.globalAlpha = 0.22 * Math.sin(Math.PI * p);
      oval(
        ctx,
        g.x + g.face * (30 + p * 36),
        355 - p * 34 + Math.sin(i * 3) * 3,
        4 + 10 * p,
        3 + 6 * p,
        "#fff9f3",
      );
    }
    ctx.globalAlpha = 1;
  }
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
function setLayer(t) {
  if (reduced) t = 0;
  if (ready(art[0])) ctx.drawImage(art[0], 0, 0, 1250, 500);
  storeDetails();
  fairyLights(t);
  // Snow behind glass and outside the shop
  ctx.save();
  ctx.beginPath();
  for (const box of windowsAndLot) ctx.rect(...box);
  ctx.clip();
  if (!reduced)
    windowsAndLot.forEach(([left, top, w, h], i) => {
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
  if (!g?.usedWC || state === "end") {
    scenicPart("door", 1096, 66, 100, 154, door);
    badge("WC", 1145, 110);
  }
}
function inCamera(x, f) {
  return (
    (!zoomed || f === g.f || climbing(g)) &&
    x > camera.x - 90 &&
    x < camera.x + camera.w + 90
  );
}
function actors(t) {
  if (!g || state === "end") {
    cashierLayer(null);
    puppet(ctx, 1, 847, 221, 158, -1);
    puppet(ctx, 0, 714, 462, 166, -1, false, appearance());
    puppet(ctx, 4, 596, 459, 148);
    puppet(ctx, 7, 1140, 458, 144, -1);
    return;
  }
  const m = g.manager;
  if (!g.distraction && !climbing(m)) {
    ctx.fillStyle = "#ffc56142";
    ctx.beginPath();
    ctx.moveTo(m.x, floor(m.f) - 101);
    ctx.lineTo(m.x + m.d * 190, floor(m.f) - 127);
    ctx.lineTo(m.x + m.d * 190, floor(m.f));
    ctx.fill();
  }
  const boss = stagePose(m),
    player = stagePose(g);
  if (inCamera(m.x, m.f) || climbing(m))
    puppet(ctx, 1, boss.x, boss.y, 154, boss.dir, boss.actor);
  const alert = managerLines[m.mode];
  if (alert && !climbing(m))
    badge(
      tr(...alert),
      m.x,
      floor(m.f) - 175,
      m.mode === "warning" ? "#9b2519" : "#493320",
    );
  cashierLayer(g.cashier);
  if (g.level === 2 && inCamera(g.guard.x, 0))
    puppet(ctx, 3, g.guard.x, 445, 134, g.guard.d, g.guard);
  for (const n of g.clients)
    if (inCamera(n.x, 0))
      puppet(ctx, n.type, n.x, 455, n.type === 5 ? 128 : 138, n.d, n);
  puppet(ctx, 0, player.x, player.y, 159, player.dir, player.actor, g);
  if (climbing(g)) return;
  oval(ctx, g.x, floor(g.f), 25, 3, "#89ffca");
  const speakers = g.clients.filter(
    (n) =>
      n.line &&
      (!zoomed || (!g.f && n.x >= camera.x && n.x <= camera.x + camera.w)),
  );
  const talking =
    speakers.find((n) => reacting(n)) || speakers.find((n) => n.talk > t);
  if (talking)
    badge(
      tr(...talking.line),
      talking.x,
      !g.f && Math.abs(talking.x - g.x) < 200 ? 256 : 284,
      "#fff2dc",
      "#2b1f1b",
    );
  badge(
    g.name,
    g.x,
    floor(g.f) -
      (alert && g.f === m.f && Math.abs(g.x - m.x) < 195 ? 204 : 179),
    "#184637",
    "#fffbe7",
  );
}
function foreground(t) {
  if (reduced) t = 0;
  scenicPart("rail", 0, 189, 1250, 37, gallery);
  // Front edge of the wooden gallery
  ctx.fillStyle = "#30161399";
  ctx.fillRect(0, 227, 1250, 5);
  for (let x = 14; x < 1250; x += 27)
    oval(
      ctx,
      x,
      231,
      2.4,
      2.4,
      Math.sin(t * 2 + x) > 0 ? "#ffe9a4" : "#c78342",
    );
  if (!g || state === "end") return;
  if (climbing(g)) return;
  if (zoomed && g.f === g.manager.f && !g.distraction && !climbing(g.manager)) {
    const left = g.manager.x < camera.x,
      right = g.manager.x > camera.x + camera.w;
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
  for (const item of loot) {
    if (g.inv.has(item.key) || (zoomed && item.f !== g.f)) continue;
    const y = floor(item.f) - 45;
    if (
      (Math.abs(g.x - item.x) > 58 || g.f !== item.f) &&
      !(
        item.f === 0 &&
        Math.abs(g.cashier.x - item.x) < 45 &&
        reacting(g.cashier)
      )
    )
      badge("+ " + zoneName(item), item.x, y, "#ffdb91", "#422910", 13);
  }
  for (const i of markers) {
    if (zoomed && zones[i].f !== g.f) continue;
    const z = zones[i];
    badge(
      (g.tasks.has(i) ? "✓ " : "") +
        (i === 2
          ? tr("Casa", "Till")
          : i === 7
            ? tr("Bomboane", "Candy")
            : zoneName(z)),
      markerX(i),
      floor(z.f) + 17,
      near(z) ? "#226147" : "#101d28ed",
      "#fff0d6",
      14,
    );
  }
  for (const f of zoomed ? [g.f] : [0, 1]) badge("↕", 700, floor(f) + 17);
  for (const a of g.fx) {
    const age = g.t - a.t;
    ctx.save();
    ctx.globalAlpha = clamp(1 - age / 3, 0, 1);
    if (age < 1.6)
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
  return clamp((22 * 1250) / Math.max(1, c.clientWidth), 45, 80);
}
function drawSnow() {
  ctx.fillStyle = "#092033ed";
  ctx.fillRect(0, 0, 1250, 500);
  if (ready(art[3])) ctx.drawImage(art[3], 0, 0, 1250, 500);
  ctx.fillStyle = "#162c4844";
  ctx.fillRect(0, 0, 1250, 500);
  const p = snowTarget();
  const radius = targetRadius();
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
      (g.mode === "snow" ? tr(" ținte", " hits") : "/5"),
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
function draw() {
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
    camera.x = 400;
    camera.y = 250;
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
  const t = Math.floor((g?.t || 0) * 12) / 12;
  if (active && g.snow) return drawSnow();
  setLayer(t);
  actors(t);
  atmosphere(t);
  lightFrame();
  foreground(t);
  if (!active) {
    preview.clearRect(0, 0, 180, 260);
    puppet(preview, 0, 90, 244, 207, 1, false, appearance());
  }
}

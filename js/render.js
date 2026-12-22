const art = ["store", "idle", "reactions", "parking", "tram"].map((name) => {
  const img = new Image();
  img.src = "./assets/" + name + ".webp";
  return img;
});
const preview = $("preview").getContext("2d");
let zoomed = innerWidth < 600,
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
  const w = ctx.measureText(text).width + 18;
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
  ctx.fillText(text, x, y + 5);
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
  q.translate(220, stride ? 43 : 53);
  q.rotate(-0.29);
  const santa = look.hat === 1;
  const wool = q.createLinearGradient(-84, 0, 80, 0);
  wool.addColorStop(0, santa ? "#6a171e" : "#101d33");
  wool.addColorStop(0.7, santa ? "#cf332b" : "#3e5a80");
  wool.addColorStop(1, santa ? "#f0653c" : "#6583a0");
  oval(q, 0, 0, 81, 62, wool);
  for (let i = -68; i < 75; i += 9) {
    q.fillStyle = "#ffffff15";
    q.fillRect(i, -21, 3, 35);
  }
  oval(q, santa ? -50 : 0, -57, 20, 20, "#fff0cf");
  q.fillStyle = santa ? "#ffebc5" : "#1a2e47";
  q.beginPath();
  q.roundRect(-87, 0, 174, 34, 15);
  q.fill();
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
  for (const [x, y] of [
    [212, 46],
    [510, 73],
    [880, 46],
    [310, 282],
    [411, 282],
    [503, 282],
    [1112, 289],
  ]) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, 86);
    light.addColorStop(
      0,
      "rgba(255,190,75," + (0.34 + 0.05 * Math.sin(t * 3 + x)) + ")",
    );
    light.addColorStop(1, "#ff912000");
    ctx.fillStyle = light;
    ctx.fillRect(x - 86, y - 86, 172, 172);
  }
  // Snow behind glass and outside the shop
  ctx.save();
  ctx.beginPath();
  for (const box of windowsAndLot) ctx.rect(...box);
  ctx.clip();
  for (let j = 0; j < (reduced ? 0 : 320); j++) {
    const x = (j * 173 + Math.sin(j + t) * 9) % 1250,
      y = (j * 71 + t * (19 + (j % 35))) % 500;
    if (
      !windowsAndLot.some(
        ([left, top, w, h]) =>
          x >= left - 2 &&
          x <= left + w + 2 &&
          y >= top - 2 &&
          y <= top + h + 2,
      )
    )
      continue;
    oval(ctx, x, y, 1 + (j % 2), 1 + (j % 2), "#fffef3cf");
  }
  ctx.restore();
  if (!g?.usedWC || state === "end") {
    ctx.fillStyle = "#613721";
    ctx.fillRect(1096, 66, 100, 154);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#8a4c29" : "#995932";
      ctx.fillRect(1100 + i * 19, 69, 18, 149);
    }
    oval(ctx, 1181, 150, 5, 5, "#ffcd76");
    badge("WC", 1145, 110);
  }
}
function inCamera(x, f) {
  return (
    (!zoomed || f === g.f) && x > camera.x - 90 && x < camera.x + camera.w + 90
  );
}
function actors(t) {
  if (!g || state === "end") {
    puppet(ctx, 2, 869, 447, 108, -1);
    puppet(ctx, 1, 847, 221, 136, -1);
    puppet(ctx, 0, 714, 462, 147, 1, false, appearance());
    puppet(ctx, 4, 625, 459, 130);
    puppet(ctx, 7, 1140, 458, 132, -1);
    return;
  }
  const m = g.manager;
  if (!g.distraction) {
    ctx.fillStyle = "#ffc56142";
    ctx.beginPath();
    ctx.moveTo(m.x, floor(m.f) - 101);
    ctx.lineTo(m.x + m.d * 190, floor(m.f) - 127);
    ctx.lineTo(m.x + m.d * 190, floor(m.f));
    ctx.fill();
  }
  if (inCamera(m.x, m.f)) puppet(ctx, 1, m.x, floor(m.f), 136, m.d, m);
  const alert = managerLines[m.mode];
  if (alert)
    badge(
      tr(...alert),
      m.x,
      floor(m.f) - 158,
      m.mode === "warning" ? "#9b2519" : "#493320",
    );
  puppet(
    ctx,
    2,
    g.cashier.x,
    447,
    108,
    g.cashier.moving ? g.cashier.d : -1,
    g.cashier,
  );
  if (g.level === 2 && inCamera(g.guard.x, 0))
    puppet(ctx, 3, g.guard.x, 445, 122, g.guard.d, g.guard);
  for (const n of g.clients)
    if (inCamera(n.x, 0)) puppet(ctx, n.type, n.x, 455, 118, n.d, n);
  puppet(ctx, 0, g.x, floor(g.f), 143, g.face, g, g);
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
      !g.f && Math.abs(talking.x - g.x) < 200 ? 275 : 309,
      "#fff2dc",
      "#2b1f1b",
    );
  badge(
    g.name,
    g.x,
    floor(g.f) -
      (alert && g.f === m.f && Math.abs(g.x - m.x) < 195 ? 198 : 166),
    "#184637",
    "#fffbe7",
  );
}
function foreground(t) {
  if (reduced) t = 0;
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
    24,
  );
}
// Keep game coordinates unchanged. Only the backing surface varies.
let rasterScale = 1;
function sizeScene() {
  const width =
    innerWidth <= 600
      ? Math.min(
          1250,
          Math.max(
            800,
            Math.ceil((innerWidth * (window.devicePixelRatio || 1)) / 5) * 5,
          ),
        )
      : 1250;
  if (c.width !== width) {
    c.width = width;
    c.height = (width * 2) / 5;
  }
  rasterScale = width / 1250;
}
sizeScene();
function draw() {
  if (film) return drawFilm();
  const active = g && state !== "end";
  const z = active && zoomed && !g.snow ? 1.9 : 1;
  camera.w = 1250 / z;
  camera.h = 500 / z;
  camera.x = z === 1 ? 0 : clamp(g.x - camera.w / 2, 0, 1250 - camera.w);
  camera.y = z === 1 || g.f ? 0 : 500 - camera.h;
  const rasterZoom = z * rasterScale;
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
  foreground(t);
  if (!active) {
    preview.clearRect(0, 0, 180, 260);
    puppet(preview, 0, 90, 244, 207, 1, false, appearance());
  }
}

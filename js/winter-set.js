// World-space details. The existing scenicPart cache rasterizes a visible
// piece once at 2x. Keep the texture seed independent of the simulation.
const drawWinterSet = (() => {
  function grain(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function shade(q, x, y, w, h, colors) {
    const fill = q.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((c, i) => fill.addColorStop(i / (colors.length - 1), c));
    return fill;
  }
  function stroke(q, color, width, x, y, u, v) {
    q.lineWidth = width;
    q.strokeStyle = color;
    q.beginPath();
    q.moveTo(x, y);
    q.lineTo(u, v);
    q.stroke();
  }

  function lamp(q) {
    const r = grain(314);
    q.translate(60, 31);
    const bronze = shade(q, -28, 0, 56, 0, [
      "#2b1d1b",
      "#594037",
      "#322627",
      "#261d20",
      "#1a161b",
      "#6a4936",
    ]);
    q.fillStyle = bronze;
    q.fillRect(-6.8, -26, 13.6, 12);
    for (let y = -25; y < -18; y += 2)
      stroke(q, "#c09665a8", 0.6, -6.3, y, 4, y);
    q.save();
    q.beginPath();
    q.moveTo(-28, 0);
    q.bezierCurveTo(-25, -24, 25, -24, 28, 0);
    q.closePath();
    q.fill();
    q.clip();
    glow(q, -12, -14, 14, "#f5c99080");
    for (let i = 0; i < 460; i++) {
      q.fillStyle = i % 2 ? "#ffe0a32a" : "#1d0c1252";
      q.fillRect(56 * r() - 28, -18 * r(), 0.4 + r(), 0.6);
    }
    q.restore();
    oval(q, 0, 0, 28.5, 5, "#4c2b1f");
    oval(q, 0, 1, 28, 4.2, "#c68947");
    oval(q, 0, 1, 26.9, 3.6, "#ffe09b");
    q.save();
    q.scale(1, 1.65);
    glow(q, 0, 8, 59, "#ffaf534f");
    q.restore();
    glow(q, 0, 2, 20, "#fff09ddc");
    oval(q, 0, 1, 23, 3.2, "#fffbe6");
    stroke(q, "#fff6be", 0.7, -22, 1, 22, 1);
  }

  function bow(q) {
    const r = grain(85);
    q.translate(27, 15);
    const velvet = shade(q, 0, -13, 0, 24, [
      "#ed6141",
      "#b21f1d",
      "#8e0b15",
      "#4d0610",
      "#b41b1d",
    ]);
    const loop = new Path2D("M1 -3 C22 -18 25 -14 22 4 Q21 15 0 3Z");
    const tail = new Path2D("M2 1 Q6 11 12 23 L14 16 22 17 Q14 11 10 0Z");
    for (const dir of [-1, 1]) {
      q.save();
      q.scale(dir, 1);
      q.rotate(dir * 0.045);
      q.fillStyle = "#26071282";
      q.translate(1, 2);
      q.fill(tail);
      q.fill(loop);
      q.translate(-1, -2);
      q.fillStyle = shade(q, 6, 4, 12, 14, ["#420510", "#a7121b", "#ca3329"]);
      q.fill(tail);
      q.fillStyle = velvet;
      q.fill(loop);
      q.clip(loop);
      q.fillStyle = "#35040d";
      q.fill(new Path2D("M5 3 Q19 -2 22 6 Q17 11 5 3"));
      for (let i = 0; i < 6; i++)
        stroke(
          q,
          i % 2 ? "#ff824548" : "#24040757",
          0.7,
          4,
          0,
          22,
          i * 2.8 - 13,
        );
      for (let i = 0; i < 180; i++) {
        q.fillStyle = i % 2 ? "#ffb17a2f" : "#2400084a";
        q.fillRect(22 * r(), -13 + 23 * r(), 0.55, 0.55);
      }
      q.restore();
    }
    oval(q, 0, 1, 5.8, 7.3, "#500517");
    oval(q, 0, -0.5, 5.4, 6.7, velvet);
    oval(q, -1.6, -5, 2.6, 0.7, "#ff935f9c");
  }

  function swag(q) {
    const r = grain(55);
    const y = (x) => 14 + 9 * Math.abs(Math.sin(((x - 6) * Math.PI) / 166));
    for (let x = 6; x <= 338; x += 2) {
      const top = y(x);
      oval(q, x, top + 3, 5, 6, "#170f09a6");
      oval(q, x, top, 5, 5, "#162110");
    }
    const pine = ["#12251a", "#394521", "#626832", "#234027", "#858049"];
    for (let x = 7; x < 337; x += 1.2) {
      for (let j = 0; j < 8; j++) {
        const dx = (r() - 0.5) * 13,
          dy = (r() - 0.5) * 17;
        stroke(
          q,
          pine[Math.floor(r() * pine.length)],
          0.8,
          x,
          y(x),
          x + dx,
          y(x) + dy,
        );
      }
    }
    for (let x = 11; x < 336; x += 7 + r() * 6) {
      const top = y(x) + (r() - 0.5) * 9;
      if (r() < 0.34) {
        oval(q, x, top + 1, 3.8, 4, "#3e1010");
        oval(q, x, top, 3.6, 3.6, r() < 0.6 ? "#a71616" : "#bc7731");
        oval(q, x - 1, top - 1.6, 1.3, 0.9, "#ffe093");
      } else {
        glow(q, x, top, 10, "#ffaa29c2");
        oval(q, x, top, 1.3, 1.6, "#fff9d7");
      }
    }
  }

  // Cloth and light sit behind silhouettes. Only the existing wooden rail
  // receives a foreground pass, leaving the stair opening completely clear.
  function rail(q) {
    const r = grain(97);
    for (let j = 0; j < 370; j++) {
      const x = r() * 630,
        y = 1 + r() * 7;
      stroke(
        q,
        j % 2 ? "#2a110f65" : "#f4be802d",
        0.5,
        x,
        y,
        x + r() * 25,
        y + r() - 0.5,
      );
    }
    const brass = shade(q, 0, 0, 0, 9, [
      "#f6cf86",
      "#a97845",
      "#734830",
      "#43221e",
      "#221617",
    ]);
    for (let x = 2; x < 630; x += 25) {
      const thick = (x - 2) % 125 === 0;
      const w = thick ? 8 : 3.5;
      q.fillStyle = "#130d1287";
      q.fillRect(x, 9, w, 4);
      stroke(q, "#d9956055", 0.6, x + 1.3, 12, x + 1.3, 34);
      if (!thick) continue;
      q.fillStyle = brass;
      q.fillRect(x, 0, w, 9);
      oval(q, x + 4, 4, 1.9, 1.9, "#2a1614");
      oval(q, x + 3.5, 3.5, 1.2, 1, "#dda667");
    }
  }
  function frost(q) {
    const r = grain(77);
    q.fillStyle = shade(q, 0, 0, 0, 16, [
      "#d0e7f792",
      "#a3cdf32b",
      "#d0e9fb00",
    ]);
    q.fillRect(0, 0, 60, 16);
    for (let x = 0; x < 60; x += 0.7) {
      const edge = Math.min(x, 60 - x);
      const h = (1 + r() * 3) * Math.max(1, 5 - edge * 0.45);
      stroke(q, "#c3d9f484", 0.6, x, 0, x + 2, h);
    }
    for (let i = 0; i < 150; i++) {
      const x = 60 * r();
      q.fillStyle = "#f3fcff7d";
      q.fillRect(x, r() * r() * 15, 0.6, 0.7);
    }
  }
  function eaves(q) {
    const r = grain(123);
    for (let x = 6; x < 202; x += 4 + r() * 8) {
      const h = 9 + r() * r() * (x < 74 ? 12 : 27);
      q.fillStyle = shade(q, x - 2, 0, 5, 0, [
        "#b2c8e293",
        "#dee9ffe3",
        "#53689395",
      ]);
      q.beginPath();
      q.moveTo(x - 2.5, 3);
      q.lineTo(x + 2.5, 3);
      q.lineTo(x + 0.8, h * 0.72);
      q.lineTo(x, h);
      q.closePath();
      q.fill();
      oval(q, x, h, 0.55, 0.8, "#f2f7ffbf");
    }
    const snow = shade(q, 0, 0, 0, 11, ["#fffaf5", "#c5c6db", "#65739e"]);
    for (let x = 5; x < 202; x += 3) oval(q, x, 4, 5, 3.6 + r() * 2, snow);
    for (let j = 0; j < 780; j++) {
      q.fillStyle = j % 2 ? "#fff6e981" : "#65709369";
      q.fillRect(4 + r() * 198, r() * 8, 0.65, 0.75);
    }
  }
  function drift(q) {
    // Keep the walkable threshold and its marker above the bank.
    const r = grain(170);
    const edge = (x) => 34 - x / 11 + Math.sin(x / 14) * 3 + Math.sin(x / 7);
    for (let x = 2; x < 233; x += 2) {
      const top = edge(x) - r() * 2;
      q.fillStyle = shade(q, 0, top, 0, 13, [
        "#f8f2f0",
        "#b2bcd4",
        "#8c95b5",
        "#737e9c",
      ]);
      q.fillRect(x, top, 2, 35 - top);
      oval(q, x, top, 3.5, 1 + r() * 2, "#f7f0eea1");
    }
    for (let i = 0; i < 1600; i++) {
      const x = r() * 233;
      const y = edge(x) + r() * (34 - edge(x)) - 6 * r();
      q.fillStyle = i % 2 ? "#fcfaff73" : "#59648a57";
      q.fillRect(x, y, 0.4 + r() * 1.6, 0.85);
    }
  }
  // The workshop wall sits between the hanging lamps and the new stock.
  // Keep the display clear of the toolboxes the player adds on the shelf.
  function block(q, x, y, w, h, color, radius = 0.8) {
    q.fillStyle = Array.isArray(color) ? shade(q, x, y, 0, h, color) : color;
    q.beginPath();
    q.roundRect(x, y, w, h, radius);
    q.fill();
  }
  const steel = ["#483431", "#ffedc5", "#a38d72", "#544846", "#281f21"];
  const rubber = ["#35272a", "#50413c", "#242128", "#140f15"];
  const enamel = [
    ["#ffe097", "#d49739", "#b46514", "#542c1c"],
    ["#ff8962", "#ac351f", "#982016", "#48150f"],
    ["#b2d8be", "#417477", "#234348", "#0c2127"],
  ];
  function timber(q, x, y, w, h, r) {
    block(q, x, y, w, h, ["#ffda87", "#a35d2c", "#67321a", "#301816"]);
    for (let i = 0; i < w; i++) {
      const start = x + r() * w;
      const yy = y + r() * h;
      stroke(
        q,
        i % 3 ? "#3213185a" : "#ffe7b13d",
        0.6,
        start,
        yy,
        Math.min(x + w, start + r() * 29),
        yy + 0.2,
      );
    }
    for (const dx of [5, w - 6]) {
      oval(q, x + dx, y + h / 2, 1.4, 1.4, "#361c19");
      oval(q, x + dx, y + h / 2 - 0.4, 0.95, 0.95, "#eab77e");
      stroke(
        q,
        "#54362a",
        0.5,
        x + dx - 0.8,
        y + h / 2,
        x + dx + 0.7,
        y + h / 2 - 0.6,
      );
    }
  }
  function drill(q, x, y, paint, facing) {
    q.save();
    q.translate(x, y);
    q.scale(facing * 0.84, 1);
    q.rotate(
      paint === enamel[0] ? -0.048 : paint === enamel[1] ? -0.022 : 0.035,
    );
    // Two bent steel hooks and a soft shadow separate the plastic from the wall.
    block(q, -12, -4, 2, 13, steel);
    block(q, 9, -4, 2, 13, steel);
    block(q, -16, -4, 39, 16, "#290f0db8", 5);
    block(q, -8, 4, 12, 25, "#2f100fb0", 4);
    block(q, -14, 23, 24, 8, "#231010a3", 2);
    stroke(q, "#201e21", 10, -5, 2, -7, 22);
    stroke(q, paint[1], 8, -5, 3, -7, 22);
    stroke(q, rubber[1], 6, -6.8, 7, -8.6, 20);
    block(q, -3, 4, 5, 5, "#20191b", 1.3);
    block(q, -16, 20, 20, 8, rubber, 1.7);
    block(q, -15, 21, 18, 3, paint);
    for (let i = 0; i < 5; i++)
      stroke(q, "#af9280", 0.6, -14 + i * 2, 24, -14 + i * 2, 26);
    block(q, 20, -1.2, 12, 2, steel);
    block(q, 14, -4, 10, 8, rubber, 2);
    block(q, 11, -6, 8, 12, steel, 2);
    block(q, 6, -7, 8, 14, rubber, 1.5);
    for (let i = 0; i < 3; i++) block(q, 7 + 2 * i, -5, 0.9, 6, "#d4b08478");
    block(q, -17, -7, 25, 14, paint, 4);
    block(q, -17, -4, 6, 9, rubber, 1.6);
    block(q, -9, -3, 12, 5, "#18161d", 1.7);
    block(q, -6, -2, 7, 2, "#f7ad5d");
    for (let i = 0; i < 3; i++) block(q, -16, -3 + i * 2, 4, 1, "#b69772");
    oval(q, -9, -5, 4, 0.65, "#fff4c18c");
    oval(q, 5, 3, 1, 1, "#4b3023");
    const r = grain(x * 3);
    for (let i = 0; i < 94; i++) {
      q.fillStyle = i % 2 ? "#27130f3b" : "#ffd5a338";
      q.fillRect(-16 + r() * 23, -6 + r() * 12, 0.52, 0.65);
    }
    q.restore();
  }
  function toolWall(q) {
    const r = grain(2412);
    block(q, 0, 1, 274, 58, ["#3e221d", "#8c502f", "#b7743c", "#522a19"]);
    // Recesses have a dark cavity and a lower lip that catches pendant light.
    for (const x of [58, 159, 251]) glow(q, x, 1, 57, "#ffcc7bdb");
    for (let x = 6; x < 270; x += 5)
      for (let y = 9; y < 54; y += 5) {
        oval(q, x, y + 0.55, 0.97, 1, "#ffdc9b7a");
        oval(q, x, y, 0.94, 0.91, "#391c14b8");
      }
    for (let i = 0; i < 1650; i++) {
      q.fillStyle = i % 2 ? "#f8d3b532" : "#38170f38";
      q.fillRect(274 * r(), 59 * r(), 1, 0.6);
    }
    timber(q, 0, 1, 274, 6, r);
    timber(q, 0, 53, 274, 6, r);
    for (const x of [1, 71, 217, 269]) {
      block(q, x, 0, 4, 58, shade(q, x, 0, 4, 0, rubber));
      for (const y of [5, 51]) oval(q, x + 2, y, 1, 1, "#b49369");
    }
    // Chrome spanners with open jaws, in six different sizes.
    for (let i = 0; i < 6; i++) {
      const x = 12 + i * 10,
        h = 34 - 2 * i;
      stroke(q, "#37151094", 4, x + 1, 19, x + 1, 19 + h);
      block(q, x - 1, 15, 2, h, shade(q, x - 1, 0, 2, 0, steel));
      for (const [dy, sy] of [
        [15, 1],
        [15 + h, -1],
      ]) {
        q.save();
        q.translate(x, dy);
        q.scale(1, sy);
        q.fillStyle = shade(q, -3, 0, 6, 0, steel);
        q.fill(new Path2D("M-1 3 Q-5 0 -2 -4 L-1 0 H1 L2 -4 Q5 0 1 3Z"));
        q.restore();
      }
    }
    drill(q, 92, 20, enamel[0], 1);
    drill(q, 149, 18, enamel[2], -1);
    drill(q, 187, 21, enamel[1], 1);
    for (let i = 0; i < 4; i++) {
      const x = 227 + i * 11;
      block(q, x, 24, 3, 25, "#27120d9e");
      block(q, x - 1, 24, 2, 24, shade(q, x - 1, 0, 2, 0, steel));
      block(q, x - 4, 10, 8, 21, rubber, 3.8);
      block(q, x - 3, 11, 6, 14, enamel[i % 3], 2.7);
      block(q, x - 4, 26, 8, 2, enamel[i % 3]);
      stroke(q, "#fff3c799", 0.75, x - 1, 13, x - 1, 22);
    }
    // Keep the display dimmer than the speaking figures in front of it.
    block(
      q,
      0,
      0,
      274,
      59,
      shade(q, 0, 0, 274, 0, ["#1e0e104d", "#4f23161a", "#280f0f59"]),
    );
  }

  function cases(q) {
    const r = grain(37);
    for (const [x, y, w, c] of [
      [1, 11, 36, 1],
      [39, 7, 33, 2],
      [9, 49, 46, 2],
      [57, 53, 22, 0],
    ]) {
      const color = enamel[c];
      block(q, x + w * 0.25, y - 3, w * 0.5, 5, rubber, 1.6);
      block(q, x + w * 0.29, y - 2, w * 0.42, 2, "#5f3018");
      block(q, x, y, w, 20, color, 2);
      block(q, x, y + 5, w, 2, rubber);
      for (const dx of [3, w - 7]) block(q, x + dx, y + 4, 4, 6, steel);
      block(q, x + w * 0.3, y + 10, w * 0.4, 5, "#211a1b");
      block(q, x + w * 0.33, y + 11, w * 0.23, 2, "#e4b46a");
      for (let i = 0; i < 95; i++) {
        q.fillStyle = i % 2 ? "#f6d19835" : "#331c1533";
        q.fillRect(x + r() * w, y + r() * 19, 0.55, 0.65);
      }
    }
    timber(q, 0, 30, 80, 5, r);
    timber(q, 0, 72, 80, 5, r);
  }

  function lamppost(q) {
    const r = grain(124);
    const iron = shade(q, 94, 0, 8, 0, [
      "#f0aa67",
      "#65545c",
      "#251f2d",
      "#586078",
    ]);
    oval(q, 94, 157, 18, 4, "#534c6488");
    block(q, 94, 10, 8, 147, iron, 4);
    block(
      q,
      89,
      132,
      18,
      25,
      shade(q, 89, 0, 18, 0, ["#d49962", "#3e3439", "#272030", "#4b5265"]),
      4,
    );
    for (const y of [14, 128]) block(q, 91, y, 14, 5, steel, 2);
    block(q, 48, 15, 50, 5, rubber, 2);
    stroke(q, "#6e6978", 3, 71, 21, 94, 36);
    stroke(q, "#c18a65", 0.8, 71, 22, 94, 37);
    block(
      q,
      45,
      13,
      7,
      20,
      shade(q, 45, 0, 7, 0, ["#3f3643", "#767a8a", "#291c25"]),
      3,
    );
    q.save();
    q.translate(48, 40);
    q.scale(0.7, 0.74);
    q.translate(-60, -31);
    lamp(q);
    q.restore();
    for (const [x, y, w] of [
      [93, 9, 10],
      [45, 13, 52],
      [90, 131, 17],
      [35, 28, 26],
    ]) {
      for (let j = 0; j < w; j += 1.4)
        oval(q, x + j, y, 2, 1 + r() * 2, "#c7cfe0");
      for (let j = 0; j < w; j++)
        oval(q, x + j, y - r() * 2, 1, 0.6, "#fffbf9a9");
    }
    const bank = shade(q, 0, 152, 0, 12, ["#f4e8d9", "#b8bfd5", "#7581a3"]);
    for (let x = 69; x < 113; x++) {
      const top = 161 - Math.sin((x - 69) / 19) * 7 - r() * 3;
      q.fillStyle = bank;
      q.fillRect(x, top, 1, 164 - top);
      oval(q, x, top, 1.8, 1, bank);
      for (let i = 0; i < 8; i++) {
        q.fillStyle = i % 2 ? "#daf1ff8a" : "#776e825c";
        q.fillRect(x, top - 2 + r() * (165 - top), 0.75, 0.65);
      }
    }
    q.scale(1, 1.8);
    glow(q, 48, 36, 48, "#ffb96052");
    glow(q, 48, 22, 18, "#ffe7b782");
  }
  function wetStone(q) {
    const r = grain(263);
    q.save();
    q.translate(39, 23);
    q.scale(1, 0.68);
    glow(q, 0, 0, 37, "#fcc38367");
    q.restore();
    for (let i = 0; i < 460; i++) {
      const dx = (r() - 0.5) * 68;
      const y = 49 * r();
      const light = r() > 0.48;
      q.fillStyle = light
        ? Math.abs(dx) < 9
          ? "#ffe8bd66"
          : "#ffda872b"
        : "#3e160f21";
      q.fillRect(37 + dx, y, 1 + r() * 5, 0.22 + r() * 0.74);
    }
  }
  const lamps = [
    [212, 46],
    [510, 73],
    [880, 46],
    [310, 282],
    [411, 282],
    [503, 282],
  ];
  return function drawWinterSet(q, t, front) {
    if (front) {
      scenicPart("winter:rail-l", 15, 189, 630, 37, rail);
      scenicPart("winter:rail-r", 757, 189, 483, 37, rail);
      return;
    }
    scenicPart("winter:frost", 442, 62, 60, 20, frost);
    scenicPart("winter:frost", 522, 62, 60, 20, frost);
    scenicPart("winter:frost", 900, 57, 60, 20, frost);
    scenicPart("winter:eaves", 1048, 249, 202, 38, eaves);
    scenicPart("winter:drift", 1017, 466, 233, 34, drift);
    scenicPart("winter:swag", 294, 219, 344, 36, swag);
    scenicPart("winter:bow", 130.5, 227, 54, 41, bow);
    scenicPart("winter:bow", 432.5, 227, 54, 41, bow);
    scenicPart("winter:bow", 843, 225, 54, 41, bow);
    if (isDay()) scenicPart("winter:bow", 1052.5, 263, 54, 41, bow);
    const dark = g?.day && g.day.lightsUntil > g.t;
    if (isDay()) scenicPart("winter:post", 1137, 282, 113, 166, lamppost);
    // The light switch operates after the base scenery is painted. Dim
    // these overlays as well to keep the blue emergency lighting visible.
    q.save();
    if (dark) q.globalAlpha *= highContrast ? 0.67 : 0.32;
    scenicPart("winter:bench", 252, 287, 274, 59, toolWall);
    if (isDay()) scenicPart("winter:cases", 44, 289, 80, 77, cases);
    q.restore();
    if (!dark && camera.y + camera.h >= 447) {
      for (const x of [124, 315, 412, 505, 586, 850, 951, 1114])
        scenicPart("winter:stone", x - 39, 448, 78, 50, wetStone);
    }
    const frame = Math.floor(t * 12) / 12;
    if (
      isDay() &&
      !reduced &&
      !highContrast &&
      camera.x + camera.w > 1150 &&
      camera.y + camera.h > 325
    ) {
      // Short bright trails only where snow is caught by the street light.
      q.save();
      for (let i = 0; i < 14; i++) {
        const f = (i * 0.217 + frame * (0.4 + i * 0.017)) % 1;
        const x =
          1185 +
          (f + 0.4) * 32 * Math.sin(i * 3.4) +
          4 * Math.sin(frame * 3 + i);
        q.globalAlpha = 0.72 * Math.sin(Math.PI * f);
        q.fillStyle = i % 3 ? "#fff6d8" : "#ffddb7";
        q.fillRect(x, 325 + f * 72, 1.25, 1 + (i % 3));
      }
      q.restore();
    }
    for (const [x, y] of lamps) {
      if (
        (x === 212 && isDay()) ||
        (dark && y === 282) ||
        x + 60 < camera.x ||
        x - 60 > camera.x + camera.w ||
        y + 112 < camera.y ||
        y - 31 > camera.y + camera.h
      )
        continue;
      scenicPart("winter:lamp", x - 60, y - 31, 120, 143, lamp);
      if (reduced || highContrast) continue;
      q.save();
      q.fillStyle = "#ffeda6a6";
      for (let i = 0; i < 9; i++) {
        const dy = (frame * (4 + (i % 3)) + i * 27 + x) % 86;
        const dx = Math.sin(i * 3.7 + x) * 18 + Math.sin(frame + i) * 4;
        q.fillRect(x + dx, y + 9 + dy, 0.75, 0.75);
      }
      q.restore();
    }
  };
})();

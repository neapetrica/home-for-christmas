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
    const frame = Math.floor(t * 12) / 12;
    const dark = g?.day && g.day.lightsUntil > g.t;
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

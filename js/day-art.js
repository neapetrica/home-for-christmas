// Christmas Eve. Stage coordinates are identical to the original 1250 × 500 set.
// Only the animated parts are repainted. Woodwork and hardware share the scenery cache.
const dayArt = (() => {
  const brass = ["#552b16", "#f0bf74", "#ae662d", "#583018"];
  const steel = ["#110e18", "#47444a", "#29212a", "#15111a"];
  const enamel = ["#661916", "#d85937", "#a52b20", "#521317"];
  function visible(x, y, w, h) {
    return (
      film ||
      (x <= camera.x + camera.w &&
        y <= camera.y + camera.h &&
        x + w >= camera.x &&
        y + h >= camera.y)
    );
  }
  function shade(q, x, y, w, h, colors) {
    const grad = q.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), v));
    return grad;
  }
  function plate(q, x, y, w, h, fill, r = 0) {
    q.fillStyle = Array.isArray(fill) ? shade(q, x, y, 0, h, fill) : fill;
    if (!r) q.fillRect(x, y, w, h);
    else {
      q.beginPath();
      q.roundRect(x, y, w, h, r);
      q.fill();
    }
  }
  function seam(q, line, color, w = 1) {
    q.beginPath();
    for (let i = 0; i < line.length; i += 2) q.lineTo(line[i], line[i + 1]);
    q.lineJoin = q.lineCap = "round";
    q.strokeStyle = color;
    q.lineWidth = w;
    q.stroke();
  }
  // Existing open shelving and cabinets are re-dressed in the opposite rooms.
  function backdrop(q, sx, sy, sw, sh, x, y, w, h) {
    const a = art[0];
    q.drawImage(
      a,
      (sx * a.naturalWidth) / 1983,
      (sy * a.naturalHeight) / 793,
      (sw * a.naturalWidth) / 1983,
      (sh * a.naturalHeight) / 793,
      x,
      y,
      w,
      h,
    );
  }
  function warehouse(q) {
    backdrop(q, 49, 59, 408, 297, 0, 0, 212, 162);
    plate(
      q,
      0,
      0,
      212,
      162,
      shade(q, 0, 0, 212, 0, [
        "#1b0b0daa",
        "#fbbb4709",
        "#f6aa3310",
        "#2d120c69",
      ]),
    );
    plate(q, 1, 1, 210, 8, ["#1c0c0cbd", "#34150900"]);
    for (const x of [0, 208])
      plate(q, x, 0, 4, 162, shade(q, x, 0, 4, 0, brass));
    // Pale inventory slips on the edges of the blue steel shelving.
    for (const y of [78, 124]) {
      for (const x of [38, 82, 171]) {
        plate(q, x, y, 14, 5, "#f1ce96");
        plate(q, x + 2, y + 2, 8, 1, "#70411d");
      }
    }
  }
  function office(q) {
    // Preserve the rafters by cutting around the timber brace.
    q.save();
    q.beginPath();
    q.moveTo(0, 68);
    q.lineTo(72, 0);
    q.lineTo(224, 0);
    q.lineTo(262, 42);
    q.lineTo(262, 186);
    q.lineTo(0, 186);
    q.closePath();
    q.clip();
    backdrop(q, 1081, 48, 575, 301, 0, 0, 262, 186);
    // Library wall and a shaded, rounded pool of lamplight.
    plate(
      q,
      0,
      0,
      262,
      186,
      shade(q, 0, 0, 262, 0, ["#2e150c7f", "#662c1314", "#31130a35"]),
    );
    q.restore();
    // A monitor on the desk. A stamped envelope on its softly lit screen
    // differentiates the employee mailbox from the register downstairs.
    oval(q, 182, 133, 44, 3, "#1c121381");
    plate(q, 170, 114, 15, 16, steel, 2);
    plate(q, 156, 126, 44, 5, steel, 2);
    plate(q, 140, 68, 82, 55, "#201921", 5);
    plate(q, 140, 67, 81, 54, steel, 5);
    plate(q, 143, 70, 75, 47, "#0e111a", 3);
    plate(q, 145, 72, 71, 43, ["#173545", "#355f69", "#214657"], 2);
    glow(q, 180, 95, 31, "#64d6e53f", "#5dd2ef00");
    mail(q, 180, 94, 1.2);
    oval(q, 211, 119, 1.3, 1, "#7eeaba");
    plate(q, 146, 129, 69, 7, steel, 2);
    for (let i = 0; i < 11; i++)
      for (let j = 0; j < 2; j++)
        plate(q, 148 + i * 6, 130 + j * 2.6, 4.6, 1.8, "#a49580");
    oval(q, 226, 131, 5, 3, "#282028");
  }
  function mail(q, x, y, s) {
    q.save();
    q.translate(x, y);
    q.scale(s, s);
    plate(q, -14, -8, 29, 18, "#694231", 2);
    plate(q, -14, -9, 28, 18, ["#fff3cc", "#e5bf7d"], 2);
    seam(q, [-13, 7, 0, -1, 13, 7], "#ad7747");
    seam(q, [-13, -8, 0, 2, 13, -8], "#855135", 1.3);
    oval(q, 0, 1.5, 2.4, 2.5, "#ba2c1e");
    q.restore();
  }
  function table(q) {
    // Reuse the solid wooden office joinery, in front of the coffee shelf.
    backdrop(q, 1280, 258, 283, 88, 0, 20, 255, 54);
    for (const x of [12, 243]) oval(q, x, 24, 1.4, 1.2, "#f4bd87");
    plate(q, 0, 19, 255, 5, ["#e9b56b", "#965225", "#3f1d0f"], 2);
    for (const x of [6, 242])
      plate(q, x, 24, 6, 49, ["#361910", "#6b331b", "#3a1509"]);
    // The oak writing surface carries a blotter, a pencil and a sealed letter.
    plate(q, 109, 14, 58, 5, "#2b362b", 1);
    seam(q, [100, 15, 124, 13], "#cf751f", 2);
    mail(q, 149, 10, 0.89);
  }
  function printer(q) {
    oval(q, 43, 60, 41, 3, "#221719ab");
    plate(q, 15, 6, 55, 33, steel, 3);
    // Blank pages in the rear feeder.
    for (let i = 0; i < 4; i++) plate(q, 21 - i, 2 + i * 2, 42, 27, "#f6deb6");
    plate(q, 5, 21, 76, 37, "#1a1620", 4);
    plate(q, 4, 19, 76, 34, ["#f0d7b1", "#b5a286", "#715844"], 4);
    plate(q, 0, 29, 84, 18, steel, 3);
    plate(q, 10, 32, 55, 12, "#161219", 1);
    plate(q, 67, 32, 13, 7, "#355c5c", 1);
    plate(q, 11, 45, 56, 11, "#362b2d", 2);
    plate(q, 7, 54, 63, 5, steel, 2);
    plate(q, 13, 46, 53, 1, "#b09468");
    for (let i = 0; i < 4; i++) plate(q, 8 + i * 4, 24, 2.5, 1.5, "#352b2e");
  }
  function phone(q) {
    oval(q, 42, 49, 35, 3, "#20120b95");
    plate(q, 15, 14, 54, 29, enamel, 6);
    plate(q, 10, 31, 64, 16, enamel, 5);
    plate(q, 8, 43, 68, 5, ["#371111", "#581b17"], 2);
    oval(q, 42, 30, 15, 12, "#331713");
    oval(q, 42, 29, 14, 10, shade(q, 40, 18, 0, 20, brass));
    for (let i = 0; i < 10; i++) {
      const a = i * 0.56;
      oval(q, 42 + 10 * Math.cos(a), 29 + 7 * Math.sin(a), 1.9, 1.6, "#291b1c");
    }
    oval(q, 42, 29, 5.2, 4.3, "#f3d9aa");
    for (let i = 0; i < 9; i++) {
      q.beginPath();
      q.ellipse(6, 19 + i * 2.6, 4, 2.2, -0.18, 0, Math.PI * 2);
      q.strokeStyle = "#2b1412";
      q.lineWidth = 1.6;
      q.stroke();
    }
    for (const x of [18,57])plate(q,x,9,8,7,"#822718",2);
  }
  function receiver(q) {
    seam(q, [-29, 6, -23, 0, 22, 0, 29, 6], "#511416", 10);
    seam(q, [-29, 4, -21, -1, 21, -1, 29, 4], "#a4241b", 8);
    seam(q, [-27, 1, -20, -3, 19, -3, 25, 0], "#fa8953", 1.5);
    for (const x of [-29, 29]) {
      plate(q, x - 9, 1, 18, 13, enamel, 5);
      plate(q, x - 10, 11, 20, 4, "#461111", 2);
    }
  }
  function switchPlate(q) {
    // The breaker is mounted on a short metal pedestal beside the desk.
    plate(q, 8, 36, 16, 58, shade(q, 8, 0, 16, 0, steel));
    plate(q, 1, 92, 32, 5, steel, 2);
    plate(q, 2, 2, 33, 48, "#2014168c", 5);
    plate(q, 0, 0, 32, 47, brass, 4);
    plate(q, 2, 2, 28, 43, steel, 4);
    plate(q, 6, 9, 20, 29, "#150c0b", 3);
    for (const y of [6, 41]) {
      oval(q, 16, y, 1.8, 1.8, "#d4a36a");
      seam(q, [15, y + 1, 17, y - 1], "#503125");
    }
  }
  function wrapper(q, x, y, c) {
    q.save();
    q.translate(x, y);
    q.rotate(((x % 4) - 2) * 0.55);
    q.fillStyle = c;
    q.beginPath();
    q.moveTo(-5, -2.5);
    q.lineTo(5, 2.5);
    q.lineTo(5, -2.5);
    q.lineTo(-5, 2.5);
    q.closePath();
    q.fill();
    oval(q, 0, 0, 3.8, 3.2, c);
    oval(q, -1, -1.2, 1.6, 0.8, "#fff8dfc7");
    q.restore();
  }
  function candyJar(q) {
    oval(q, 25, 48, 21, 3, "#1b080a9e");
    plate(q, 7, 10, 36, 37, "#c0dfff5e", 9);
    for (let i = 0; i < 20; i++)
      wrapper(
        q,
        12 + (i % 4) * 8 + 1.4 * Math.cos(i),
        42 - Math.floor(i / 4) * 6,
        ["#dd3916", "#fff1d2", "#b52b20", "#ffc025", "#007465"][i % 5],
      );
    plate(
      q,
      7,
      11,
      36,
      36,
      shade(q, 7, 0, 36, 0, [
        "#2b1f279c",
        "#ffece77f",
        "#ffffff00",
        "#ffffff2a",
        "#291c3f91",
      ]),
      9,
    );
    plate(q, 11, 15, 2, 20, "#fff1c4cf", 1);
    plate(q, 34, 18, 3, 7, "#fffbdeb3", 1);
    plate(q, 9, 7, 32, 7, brass, 3);
    oval(q, 25, 4, 6, 4, shade(q, 18, 2, 13, 0, brass));
  }
  function candy(t) {
    scenicPart("day:candy", 915, 319, 50, 51, candyJar);
    if (!reduced && visible(915, 319, 50, 51))
      glow(ctx, 928, 332, 7 + 2 * Math.cos(t * 2), "#fff0c27d");
  }
  // Individually banded boxes use the original cardboard surface and twine.
  function carton(q, x, y, w, h) {
    oval(q, x + w * 0.5, y + h, w * 0.57, 2, "#2913078e");
    backdrop(q, 176, 145, 67, 61, x, y, w, h);
    plate(q, x + w * 0.08, y + h * 0.63, w * 0.28, h * 0.26, "#f7d8a6");
    for (let i = 0; i < 5; i++)
      plate(
        q,
        x + w * (0.1 + i * 0.05),
        y + h * 0.68,
        w * 0.021,
        h * 0.15,
        "#5f412e",
      );
    plate(q, x + w * 0.95, y, w * 0.05, h, "#50230b6b");
  }
  function tools(q) {
    backdrop(q, 405, 551, 80, 43, 0, 0, 55, 26);
    plate(q, 0, 26, 55, 3, "#31160c97");
  }
  function handbill(q, x, y, angle, s) {
    q.save();
    q.translate(x, y);
    q.rotate(angle);
    q.scale(s, s);
    plate(q, -11, -15, 22, 30, "#3d201a77", 1);
    plate(q, -12, -16, 22, 30, "#fae3ba", 1);
    plate(q, -12, -16, 22, 8, "#b52818");
    plate(q, -9, -13, 15, 2, "#fff2bb");
    oval(q, -2, 1, 7, 7, "#c8461d");
    seam(q, [-5, 4, 1, -2], "#ffe1b7", 1.3);
    oval(q, -5, -2, 1.4, 1.4, "#ffe1b7");
    oval(q, 1, 4, 1.4, 1.4, "#ffe1b7");
    plate(q, -9, 10, 14, 1, "#613023");
    q.restore();
  }
  function papers(q) {
    oval(q, 21, 56, 22, 4, "#1b0c075a");
    plate(q, 18, 14, 6, 42, steel);
    plate(q, 5, 52, 32, 5, steel, 2);
    plate(q, 0, 14, 42, 22, ["#843923", "#4c1a14"], 3);
    for (const d of [-1, 0, 1])
      handbill(q, 21 + d * 8, 18 + Math.abs(d) * 4, d * 0.24, 1);
    plate(q, 0, 23, 42, 14, "#d5e0de48", 3);
    plate(q, 0, 23, 42, 2, brass);
    plate(q, 1, 34, 40, 4, steel);
  }
  function snowBank(q) {
    oval(q, 34, 29, 33, 6, "#39354f85");
    for (let i = 0; i < 8; i++) {
      const x = [9, 20, 32, 44, 55, 23, 37, 32][i],
        y = [23, 23, 23, 22, 24, 16, 15, 9][i];
      oval(
        q,
        x,
        y,
        8,
        7,
        shade(q, x - 2, y - 6, 5, 12, ["#fff6e8", "#dae9fa", "#7f8eb5"]),
      );
      oval(q, x - 3, y - 3, 3, 2, "#ffffffaa");
    }
  }
  function doorway(q) {
    // A sliding glass leaf stacks against the post next to the outdoor break area.
    plate(
      q,
      0,
      0,
      64,
      159,
      shade(q, 0, 0, 64, 0, ["#263552b5", "#c2def54c", "#19243c87"]),
    );
    q.fillStyle = "#eff7ff35";
    q.beginPath();
    q.moveTo(6, 87);
    q.lineTo(58, 15);
    q.lineTo(58, 44);
    q.lineTo(6, 116);
    q.fill();
    for (const x of [0, 59])
      plate(q, x, 0, 5, 159, shade(q, x, 0, 5, 0, steel));
    for (const y of [0, 92, 153]) plate(q, 0, y, 64, 6, steel);
    plate(q, 48, 78, 5, 33, shade(q, 48, 0, 5, 0, brass), 2);
    for (let i = 0; i < 18; i++)
      oval(q, 5 + 3 * i, 152, 3, 1 + (i % 3), "#e2eef5bd");
  }
  function snowBranch(q) {
    seam(q, [102, 9, 65, 21, 32, 32, 6, 36], "#261d1e", 7);
    for (let i = 0; i < 36; i++) {
      const x = 6 + i * 2.7,
        y = 37 - (x - 6) * 0.28;
      seam(
        q,
        [x, y, x - 5, y + 5 + Math.sin(i) * 4],
        i % 2 ? "#212b2c" : "#3e4c40",
        3,
      );
      oval(q, x, y - 3, 6, 3 + (i % 3), "#a4b7ce");
      oval(q, x, y - 5, 6, 3 + (i % 3), "#dee3ed");
    }
  }
  function exterior(t) {
    scenicPart("day:snowballs", 1103, 410, 70, 37, snowBank);
    if (g.day.flurryUntil > g.t && !reduced) {
      for (let j = 0; j < 52; j++) {
        const x = 1064 + ((j * 211 + 22 * t) % 178),
          y = 254 + ((j * 19 + t * (37 + (j % 50))) % 187);
        const r = 1 + (j % 4) * 0.52;
        oval(ctx, x, y, r, r, "#fff9f3bc");
      }
    }
    const shake = g.t - g.day.snowAt;
    const bend =
      !reduced && shake > 0.5 && shake < 1.6
        ? Math.round(4 * Math.sin(shake * 22))
        : 0;
    scenicPart("day:bough", 1150, 265 + bend, 101, 58, snowBranch);
    if (g.day.snowUntil > g.t && !reduced) {
      for (let i = 0; i < 28; i++) {
        const x = 1165 + ((i * 19) % 80) + Math.sin(t * 5 + i) * 6,
          y = 295 + ((t * 80 + i * 17) % 147);
        oval(ctx, x, y, 1 + (i % 3), 1 + (i % 3), "#fbf8ffd2");
      }
    }
    let distance = g.f ? 100 : Math.abs(g.x - 1070);
    for (const n of g.clients)
      distance = Math.min(distance, Math.abs(n.x - 1070));
    const open = clamp(1.75 - distance / 49, 0, 1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(1042, 270, 82, 179);
    ctx.clip();
    scenicPart(
      "day:glass",
      1049 - (reduced ? (open > 0.5 ? 56 : 0) : Math.round(open * 8) * 7),
      285,
      64,
      159,
      doorway,
    );
    ctx.restore();
    // Snow drifts and a brass bell below a little awning.
    scenicPart("day:canopy", 1023, 249, 113, 58, (q) => {
      plate(q, 8, 22, 96, 12, ["#261217", "#8f4c27", "#2a1311"]);
      for (let i = 0; i < 28; i++)
        oval(q, 8 + i * 3.5, 20, 6, 2.5 + (i % 4), "#e3e2ef");
      q.save();
      q.translate(6, 13);
      garland(q, 101, 4);
      q.restore();
    });
    ctx.save();
    ctx.translate(1054, 281);
    if (!reduced) ctx.rotate(open * 0.36 * Math.sin(t * 7));
    oval(ctx, 0, 11, 3, 4, "#bd8138");
    plate(ctx, -5, 0, 10, 10, shade(ctx, -5, 0, 10, 0, brass), 4);
    plate(ctx, -7, 9, 14, 3, brass, 1);
    ctx.restore();
    plate(ctx, 1044, 442, 72, 5, steel);
    if (open > 0)
      glow(
        ctx,
        1070,
        431,
        46,
        "rgba(201,226,255," + open * 0.29 + ")",
        "#bddafb00",
      );
  }
  function decorateTop(d, t) {
    scenicPart("day:office", 29, 33, 262, 186, office);
    scenicPart("day:desk", 327, 145, 255, 74, table);
    scenicPart("day:printer", 353, 104, 86, 64, printer);
    if(visible(460,95,160,103)) {
      scenicPart("day:phone", 498, 114, 84, 54, phone);
      if(d.job?.id!=="phone"){
        ctx.save();
        ctx.translate(540,122);
        receiver(ctx);
        ctx.restore();
      }else {
        ctx.beginPath();ctx.moveTo(506,139);
        ctx.bezierCurveTo(520,176, g.x+10,184,g.x,131);
        ctx.lineWidth=2;ctx.strokeStyle="#331921";ctx.stroke()
      }
    }
    scenicPart("day:switch", 829, 119, 36, 98, switchPlate);
    plate(
      ctx,
      836,
      d.lightsUntil > g.t ? 136 : 130,
      18,
      20,
      ["#ffedd4", "#d4b28b", "#755035"],
      2,
    );
    const on = d.lightsUntil > g.t;
    oval(ctx, 845, on ? 141 : 144, 2.4, 2.4, on ? "#ee6745" : "#77dfab");
    const printing = d.job?.id === "print",
      blocked = d.printerUntil > g.t;
    oval(ctx, 427, 139, 3, 2, blocked ? "#ff6742" : "#abedbc");
    if (printing) {
      const frac = reduced
        ? 1
        : clamp((g.t - d.job.start) / (d.job.until - d.job.start), 0, 1);
      const h = 21 * frac;
      plate(ctx, 375, 148, 34, h, "#fff2ca");
      plate(ctx, 375, 148, 34, Math.min(h, 5), "#bb3122");
      if (h > 12) plate(ctx, 382, 157, 18, 2, "#975e38");
    }
    const typing =
      d.job?.id?.startsWith("mail") || ["news", "draft"].includes(d.job?.id);
    if (typing || d.draft) {
      plate(ctx, 178, 109, 60, 35, "#183449");
      for (let i = 0; i < 4; i++)
        plate(
          ctx,
          184,
          114 + i * 6,
          Math.max(7, (typing && !reduced ? Math.floor(t * 4 + i) % 6 : 3) * 8),
          2.6,
          "#c9e6d9",
        );
    }
    if (typing && !reduced)
      plate(ctx, 177 + (Math.floor(t * 7) % 10) * 6, 163, 6, 2, "#feb867");
    // Open the existing restroom during the incident and swing the leaf back when aired.
    if (g.stink > 0) {
      const u = reduced ? 1 : clamp(g.stink / 2, 0, 1);
      backdrop(ctx, 1733, 104, 165, 245, 1095, 65, 101, 155);
      ctx.save();
      ctx.translate(1095, 65);
      ctx.scale(1 - u * 0.86, 1);
      door(ctx);
      ctx.restore();
    } else {
      // Tiny brass porcelain silhouette on the door, no text.
      plate(ctx, 1130, 96, 31, 31, brass, 6);
      plate(ctx, 1132, 98, 27, 27, "#182631", 5);
      plate(ctx, 1137, 103, 5, 9, "#ffe7b0", 1);
      ctx.fillStyle = "#ffe7b0";
      ctx.beginPath();
      ctx.moveTo(1137, 113);
      ctx.lineTo(1154, 113);
      ctx.quadraticCurveTo(1154, 119, 1146, 119);
      ctx.lineTo(1150, 122);
      ctx.lineTo(1140, 122);
      ctx.closePath();
      ctx.fill();
    }
  }
  function decorateFloor(d, t) {
    scenicPart("day:warehouse", 20, 282, 212, 162, warehouse);
    scenicPart("day:pallet", 177, 395, 93, 53, (q) => {
      plate(q, 1, 43, 89, 6, brass);
      plate(q, 6, 49, 12, 4, "#542a17");
      plate(q, 72, 49, 12, 4, "#542a17");
      carton(q, 5, 14, 36, 30);
      carton(q, 43, 7, 43, 37);
    });
    const count = Math.min(3, d.progress[0]);
    for (let i = 0; i < count; i++)
      scenicPart("day:toolbox", 370 + 39 * i, 348, 38, 21, tools);
    scenicPart("day:flyers", 549, 391, 45, 62, papers);
    if (visible(1020, 246, 230, 252)) exterior(t);
    if (d.lightsUntil > g.t) {
      const dim = highContrast ? 0.32 : 0.56;
      plate(ctx, 0, 249, 1044, 251, "rgba(8,21,45," + dim + ")");
      for (const x of [310, 411, 503]) oval(ctx, x, 282, 27, 4, "#3a343d");
      for (const x of [150, 440, 738, 966]) {
        glow(ctx, x, 450, 96, "#699eca60", "#31436500");
        oval(ctx, x, 442, 10, 2, "#9fcbdeac");
      }
    }
  }
  function set(t) {
    if (!g?.day || !ready(art[0])) return;
    ctx.save();
    if (visible(0, 0, 1250, 224)) decorateTop(g.day, t);
    if (visible(0, 247, 1250, 253)) decorateFloor(g.day, t);
    ctx.restore();
  }
  // The parcel hangs from the hand, following the same stepped stride and stair pose.
  function parcel(a, person, progress = 1) {
    const pose = person ? stagePose(a) : { x: castX("worker",a.x), y: 450, dir: a.d };
    if (!visible(pose.x - 72, pose.y - 112, 145, 112)) return;
    const stride =
      reduced || !a.moving ? 0 : Math.floor(((a.distance || 0) * 8) / 84) % 8;
    const load=person&&g.day.job?.id==="load";
    const lift = (1 - progress) * (load?26:-18);
    ctx.save();
    ctx.translate(pose.x, pose.y + [0, 2, 0, -1][stride % 4]);
    ctx.scale(pose.dir || 1, 1);
    const elbow=[19,-57+lift*.48];
    limb(
      ctx,
      [12, -74],
      elbow,
      13,
      person ? "#2d3340" : "#194433",
      "#251d21",
    );
    limb(ctx,elbow,[32,-54+lift],11,person?"#2d3340":"#194433","#251d21");
    carton(ctx, 17, -88+lift, 42, 35);
    ctx.translate(30, -54+lift);
    ctx.scale(0.34, 0.34);
    mitt(ctx, 0, 0, 0.1, false);
    ctx.restore();
  }
  function prop(t, job) {
    const kind = job.id.split(":")[0];
    const frac = reduced
      ? 0.6
      : clamp((g.t - job.start) / (job.until - job.start), 0, 1);
    if (kind === "load") {
      parcel(g, true, frac);
      return;
    }
    if (kind === "stock") {
      parcel(g, true, 1 - frac);
      return;
    }
    if (
      [
        "wc",
        "hint",
        "inspect",
        "check",
        "prepare",
        "assist",
        "talk",
        "help",
      ].includes(kind)
    )
      return;
    const atEar = kind === "phone",
      atMouth = kind === "candy",
      reach = atEar || atMouth;
    const beat = reduced
      ? 0
      : Math.round(Math.sin(t * (kind === "mail" ? 18 : 7)) * 4);
    const typing=["mail","news","draft"].includes(kind);
    const hand = atEar
      ? [-8, -110]
      : atMouth
        ? [22+18*(1-frac), -88 - 12 * frac]
        : typing ? [41+beat,-63+beat*.4]
        : kind==="lights"?[39+4*frac,-80+beat]
        : kind==="print"?[39+beat,-82]
        : kind==="snow"?[26+19*frac,-80-15*frac]
        : [37 + beat, -76 + beat];
    ctx.save();
    ctx.translate(g.x, floor(g.f));
    ctx.scale(g.face || 1, 1);
    const elbow = atEar?[10,-67]:[23, -59 + beat];
    limb(ctx, [11, -80], elbow, 13, "#383b4c", "#261c24");
    limb(ctx, elbow, hand, 11, "#383b4c", "#261c24");
    ctx.translate(...hand);
    if (atEar) {
      ctx.save();
      ctx.rotate(1.43);
      ctx.scale(0.6, -0.6);
      receiver(ctx);
      ctx.restore();
    }
    if (atMouth) wrapper(ctx, 3, -6, "#d5341a");
    if (kind === "snow")
      oval(
        ctx,
        6,
        -6,
        9,
        9,
        shade(ctx, 6, -14, 0, 16, ["#fffef9", "#c2daee", "#a8b8ce"]),
      );
    if (kind === "distribute") handbill(ctx, 4, -10, 0.18, 0.88);
    if (kind === "refuse") ctx.rotate(-0.8 + beat * 0.12);
    ctx.scale(0.34, 0.34);
    mitt(
      ctx,
      0,
      0,
      reach ? -0.8 : -0.25,
      ["guide", "advise", "lights"].includes(kind),
    );
    ctx.restore();
  }
  function waves(x, y, t, color) {
    for (let i = 0; i < 3; i++) {
      const radius = 12 + i * 7 + (!reduced ? (t * 18) % 7 : 0);
      ctx.beginPath();
      ctx.arc(x, y, radius, -1.23, 0.04);
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
  }
  function distress(t) {
    const fade = clamp(g.stink / 2, 0, 1);
    ctx.save();
    for (let i = 0; i < 10; i++) {
      const x = i < 4 ? 1104 + i * 17 : 180 + (i - 4) * 143;
      const y = i < 4 ? 193 : 415;
      if (!visible(x - 40, y - 90, 80, 100)) continue;
      const u = reduced ? 0.45 : (i * 0.33 + t * 0.28) % 1;
      const drift = Math.sin(t * 2 + i) * 6;
      ctx.globalAlpha = fade * Math.sin(Math.PI * u);
      glow(ctx, x + drift, y - u * 65, 39, "#acc25582", "#9fa44100");
      ctx.beginPath();
      ctx.moveTo(x, y - u * 65);
      ctx.bezierCurveTo(
        x - 15 + drift,
        y - u * 65 - 13,
        x + 16,
        y - u * 65 - 12,
        x + drift,
        y - u * 65 - 31,
      );
      ctx.strokeStyle = "#d6e87aa8";
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
    ctx.restore();
  }
  function puff(x, y, u) {
    for (let i = 0; i < 15; i++) {
      const a = i * 2.35,
        r = u * (25 + i * 2.6);
      oval(
        ctx,
        x + r * Math.cos(a),
        y + r * Math.sin(a) - 65 * u + 66 * u * u,
        5 - (i % 3),
        5 - (i % 3),
        "#eff8ffda",
      );
    }
  }
  function snowball(fx, age) {
    const targetX = 1200;
    const u = clamp(age / 0.57, 0, 1);
    const x = fx.x + (targetX - fx.x) * u,
      y = 387 - u * 95 - 121 * u * (1 - u);
    if (!reduced && u < 1) {
      oval(ctx, x, y, 10, 10, "#aec5e4");
      oval(ctx, x - 1, y - 2, 9, 8, "#fffdf9");
    } else if (age < 1.6) {
      const f = reduced ? 0.58 : age - 0.57;
      ctx.globalAlpha = 1 - f;
      puff(targetX, 292 + 110 * f, f);
    }
  }
  function consequence(fx, t) {
    const age = g.t - fx.t;
    if (age < 0 || age > 2.6) return;
    const u = reduced ? 0.45 : age / 2.6;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - u) * 2);
    switch (fx.k) {
      case 0:
        snowball(fx, age);
        break;
      case 1:
        break; // Fumes are driven by the full duration instead of the short reaction.
      case 2:
        waves(584, 120, t, "#ffd382");
        break;
      case 3:
        for (let i = 0; i < 3; i++) {
          const v = clamp((u - 0.17 * i) * 1.6, 0, 1);
          if (v <= 0 || v >= 1) continue;
          ctx.globalAlpha = Math.sin(v * Math.PI);
          mail(
            ctx,
            234 + v * 130,
            102 - 40 * Math.sin(v * Math.PI) - v * 28,
            1,
          );
        }
        break;
      case 4:
        glow(ctx, 845, 144, 33, "#9fcbff6a", "#7acaff00");
        break;
      case 5: {
        const n = g.clients.find((a) => a.ticket === fx.ticket);
        if (n)
          for (const d of [-1, 1]) {
            const x = castX("customer:"+n.ticket,n.x) + d * (34 + u * 9),
              y = 345 - u * 14;
            seam(
              ctx,
              [
                x,
                y - 8,
                x + d * 9,
                y - 12,
                x + d * 5,
                y - 2,
                x + d * 12,
                y - 4,
              ],
              "#ffd379",
              2,
            );
          }
        break;
      }
      case 6:
        for (let i = 0; i < 5; i++) {
          const v = clamp(u * 1.5 - i * 0.12, 0, 1);
          if (v <= 0) continue;
          handbill(
            ctx,
            fx.x + v * (i - 2) * 40,
            378 - 62 * Math.sin(Math.PI * v) + v * 56,
            v * 3 + i * 1.2,
            0.7,
          );
        }
        break;
    }
    ctx.restore();
  }
  function effects(t) {
    if (!g?.day || !ready(art[0])) return;
    const d = g.day;
    if (reduced) t = 0;
    ctx.save();
    if (d.worker.mode === "carry") parcel(d.worker, false);
    // Put the delivery down for a moment when both hands are needed.
    if (d.box && !d.job) parcel(g, true);
    if (d.box && d.job && d.job.id !== "stock")
      carton(ctx, g.x - 46, floor(g.f) - 32, 39, 32);
    if (d.job) prop(t, d.job);
    if (g.candy && (!d.job || d.job.id !== "wc") && !climbing(g)) {
      const x = g.x - 32,
        y = floor(g.f) - 64;
      for (let i = 0; i < 2; i++) {
        const s = Math.sin(t * 7 + i) * 2;
        seam(
          ctx,
          [x - 4, y + s + i * 7, x + 1, y - 2 + i * 7, x + 6, y + s + i * 7],
          "#ffd674",
          2,
        );
      }
    }
    if (g.stink > 0) distress(t);
    if (d.effect) consequence(d.effect, t);
    ctx.restore();
  }
  return { set, candy, effects };
})();
function drawDaySet(t) {
  dayArt.set(t);
}
function drawDayCandy(t) {
  dayArt.candy(t);
}
function drawDayEffects(t) {
  dayArt.effects(t);
}

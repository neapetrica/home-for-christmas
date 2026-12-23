// Coordinates are in the local 443 x 442 cell of the original felt puppet.
// hip, hem, trouser width, ankle, boot left/width, shoulder x/y, sleeve, hand bottom, stride
const rigs = [
  [230, 296, 49, 390, 189, 74, 191, 210, 44, 343, 84],
  [222, 320, 68, 395, 157, 92, 151, 195, 61, 340, 66],
  [234, 350, 34, 369, 190, 67, 195, 210, 46, 344, 41],
  [221, 305, 56, 394, 176, 77, 164, 203, 49, 350, 63],
  [224, 330, 60, 395, 173, 85, 163, 205, 58, 332, 49],
  [220, 334, 47, 370, 178, 75, 182, 214, 47, 334, 48],
  [238, 329, 61, 396, 176, 83, 166, 193, 54, 410, 58],
  [224, 318, 43, 387, 188, 65, 194, 201, 43, 330, 66],
];
// Contact, compression, passing, rise, opposite contact and recovery.
// The supporting boot moves backwards in local space as the body advances.
const steps = [
  [1, 0, -0.12],
  [0.5, 0, 0],
  [0, 0, 0],
  [-0.5, 0, 0.03],
  [-1, 0, 0.13],
  [-0.76, 19, 0.32],
  [-0.1, 29, 0.17],
  [0.72, 16, -0.08],
];
function gait(id, actor) {
  const length = rigs[id][10];
  return Math.floor(((actor.distance || 0) * 8) / length) % 8;
}
function limb(q, a, b, width, color, shade) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  q.save();
  q.translate(...a);
  q.rotate(-Math.atan2(dx, dy));
  const fabric = q.createLinearGradient(-width / 2, 0, width / 2, 0);
  fabric.addColorStop(0, "#171219");
  fabric.addColorStop(0.7, color);
  fabric.addColorStop(1, shade);
  q.strokeStyle = fabric;
  q.lineWidth = width;
  q.lineCap = "round";
  q.beginPath();
  q.moveTo(0, 0);
  q.lineTo(0, Math.hypot(dx, dy));
  q.stroke();
  q.restore();
}
const cloth = [
  "#353149",
  "#332e32",
  "#594335",
  "#302f44",
  "#764733",
  "#34455c",
  "#634330",
  "#60463b",
];
function leg(q, id, phase, far, drop, height) {
  const [cx, hem, w, ankle, left, bw, , , , , stride] = rigs[id];
  const [step, lift, pitch] = steps[phase];
  const dx = (step * stride * 430) / height / 4;
  const hip = [cx + (far ? 10 : -10), hem - 9 + drop];
  const foot = [
    cx + dx + (far ? 6 : -6),
    ankle - (lift * 0.27 * (434 - hem)) / 35,
  ];
  const knee = [
    (foot[0] + hip[0]) / 2 + 5 + lift * 0.62 + drop * 0.6,
    (foot[1] + hip[1]) / 2,
  ];
  const color = cloth[id];
  limb(q, hip, knee, w, color, "#271e22");
  limb(q, knee, foot, w * 0.93, color, "#30262a");
  q.save();
  q.translate(foot[0], foot[1]);
  q.rotate(pitch);
  const h = 434 - ankle;
  q.beginPath();
  q.roundRect(-bw * 0.37, -2, bw, h + 3, [3, 18, 12, 8]);
  q.clip();
  q.drawImage(
    art[1],
    atlasX(id) + left,
    atlasY(id) + ankle - 2,
    bw,
    h + 3,
    -bw * 0.37,
    -2,
    bw,
    h + 3,
  );
  if (far) {
    q.globalCompositeOperation = "source-atop";
    q.fillStyle = "#160f1940";
    q.fillRect(-bw * 0.37, 0, bw, h);
  }
  q.restore();
}
const atlasX = (id) => [0, 444, 887, 1331][id % 4];
const atlasY = (id) => (id < 4 ? 0 : 444);
function playerDetails(q, look, paint, expression) {
  if (look.hue) {
    q.save();
    q.beginPath();
    q.moveTo(225, 166);
    q.lineTo(278, 199);
    q.lineTo(283, 302);
    q.lineTo(180, 303);
    q.lineTo(201, 206);
    q.clip();
    if ("filter" in q) {
      q.filter = "hue-rotate(" + look.hue + "deg)";
      paint();
    } else {
      q.globalCompositeOperation = "color";
      q.fillStyle = look.hue === 135 ? "#278b56" : "#306ac4";
      q.fillRect(180, 166, 107, 139);
    }
    q.restore();
  }
  q.save();
  if (expression) q.translate(-26, 6);
  costume(q, look, false);
  q.restore();
}
function walkPose(q, id, actor, height, look, paint) {
  const phase = gait(id, actor);
  const [cx, hem, w, , , , sx, sy, sw, end] = rigs[id];
  const drop =
    [1, 7, 0, -4][phase % 4] * [1, 1.3, 0.55, 0.8, 0.82, 1.2, 0.65, 1.45][id];
  const swing = steps[phase][0];
  leg(q, id, (phase + 4) % 8, true, drop, height);
  leg(q, id, phase, false, drop, height);
  q.save();
  q.translate(cx, hem + drop);
  q.rotate(
    0.025 * swing - [0.042, 0.008, 0.02, 0.012, 0.06, 0.036, 0.078, 0.05][id],
  );
  q.translate(-cx, -hem);
  // Clip the torso at the jacket hem, with the distant hand still visible.
  q.save();
  q.beginPath();
  q.rect(0, 0, 443, hem);
  q.rect(cx + w * 0.85, hem, 130, Math.max(0, 345 - hem));
  q.clip();
  const arm = new Path2D();
  if (id === 6) {
    arm.moveTo(117, 258);
    arm.lineTo(129, 185);
    arm.quadraticCurveTo(155, 146, 197, 187);
    arm.lineTo(175, 277);
    arm.lineTo(199, 303);
    arm.lineTo(195, 422);
    arm.lineTo(67, 422);
    arm.lineTo(67, 260);
    arm.closePath();
  } else {
    const back = [151, 90, 141, 120, 110, 139, 110, 167][id];
    arm.moveTo(back, sy + 22);
    arm.quadraticCurveTo(sx, sy - sw * 1.28, sx + sw * 0.55, sy);
    arm.lineTo(sx + sw * 0.37, end - 48);
    arm.lineTo(sx + sw * 0.61, end + 2);
    arm.lineTo(back, end + 2);
    arm.closePath();
  }

  const body = new Path2D();
  body.rect(0, 0, 443, 442);
  body.addPath(arm);
  q.clip(body, "evenodd");
  paint();
  if (look) playerDetails(q, look, paint, false);
  q.restore();
  // Inner lining under the swinging arm.
  q.save();
  q.clip(arm);
  q.fillStyle = [
    "#7b2624",
    "#282226",
    "#8a2924",
    "#1f2538",
    "#654332",
    "#b47a2c",
    "#802022",
    "#242a41",
  ][id];
  oval(
    q,
    sx + sw * 0.46,
    (sy + hem) / 2,
    sw * 0.58,
    (hem - sy) * 0.55,
    q.fillStyle,
  );
  q.restore();
  q.save();
  q.translate(sx, sy);
  q.rotate(swing * [0.36, 0.43, 0.18, 0.27, 0.28, 0.32, 0.18, 0.46][id]);
  q.translate(-sx, -sy);
  q.clip(arm);
  paint();
  q.restore();
  q.restore();
}
function puppet(q, id, x, y, height, dir = 1, actor = null, look = null) {
  if (!ready(art[1])) return;
  const emotion =
    reacting(actor) && ready(art[2]) && !(id === 0 && actor.moving);
  const sheet = emotion ? art[2] : art[1];
  const paint = () =>
    q.drawImage(sheet, atlasX(id), atlasY(id), 443, 442, 0, 0, 443, 442);
  q.save();
  q.translate(x, y);
  const spread =
    actor?.moving && !reduced ? Math.abs(steps[gait(id, actor)][0]) : 0;
  oval(q, 0, 1, height * (0.25 + 0.08 * spread), 5, "#160d0a78");
  oval(q, -2, 0, height * (0.15 + 0.07 * spread), 2.8, "#160e12b0");
  if (look?.hidden) q.globalAlpha = highContrast ? 0.75 : 0.42;
  q.scale((dir * height) / 430, height / 430);
  q.translate(-rigs[id][0], -434);
  if (emotion) {
    const elapsed = Math.floor((g.t - actor.emoteAt) * 12) / 12;
    const impulse = Math.sin(
      Math.PI * clamp(elapsed / (actor.emoteEnd - actor.emoteAt), 0, 1),
    );
    const jump = reduced ? 0 : [10, 0, 8, 2, 0, 16, 6, 24][id];
    if (!reduced) {
      q.translate(rigs[id][0], 434 - jump * impulse);
      q.rotate(
        impulse * [0.055, -0.068, 0.06, -0.045, 0.075, -0.09, 0.05, -0.09][id],
      );
      q.translate(-rigs[id][0], -434);
    }
    paint();
    if (look) playerDetails(q, look, paint, true);
  } else if (actor?.moving && !reduced)
    walkPose(q, id, actor, height, look, paint);
  else {
    if (actor && !reduced && !film) {
      // Stop-motion hold poses pivot at the boots, keeping the contact point fixed.
      const beat =
        (Math.floor(g.t * 8) / 8) * (1.9 + id * 0.13) +
        id +
        (actor.ticket || 0);
      const breath = Math.sin(beat);
      const lean =
        id === 1 && actor.mode === "notice" ? 0.045 : id === 2 ? 0.016 : 0.009;
      q.translate(rigs[id][0], 434);
      q.rotate(lean * Math.sin(beat * 0.68));
      q.scale(1, 1 + 0.008 * breath);
      q.translate(-rigs[id][0], -434);
    }
    paint();
    if (look) playerDetails(q, look, paint, false);
  }
  q.restore();
}

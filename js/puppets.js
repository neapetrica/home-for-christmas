// Acting beats are tied to the simulation, except for the silent shop-window loop.
function actingTime(actor) {
  if (!actor || reduced) return 0;
  if (actor.displayTime != null) return actor.displayTime;
  return Math.floor((film ? film.time : g.t) * 12) / 12;
}
function talkingNow(actor, t) {
  return (
    !!actor &&
    !!t &&
    (actor.displayTime != null ? actor.speaking : actor.talk > g.t)
  );
}
// Each face keeps its own eye spacing, mouth line and collar joint in atlas units.
// The open part of the collar is behind the head. It covers the cut edge as the
// chin turns toward a purchase or pulls back in alarm.
const faceRig = [
  // mouth x,y, angle, neck x,y, head silhouette below the chin
  [274, 138, .09, 229, 163, "M120 144 L195 157 Q234 180 319 177"],
  [278, 126, -.23, 228, 158, "M100 121 L153 130 Q240 185 322 178"],
  [278, 144, .12, 233, 165, "M100 179 L189 181 L223 165 Q260 184 310 170"],
  [277, 153, -.07, 226, 161, "M110 138 L181 153 Q250 193 320 179"],
  [289, 136, .38, 223, 161, "M113 144 L201 173 Q275 220 350 197"],
  [282, 136, .27, 247, 155, "M110 122 L201 145 Q270 182 335 157"],
  [270, 120, .25, 220, 136, "M109 109 L160 119 Q246 171 329 159"],
  [274, 115, .45, 237, 135, "M139 119 L197 128 Q256 154 335 161"],
].map(([x,y,a,nx,ny,bottom]) => {
  const head = new Path2D(bottom + " V0 H0 V124 Z");
  const body = new Path2D();
  body.rect(0,0,443,442);
  body.addPath(head);
  return {x,y,a,nx,ny,head,body};
});
const fullReactions = ["wink","angry","laugh","surprise","disgust","surprise","laugh","surprise"];
function facialCue(id, actor, emote) {
  if (!actor) return "";
  if (actor.expression) return actor.expression;
  if (emote) {
    if (actor.mode === "complain" || actor.complaint) return "angry";
    if (id === 0 && actor.candy) return "worry";
    if (g.stink > 0 && (id === 2 || id > 3)) return "disgust";
    if (id >= 4 && actor.profile != null) {
      const effect = g.day?.effect;
      if (effect && actor.emoteAt >= effect.t && actor.emoteAt < effect.t + 1) {
        if (effect.k === 0 || effect.k === 4) return "surprise";
        if (effect.k === 5) return "angry";
        if (effect.k === 6) return actor.leaving ? "curious" : "laugh";
      }
      if (actor.asking) return "worry";
    }
    return fullReactions[id];
  }
  if (actor.moving) return "";
  if (id === 0 && actor.serving) return "curious";
  if (id === 1) {
    if (actor.mode === "notice") return "surprise";
    if (actor.mode === "inspect" || actor.mode === "investigate") return "angry";
  }
  if (actor.mode === "complain") return "angry";
  if (actor.mode === "decide") return actor.advised ? "wink" : "worry";
  if (actor.mode === "ask" || actor.asking)
    return ["worry","curious","angry","curious","curious","worry"][actor.profile] || "curious";
  if (actor.mode === "browse" && actor.profile === 4) return "curious";
  return "";
}
function nodAngle(id, actor, face, t) {
  if (!face || reduced || actor.moving) return 0;
  const beat = t * (4 + (actor.profile || 0) * .27) + (actor.ticket || 0);
  if (face === "laugh") return -.11 + .045 * Math.cos(beat * 2.8);
  if (face === "angry") return .075 + .04 * Math.sin(beat * 1.8);
  if (face === "wink") return .04 * Math.cos(beat);
  if (face === "disgust") return -.09 + .055 * Math.cos(beat * 2.2);
  if (face === "surprise") return -.112 + .024 * Math.sin(beat);
  if (face === "worry") return -.047 + .058 * Math.cos(beat);
  return .047 + .045 * Math.sin(beat);
}
function turnHead(q, id, angle) {
  const {nx,ny} = faceRig[id];
  q.translate(nx,ny);
  q.rotate(angle);
  q.translate(-nx,-ny);
}
function puppetMouth(q, id, face, speaking, t) {
  const {x,y,a} = faceRig[id];
  let open = speaking ? [2,5,8,4,0,3,6,0,1][Math.floor(t*12)%9] : 0;
  let width = 12;
  if (face === "surprise") {
    open = 10 + Math.cos(t * 7) * 2;
    width = 8;
  } else if (face === "laugh") {
    open = 10 + 3 * Math.cos(t * 13);
    width = 17;
  } else if (face === "angry" && speaking) open += 3;
  if (!open && !["angry","disgust","worry"].includes(face)) return;
  q.save();
  q.translate(x,y);
  q.rotate(a);
  if (open > 0) {
    oval(q,0,0,width + 1.5,open + 1.5,"#a34e32bb");
    oval(q,0,0,width,open,"#411c1b");
    oval(q,1,open*.45,width*.6,open*.34,"#ce735e");
    if (open >= 6 && face !== "surprise")
      oval(q,0,-open*.56,width*.7,1.9,"#f9d99d");
  } else {
    q.lineCap = "round";
    q.lineWidth = 6;
    q.strokeStyle = "#b35f40";
    q.beginPath();
    q.moveTo(-14,-1);
    q.quadraticCurveTo(-3,6,13,0);
    q.stroke();
    q.strokeStyle = "#4a231c";
    q.lineWidth = 4;
    q.beginPath();
    q.moveTo(-15,3);
    q.quadraticCurveTo(-1,-7,13,0);
    q.stroke();
  }
  q.restore();
}
function mitt(q, x, y, a, point) {
  q.save();
  q.translate(x, y);
  q.rotate(a);
  const skin = q.createRadialGradient(4, -9, 2, 1, -1, 25);
  skin.addColorStop(0, "#ffd099");
  skin.addColorStop(0.64, "#c5845e");
  skin.addColorStop(1, "#81412c");
  oval(q, 0, 0, 19, 16, skin);
  if (point) oval(q, 15, -9, 20, 6, skin);
  oval(q, 1, -12, 11, 6, skin);
  for (let i = 0; i < 3; i++) oval(q, 10 - i * 2, -2 + i * 6, 10, 4.4, skin);
  q.restore();
}
function counterGesture(q, id, actor) {
  if (!actor || (actor.moving && id !== 7) || ![0, 2, 7].includes(id)) return;
  const t = actingTime(actor),
    clerk = id === 2,
    parcel = id === 7;
  if (actor.throwAge != null) {
    const age = actor.throwAge;
    const reach = reduced ? 0 : Math.max(0, 1 - age / 0.46);
    const hand = [314 + 65 * reach, 228 - 68 * reach];
    const elbow = [284 + 40 * reach, 274 - 65 * reach];
    limb(q, [260, 214], elbow, 38, "#343748", "#211b25");
    limb(q, elbow, hand, 31, "#343748", "#211b25");
    if (!reach) {
      oval(q, hand[0] + 4, hand[1] - 20, 24, 24, "#b5cce6");
      oval(q, hand[0] + 5, hand[1] - 24, 22, 19, "#fffdf9");
    }
    mitt(q, ...hand, -0.36, false);
    return;
  }
  const point =
    id === 0 &&
    !actor.observing &&
    (actor.displayTime != null || actor.serving);
  if (!(clerk || point || parcel)) return;
  const lift = point
    ? (actor.speaking ? 0.92 : 0.4) + 0.09 * Math.sin(t * 7)
    : 0.55 + 0.25 * Math.sin(t * 5);
  // Reach for a payment, draw back to the register, then return to idle.
  const scan = clerk && actor.mode === "pay"
    ? reduced ? 0.5 : 0.5 - 0.5 * Math.cos(t * 6)
    : 0;
  const sleeve = clerk ? "#a03833" : "#343748";
  const shoulder = [clerk ? 259 : 263, 217];
  const elbow = [292 + 9 * scan, 268 - 18 * scan];
  const hand = parcel
    ? [317, 272]
    : [339 + 26 * scan, clerk ? 244 + lift * 21 - 45 * scan : 270 - lift * 75];
  limb(q, shoulder, elbow, 38, sleeve, "#211b25");
  limb(q, elbow, hand, 31, sleeve, "#211b25");
  if (parcel) {
    q.save();
    q.translate(291, 195 + Math.round(2 * Math.sin(t * 4)));
    const kraft = q.createLinearGradient(0, 0, 94, 0);
    kraft.addColorStop(0, "#e7aa68");
    kraft.addColorStop(0.73, "#c3844c");
    kraft.addColorStop(0.74, "#965329");
    kraft.addColorStop(1, "#834425");
    q.fillStyle = kraft;
    q.fillRect(0, 0, 94, 84);
    q.fillStyle = "#f5d399aa";
    q.fillRect(25, 0, 13, 84);
    q.fillStyle = "#6a3517";
    q.fillRect(0, 1, 94, 2);
    q.fillStyle = "#f4e3bf";
    q.fillRect(42, 23, 20, 14);
    q.fillStyle = "#321e18";
    q.fillRect(74, 19, 15, 5);
    for (let i = 0; i < 6; i++) q.fillRect(44 + i * 3, 25, 1 + (i % 2), 8);
    q.fillStyle = "#fff3bf";
    q.fillRect(0, 0, 68, 1.8);
    q.restore();
  }
  mitt(q, hand[0], hand[1], point ? -0.48 : 0.06, point);
}
function raiseDrill(actor, t) {
  if (!actor || actor.moving) return 0;
  if (actor.displayTime != null) return 0.46 + 0.41 * Math.sin(t * 2.1);
  if (actor.mode === "ask") return 0.72 + 0.11 * Math.sin(t * 4.7);
  return actor.mode === "browse" ? 0.45 + 0.38 * Math.sin(t * 2.8) : 0;
}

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
// Sixteen exposures, indexed by distance so changing pace cannot restart a step.
// The planted boot travels back one quarter-stride every four exposures.
const steps = [
  [1, 0, -0.14],
  [0.75, 0, -0.04],
  [0.5, 0, 0],
  [0.25, 0, 0],
  [0, 0, 0],
  [-0.25, 0, 0],
  [-0.5, 0, 0.02],
  [-0.75, 0, 0.07],
  [-1, 0, 0.14],
  [-1.03, 7, 0.29],
  [-0.85, 16, 0.38],
  [-0.52, 23, 0.34],
  [-0.08, 27, 0.22],
  [0.39, 24, 0.04],
  [0.76, 16, -0.1],
  [0.96, 7, -0.18],
];
function gait(id, actor) {
  const length = rigs[id][10];
  return Math.floor(((actor.distance || 0) * steps.length) / length) % steps.length;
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
  // Let the heel and toe roll around their contact with the floor.
  const roll = Math.abs(Math.sin(pitch)) * bw * (pitch > 0 ? 0.5 : 0.31);
  const foot = [
    cx + dx + (far ? 6 : -6),
    ankle - (lift * 0.27 * (434 - hem)) / 35 - roll - (far ? 3 : 0),
  ];
  const knee = [
    (foot[0] + hip[0]) / 2 + 5 + lift * 0.76 + drop * 0.82,
    (foot[1] + hip[1]) / 2,
  ];
  const color = cloth[id];
  limb(q, hip, knee, w, color, "#271e22");
  limb(q, knee, foot, w * 0.93, color, "#30262a");
  if (lift > 0) {
    q.save();
    q.translate(...knee);
    q.rotate(Math.atan2(knee[0] - foot[0], foot[1] - knee[1]));
    oval(q, -w * 0.07, 3, w * 0.28, 2.2, "#160e1666");
    oval(q, w * 0.08, 6, w * 0.21, 1.6, "#ffc68e33");
    q.restore();
  }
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
// Separate the vest from the body so fabric shading never affects the face,
// foreground arm or the background. Cache each tint once for mobile GPUs.
const vestCache = new Map();
function employeeVest(q, look, expression) {
  const key = look.hue + ":" + expression;
  if (!vestCache.has(key)) {
    const tile = document.createElement("canvas");
    tile.width = 443;
    tile.height = 442;
    const v = tile.getContext("2d");
    v.drawImage(art[expression ? 2 : 1], 0, 0, 443, 442, 0, 0, 443, 442);
    v.globalCompositeOperation = "source-atop";
    const tint = { 135: "#146545", 215: "#194c94", 310: "#19283e" }[look.hue];
    if (tint) {
      v.fillStyle = tint;
      v.globalAlpha = 0.89;
      v.fillRect(0, 0, 443, 442);
      v.globalAlpha = 0.7;
      v.globalCompositeOperation = "soft-light";
      v.drawImage(art[expression ? 2 : 1], 0, 0, 443, 442, 0, 0, 443, 442);
    }
    vestCache.set(key, tile);
  }
  q.save();
  q.beginPath();
  if (expression) {
    q.moveTo(182, 185);
    q.lineTo(245, 190);
    q.lineTo(278, 300);
    q.lineTo(175, 300);
  } else {
    q.moveTo(177, 205);
    q.quadraticCurveTo(180, 184, 211, 175);
    q.lineTo(253, 204);
    q.lineTo(262, 232);
    q.lineTo(264, 296);
    q.lineTo(203, 297);
    q.lineTo(203, 254);
    q.quadraticCurveTo(238, 178, 177, 205);
    q.moveTo(266, 183);
    q.lineTo(282, 199);
    q.lineTo(287, 295);
    q.lineTo(277, 294);
  }
  q.closePath();
  q.clip();
  q.drawImage(vestCache.get(key), 0, 0);
  q.restore();
  if (expression) return;
  q.save();
  q.translate(216, 207);
  q.rotate(0.07);
  q.fillStyle = "#b72921";
  q.beginPath();
  q.roundRect(0, 0, 40, 17, 3);
  q.fill();
  q.fillStyle = "#ffdfbc";
  q.fillRect(5, 6, 6, 6);
  q.fillRect(14, 7, 18, 3);
  q.strokeStyle = "#b4a58c95";
  q.lineWidth = 1.6;
  q.setLineDash([3, 3]);
  q.strokeRect(0, 0, 40, 17);
  q.restore();
  q.strokeStyle = "#cdc0a883";
  q.lineWidth = 1.5;
  q.beginPath();
  q.roundRect(212, 250, 39, 33, 5);
  q.stroke();
  q.fillStyle = "#d8b15e";
  q.fillRect(223, 226, 5, 24);
  oval(q, 239, 235, 8, 7, "#adb5bd");
  q.fillStyle = "#858996";
  q.fillRect(236, 238, 5, 13);
}
const eyes = [
  [
    [254, 99, 10],
    [280, 92, 6],
  ],
  [
    [247, 82, 12],
    [280, 76, 6],
  ],
  [
    [258, 108, 10],
    [286, 102, 6],
  ],
  [
    [251, 105, 10],
    [276, 100, 6],
  ],
  [
    [266, 93, 8],
    [290, 87, 6],
  ],
  [
    [265, 105, 10],
    [293, 102, 6],
  ],
  [
    [253, 85, 8],
    [276, 80, 5],
  ],
  [
    [265, 78, 8],
    [284, 74, 4],
  ],
];
function beadEyes(q, id, actor, face, t) {
  const pace = t + id*.53 + (actor?.ticket || 0)*.35;
  const blink = t && pace % (3.45 + id*.17) < .14;
  if (!face && !blink) return;
  const wide = face === "surprise";
  const glancing = face === "curious" || face === "worry";
  const glance = !reduced && glancing && pace % 2.4 < .63;
  const wink = face === "wink" && (actor.expression || pace % 1.65 < .31);
  q.save();
  q.lineCap = "round";
  for (const [j, [x, y, r]] of eyes[id].entries()) {
    const closed = blink || face === "disgust" || face === "laugh" || (!j && wink);
    if (closed) {
      const skin = q.createLinearGradient(x,y-r,x,y+r);
      skin.addColorStop(0,"#bc7451");
      skin.addColorStop(.55,"#eab489");
      skin.addColorStop(1,"#d18b67");
      oval(q,x,y,r+1,r+1,skin);
      q.strokeStyle = "#573125";
      q.lineWidth = 3;
      q.beginPath();
      q.moveTo(x-r,y+1);
      q.quadraticCurveTo(x,y + (blink ? 5 : -8),x+r,y);
      q.stroke();
    } else if (wide || glancing || face === "angry") {
      const b = r * (wide ? 1.26 : 1);
      const bead = q.createRadialGradient(x+2,y-2,1,x,y,b+1);
      bead.addColorStop(0,"#fff9e6");
      bead.addColorStop(.74,"#eedcc1");
      bead.addColorStop(1,"#bf8563");
      oval(q,x,y,b,b+1,bead);
      const px = x + b * (glance ? -.24 : .34);
      const py = y + (glance ? 2 : 0);
      oval(q,px,py,r*.48,r*.74,"#2b1d1b");
      oval(q,px+.6,py+.5,r*.31,r*.59,"#181420");
      oval(q,px+1,py-r*.35,r*.18,r*.16,"#fffdf4");
    }
    if (face === "angry" || face === "disgust" || face === "worry") {
      const dy = (face === "worry" ? -1 : 1) * (j ? -1 : 1);
      q.strokeStyle = ["#583222","#776354","#6b3521","#39251e","#a8937c","#974020","#492b23","#965030"][id];
      q.lineWidth = j ? 4 : 6;
      q.beginPath();
      q.moveTo(x-r-1,y-r-3-5*dy);
      q.quadraticCurveTo(x,y-r-4,x+r+1,y-r-3+5*dy);
      q.stroke();
    }
  }
  q.restore();
}

// Two shoppers use the same underlying rigs as other customers. Tailor their
// felt directly on transparent cells to keep the weave. At most four tiles.
const shopperCostumes = new Map();
function shopperCell(id, profile, reaction) {
  const base = art[reaction ? 2 : 1];
  if (!((id === 4 && profile === 4) || (id === 5 && profile === 5))) return base;
  const key = profile * 2 + Number(reaction);
  if (shopperCostumes.has(key)) return shopperCostumes.get(key);
  const cell = document.createElement("canvas");
  cell.width = 443;
  cell.height = 442;
  const q = cell.getContext("2d");
  const draw = () => q.drawImage(base,atlasX(id),atlasY(id),443,442,0,0,443,442);
  draw();
  const curious = profile === 4;
  const outline = curious
    ? reaction
      ? "M21 0 H250 V41 Q194 45 100 118 L21 117 Z"
      : "M108 0 H319 V58 Q274 43 154 108 L108 108 Z"
    : reaction
      ? "M105 150 Q212 205 261 172 L292 151 L310 167 L286 220 L315 350 L137 352 L121 264 L98 245 L69 229 Z"
      : "M140 183 L190 171 L232 201 L295 200 L293 257 L272 299 L302 319 L300 337 L147 337 L143 307 L160 278 L134 257 Z";
  q.save();
  q.clip(new Path2D(outline));
  q.fillStyle = curious ? "#197378" : "#126750";
  q.globalCompositeOperation = "source-atop";
  q.globalAlpha = .92;
  q.fillRect(0,0,443,442);
  q.globalCompositeOperation = "soft-light";
  draw();
  q.restore();
  shopperCostumes.set(key,cell);
  return cell;
}
function winterExtras(q, actor, reaction) {
  if (actor?.profile === 4 && !reaction) {
    q.save();
    q.strokeStyle = "#382820";
    q.lineWidth = 3.6;
    q.beginPath();
    q.moveTo(205,105);
    q.lineTo(250,91);
    q.moveTo(281,89);
    q.lineTo(285,86);
    q.stroke();
    for (const [x,y,r] of [[266,94,15],[293,86,9]]) {
      q.beginPath();
      q.ellipse(x,y,r,17,-.28,0,7);
      q.stroke();
      oval(q,x,y,r,15,"#75c6da21");
      oval(q,x-5,y-8,4,2,"#fffad3bd");
    }
    q.restore();
  } else if (actor?.profile === 5) {
    q.save();
    q.translate(reaction ? 151 : 214, reaction ? 118 : 113);
    q.rotate(reaction ? -.22 : 0);
    q.lineWidth = 11;
    q.strokeStyle = "#821c27";
    q.beginPath();
    q.moveTo(0,0);
    q.bezierCurveTo(-31,-102,3,-97,50,-92);
    q.stroke();
    const fluff = q.createRadialGradient(6,-6,2,0,0,29);
    fluff.addColorStop(0,"#f86443");
    fluff.addColorStop(.73,"#ae2023");
    fluff.addColorStop(1,"#561721");
    oval(q,0,0,25,30,fluff);
    q.strokeStyle = "#fff1bd";
    q.lineWidth = 2.4;
    for (let k=0;k<6;k++) {
      q.rotate(Math.PI/3);
      q.beginPath();
      q.moveTo(0,0);
      q.lineTo(0,14);
      q.moveTo(-4,12);
      q.lineTo(0,8);
      q.lineTo(4,12);
      q.stroke();
    }
    q.restore();
  }
}
// Tartan wool. Both tails share the neck pivot, with a shorter lag on the back fold.
function muffler(q, actor, t) {
  const green = actor?.profile === 4;
  q.save();
  q.translate(197, 171);
  const sway = actor?.moving && !reduced
    ? 0.14 * Math.sin((gait(4, actor) * Math.PI) / 8 - 0.55)
    : 0.035 * Math.sin(t * 3);
  for (let i = 0; i < 2; i++) {
    q.save();
    q.rotate(0.32 - i * 0.44 + sway * (1 + i));
    const len = 81 - i * 16;
    q.fillStyle = green ? "#123937" : "#731b1d";
    q.fillRect(-13, 0, 26, len);
    for (let k = 0; k < len; k += 13) {
      q.fillStyle = "#352025";
      q.fillRect(-13, k, 26, 6);
      q.fillStyle = "#e1ae6d";
      q.fillRect(-13, k + 2, 26, 1.7);
    }
    q.fillStyle = "#e88a5359";
    q.fillRect(-8, 0, 5, len);
    for (let j = -12; j < 13; j += 4) q.fillRect(j, len, 2, 6 + (j % 3));
    q.restore();
  }
  q.rotate(0.13);
  oval(q, 15, 2, 65, 21, green ? "#0f302f" : "#40181a");
  oval(q, 14, -3, 64, 18, green ? "#166357" : "#972627");
  for (let i = -43; i < 75; i += 9)
    oval(q, i, -3, 2, 12 - Math.abs(i - 15) * 0.1, "#e4995a87");
  q.restore();
}
function supervisorPose(q, actor) {
  if (
    !actor ||
    actor.moving ||
    !["notice", "busy", "warning"].includes(actor.mode)
  )
    return;
  const call = actor.mode === "busy",
    warn = actor.mode === "warning";
  const lift = reduced ? 0 : Math.sin(actingTime(actor) * 7) * 6;
  const elbow = [188, 254],
    hand = call ? [195, 125] : warn ? [365, 178 + lift] : [280, 155 + lift];
  limb(q, [157, 199], elbow, 56, "#413235", "#17151a");
  limb(q, elbow, hand, 44, "#413235", "#17151a");
  if (call) {
    q.fillStyle = "#111520";
    q.beginPath();
    q.roundRect(183, 71, 34, 72, 8);
    q.fill();
    oval(q, 191, 82, 4, 4, "#7388a8");
  }
  mitt(q, ...hand, warn ? -0.28 : -0.85, warn);
}
function details(q, id, actor) {
  const t = actingTime(actor);
  if (id === 1) {
    q.save();
    q.translate(233, 175);
    const stride = actor?.moving && !reduced;
    q.rotate(stride ? 0.16 * Math.sin(gait(1, actor) * Math.PI / 8 - 0.7) : 0.02 * Math.sin(t * 5));
    q.strokeStyle = "#632728";
    q.lineWidth = 5;
    q.beginPath();
    q.moveTo(-26, -13);
    q.lineTo(23, 89);
    q.lineTo(31, -3);
    q.stroke();
    q.translate(23, 89);
    q.rotate(-0.16);
    q.fillStyle = "#9f211e";
    q.fillRect(-15, 0, 30, 39);
    q.fillStyle = "#ffedd1";
    q.fillRect(-13, 6, 26, 30);
    q.fillStyle = "#332f39";
    q.fillRect(-9, 10, 10, 12);
    q.fillRect(-9, 26, 19, 3);
    q.restore();
  }
  if (id === 4) {
    muffler(q, actor, t);
    // Cordless drill tucked against the customer's far arm.
    q.save();
    const lift = raiseDrill(actor, t);
    limb(
      q,
      [270, 264],
      [296 + 8 * lift, 279 - 54 * lift],
      33,
      "#846044",
      "#341c19",
    );
    q.translate(288 + lift * 9, 253 - 54 * lift);
    q.rotate(-0.33 + 0.055 * Math.sin(t * 5) + lift * 0.19);
    if (actor?.profile === 4) {
      q.rotate(.27 + lift * .36);
      q.fillStyle = "#3e211a";
      q.fillRect(-6,-18,17,75);
      q.fillStyle = "#d9a85d";
      q.fillRect(-6,-19,17,14);
      q.fillRect(-4,0,3,44);
      oval(q,3,-48,32,32,"#b6f6ff33");
      q.beginPath();
      q.arc(3,-48,32,0,Math.PI*2);
      q.lineWidth = 9;
      q.strokeStyle = "#402522";
      q.stroke();
      q.lineWidth = 4;
      q.strokeStyle = "#f4c674";
      q.stroke();
      q.beginPath();
      q.arc(3,-48,22,3.55,4.76);
      q.strokeStyle = "#fbffffbf";
      q.stroke();
      mitt(q,1,25,.19,false);
      q.restore();
      return;
    }
    const plastic = q.createLinearGradient(0, -33, 0, 14);
    plastic.addColorStop(0, "#6eacaf");
    plastic.addColorStop(0.24, "#215864");
    plastic.addColorStop(1, "#122934");
    q.fillStyle = "#212330";
    q.fillRect(-6, 0, 24, 60);
    q.fillRect(-19, 48, 53, 21);
    q.fillRect(46, -26, 34, 32);
    q.fillStyle = "#c7c1ad";
    q.fillRect(80, -14, 31, 6);
    q.fillStyle = plastic;
    q.beginPath();
    q.roundRect(-22, -34, 77, 47, 10);
    q.fill();
    q.fillStyle = "#de6629";
    q.fillRect(17, 11, 10, 8);
    q.fillStyle = "#202731";
    for (let j = 0; j < 4; j++) q.fillRect(-16 + j * 6, -25, 3, 14);
    q.fillStyle = "#e0b162";
    q.fillRect(23, -19, 20, 6);
    oval(q, -2, 32, 17, 19, "#bc805d");
    oval(q, 5, 28, 12, 10, "#edb084");
    q.restore();
  }
}

function playerDetails(q, look, expression, angle = 0) {
  employeeVest(q, look, expression);
  q.save();
  if (angle) turnHead(q,0,angle);
  if (expression) q.translate(-26, 6);
  costume(q, look, false);
  q.restore();
}
function walkPose(q, id, actor, height, look, paint) {
  const phase = gait(id, actor);
  const [cx, hem, w, , , , sx, sy, sw, end] = rigs[id];
  const drop =
    [1, 5, 7, 4, 0, -3, -4, -2][phase % 8] * [1, 1.3, 0.55, 0.8, 0.82, 1.2, 0.65, 1.45][id];
  const swing = Math.cos((phase - 0.65) * Math.PI / 8);
  leg(q, id, (phase + 8) % 16, true, drop, height);
  leg(q, id, phase, false, drop, height);
  q.save();
  q.translate(cx, hem + drop);
  q.rotate(
    0.025 * swing - [0.042, 0.008, 0.02, 0.012, 0.06, 0.036, 0.078, 0.05][id],
  );
  q.translate(-cx, -hem);
  if (id === 0 && !actor.dayProp) {
    // Swing the far sleeve in opposition. Its shoulder stays under the vest.
    q.save();
    q.translate(266, 209);
    q.rotate(-0.31 * swing);
    q.drawImage(art[1], 277, 214, 36, 135, 11, 5, 36, 135);
    q.restore();
  }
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
  if (look) playerDetails(q, look, false);
  q.restore();
  // Inner lining under the swinging arm.
  q.save();
  q.clip(arm);
  q.fillStyle = [
    look?.hue === 310 ? "#18253b" : "#7b2624",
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
  q.rotate(swing * [0.39, 0.37, 0.18, 0.27, 0.28, 0.32, 0.18, 0.38][id] * (actor.dayProp ? 0.36 : 1));
  q.translate(-sx, -sy);
  q.clip(arm);
  paint(true);
  q.restore();
  if (id === 7) counterGesture(q, id, actor);
  q.restore();
}
// Anticipation, accent and rest. Passive poses never write to the simulation.
// The same figure plays different customers, so use the profile for timing.
function idleAccent(id, actor, t) {
  const pace = t * (2.1 + (actor.profile || 0) * 0.41) + (actor.ticket || 0);
  const pulse = Math.sin(pace);
  if (id === 1) {
    if (actor.mode === "notice") return -0.035 + 0.012 * pulse;
    if (actor.mode === "inspect") return 0.037 + 0.022 * pulse;
    if (actor.mode === "busy") return 0.019 * Math.sin(t * 5);
  }
  if (id === 2) {
    if (actor.mode === "pay") return 0.03 - 0.024 * Math.cos(t * 6);
    if (actor.mode === "rest") return -0.031;
    if (actor.mode === "help") return 0.028 * Math.sin(t * 5);
  }
  if (id === 0) {
    if (actor.mode === "stock") return 0.04 * (1 + pulse);
    if (actor.serving) return 0.025 + 0.011 * Math.sin(t * 6);
    const job = actor.day?.job;
    if (!job) return 0;
    const u = clamp((t - job.start) / (job.until - job.start), 0, 1);
    if (job.id === "load" || job.id === "stock")
      return 0.067 * Math.sin(u * Math.PI);
    if (job.id === "candy") return -0.046 * u;
    if (job.id === "phone") return -0.018 + 0.014 * Math.sin(t * 5);
    return 0.019 + 0.014 * Math.sin(t * 8);
  }
  if (actor.mode === "browse") return 0.024 + 0.025 * pulse;
  if (actor.mode === "ask") return 0.018 + 0.029 * pulse;
  if (actor.mode === "decide") return 0.022 * Math.sin(t * 8);
  if (actor.mode === "queue" && actor.profile === 0) return 0.021 * Math.sin(t * 6);
  return 0;
}

// Each reaction has a different rhythm, measured from its own start time.
function reactionPose(q, id, actor, face) {
  const u = actor.reactionPhase != null
    ? clamp(actor.reactionPhase, 0, 1)
    : clamp(Math.floor((g.t - actor.emoteAt) * 12) / (12 * (actor.emoteEnd - actor.emoteAt)), 0, 1);
  const envelope = Math.sin(Math.PI * u);
  const beat = Math.sin(u * Math.PI * [2, 4, 6, 2, 4, 3, 8, 2][id]);
  const spring = envelope * (0.65 + 0.35 * beat);
  // A double take, a recoiling chin, or a nod are performed around the soles.
  const jump = face === "surprise" ? 23 * Math.max(0, Math.sin(Math.min(1,u*2.7) * Math.PI))
    : [8, 0, 4, 1, 0, 13, 3, 22][id] * spring;
  const lean = face === "angry" ? .089 : face === "disgust" ? -.094 :
    [0.048, 0.053, 0.027, -0.038, -0.06, -0.066, -0.03, -0.08][id];
  q.translate(rigs[id][0], 434 - jump);
  q.rotate(envelope * lean + beat * envelope * 0.026);
  q.scale(1, 1 + [0.009, 0.008, 0.013, 0.01, 0.014, 0.012, 0.027, 0.015][id] * beat * envelope);
  q.translate(-rigs[id][0], -434);
}
function puppet(q, id, x, y, height, dir = 1, actor = null, look = null) {
  if (!ready(art[1])) return;
  const emote = actor && !actor.moving && (actor.reactionPhase != null ||
    (actor.displayTime == null && reacting(actor)));
  const t = actingTime(actor);
  const face = facialCue(id,actor,emote);
  const emotion = !!emote && face === fullReactions[id] && ready(art[2]);
  const angle = emotion ? 0 : nodAngle(id,actor,face,t);
  const sheet = shopperCell(id,actor?.profile,emotion);
  const sx = sheet.width === 443 ? 0 : atlasX(id), sy = sheet.width === 443 ? 0 : atlasY(id);
  const paint = (armOnly = false) => {
    if (armOnly) {
      q.drawImage(sheet,sx,sy,443,442,0,0,443,442);
      return;
    }
    // Hide the baked resting hand when the far arm is articulated.
    const lifted =
      !emotion &&
      actor &&
      (!actor.moving || id === 7 || actor.dayProp || (id === 0 && !reduced)) &&
      !actor.observing &&
      (id === 7 ||
        id === 2 ||
        (id === 0 &&
          (actor.dayProp || actor.serving || actor.displayTime != null || (actor.moving && !reduced))));
    const raised =
      id === 1 &&
      !emotion &&
      !actor?.moving &&
      ["notice", "busy", "warning"].includes(actor?.mode);
    if (raised) {
      q.save();
      const silhouette = new Path2D();
      silhouette.rect(0, 0, 443, 442);
      silhouette.moveTo(1, 234);
      silhouette.lineTo(130, 234);
      silhouette.lineTo(166, 286);
      silhouette.lineTo(184, 338);
      silhouette.lineTo(1, 338);
      silhouette.closePath();
      q.clip(silhouette, "evenodd");
    }
    if (lifted) {
      q.save();
      const mask = new Path2D();
      mask.rect(0, 0, 443, 442);
      if (id === 0 && actor.moving && !reduced) mask.rect(278, 214, 38, 135);
      else mask.rect(id === 0 ? 279 : id === 7 ? 273 : 269, 246, 150, 101);
      q.clip(mask, "evenodd");
    }
    if (angle) {
      const {nx,ny,body} = faceRig[id];
      oval(q,nx,ny,35,18,"#713b2b");
      q.save();
      q.clip(body,"evenodd");
      q.drawImage(sheet,sx,sy,443,442,0,0,443,442);
      q.restore();
      q.save();
      turnHead(q,id,angle);
      q.clip(faceRig[id].head);
      q.drawImage(sheet,sx,sy,443,220,0,0,443,220);
      q.restore();
    } else q.drawImage(sheet,sx,sy,443,442,0,0,443,442);
    if (lifted || raised) q.restore();
    q.save();
    if (angle) turnHead(q,id,angle);
    if (!emotion) {
      beadEyes(q,id,actor,face,t);
      puppetMouth(q,id,face,talkingNow(actor,t),t);
    }
    winterExtras(q, actor, emotion);
    q.restore();
    if (!emotion) details(q, id, actor);
  };
  q.save();
  floorShadow(q, id, x, y, height);
  q.translate(x, y);
  const spread =
    actor?.moving && !reduced ? Math.abs(steps[gait(id, actor)][0]) : 0;
  oval(q, 0, 1, height * (0.25 + 0.08 * spread), 5, "#160d0a78");
  oval(q, -2, 0, height * (0.15 + 0.07 * spread), 2.8, "#160e12b0");
  if (look?.hidden) q.globalAlpha = highContrast ? 0.75 : 0.42;
  q.scale((dir * height) / 430, height / 430);
  q.translate(-rigs[id][0], -434);
  if (emote && !reduced) reactionPose(q, id, actor, face);
  if (emotion) {
    paint();
    if (look) playerDetails(q, look, true);
  } else if (actor?.moving && !reduced)
    walkPose(q, id, actor, height, look, paint);
  else {
    if (actor && !reduced && !film) {
      // Stop-motion hold poses pivot at the boots, keeping the contact point fixed.
      const t = actingTime(actor);
      const beat =
        (Math.floor(t * 8) / 8) * (1.9 + id * 0.13) +
        id +
        (actor.ticket || 0);
      const breath = Math.sin(beat);
      const lean = id === 2 ? 0.016 : 0.009;
      q.translate(rigs[id][0], 434);
      q.rotate(lean * Math.sin(beat * 0.68) + idleAccent(id, actor, t));
      q.scale(1, 1 + 0.008 * breath);
      q.translate(-rigs[id][0], -434);
    }
    paint();
    if (look) playerDetails(q, look, false, angle);
    counterGesture(q, id, actor);
    if (id === 1) supervisorPose(q, actor);
  }
  q.restore();
}

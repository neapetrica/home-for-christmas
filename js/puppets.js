// Acting beats are tied to the simulation, except for the silent shop-window loop.
function actingTime(actor) {
  if (!actor || reduced) return 0;
  if (actor.displayTime != null) {
    if (actor.mode === "briefing") return Math.floor(actor.displayTime * 12 + 1e-6) / 12;
    return actor.displayTime;
  }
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
  [278, 126, -.23, 228, 158, "M100 141 L159 140 Q224 183 283 177 Q319 174 330 129"],
  [278, 144, .12, 233, 165, "M100 179 L189 181 L223 165 Q260 184 336 170"],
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
    if (actor.mode === "briefing") return "briefing";
    if (actor.mode === "notice") return "surprise";
    if (actor.mode === "warning") return "angry";
    if (actor.mode === "inspect" || actor.mode === "investigate") return "angry";
  }
  if (actor.mode === "complain") return "angry";
  if (actor.mode === "decide") return actor.advised ? "wink" : "worry";
  if (actor.mode === "ask" || actor.asking)
    return ["worry","curious","angry","curious","curious","worry"][actor.profile] || "curious";
  if (actor.mode === "browse" && actor.profile === 4) return "curious";
  if (actor.mode === "queue" && (actor.profile === 0 || actor.profile === 5)) return "worry";
  if (actor.mode === "guided") return "curious";
  return "";
}
// Ease between held key poses without a second timer, including on pause.
function poseBeat(t, start, peak, release, end) {
  if (reduced || t <= start || t >= end) return 0;
  const u = Math.min(1, (t-start)/(peak-start), (end-t)/(end-release));
  return u*u*(3-2*u);
}
function briefingAt(t) {
  const beat = t % 6;
  return {
    watch: poseBeat(beat, .08, .58, 1.21, 1.75),
    finger: reduced ? 1 : poseBeat(beat, 1.27, 1.8, 3.2, 3.85),
    accent: poseBeat(beat, 2.13, 2.36, 2.45, 2.78),
  };
}
function customerBeat(actor,t) {
  const profile=actor.profile ?? actor.kind ?? 0;
  const period=[2.6,4.6,4.2,5.1,3.8,3.1][profile] || 4;
  return poseBeat((t+(actor.ticket||0)*.62)%period,.25,.7,1.08,1.56);
}
function nodAngle(id, actor, face, t) {
  if (!actor || reduced || actor.moving) return 0;
  if (face === "briefing") {
    const {watch,finger,accent}=briefingAt(t);
    return .146*watch-.054*finger+.085*accent+.012*Math.sin(t*5);
  }
  if (id>=4 && ["browse","queue","guided","ask"].includes(actor.mode)) {
    const angle = actor.mode==="queue" ? .105 :
      actor.mode==="browse" ? (id===5 ? .145 : -.084) :
      [-.076,.084,-.044,.074,-.105,.06][actor.profile] || -.056;
    const shift=customerBeat(actor,t);
    const base=face==="angry" ? .056 : face==="worry" ? -.048 : face ? .024 : 0;
    return base+shift*angle;
  }
  if (!face) return 0;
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
  if (face === "briefing") {
    // Break the announcement into short phrases with a breath between them.
    const beat = t%6;
    if (!speaking || beat > 3.8 || (beat>.84 && beat<1.38)) return;
    open = [3,6,9,7,3,1,6,4,0,2,7,5][Math.floor(t*12)%12];
    width = 12 + 2*Math.sin(t*9);
  } else if (face === "surprise") {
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
// Two reusable felt hand poses, with the index and thumb separated by a seam.
const handTiles = new Map();
function mitt(q, x, y, a, point) {
  const key = !!point;
  if (!handTiles.has(key)) {
    const tile=document.createElement("canvas");
    tile.width=136;tile.height=88;
    const v=tile.getContext("2d");
    v.setTransform(2,0,0,2,46,46);
    const finger=(x,y,w,h)=>{
      const shade=v.createLinearGradient(x,y-h,x,y+h);
      shade.addColorStop(0,"#ffd1a0");
      shade.addColorStop(.55,"#dd9b6e");
      shade.addColorStop(1,"#96533a");
      oval(v,x,y+1,w+.6,h,"#743e2b");
      oval(v,x,y,w,h,shade);
    };
    finger(0,0,19,16);
    if (point) finger(19,-9,22,5.6);
    for (let i=0;i<4;i++) finger(11-i*i*.6,-8+i*6.4,10-i*.65,5.2);
    v.rotate(-.43);
    finger(1,-10,11,6);
    handTiles.set(key,tile);
  }
  q.save();
  q.translate(x,y);
  q.rotate(a);
  q.drawImage(handTiles.get(key),-23,-23,68,44);
  q.restore();
}
function counterGesture(q, id, actor) {
  if (!actor || actor.observing || (actor.moving && id !== 7) || ![0, 2, 7].includes(id)) return;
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
  const weight = parcel && actor.moving && !reduced ?
    Math.sin(gait(7,actor)*Math.PI/4-.42) :
    parcel && actor.mode==="decide" ? -.65*customerBeat(actor,t) : 0;
  const hand = parcel
    ? [317, 272+5*weight]
    : [339 + 26 * scan, clerk ? 244 + lift * 21 - 45 * scan : 270 - lift * 75];
  limb(q, shoulder, elbow, 38, sleeve, "#211b25");
  limb(q, elbow, hand, 31, sleeve, "#211b25");
  if (parcel) {
    q.save();
    q.translate(291, 195+5*weight+Math.round(2*Math.sin(t*4)));
    q.rotate(.034*weight);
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
    // Ribbon follows the darker side of the folded parcel.
    q.fillStyle="#a52a21";
    q.fillRect(0,43,69,9);
    q.fillStyle="#711f1e";
    q.fillRect(69,43,25,9);
    q.fillStyle="#f1bc64";
    q.fillRect(0,44,69,1.3);
    q.fillRect(0,49,69,1.3);
    q.save();
    q.translate(15,48);
    q.rotate(-.21);
    for(const dir of [-1,1]) {
      oval(q,dir*8,0,9,7,"#b63026");
      oval(q,dir*9,2,6,3,"#65171a");
      oval(q,dir*9,-4,4,1,"#ffa867");
    }
    oval(q,0,1,5,6,"#d3452a");
    q.restore();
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
// Cut small, reusable pieces from the original felt. The same ten sets cover
// every walk phase, camera scale, direction, uniform colour and player hat.
const walkPieces = new Map();
function walkingParts(id, sheet) {
  const key = sheet === art[1] ? id : id + 8;
  if (walkPieces.has(key)) return walkPieces.get(key);
  const [, hem, w, ankle, left, bw, sx, sy, sw] = rigs[id];
  const ox = sheet === art[1] ? atlasX(id) : 0;
  const oy = sheet === art[1] ? atlasY(id) : 0;
  function cut(x, y, width, height, draw) {
    const tile = document.createElement("canvas");
    tile.width = width;
    tile.height = height;
    const q = tile.getContext("2d");
    q.translate(-x, -y);
    draw(q, () => q.drawImage(sheet, ox+x, oy+y, width, height, x, y, width, height));
    return (dst, dx = x, dy = y, dw = width, dh = height) =>
      dst.drawImage(tile, dx, dy, dw, dh);
  }
  // Elbow pivot, outer edge, fingertip and silhouette. Keep the sleeve,
  // including the shopper's gift bag, separate from the trousers and coat.
  const [ex, ey, back, end, outline] = [
    [186,249,153,347,"M157 220 Q192 176 209 207 L201 249 L200 296 Q225 324 199 346 L153 346 Z"],
    [138,253,93,344,"M93 204 Q151 136 179 190 L164 251 L164 292 Q182 344 138 340 L93 342 Z"],
    [184,258,145,351,"M145 226 Q190 167 218 212 L204 279 L204 303 L202 351 L145 351 Z"],
    [159,257,119,355,"M119 221 Q160 167 191 206 L183 263 L184 310 Q196 359 149 353 L119 352 Z"],
    [158,251,111,337,"M111 199 Q166 133 199 188 L186 249 L185 292 Q193 341 149 333 L111 333 Z"],
    [179,251,139,337,"M145 278 L168 204 Q190 169 212 198 L193 270 L198 298 Q194 339 172 335 L139 334 Z"],
    [146,242,67,419,"M115 251 L145 176 Q172 138 204 183 L170 270 L201 292 L195 418 L67 418 L67 275 L104 268 Z"],
    [193,249,163,334,"M170 263 L182 201 Q202 153 220 189 L216 267 L218 298 Q216 336 188 330 L163 330 Z"],
  ][id];
  const arm = new Path2D(outline);
  const cuff = new Path2D([
    "M156 231 L203 232 L199 295 Q216 313 207 327 L202 328 Q202 346 179 343 L156 343 Z",
    "M97 230 H167 L163 291 Q175 320 163 324 Q161 338 145 338 H97 Z",
    "M146 220 H210 L203 298 Q208 323 202 330 Q198 351 170 342 H146 Z",
    "M124 230 H186 L182 310 Q189 334 178 339 Q180 351 157 351 H124 Z",
    "M112 200 H192 L184 288 Q188 317 178 320 Q176 334 153 332 H112 Z",
    "M156 226 H206 L193 269 L198 291 L191 299 Q196 338 162 331 L144 299 Z",
    "M63 214 H210 L170 270 L195 289 L190 332 L191 399 Q186 410 157 410 L63 404 Z",
    "M173 224 H221 L216 292 Q219 319 211 320 Q209 332 185 329 H163 Z",
  ][id]);
  const right = sx + sw;
  // Use alpha masks here. GPU clipping of a curve outside a small canvas can
  // otherwise leave narrow transparent bands across the cuff in Chromium.
  function sleeve(q, draw, lower) {
    q.fill(arm);
    if (lower) {
      q.globalCompositeOperation = "destination-in";
      q.fill(cuff);
    }
    q.globalCompositeOperation = "source-in";
    draw();
  }
  const upper = cut(back, sy-48, right-back, ey-sy+56, sleeve);
  const lower = cut(back, ey-7, right-back, end-ey+7, (q,draw) => sleeve(q,draw,true));
  const head = cut(88, 0, 262, 209, (q, draw) => {
    q.fill(faceRig[id].head);
    q.globalCompositeOperation = "source-in";
    draw();
  });
  const coat = cut(70, 108, 284, 245, (q, draw) => {
    q.translate(0,-7);
    q.clip(faceRig[id].body, "evenodd");
    q.translate(0,7);
    q.beginPath();
    q.rect(0, 0, 443, hem);
    if (id !== 0 && id !== 7) q.rect([0,302,288,287,286,267,302][id], hem, 70, 350-hem);
    q.clip();
    const body = new Path2D();
    body.rect(0, 0, 443, 442);
    body.addPath(arm);
    if (id === 0 || id === 7) body.rect(id === 0 ? 287 : 277, 218, 75, 135);
    q.clip(body, "evenodd");
    draw();
  });
  // A real swatch from the trouser leg carries its nap through the knee bend.
  // Bake side shading and a stitched seam once instead of four gradients/frame.
  const fabric = cut(0, 0, w, 90, q => {
    q.beginPath();
    q.roundRect(0, 0, w, 90, w / 2);
    q.clip();
    const sample = [228,184,221,202,203,204,217,212][id];
    q.drawImage(sheet, ox+sample-14, oy+hem+4, 28, ankle-hem-6, 0, 0, w, 90);
    const light = q.createLinearGradient(0,0,w,0);
    light.addColorStop(0, "#0e0a13bb");
    light.addColorStop(.63, "#ffc58614");
    light.addColorStop(1, "#100d1955");
    q.fillStyle = light;
    q.fillRect(0,0,w,90);
    q.fillStyle = "#ffca9533";
    q.fillRect(w*.27, 8, 1.4, 74);
  });
  const boots = [false,true].map(far => cut(left, ankle-2, bw, 437-ankle, (q,draw) => {
    q.beginPath();
    q.roundRect(left, ankle-2, bw, 437-ankle, [3,18,12,8]);
    q.clip();
    draw();
    if (far) {
      q.globalCompositeOperation = "source-atop";
      q.fillStyle = "#160f1940";
      q.fillRect(left,ankle-2,bw,437-ankle);
    }
  }));
  const farArm = id === 0 && cut(278,214,36,135,(q,draw) => {
    q.fill(new Path2D("M279 214 H313 V340 H279 L280 318 L288 290 Z"));
    q.globalCompositeOperation = "source-in";
    draw();
  });
  const parts = {head, coat, upper, lower, ex, ey, fabric, boots, farArm};
  walkPieces.set(key, parts);
  return parts;
}
function trouser(q, fabric, a, b, w) {
  const dx = b[0]-a[0], dy = b[1]-a[1];
  q.save();
  q.translate(a[0],a[1]);
  q.rotate(-Math.atan2(dx,dy));
  fabric(q,-w/2,-w/2,w,Math.hypot(dx,dy)+w);
  q.restore();
}
function leg(q, id, phase, far, drop, height, parts) {
  const [cx, hem, w, ankle, , bw, , , , , stride] = rigs[id];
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
  trouser(q,parts.fabric,hip,knee,w);
  trouser(q,parts.fabric,knee,foot,w*.93);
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
  parts.boots[Number(far)](q,-bw*.37,-2);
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
  const brief = face === "briefing" && briefingAt(t);
  const lookingDown = brief ? brief.watch : id>=4 && actor && !actor.moving &&
    (actor.mode==="queue" || (id===5 && actor.mode==="browse")) ? customerBeat(actor,t) : 0;
  if (!face && !blink && !lookingDown) return;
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
    } else if (wide || glancing || face === "angry" || brief || lookingDown) {
      const b = r * (wide ? 1.26 : 1);
      const bead = q.createRadialGradient(x+2,y-2,1,x,y,b+1);
      bead.addColorStop(0,"#fff9e6");
      bead.addColorStop(.74,"#eedcc1");
      bead.addColorStop(1,"#bf8563");
      oval(q,x,y,b,b+1,bead);
      const px = x + b * (glance ? -.24 : .34) - b*.38*lookingDown;
      const py = y + (glance ? 2 : 0) + b*.38*lookingDown;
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
    const bounce = reduced ? 0 : actor.moving ?
      Math.sin(gait(5,actor)*Math.PI/4-.72) :
      Math.sin(actingTime(actor)*4)*.35;
    q.translate(0,bounce*2.7);
    q.rotate(bounce*.12);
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
    : 0.035 * Math.sin(t * 3) + (actor ? .045*customerBeat(actor,Math.max(0,t-.16)) : 0);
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
// Lift the sleeve, retaining the nap of the original suit and a full coat
// behind it. The pieces are shared by the meeting, phone and warning poses.
let suitPieces;
function tailoredSuit() {
  if (suitPieces) return suitPieces;
  const cut=(w,h,paint)=>{
    const tile=document.createElement("canvas");
    tile.width=w; tile.height=h;
    paint(tile.getContext("2d"));
    return tile;
  };
  const sleeve=cut(60,106,v=>{
    v.fillStyle="#29252b";
    v.beginPath();v.roundRect(0,0,60,106,28);v.fill();
    v.globalCompositeOperation="source-atop";
    v.drawImage(art[1],atlasX(1)+115,188,51,101,0,0,60,106);
    const seam=v.createLinearGradient(0,0,60,0);
    seam.addColorStop(0,"#ffdfae46");seam.addColorStop(.4,"#5a402400");
    seam.addColorStop(1,"#100e18a9");
    v.fillStyle=seam;v.fillRect(0,0,60,106);
  });
  const lining=cut(114,184,v=>{
    v.beginPath();v.moveTo(61,1);v.quadraticCurveTo(21,8,17,109);
    v.quadraticCurveTo(14,150,33,151);v.lineTo(40,183);v.lineTo(100,183);v.lineTo(99,41);v.closePath();
    v.fillStyle="#21191b";v.fill();
    v.globalCompositeOperation="source-atop";
    v.drawImage(art[1],atlasX(1)+172,172,49,173,10,0,94,184);
  });
  const watch=cut(52,57,v=>{
    v.fillStyle="#4a271c";v.fillRect(0,18,52,22);
    v.fillStyle="#a16b40";v.fillRect(0,19,52,2);
    oval(v,25,30,20,20,"#110d14ab");
    const brass=v.createLinearGradient(12,10,37,44);
    for (const [stop,color] of [[0,"#fff6b8"],[.28,"#af5f24"],[.63,"#ffe693"],[1,"#975828"]])
      brass.addColorStop(stop,color);
    oval(v,26,28,19,19,brass);
    oval(v,26,28,15,15,"#514039");
    oval(v,26,28,13,13,"#fff3c9");
    v.translate(26,28);
    v.fillStyle="#57311d";
    for(let i=0;i<12;i++){
      v.fillRect(-.9,-12,1.8,i%3===0?3.5:2);
      v.rotate(Math.PI/6);
    }
    v.fillRect(-1.3,-10,2.6,11);
    v.fillRect(-2,-8,4,8);
    v.fillStyle="#b73519";v.fillRect(-.65,-1,1.3,12);
    oval(v,-4,-7,4,2,"#fff9");
  });
  return suitPieces={sleeve,lining,watch};
}
function coatSegment(q,x,y,x2,y2,width) {
  const dx=x2-x,dy=y2-y;
  q.save();
  q.translate(x,y);
  q.rotate(-Math.atan2(dx,dy));
  q.drawImage(tailoredSuit().sleeve,-width/2,-width*.4,width,Math.hypot(dx,dy)+width*.8);
  q.restore();
}
function briefingArm(q,actor) {
  // The farther arm swings in an arc from the elbow. The index leads each
  // emphatic word while the wrist lags behind the lifted forearm.
  const {finger,accent}=briefingAt(actingTime(actor));
  const ex=302+32*finger, ey=254-15*finger;
  const angle=.13+2.86*finger-.21*accent;
  const hx=ex+Math.sin(angle)*72,hy=ey+Math.cos(angle)*72;
  coatSegment(q,284,198,ex,ey,50);
  coatSegment(q,ex,ey,hx-14*Math.sin(angle),hy-14*Math.cos(angle),45);
  mitt(q,hx,hy,Math.PI/2-angle,finger>.7);
}
function supervisorPose(q, actor) {
  if (!actor || actor.moving || !raisedSleeve.has(actor.mode)) return;
  const t=actingTime(actor), call=actor.mode==="busy",warn=actor.mode==="warning";
  const meeting=actor.mode==="briefing";
  const check=meeting ? briefingAt(t).watch : actor.mode==="inspect" ?
    .68+.32*poseBeat(t%3,.12,.52,1.4,1.85) : 0;
  const beat=Math.sin(t*7);
  const ex=call ? 142 : warn ? 215 : meeting || check ? 154+21*check : 184;
  const ey=call ? 218 : warn ? 229 : meeting || check ? 262-4*check : 240;
  const hx=call ? 185 : warn ? 309 : meeting || check ? 232+18*check : 248;
  const hy=call ? 134 : warn ? 196+beat*6 : meeting || check ? 261-49*check+2*beat : 177+beat*3;
  const a=Math.atan2(hy-ey,hx-ex);
  coatSegment(q,151,192,ex,ey,60);
  coatSegment(q,ex,ey,hx-23*Math.cos(a),hy-23*Math.sin(a),51);
  q.save();
  q.translate(hx,hy);q.rotate(a);
  q.fillStyle="#ffefd7";q.fillRect(-24,-17,8,34);
  q.rotate(-Math.PI/2);
  q.drawImage(tailoredSuit().watch,-26,-68);
  q.restore();
  if (call) {
    q.fillStyle = "#111520";
    q.beginPath();
    q.roundRect(171, 71, 34, 72, 8);
    q.fill();
    oval(q, 180, 82, 4, 4, "#7388a8");
  }
  mitt(q,hx,hy,a,warn);
}
function details(q, id, actor) {
  const t = actingTime(actor);
  if (id === 1) {
    q.save();
    q.translate(233, 175);
    const stride = actor?.moving && !reduced;
    const shift = actor?.mode==="briefing" && !reduced ? briefingAt(Math.max(0,t-.17)) : null;
    q.rotate(stride ? 0.16 * Math.sin(gait(1, actor) * Math.PI / 8 - 0.7) :
      0.02 * Math.sin(t * 5) + (shift ? .11*shift.watch-.075*shift.accent : 0));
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

// The hat and glasses share the neck joint. Knit the chevrons and pom-pom
// once per outfit rather than retracing individual stitches at every step.
const winterWear = new Map();
function playerAccessories(q, look) {
  if (!look.hat && !look.glasses) return;
  const key = (look.hat || 0) * 2 + Number(!!look.glasses);
  if (!winterWear.has(key)) {
    const tile = document.createElement("canvas");
    tile.width = 204;
    tile.height = 215;
    const v = tile.getContext("2d");
    v.translate(-112, 78);
    costume(v, look, false);
    if (look.glasses) {
      oval(v, 249, 89, 4, 2, "#fffad8ca");
      oval(v, 283, 88, 3, 2, "#fffad8ca");
    }
    if (look.hat) {
      const santa = look.hat === 1;
      v.translate(221,33);
      v.rotate(-.29);
      v.lineCap = "round";
      v.lineWidth = 2.5;
      v.strokeStyle = santa ? "#ffe8be8c" : "#c0dbec9c";
      v.beginPath();
      for (let x = -60; x <= 60; x += 10) {
        v.moveTo(x-3,-20);
        v.lineTo(x,-15);
        v.lineTo(x+3,-20);
        v.moveTo(x,-10);
        v.lineTo(x,-9);
      }
      v.stroke();
      v.translate(santa ? -52 : 0, -48);
      for (let i=0; i<17; i++) {
        v.rotate(2*Math.PI/17);
        oval(v, 14+i%3, 0, 5, 4, i%2 ? "#e5c7a6" : "#fff3da");
      }
      oval(v,0,0,15,15,"#ffebc8");
      oval(v,5,-4,9,8,"#fff8e6");
    }
    winterWear.set(key,tile);
  }
  q.drawImage(winterWear.get(key),112,-78);
}
function playerDetails(q, look, expression, angle = 0) {
  employeeVest(q, look, expression);
  q.save();
  if (angle) turnHead(q,0,angle);
  if (expression) q.translate(-26, 6);
  playerAccessories(q, look);
  q.restore();
}
// The planted leg takes the weight first. The shoulder follows a fraction
// later, with another exposure of lag at the cuff. A loaded bag flexes less.
const walkCycle = rigs.map((rig, id) => steps.map((_, phase) => {
  const turn = phase * Math.PI / 8;
  const swing = Math.cos(turn - .25);
  const weight = [1,5,7,4,0,-3,-4,-2][phase % 8];
  const bounce = [1,1.3,.55,.8,.82,1.2,.65,1.45][id];
  const tilt = [.043,.009,.012,.021,.055,.039,.028,.052][id];
  const lean = tilt + .017*swing + .002*weight;
  return {
    drop: weight * bounce,
    lean,
    nod: -.76*lean + .036*bounce*Math.sin(2*turn-.86),
    swing,
    shoulder: swing * [.38,.33,.2,.26,.26,.32,.115,.35][id],
    elbow: id === 6 ? -.07*swing : -.115 + .12*Math.cos(turn-.8),
  };
}));
// Cache only the clothed body on the shop canvas. Faces, glasses, hats,
// badges and props retain their own live animation at full resolution.
const garmentFrames = new Map();
function poseCoat(q, id, phase) {
  const [cx, hem] = rigs[id];
  const {drop, lean} = walkCycle[id][phase];
  q.translate(cx, hem + drop);
  q.rotate(lean);
  q.translate(-cx, -hem);
}
function movingBody(q,id,actor,phase,height,look,parts) {
  const [,hem,,,,,sx,sy,sw] = rigs[id];
  const {drop,swing,shoulder,elbow} = walkCycle[id][phase];
  const reach = actor.dayProp ? .33 : 1;
  leg(q, id, (phase + 8) % 16, true, drop, height, parts);
  leg(q, id, phase, false, drop, height, parts);
  q.save();
  poseCoat(q,id,phase);
  if (id === 0 && !actor.dayProp) {
    q.save();
    q.translate(266, 209);
    q.rotate(-.31 * swing);
    parts.farArm(q,12,5);
    q.restore();
  }
  // The lining, collar and joints stay behind their original fabric pieces.
  const lining = [
    look?.hue === 310 ? "#18253b" : "#7b2624",
    "#282226", "#8a2924", "#1f2538", "#654332",
    actor.profile === 5 ? "#175740" : "#b47a2c", "#802022", "#242a41",
  ][id];
  const seam = id === 2 ? 300 : hem;
  oval(q, sx+sw*.46, (sy+seam)/2, sw*.56, (seam-sy)*.5, lining);
  if (id === 2) oval(q,211,319,17,29,"#352c3b");
  const {nx,ny} = faceRig[id];
  oval(q, nx, ny, 34, 17, "#713b2b");
  parts.coat(q);
  if (look) employeeVest(q, look, false);
  q.save();
  q.translate(sx, sy);
  q.rotate(shoulder * reach);
  q.translate(-sx, -sy);
  parts.upper(q);
  q.translate(parts.ex, parts.ey);
  q.rotate(elbow * reach);
  q.translate(-parts.ex, -parts.ey);
  parts.lower(q);
  q.restore();
  q.restore();
}
function walkPose(q,id,actor,height,look,sheet,face,t) {
  const phase=gait(id,actor), parts=walkingParts(id,sheet);
  if (q.canvas===c && !film && height<=160 && height>=120) {
    // At most 64 × 200 × 240 × 4 bytes, shared across directions and NPCs.
    const key=[id, actor.profile===5, phase, height, !!actor.dayProp, look?.hue].join("/");
    let tile=garmentFrames.get(key);
    const x=rigs[id][0]-150;
    if (tile) garmentFrames.delete(key);
    else {
      if (garmentFrames.size===64) {
        const first=garmentFrames.keys().next().value;
        tile=garmentFrames.get(first);
        garmentFrames.delete(first);
        const v=tile.getContext("2d");
        v.resetTransform();
        v.clearRect(0,0,tile.width,tile.height);
      } else {
        tile=document.createElement("canvas");
        tile.width=200;
        tile.height=240;
      }
      const v=tile.getContext("2d");
      v.setTransform(2/3,0,0,2/3,-x*2/3,-60);
      movingBody(v,id,actor,phase,height,look,parts);
    }
    garmentFrames.set(key,tile);
    q.drawImage(tile,x,90,300,360);
  } else movingBody(q,id,actor,phase,height,look,parts);
  q.save();
  poseCoat(q,id,phase);
  const {nod}=walkCycle[id][phase];
  q.save();
  turnHead(q, id, nod);
  parts.head(q);
  beadEyes(q,id,actor,face,t);
  puppetMouth(q,id,face,talkingNow(actor,t),t);
  winterExtras(q, actor, false);
  if (look) playerAccessories(q, look);
  q.restore();
  details(q, id, actor);
  if (id === 7) counterGesture(q, id, actor);
  q.restore();
}
// Anticipation, accent and rest. Passive poses never write to the simulation.
// The same figure plays different customers, so use the profile for timing.
function idleAccent(id, actor, t) {
  const pace = t * (2.1 + (actor.profile || 0) * 0.41) + (actor.ticket || 0);
  const pulse = Math.sin(pace);
  if (id === 1) {
    if (actor.mode === "briefing") {
      const {watch,finger,accent} = briefingAt(t);
      return .037*watch-.012*finger+.026*accent;
    }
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
  if (actor.mode === "browse") return .009*pulse+.028*customerBeat(actor,t);
  if (actor.mode === "ask") return .013+.017*pulse+.022*customerBeat(actor,t);
  if (actor.mode === "decide") return .024*customerBeat(actor,t)*(actor.advised ? 1 : -1);
  if (actor.mode === "queue") return (actor.profile===0 ? .032 : .018)*customerBeat(actor,t);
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
const raisedSleeve = new Set(["briefing","notice","busy","warning","inspect"]);
const raisedArmMask = new Path2D("M0 0 H443 V442 H0 Z M1 170 H149 L165 290 L178 344 H1 Z");
const farHandMask = new Path2D("M0 0 H443 V442 H0 Z M329 239 L315 301 L300 345 H437 V239 Z");
const liftedHandMasks = [279, 269, 273].map(x => {
  const mask = new Path2D();
  mask.rect(0,0,443,442);
  mask.rect(x,246,150,101);
  return mask;
});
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
  const paint = () => {
    // Hide the baked resting hand when the far arm is articulated.
    const lifted =
      !emotion &&
      actor &&
      (!actor.moving || id === 7 || actor.dayProp) &&
      !actor.observing &&
      (id === 7 ||
        id === 2 ||
        (id === 0 &&
          (actor.dayProp || actor.serving || actor.displayTime != null)));
    const raised =
      id === 1 &&
      !emotion &&
      !actor?.moving &&
      raisedSleeve.has(actor?.mode);
    if (raised) {
      if(actor.mode==="briefing") briefingArm(q,actor);
      q.drawImage(tailoredSuit().lining,112,166);
      q.save();
      q.clip(raisedArmMask, "evenodd");
      if(actor.mode==="briefing") q.clip(farHandMask,"evenodd");
    }
    if (lifted) {
      q.save();
      q.clip(liftedHandMasks[id === 0 ? 0 : id === 7 ? 2 : 1], "evenodd");
    }
    if (angle) {
      const {nx,ny,body} = faceRig[id];
      oval(q,nx,ny,35,18,"#713b2b");
      if (id===1) {
        // The chin clears the lapel when he looks down at the watch.
        // Keep the folded collar visible through the pivot.
        oval(q,192,145,35,22,"#2f292c");
        oval(q,214,146,34,21,"#884c37");
      }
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
    walkPose(q, id, actor, height, look, sheet, face, t);
  else {
    if (actor && !reduced && (!film || actor.mode==="briefing")) {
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

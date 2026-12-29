// The cutaway is transient. Only the underlying prank belongs to the save.
let vignette = null;
const asideDay = [
  ["Mi-a nins în guler!", "It's snowing down my collar!"],
  ["Deschideți și geamul!", "Open the window too!"],
  ["Alo? A plecat și receptorul.", "Hello? The receiver's gone too."],
  ["Am dat «Trimite tuturor»?", "Did I hit ‘Send all’?"],
  ["Cine a stins Crăciunul?", "Who turned Christmas off?"],
  ["Dar… îl ai în spate!", "But it's right behind you!"],
  ["O ofertă de nerefuzat!", "An offer I can't refuse!"],
];
const asideClassic = [
  ["Abia e la prima bulină…", "Still on the first dot…"],
  ["Iar de la început?!", "From the top again?!"],
  ["Moșul știe și step!", "Santa can tap dance!"],
  ["Unde-a fugit șurubul?", "Where's that screw gone?"],
  ["Țineți robotul!", "Catch that robot!"],
  ["Cu tot cu raft?!", "Does that include the shelf?!"],
  ["Bradule, tu ai zis asta?", "Was that you, tree?"],
  ["Am găsit și în buzunar.", "Even in my pocket."],
  ["Ședința se ține în picioare.", "It's a stand-up meeting."],
  ["Doar o feliuță…", "Just a tiny slice…"],
  ["Cine ține tonul?", "Who's got the tune?"],
  ["Jur că era aici.", "I swear he was here."],
  ["A venit tot Crăciunul!", "Christmas. All at once!"],
  asideDay[1], ["La adăpost!", "Take cover!"],
];
function startVignette(day, k, profile = -1) {
  if (!$("cutaway") || state !== "play") return;
  vignette = { g, day, k, profile, t: 0, frame: -1, hit: false };
  if (typeof cueMischief === "function") cueMischief();
  tickVignette(0);
}
function tickVignette(dt) {
  const scene = vignette;
  if (!scene) return;
  const host = $("cutaway");
  if (scene.g !== g || !["play", "paused"].includes(state)) {
    host.hidden = true;
    vignette = null;
    return;
  }
  if (state === "paused" || document.hidden) {
    host.hidden = true;
    return;
  }
  scene.t += dt;
  if (scene.t >= 2.4) {
    host.hidden = true;
    vignette = null;
    return;
  }
  const { day, k, profile, t } = scene;
  const hide = !!(bookPage || choice.open);
  if (host.hidden !== hide) host.hidden = hide;
  if (!hide && $("speech")?.hidden === false) $("speech").hidden = true;
  if (host.hidden) return;
  const f = reduced ? 0 : Math.floor(t * 12);
  if (f !== scene.frame || scene.en !== en || scene.still !== reduced) {
    if (scene.en !== en || scene.floor !== g.f) {
      scene.floor = g.f;
      host.className = day
        ? "shiftShot" + (g.f ? " upstairs" : "")
        : k === 14
          ? "parkingShot"
          : "shopShot";
      $("asideLine").textContent = (day ? asideDay : asideClassic)[k][
        en ? 1 : 0
      ];
    }
    scene.frame = f;
    scene.en = en;
    scene.still = reduced;
    const opacity = reduced ? 1 : Math.min(1, (2.4 - t) * 5);
    if (scene.opacity !== opacity) host.style.opacity = scene.opacity = opacity;
    drawPrankScene(
      $("asideArt").getContext("2d"),
      day,
      k,
      reduced ? 1.53 : f / 12,
      profile,
    );
  }
  if (!scene.hit && t >= 0.8) {
    scene.hit = true;
    if (typeof comicAccent === "function") comicAccent(day, k);
  }
}

// All close-ups share a 560 × 280 miniature stage. The two actors stay on
// their marks while props anticipate the hit, fly free, then settle.
const booth = (() => {
  const dayKeys = ["snow","wc","ring","mail","bulb","stock","sale"];
  const oldKeys = ["update","record","dance","screws","robot","tag","tree",
    "confetti","meeting","cake","choir","ghost","chaos","wc","target"];
  const panels = new Map();
  const PI = Math.PI;
  const unit = n => Math.min(1, Math.max(0, n));
  const smooth = n => (1 - Math.cos(PI * unit(n))) / 2;
  const gold = "#ffc565", pearl = "#fff0ce", ink = "#271823", pine = "#185447", red = "#b52d22";
  function background(key) {
    const winter = ["snow","target"].includes(key);
    const i = winter ? 3 : 0;
    const pos = {
      wc:[1541,58], ring:[620,55], mail:[1114,58], bulb:[421,405], stock:[43,42],
      sale:[422,417], update:[1151,423], record:[63,418], dance:[735,425],
      screws:[59,70], robot:[436,431], tag:[1169,420], tree:[690,406],
      meeting:[1130,57], cake:[548,50], ghost:[27,424], chaos:[679,430],
    }[key] || [64,408];
    if (!ready(art[i])) return null;
    if (panels.has(key)) return panels.get(key);
    const tile = document.createElement("canvas");
    tile.width=610; tile.height=300;
    const q=tile.getContext("2d");
    if ("filter" in q) q.filter="blur(1.6px)";
    if (winter) q.drawImage(art[3], 500,130,1130,555,-4,-4,618,308);
    else q.drawImage(art[0],...pos,436,214,-4,-4,618,308);
    if ("filter" in q) q.filter="none";
    q.fillStyle=winter ? "#16295052" : "#1d10114d";
    q.fillRect(0,0,610,300);
    if (panels.size >= 4) panels.delete(panels.keys().next().value);
    panels.set(key,tile);
    return tile;
  }
  function paint(q,day,k,t,profile) {
    const key=(day?dayKeys:oldKeys)[k], tile=background(key);
    const p = profile >= 0 && profile < 6 ? profile : k%4;
    const beat = t-.8, a=smooth(t/.79), hit=unit(beat/.34);
    const reacting = beat >= 0, u=unit(beat/1.6);
    const bounce = Math.sin(hit*PI), spring = Math.sin(u*19)*Math.exp(-u*3.1);
    const here = (x,y,r,fn) => {q.save(); q.translate(x,y); q.rotate(r); fn(); q.restore()};
    const dot = (x,y,r,c,h=r) => oval(q,x,y,r,h,c);
    const box = (x,y,w,h,c,r=3) => {
      q.fillStyle=c;
      if (!r || !q.roundRect) return q.fillRect(x,y,w,h);
      q.beginPath(); q.roundRect(x,y,w,h,r); q.fill();
    };
    const line = (x,y,X,Y,color,w=3) => {
      q.beginPath(); q.strokeStyle=color; q.lineWidth=w;
      q.moveTo(x,y); q.lineTo(X,Y); q.stroke();
    };
    const triangle = (x,y,X,Y,h,j,c) => {
      q.fillStyle=c;q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.lineTo(h,j);q.fill();
    };
    const glow = (x,y,r,c) => {
      const light=q.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,c);light.addColorStop(1,"transparent");dot(x,y,r,light);
    };
    const enamel = (x,y,w,h,c,r=5) => {
      const shade=q.createLinearGradient(x,y,x,y+h);
      shade.addColorStop(0,pearl);shade.addColorStop(.12,c);shade.addColorStop(.8,c);shade.addColorStop(1,ink);
      box(x-1,y-1,w+2,h+4,"#251720cd",r);
      box(x,y,w,h,shade,r);
    };
    const globe = (x,y,r,c) => {
      const b=q.createRadialGradient(x-r*.32,y-r*.46,r*.03,x,y,r);
      b.addColorStop(0,"#fffeee");b.addColorStop(.35,c);b.addColorStop(.84,c);b.addColorStop(1,"#302131");
      dot(x,y,r,b);
    };
    const burst = (x,y,n,snow=false) => {
      if (!reacting) return;
      for (let i=0;i<n;i++) {
        const time=unit((beat-(i%6)*.035)/1.44);
        if (!time) continue;
        const dx = (i*149%367-183)*2.1;
        const dy = 150+i*157%258;
        here(x+dx*time+Math.sin(i+time*11)*11, y-dy*time*1.65+715*time*time, i+time*13, () => {
          if (snow) dot(0,0,2.4+i%6, i%2 ? "#f8ffff" : "#cedde6");
          else box(-4,-7,4+Math.abs(Math.cos(i+time*12))*5,15,[gold,red,"#57cca9",pearl,"#ec7251"][i%5],1);
        });
      }
    };
    const face = ({
      wc:"disgust", bulb:"worry",stock:"angry",sale:"laugh",record:"disgust",
      update:"angry",screws:"worry",tag:"angry",dance:"laugh",tree:"worry",
      cake:"laugh",meeting:"angry", choir:"laugh",mail:"worry",
    })[key] || "surprise";
    const culprit = ({
      snow:"wink",wc:"disgust",ring:"surprise",mail:"worry",bulb:"curious",
      stock:"worry",sale:"wink",update:"curious",record:"laugh",dance:"surprise",
      screws:"worry",robot:"surprise",tag:"wink",tree:"curious",confetti:"laugh",
      meeting:"worry",cake:"wink",choir:"laugh",ghost:"wink",chaos:"surprise",target:"laugh"
    })[key];
    function cast(id,x,dir,expression,extra=0) {
      const h=352+extra;
      const start = dir===1 ? (id === 0 ? "wink" : "curious") : "curious";
      // The witness looks up a beat after the gag, before the final expression.
      const take = t < .8 ? start : (dir===-1 && t < 1.08 ? "surprise" : expression);
      const role={displayTime:t,observing:true,
        expression:take,
        reactionPhase:reacting ? u : undefined,
        profile:id>=4 ? p : undefined};
      puppet(q,id,x,25+h,h,dir,role,id===0 ? g : null);
    }
    q.save();
    q.lineCap="round";
    const push = .055*a+.055*hit+.075*bounce+.038*smooth((t-1.6)*1.5);
    q.translate(280,140); q.scale(1+push,1+push);q.translate(-280,-140);
    if (tile) q.drawImage(tile,-13-a*24,-9);
    else box(0,0,560,280,"#493326");
    const cold = key==="snow" || key==="target";
    if (cold) {
      for (let i=1;i<40;i++) dot((i*129+t*25)%560,(i*97+t*66)%280,1+i%3,"#fff9");
    } else {
      for(let i=0;i<15;i++) {
        const x=i*41, y=12+Math.sin(i*.53)*10;
        glow(x,y,19,"#ffae43a1");dot(x,y,3.8,pearl);
      }
    }
    const boss = ["meeting","ghost","chaos","update"].includes(key);
    cast(key==="wc" ? 2 : 0,110+10*a,1,culprit);
    cast(boss ? 1 : 4+(p%4),447-8*a+spring*8,-1,face,8);
    if (key==="bulb" && reacting) box(0,0,560,280,"#05152bb8",0);
    if (key==="choir") cast(3,279,1,"surprise",-72);
    if (!cold) {
      enamel(-5,239,570,58,"#734025",2);
      box(0,248,560,3,"#2e1912");
      for (let j=0;j<20;j++) dot(j*30,262+6*Math.sin(j),4.3,j%3===0?red:gold);
    }
    q.save();
    q.translate(280,224);
    if (!cold && key !== "bulb") dot(0,12,77,"#160d12a0",7);
    const note=(x,y,r)=>here(x,y,r,()=>{
      line(0,0,0,-34,gold,5);line(0,-34,14,-28,gold,6);dot(-7,1,10,pearl,7);
    });
    const parcel=(x,y,r=0)=>here(x,y,r,()=>{
      enamel(-37,-28,74,57,"#c78c4a",3);
      box(-5,-28,11,53,"#e4be87",0);box(9,-10,19,13,pearl,1);
      line(12,-5,24,-5,ink,2);
    });
    switch(key) {
      case "snow": {
        const fall=smooth((t-.36)/.47);
        here(-100,-208,-.21+.23*a+spring*.2,()=>{
          line(0,0,233,6,"#603522",13);
          for(let j=0;j<24;j++) line(j*10,3,j*10+12,24+(j*7%25),j%2?pine:"#2c673e",8);
          for(let j=0;j<10;j++)dot(22*j,2,23,"#fdffff",12);
        });
        for(let i=0;i<12;i++)dot(47+i*12+fall*38,-222+fall*(20+i%3*4)+spring*14,22,"#edf9ff",11);
        burst(151,-148,65,true);
        break;
      }
      case "wc": {
        const ajar=smooth(t*1.45);
        box(-50,-166,100,182,"#321e19");
        if (ready(art[0])) q.drawImage(art[0],1761,119,139,227,-47,-160,94,171);
        enamel(-46,-163,93-ajar*66,176,"#914c24");
        globe(34-ajar*66,-58,7,gold);
        for(let j=0;j<15;j++){
          const v=(t*.7+j/15)%1;
          here(12+Math.sin(j*17+v*5)*v*112,7-v*145,0,()=>{
            q.globalAlpha=(1-v)*.5*ajar;
            glow(0,0,25+v*48,"#d1e462");
          });
        }
        break;
      }
      case "ring": case "meeting": {
        enamel(-51,-31,102,45,red,11);
        globe(0,-13,19,ink);
        for(let i=0;i<9;i++)dot(Math.cos(i*.7)*12,-13+Math.sin(i*.7)*12,2.9,pearl);
        const lift=smooth((t-.32)*2.1);
        const x=(key==="ring"?-56:51)*lift,y=-40-lift*75-bounce*31;
        const turn=(key==="ring"?1:-1)*lift+.14*Math.cos(t*27);
        q.beginPath();q.moveTo(46,-8);q.bezierCurveTo(120,12,79,-100,x+41*Math.cos(turn),y+41*Math.sin(turn));
        q.strokeStyle=ink;q.lineWidth=5;q.stroke();
        here(x,y,turn,()=>{
          enamel(-51,-10,102,19,"#bd2922",9);
          for(const j of [-51,29])enamel(j,-10,24,32,red,8);
        });
        break;
      }
      case "mail": case "sale": {
        for(let i=0;i<9;i++){
          const v=unit((t-.18-i*.13)/1.12);
          here((i%2?1:-1)*(56+(i*113)%87)*v, -18-136*Math.sin(PI*v)+v*52, (i%2?1:-1)*v*2.7,()=>{
            box(-36,-21,73,45,"#452912");
            box(-36,-23,72,44,pearl);
            if(key==="mail"){
              triangle(-36,-23,36,-23,0,4,"#debd8b");globe(0,3,7,red);
            } else {
              box(-36,-23,72,12,red,0);line(-19,13,14,-7,pine,5);
              dot(-14,0,6,pine);dot(12,9,6,pine);
            }
          });
        }
        break;
      }
      case "bulb": {
        here(0,-242,(reacting ? .16 : .06)*Math.sin(t*7),()=>{
          line(0,0,0,88,ink,6);enamel(-16,77,32,35,"#684634");
          if(!reacting)glow(0,130,118,"#ffd278");
          globe(0,130,33,reacting?"#365368":"#ffdc83");
          line(-9,125,0,140,pearl);line(9,125,0,140,pearl);
        });
        break;
      }
      case "stock": {
        parcel(-29,-16);parcel(39,-13,.07);
        parcel(0,-67-69*hit-12*bounce,-.05+hit*.3);
        if(reacting) {
          enamel(-38,-81,59,27,"#146874");box(-19,-56,16,28,ink);
          enamel(17,-78,18,19,ink);line(34,-69,55,-69,pearl,5);
        }
        break;
      }
      case "update":
        enamel(-69,-93,138,84,ink);
        box(-60,-84,120,59,"#154460");
        for(let i=0;i<8;i++){
          const r=i*PI/4+t*6;
          dot(16*Math.cos(r),-57+16*Math.sin(r),2+i*.55,pearl);
        }
        box(-48,-34,96,4,"#9cc8da55");
        box(-48,-34,reacting ? 6 : a*93,4,gold);
        enamel(-19,-11,38,21,ink);enamel(-44,7,88,7,ink);
        break;
      case "record": case "choir": {
        const choir=key==="choir";
        if(!choir) {
          enamel(-60,-45,120,59,"#963523");
          dot(0,-29,52,ink);
          for(let i=1;i<5;i++) {
            q.strokeStyle="#50515a";q.lineWidth=1.5;
            q.beginPath();q.arc(0,-29,47-i*5,0,PI*2);q.stroke();
          }
          dot(0,-29,20,red); globe(0,-29,6,gold);
          here(0,-29,t*8,()=>dot(11,0,4,pearl));
          line(55,-61,27,-29,pearl,6);
        } else {
          line(0,20,0,-59,ink,8);
          enamel(-22,-103,44,58,"#67706c",16);
          for(let i=0;i<5;i++)line(-11,-90+i*7,11,-90+i*7,ink);
        }
        for(let i=0;i<5;i++){
          const f=(t*.68+i/5)%1;
          note((i%2?1:-1)*(i*21+9*f),-72-175*f,.28*Math.cos(t*6+i));
        }
        break;
      }
      case "screws":
        for(let j=0;j<20;j++){
          const v=unit((t-j*.056)/1.2);
          const x=(j%2?-1:1)*(j*47%134);
          here(x*v, -210+225*v*v-26*Math.abs(Math.sin(v*PI*3)), j*2+v*9,()=>{
            enamel(-5,-8,10,26,"#94a1ae");
            enamel(-12,-13,24,8,"#9da8b0");
            for(let i=0;i<3;i++)line(-5,-3+7*i,5,-6+i*7,ink,1.7);
          });
        }
        break;
      case "dance": case "robot": {
        const toy=key==="dance", skip=Math.abs(Math.sin(t*7));
        here(toy ? Math.cos(t*6)*18 : -88+unit(t/1.76)*188, -54-(toy?skip*29:0), .23*Math.cos(t*9),()=>{
          for(const d of [-1,1]){
            line(17*d,22,32*d,56+15*d*Math.sin(t*9),ink,15);
            line(19*d,-12,56*d,33*d*Math.sin(t*9)-17, toy?red:ink,14);
            globe(56*d,33*d*Math.sin(t*9)-17,11,gold);
          }
          enamel(-33,-23,66,56,toy?red:"#3e7e89",14);
          if(toy){
            dot(0,-50,27,pearl,33);dot(0,-58,22,"#d98c64",16);
            triangle(-29,-73,28,-73,20,-111,red);globe(22,-108,9,pearl);
            dot(0,-75,29,pearl,7);box(-32,8,64,11,ink);box(-9,6,18,15,gold);
          } else {
            line(0,-68,12,-99,ink);globe(12,-96,8,red);
            enamel(-38,-81,76,53,"#547688",12);
            box(-29,-63,58,22,ink,6);globe(0,5,11,hit?red:pine);
          }
          for(const d of [-1,1]) dot(11*d,-54,toy?4:6,toy?ink:gold);
        });break;
      }
      case "tag":
        for(let j=0;j<3;j++){
          const w=t*4.3+j*PI*2/3;
          here(Math.cos(w)*75,-52+Math.sin(w)*53,Math.sin(w)*.5,()=>{
            line(-34,-20,-42,-53,pearl);
            enamel(-48,-26,96,52,j===1?red:pine,7);dot(-33,-11,6,ink);
            for(let i=0;i<=j;i++)globe(-11+i*17,-2,9,gold);
          });
        } break;
      case "tree": case "chaos": {
        here(0,0,(.05+.14*hit)*Math.sin(t*11),()=>{
          enamel(-26,-13,52,27,"#ac4624");
          for(let i=0;i<4;i++){
            const w=75-12*i, y=-9-31*i;
            triangle(-w,y,w,y,0,y-76,i%2?"#21513a":"#103729");
            line(-w+11,y-1,w-11,y-13,gold,3.8);
            for(let j=0;j<4;j++)globe(-w+18+j*(w-17)*2/3,y-9-j*3,6,j%2?red:gold);
          }
          for(let j=0;j<5;j++)here(0,-177,j*PI*.4,()=>triangle(-7,1,7,1,0,-22,gold));
          dot(0,-81,18,ink,4+Math.abs(Math.sin(t*13))*12);
          for(const d of [-1,1]){dot(d*13,-110,10,pearl);dot(d*13+2,-110,6,ink)}
        });
        if(key==="chaos") {
          burst(0,-60,86);
          for(let i=0;i<3;i++)parcel((i-1)*100, -272+u*u*390-i*21, i+u*5);
        } break;
      }
      case "confetti":
        here(0,17,-.37+spring*.2,()=>{
          enamel(-21,-97,42,110,red);
          for(let i=0;i<4;i++)line(-19,-13-i*22,19,-34-i*22,pearl,7);
          dot(0,-96,23,ink,8);
        });
        burst(-30,-75,108);break;
      case "cake":
        dot(0,7,92,pearl,16);
        for(let j=0;j<4;j++)here(-31+j*17+(j===3?69*hit:0),-27-(j===3?54*hit+27*bounce:0), j===3 ? hit*.45 : -.05,()=>{
          enamel(-39,-42,78,78,"#944116",21);
          box(-33,-35,66,64,"#f2bc6f",16);
          q.beginPath();
          for(let i=0;i<60;i++)q.lineTo(.4*i*Math.cos(i*.2),.4*i*Math.sin(i*.2)-5);
          q.strokeStyle="#652d1d";q.lineWidth=6;q.stroke();
          dot(0,-39,33,pearl,5);
        });
        break;
      case "ghost":
        here(0,-60-33*Math.sin(t*5),.17*Math.sin(t*5),()=>{
          q.globalAlpha=.38+.42*Math.cos(t*3)**2;
          glow(0,-16,112,"#bfffea");
          box(-51,-93,102,128,"#ecfaff",43);
          for(let j=0;j<3;j++)dot(-34+j*34,28,17,pearl,23);
          dot(-17,-44,8,ink,14);dot(17,-44,8,ink,14);dot(0,-12,8,ink,12);
        });break;
      case "target": {
        here(0,-72, spring*.3,()=>{
          line(0,0,0,142,"#80421f",11);
          for(let j=0;j<5;j++)dot(0,0,62-j*12,j%2?pearl:red);
        });
        const v=unit(t/.8);
        globe(-251+251*v,-5-67*v-105*Math.sin(v*PI),22,"#e6f4ff");burst(0,-72,48,true);
        break;
      }
    }
    q.restore();
    const lens=q.createRadialGradient(280,122,110,280,122,319);
    lens.addColorStop(0,"#120e1c00");lens.addColorStop(1,"#1307149a");
    box(0,0,560,280,lens,0);
    q.restore();
  }
  return paint;
})();
function drawPrankScene(q, day, k, elapsed, profile=-1) {
  booth(q,day,k,elapsed,profile);
}

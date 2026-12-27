// Adaptive instrumental score. Every source is local to the Pages project.
const scoreURL = mood => "./assets/audio/" + mood + ".mp3";
const scoreTracks = new Map();
let scoreMood = "lejer", scoreOwner, scoreHold = 0, scoreCheck = 0;
let nativeMusic, nativePrevious, nativeAt = 0, nativeTarget = 0;
let scorePlaying = "", scoreLevel = 0, jokeOwner, jokeUntil = 0;
const loadingTracks = new Set(), retryAfter = new Map();
const roomTracks = new Map();
const scoreTitles = {
  lejer:["Liniște de Ajun","Christmas Eve"],
  forfota:["Forfotă la casă","Till Swing"],
  nazbatii:["Năzbâtii printre rafturi","Mischief in the Aisles"],
  suspans:["În vizor","Under Watch"],
  grav:["Ultimul avertisment","Last Warning"]
};
function trackTitle() {
  const el = $("musicNow");
  if (el) el.textContent = "♫  " + tr(...scoreTitles[scorePlaying || scoreMood]);
}
function cueMischief() {
  jokeOwner = g;
  jokeUntil = g.t + 7.5;
  scoreCheck = 0;
}
function scoreSelection(level) {
  if (!g || state === "menu") return "lejer";
  if (state === "dayResult" || state === "end" || film?.outro)
    return level === 2 ? "grav" : "forfota";
  if (state === "film") return "lejer";
  if (level === 2) return "grav";
  if ((jokeOwner === g && g.t < jokeUntil) || g.snow > 0) return "nazbatii";
  if (level) return "suspans";
  // Alternate a quiet verse and swing. A busy checkout brings swing in early.
  return (g.day && dayInside() >= 3) || Math.floor(g.t / 43) % 2 ? "forfota" : "lejer";
}

function sceneIntensity() {
  if (!g || state === "menu") return 0;
  const d = g.mode === "day" ? g.day : null;
  if (d?.result) return d.result.win ? 0 : 2;
  if (state === "end" || film?.outro) return g.ending >= 2 ? 2 : 0;
  if (state === "film") return 0;
  const manager = g.manager?.mode;
  const remaining = d ? d.duration - g.t : 360 - g.t;
  const unfinished = d
    ? g.tasks.size < 4 || dayInside() > 0
    : ["classic", "daily", "story"].includes(g.mode) &&
      (g.tasks.size < 3 || g.clients.length > 0);
  if (manager === "warning" || g.sus >= 60 || (unfinished && remaining <= 15))
    return 2;
  if (manager === "notice" || manager === "investigate" || d?.incident ||
      g.sus >= 25 || (d?.effect && g.t - d.effect.t < 6) ||
      (unfinished && remaining <= 45) ||
      (d && g.clients.filter(n => n.asking && !n.leaving).length >= 2))
    return 1;
  return 0;
}

function scoreTick(now) {
  if (muted || document.hidden || state === "paused" || (!nativeMusic && !audio)) return;
  if (now >= scoreCheck || scoreOwner !== g) {
    scoreCheck = now + 150;
    const level = sceneIntensity(), before = scoreLevel;
    // Escalate immediately. Do not bounce between tracks on a passing glance.
    if (scoreOwner !== g || state === "menu" || state === "dayResult" ||
        state === "end" || film?.outro || level >= before || now >= scoreHold) {
      if (level !== before || scoreOwner !== g)
        scoreHold = now + (level === 2 ? 3600 : 2700);
      scoreLevel = level;
      scoreMood = scoreSelection(level);
      scoreOwner = g;
    }
    roomMix(false);
    if (nativeMusic) {
      if (scorePlaying !== scoreMood && mixer.music) nativeSwitch(scoreMood, now);
    } else if (mixer.music) {
      loadScore();
      applyScore();
      for (const [name, track] of scoreTracks) {
        if (name !== scorePlaying && track.retire && track.retire < audio.currentTime) {
          track.source.stop();
          track.gain.disconnect();
          scoreTracks.delete(name);
        }
      }
    }
  }
  if (nativeMusic && nativePrevious) {
    const k = Math.max(0, Math.min(1, (now - nativeAt) / 1200));
    nativePrevious.volume = nativeTarget * Math.cos(k * Math.PI / 2);
    nativeMusic.volume = nativeTarget * Math.sin(k * Math.PI / 2);
    if (k === 1) {
      nativePrevious.pause();
      nativePrevious = null;
    }
  }
}

function applyScore() {
  if (!audio || !scoreTracks.size || nativeMusic) return;
  const wanted = scoreTracks.has(scoreMood) ? scoreMood :
    scorePlaying || scoreTracks.keys().next().value;
  if (wanted === scorePlaying) return;
  const now = audio.currentTime;
  for (const [mood, track] of scoreTracks) {
    const level = track.gain.gain;
    rampMix(level, mood === wanted ? 1 : 0, scorePlaying ? 1.25 : .35);
    track.retire = mood === wanted ? 0 : now + 1.65;
  }
  scorePlaying = wanted;
  theme = scoreTracks.get(wanted).source;
}
function rampMix(level, target, seconds) {
  const now = audio.currentTime;
  const value = level.value;
  level.cancelScheduledValues(now);
  level.setValueAtTime(value, now);
  level.linearRampToValueAtTime(target, now + seconds);
}
// Decode only the current cue. A late download cannot take over a new scene.
async function loadLoop(name, room) {
  if (loadingTracks.has(name) || performance.now() < (retryAfter.get(name) || 0)) return;
  loadingTracks.add(name);
  try {
    const response = await fetch(scoreURL(name));
    if (!response.ok) throw Error("audio");
    const buffer = await audio.decodeAudioData(await response.arrayBuffer());
    if (nativeMusic || (!room && name !== scoreMood)) return;
    const source = audio.createBufferSource(), gain = audio.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.value = 0;
    source.connect(gain);
    gain.connect(room ? audio.destination : musicBus);
    source.start();
    (room ? roomTracks : scoreTracks).set(name, {source, gain});
    if (room) roomMix(muted || document.hidden || state === "paused");
    else applyScore();
  } catch {
    retryAfter.set(name, performance.now() + 30000);
    if (!room && scoreMood === name && !scorePlaying && !nativeMusic) nativeStart();
  } finally {
    loadingTracks.delete(name);
  }
}
function loadScore() {
  if (!audio || nativeMusic || !mixer.music || scoreTracks.has(scoreMood)) return;
  loadLoop(scoreMood, false);
}
// Room tone and outdoor air follow the character even with the score off.
function roomMix(quiet) {
  if (!nativeMusic && !audio) return;
  const enabled = !quiet && !!g && ["film","play"].includes(state);
  const master = enabled ? (mixer.ambience ?? 55) / 100 : 0;
  const outside = g?.snow > 0 || state === "film" || (!g?.f && g?.x >= 1060);
  for (const name of ["atelier","geam"]) {
    const volume = name === (outside ? "geam" : "atelier") ? master : 0;
    let layer = roomTracks.get(name);
    if (!layer) {
      if (!volume) continue;
      if (!nativeMusic) {
        loadLoop(name, true);
        continue;
      }
      layer = {player:nativeTrack(name)};
      layer.player.volume = 0;
      roomTracks.set(name, layer);
    }
    if (layer.player) {
      const el = layer.player;
      if (!master) {
        el.volume = 0;
        if (!el.paused) el.pause();
        continue;
      }
      const diff = volume - el.volume;
      el.volume = Math.abs(diff) < .02 ? volume : el.volume + diff * .4;
      if (!volume && el.volume === 0 && !el.paused) el.pause();
      if (volume && el.paused && (!layer.retry || performance.now() >= layer.retry)) {
        layer.retry = performance.now() + 5000;
        el.play().then(() => { layer.retry = 0; }).catch(() => {});
      }
    } else if (layer.target !== volume) {
      layer.target = volume;
      rampMix(layer.gain.gain, volume, master ? .84 : .04);
    }
  }
}

// Local file URLs cannot reliably fetch audio buffers. Also support browsers
// without AudioContext using ordinary inline audio and the same local files.
const playing = new Set();
function nativeTrack(mood) {
  const item = new Audio(scoreURL(mood));
  item.loop = true;
  item.playsInline = true;
  return item;
}
function nativeStart() {
  nativeMusic = nativeTrack(scoreMood);
  scorePlaying = scoreMood;
  setMix();
}
function nativeSwitch(mood, now) {
  nativePrevious?.pause();
  nativePrevious = nativeMusic;
  nativeMusic = nativeTrack(mood);
  const next = nativeMusic;
  const prior = scorePlaying;
  scorePlaying = mood;
  nativeAt = now;
  next.volume = 0;
  next.play().catch(() => {
    if (nativeMusic !== next || !nativePrevious) return;
    nativeMusic = nativePrevious;
    nativePrevious = null;
    scorePlaying = prior;
    scoreCheck = performance.now() + 5000;
    nativeMix(muted || state === "paused" || document.hidden);
  });
}
function nativeMix(quiet) {
  nativeTarget = mixer.music / 100;
  if (quiet || !mixer.music) {
    nativePrevious?.pause();
    nativePrevious = null;
    nativeMusic.pause();
  } else {
    if (!nativePrevious) nativeMusic.volume = nativeTarget;
    if (nativeMusic.paused) nativeMusic.play().catch(() => {});
  }
  for (const cue of playing) {
    cue.volume = mixer.effects / 170;
    if (quiet) {
      cue.pause();
      playing.delete(cue);
    }
  }
}
function nativeEffect(key, transpose) {
  if (playing.size >= 5) return;
  const cue = new Audio("./assets/audio/" + key + ".wav");
  cue.playbackRate = 2 ** (transpose / 12);
  cue.volume = mixer.effects / 170;
  playing.add(cue);
  cue.onended = cue.onerror = () => playing.delete(cue);
  cue.play().catch(() => playing.delete(cue));
}

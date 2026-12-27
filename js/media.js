// Adaptive instrumental score. Every source is local to the Pages project.
const scoreNames = ["lejer", "suspans", "grav"];
const scoreURL = mood => "./assets/audio/" + mood + ".mp3";
const scoreTracks = new Map();
let scoreMood = "lejer", scoreOwner, scoreHold = 0, scoreCheck = 0;
let nativeMusic, nativePrevious, nativeAt = 0, nativeTarget = 0;
let scorePlaying = "", scoreLoading = false;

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
    const level = sceneIntensity(), before = scoreNames.indexOf(scoreMood);
    // Escalate immediately. Do not bounce between tracks on a passing glance.
    if (scoreOwner !== g || state === "menu" || state === "dayResult" ||
        state === "end" || film?.outro || level >= before || now >= scoreHold) {
      if (level !== before || scoreOwner !== g)
        scoreHold = now + (level === 2 ? 3600 : 2700);
      scoreMood = scoreNames[level];
      scoreOwner = g;
    }
    if (nativeMusic) {
      if (scorePlaying !== scoreMood && mixer.music) nativeSwitch(scoreMood, now);
    } else applyScore();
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
    const value = level.value;
    level.cancelScheduledValues(now);
    level.setValueAtTime(value, now);
    level.linearRampToValueAtTime(mood === wanted ? 1 : 0, now + (scorePlaying ? 1.25 : .35));
  }
  scorePlaying = wanted;
  theme = scoreTracks.get(wanted).source;
}
async function loadScore() {
  if (scoreLoading || !audio || nativeMusic || !mixer.music) return;
  scoreLoading = true;
  for (const mood of scoreNames) {
    try {
      const response = await fetch(scoreURL(mood));
      if (!response.ok) continue;
      const buffer = await audio.decodeAudioData(await response.arrayBuffer());
      const source = audio.createBufferSource(), gain = audio.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = 0;
      source.connect(gain);
      gain.connect(musicBus);
      source.start();
      scoreTracks.set(mood, {source, gain});
      applyScore();
    } catch {
      // A missed file must not interrupt the shift or silence working cues.
    }
  }
  if (!scoreTracks.size) nativeStart();
}

// Local file URLs cannot reliably fetch audio buffers. Also support browsers
// without AudioContext using ordinary inline audio and the same three files.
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

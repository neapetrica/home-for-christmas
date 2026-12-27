// "Ultimul tramvai" — original 24-bar miniature in 6/8, D major.
// Each cell is an eighth note. Zero lets the preceding bell ring.
const carol = [
  [50, 66, 69, 74, 0, 69, 78, 76, 74],
  [47, 62, 66, 71, 74, 78, 81, 0, 78],
  [43, 59, 62, 79, 0, 78, 76, 74, 71],
  [45, 61, 64, 73, 76, 81, 69, 0, 0],
  [50, 66, 69, 74, 0, 69, 78, 76, 74],
  [54, 61, 69, 81, 0, 78, 85, 81, 78],
  [43, 59, 62, 83, 81, 79, 78, 0, 76],
  [45, 61, 64, 73, 69, 73, 76, 0, 0],
  [47, 62, 66, 78, 0, 81, 83, 0, 85],
  [42, 57, 61, 81, 78, 73, 78, 0, 0],
  [43, 59, 62, 79, 0, 83, 86, 0, 83],
  [50, 66, 69, 81, 78, 74, 69, 0, 0],
  [40, 55, 59, 71, 76, 79, 83, 81, 79],
  [47, 62, 66, 78, 0, 74, 71, 0, 74],
  [43, 59, 62, 76, 79, 83, 86, 0, 83],
  [45, 61, 64, 85, 81, 76, 73, 0, 69],
  [50, 66, 69, 74, 0, 69, 78, 76, 74],
  [47, 62, 66, 71, 74, 78, 81, 0, 78],
  [43, 59, 62, 79, 0, 78, 76, 74, 71],
  [45, 61, 64, 73, 76, 81, 85, 0, 81],
  [47, 62, 66, 86, 0, 85, 81, 78, 74],
  [43, 59, 62, 83, 79, 74, 71, 0, 74],
  [45, 61, 64, 76, 78, 79, 81, 73, 76],
  [50, 66, 69, 74, 0, 0, 0, 0, 0],
];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
function compose() {
  const rate = 24000,
    beat = 0.24,
    samples = new Float32Array(rate * beat * 6 * carol.length);
  // Wrap the release of each voice across the loop boundary.
  function note(start, pitch, length, level, kind) {
    const offset = Math.round(start * beat * rate);
    const phase = (2 * Math.PI * hz(pitch)) / rate;
    for (let i = 0; i < rate * length; i++) {
      const t = i / rate,
        x = i * phase;
      const env =
        Math.min(1, t * 150) *
        Math.exp((-5 * t) / length) *
        Math.min(1, (length - t) * 50);
      let v = Math.sin(x) + 0.24 * Math.sin(x * 2);
      if (kind === "bell")
        v += 0.34 * Math.sin(3.007 * x) + 0.12 * Math.sin(5.43 * x);
      if (kind === "sleigh")
        v = Math.sin(1.63 * x) + Math.sin(2.07 * x) + Math.sin(2.51 * x);
      samples[(i + offset) % samples.length] += v * env * level;
    }
  }
  carol.forEach(([root, third, fifth, ...tune], bar) => {
    const b = bar * 6;
    note(b, root, 0.95, 0.18);
    note(b + 3, root + 7, 0.76, 0.105);
    for (const i of [1, 4]) {
      note(b + i, third, 0.48, 0.073);
      note(b + i + 0.055, fifth, 0.54, 0.07);
    }
    tune.forEach((pitch, i) => {
      if (pitch) note(b + i, pitch, tune[i + 1] ? 0.83 : 1.55, 0.14, "bell");
      if (bar >= 16 && pitch && i % 3 === 0)
        note(b + i + 0.08, pitch + 12, 1, 0.04, "bell");
      if (bar !== 23)
        note(b + i, 99 + (i % 2), 0.13, i % 3 === 0 ? 0.025 : 0.009, "sleigh");
    });
  });
  return { rate, samples };
}
const mixer = { music: 48, effects: 65, ambience: 55 };
try {
  const saved = JSON.parse(localStorage.getItem("hfc-mix-v1") || "{}");
  for (const key of Object.keys(mixer))
    if (Number.isFinite(saved[key]))
      mixer[key] = Math.max(0, Math.min(100, saved[key]));
} catch {}
let musicBus, fxBus, theme;
function setMix() {
  const quiet = muted || state === "paused" || document.hidden;
  if (nativeMusic) nativeMix(quiet);
  if (typeof roomMix === "function") roomMix(quiet);
  if (!audio) return;
  if (!quiet && !nativeMusic && typeof loadScore === "function") loadScore();
  musicBus.gain.setTargetAtTime(
    quiet ? 0 : mixer.music / 100,
    audio.currentTime,
    0.02,
  );
  fxBus.gain.setTargetAtTime(
    quiet ? 0 : mixer.effects / 100,
    audio.currentTime,
    0.012,
  );
  if (quiet) audio.suspend().catch(() => {});
  else audio.resume().catch(() => {});
}
function unlockSound() {
  if (muted) return;
  try {
    if (nativeMusic) return setMix();
    if (!audio) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return nativeStart();
      const engine = new Engine();
      musicBus = engine.createGain();
      fxBus = engine.createGain();
      musicBus.gain.value = 0;
      fxBus.gain.value = 0;
      musicBus.connect(engine.destination);
      fxBus.connect(engine.destination);
      audio = engine;
      if (location.protocol === "file:") return nativeStart();
    }
    setMix();
  } catch {
    if (!nativeMusic) nativeStart();
  }
}
const cues = {
  keyboard: [65, 68, 61],
  printer: [52, 57, 52, 59],
  task: [62, 66, 69, 74],
  step: [42],
  door: [79, 86],
  stairs: [55, 60, 64],
  coin: [88, 93],
  pick: [76, 83],
  coffee: [60, 64, 67],
  phone: [81, 86, 81, 86],
  warning: [59, 53, 47],
  laugh: [75, 79, 75],
  confetti: [79, 86, 90, 93],
  candy: [67, 60, 55],
  wc: [52, 48, 42, 38],
  snow: [81, 85, 88],
  hit: [86, 93],
  miss: [55, 50],
  win: [62, 66, 69, 74, 78, 81, 86],
  loss: [69, 65, 62, 61, 57],
  award: [81, 86, 90],
  intro: [74, 78, 81, 86],
};
function sfx(key, transpose = 0) {
  if (
    (!audio && !nativeMusic) ||
    muted ||
    !mixer.effects ||
    state === "paused" ||
    document.hidden
  )
    return;
  if (!audio)
    return nativeEffect(
      { keyboard: "step", printer: "task" }[key] || key,
      transpose,
    );
  const notes = cues[key] || cues.pick;
  const step = key === "step";
  const now = audio.currentTime;
  texture(key, now);
  notes.forEach((n, i) => {
    const start = now + i * (key === "win" || key === "loss" ? 0.15 : 0.085);
    const duration = step ? 0.09 : key === "door" ? 0.72 : 0.32;
    const o = audio.createOscillator(),
      v = audio.createGain();
    o.type = ["step", "warning", "wc", "miss", "laugh"].includes(key)
      ? "triangle"
      : "sine";
    const f = hz(n + transpose);
    o.frequency.setValueAtTime(f, start);
    if (["step", "wc", "miss", "laugh", "hit"].includes(key))
      o.frequency.exponentialRampToValueAtTime(
        f * (key === "hit" ? 1.5 : 0.53),
        start + duration * 0.55,
      );
    v.gain.setValueAtTime(0.0001, start);
    const peak = step ? .027 : ["keyboard", "printer", "stairs"].includes(key) ? .023 : .068;
    v.gain.exponentialRampToValueAtTime(peak, start + 0.01);
    v.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    o.connect(v);
    v.connect(fxBus);
    o.start(start);
    o.stop(start + duration);
  });
}
// Short wordless reactions, soft pitch bends through a resonant filter.
function murmur(kind) {
  if ($("reaction").value === "2") return;
  kind = kind % 4;
  if (
    !g ||
    muted ||
    !mixer.effects ||
    film ||
    state !== "play" ||
    document.hidden ||
    g.t < (g.nextMurmur || 1)
  )
    return;
  g.nextMurmur = g.t + 2.6;
  if (!audio && nativeMusic) return sfx("laugh", kind - 5);
  if (!audio) return;
  const pitch =
      [140, 265, 185, 215][kind] * ($("reaction").value === "1" ? 0.78 : 1),
    now = audio.currentTime;
  const notes = [
    [1, 0.82],
    [1, 1.22],
    [1.14, 0.91],
    [1, 0.87, 1.12],
  ][kind];
  notes.forEach((ratio, i) => {
    const start = now + i * 0.116,
      osc = audio.createOscillator(),
      gain = audio.createGain(),
      filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = pitch * 3.1;
    filter.Q.value = 2;
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch * ratio, start);
    osc.frequency.exponentialRampToValueAtTime(
      pitch * ratio * (i ? 0.84 : 1.13),
      start + 0.13,
    );
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.064, start + 0.041);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(fxBus);
    osc.start(start);
    osc.stop(start + 0.2);
  });
}
function volumeControls() {
  for (const key of Object.keys(mixer)) {
    const el = $(key);
    if (!el) continue;
    el.value = mixer[key];
    el.oninput = () => {
      mixer[key] = Number(el.value);
      try {
        localStorage.setItem("hfc-mix-v1", JSON.stringify(mixer));
      } catch {}
      setMix();
    };
    el.onchange = () => {
      if (key === "effects") sfx("pick");
    };
  }
}
// Synchronize a short object sound with the action in each insert. No speech.
function comicAccent(day, k) {
  if (muted || document.hidden || !mixer.effects || state !== "play") return;
  const sound = day ? ["snow","door","phone","printer","switch","drop","paper"][k] :
    ["keyboard","ratchet","stairs","rattle","ratchet","coin","wind","confetti",
     "drop","paper","rattle","wind","confetti","door","hit"][k];
  if (audio) {
    texture(sound, audio.currentTime);
    if (sound === "rattle" || sound === "ratchet")
      for (let j = 1; j <= 3; j++) texture(sound, audio.currentTime + j * (.064 + .009 * j));
  } else if (nativeMusic) {
    const sample = {switch:"pick",keyboard:"step",drop:"door",ratchet:"stairs",
      paper:"confetti",printer:"pick",rattle:"coin",wind:"snow"}[sound] || sound;
    nativeEffect(sample, k % 5 - 4);
  }
}

// Short filtered noise bursts add wood, cloth and powder textures.
let rustle;
function texture(key, time) {
  const params = {
    switch: [2300, .066, .16],
    rattle: [2800, .12, .09],
    ratchet: [1120, .099, .12],
    paper: [2700, .51, .115],
    drop: [163, .32, .24],
    phone: [1100, .15, .12],
    wind: [550, 0.73, 0.11],
    shop: [170, 0.7, 0.045],
    keyboard: [1700, 0.1, 0.16],
    printer: [720, 0.53, 0.13],
    step: [320, 0.105, 0.1],
    stairs: [550, 0.27, 0.12],
    hit: [1400, 0.18, 0.11],
    miss: [2200, 0.28, 0.05],
    door: [790, 0.36, 0.065],
    wc: [410, 0.6, 0.095],
    coin: [3200, 0.08, 0.08],
    confetti: [4000, 0.45, 0.12],
  }[key];
  if (!params) return;
  if (!rustle) {
    rustle = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = rustle.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const [frequency, duration, gain] = params;
  const source = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    env = audio.createGain();
  source.buffer = rustle;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(frequency, time);
  filter.frequency.exponentialRampToValueAtTime(
    frequency * 0.32,
    time + duration,
  );
  env.gain.setValueAtTime(0, time);
  env.gain.linearRampToValueAtTime(gain, time + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  source.connect(filter);
  filter.connect(env);
  env.connect(fxBus);
  source.start(time, 0.25 * Math.random(), duration);
}

// PCM fallback for browsers with HTML audio but no Web Audio graph.
let nativeMusic;
const playing = new Set();
function nativeStart() {
  nativeMusic = new Audio("./Ultimul-tramvai.wav");
  nativeMusic.loop = true;
  nativeMusic.onerror = () => {
    muted = true;
    nativeMusic = null;
    localize();
  };
  setMix();
}
function nativeMix(quiet) {
  nativeMusic.volume = mixer.music / 180;
  if (quiet || !mixer.music) nativeMusic.pause();
  else if (nativeMusic.paused)
    nativeMusic.play().catch((e) => {
      if (e.name !== "AbortError") {
        muted = true;
        localize();
      }
    });
  for (const cue of playing) {
    cue.volume = mixer.effects / 100;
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
  cue.volume = mixer.effects / 100;
  playing.add(cue);
  cue.onended = cue.onerror = () => playing.delete(cue);
  cue.play().catch(() => playing.delete(cue));
}

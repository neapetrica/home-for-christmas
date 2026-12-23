// Retain only public gameplay totals. No name, settings or local URL.
let lastResult = null;
function captureResult(ending) {
  const {
    mode,
    day,
    initialLevel,
    t,
    wave,
    score,
    redirect,
    sales,
    snowHits,
    throws,
  } = g;
  if (mode === "sandbox") return;
  lastResult = Object.freeze({
    mode,
    day,
    initialLevel,
    t,
    wave,
    score,
    redirect,
    sales,
    snowHits,
    throws,
    ending,
    time: clock(),
  });
}
function resultLines(r) {
  if (r.mode === "day") return dayResultLines(r);
  const snow = r.mode === "snow",
    endless = r.mode === "endless";
  const won = !endless && r.ending < 2;
  const mode =
    modeName(r.mode) +
    (snow
      ? " · 60 s"
      : r.mode === "daily"
        ? " · " + r.day + " UTC"
        : " · " + $("difficulty").options[r.initialLevel].textContent);
  const title = snow
    ? tr("Final în parcare", "Snowball results")
    : r.ending === null
      ? tr("Tură salvată", "Shift saved")
      : tr(...endings[r.ending]);
  const rank =
    r.score >= 2000 ? "S" : r.score >= 1000 ? "A" : r.score >= 500 ? "B" : "C";
  const score =
    tr("Scor ", "Score ") + r.score + "   ·   " + tr("Rang ", "Rank ") + rank;
  let time, stats, quip;
  if (snow) {
    time = tr("Ținte lovite ", "Targets hit ") + r.snowHits + " / " + r.throws;
    stats =
      tr("Precizie ", "Accuracy ") +
      (r.throws ? Math.round((100 * r.snowHits) / r.throws) : 0) +
      "%";
    quip = tr("Nicio mașină n-a cerut despăgubiri.", "No cars filed a claim.");
  } else {
    stats =
      tr("Clienți redirecționați ", "Redirected shoppers ") +
      r.redirect +
      tr(" · Vânzări ", " · Sales ") +
      r.sales;
    if (endless) time = tr("Val ", "Wave ") + r.wave + " · " + elapsed(r.t);
    else
      time =
        (won ? tr("Plecare ", "Left at ") : tr("Final ", "Ended at ")) +
        r.time +
        " · " +
        (won ? 240 - Math.floor((r.t * 2) / 3) : 0) +
        tr(" min câștigate", " min saved");
    quip =
      r.ending === null
        ? tr(
            "Am predat cheile. Și lista de scuze.",
            "I handed over the keys and my excuses.",
          )
        : tr(
            ...[
              [
                "Am prins tramvaiul. Șeful, doar urma.",
                "I caught the tram. The boss caught a cold.",
              ],
              [
                "Am închis la timp. La secundă!",
                "Just in time for the last tram!",
              ],
              [
                "M-a prins șeful. Cadoul meu? Inventarul.",
                "Caught by the boss. My gift? Stocktaking.",
              ],
              [
                "Moșul e acasă. Eu încă vând șuruburi.",
                "Santa went home. I’m still selling screws.",
              ],
            ][r.ending],
          );
  }
  return ["Home for Christmas", mode, title, score, time, stats, quip];
}
const cardImage = new Image();
cardImage.src = postcardArt;
function paintResult(lines) {
  const q = $("postcard").getContext("2d");
  q.fillStyle = "#10232d";
  q.fillRect(0, 0, 1200, 630);
  q.drawImage(cardImage, 560, 0);
  const fade = q.createLinearGradient(560, 0, 770, 0);
  fade.addColorStop(0, "#10232d");
  fade.addColorStop(1, "#10232d00");
  q.fillStyle = fade;
  q.fillRect(560, 0, 210, 630);
  const gold = "#ffcf83",
    cream = "#fff3da";
  const write = (i, y, font, color = cream) => {
    q.font = font;
    q.fillStyle = color;
    q.fillText(lines[i], 54, y, 590);
  };
  write(0, 83, "bold 52px Georgia", gold);
  write(1, 135, "bold 27px system-ui");
  q.fillStyle = gold;
  q.fillRect(54, 173, 520, 2);
  write(2, 257, "bold 48px Georgia");
  write(3, 330, "bold 42px system-ui", gold);
  write(4, 412, "30px system-ui");
  write(5, 462, "30px system-ui");
  write(6, 564, "italic 32px Georgia", gold);
}
const resultDialog = $("shareDialog"),
  resultText = $("resultText");
let resultPNG,
  revision = 0;
function feedback(ro, eng) {
  $("shareStatus").textContent = tr(ro, eng);
}
function manualCopy() {
  resultText.focus();
  resultText.select();
  feedback(
    "Text selectat. Folosește comanda Copiază.",
    "Text selected. Use the Copy command.",
  );
}
$("results").onclick = async () => {
  const id = ++revision,
    lines = resultLines(lastResult);
  resultPNG = null;
  resultText.value = lines.join("\n");
  const publicURL = document.querySelector('meta[property="og:url"]')?.content;
  if (publicURL && location.origin === new URL(publicURL).origin)
    resultText.value += "\n" + publicURL;
  $("shareTitle").textContent = tr("Rezultatul turei", "Shift result");
  resultText.setAttribute(
    "aria-label",
    tr("Text de partajat", "Text to share"),
  );
  $("closeResult").textContent = tr("Închide", "Close");
  $("sendResult").hidden = typeof navigator.share !== "function";
  $("sendResult").textContent = tr("Partajează", "Share");
  $("saveResult").textContent = tr("Descarcă PNG", "Save PNG");
  $("copyResult").textContent = tr("Copiază textul", "Copy text");
  $("saveResult").disabled = true;
  $("postcard").hidden = true;
  feedback("", "");
  resultDialog.showModal();
  resultText.setSelectionRange(0, 0);
  resultText.scrollTop = 0;
  try {
    await cardImage.decode();
    if (id !== revision) return;
    paintResult(lines);
    $("postcard").hidden = false;
    const blob = await new Promise((resolve) =>
      $("postcard").toBlob(resolve, "image/png"),
    );
    if (id !== revision) return;
    if (!blob) throw new Error("PNG");
    resultPNG = blob;
    $("saveResult").disabled = false;
  } catch {
    if (id === revision)
      feedback(
        "Imagine indisponibilă. Poți copia textul.",
        "Image unavailable. You can copy the text.",
      );
  }
};
$("closeResult").onclick = () => resultDialog.close();
resultDialog.onclose = () => {
  if (resultDialog.open) return;
  revision++;
  resultPNG = null;
};
$("copyResult").onclick = async () => {
  const id = revision;
  try {
    await navigator.clipboard.writeText(resultText.value);
    if (id === revision) feedback("Text copiat.", "Text copied.");
  } catch {
    if (id === revision) manualCopy();
  }
};
const pngName = "home-for-christmas.png";
$("saveResult").onclick = () => {
  const link = document.createElement("a");
  link.download = pngName;
  link.href = URL.createObjectURL(resultPNG);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};
$("sendResult").onclick = async () => {
  const id = revision,
    payload = { title: "Home for Christmas", text: resultText.value };
  if (resultPNG && navigator.canShare && typeof File === "function") {
    try {
      const files = [new File([resultPNG], pngName, { type: "image/png" })];
      if (navigator.canShare({ ...payload, files })) payload.files = files;
    } catch {
      /* Older browsers accept text only. */
    }
  }
  try {
    await navigator.share(payload);
    if (id === revision)
      feedback("Rezultat transmis aplicației.", "Result passed to the app.");
  } catch (err) {
    if (id !== revision) return;
    if (err.name === "AbortError")
      feedback("Partajare anulată.", "Sharing cancelled.");
    else manualCopy();
  }
};

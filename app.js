"use strict";
const $ = (id) => document.getElementById(id);
const icons = {
  speaker: "M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 010 8M19 5a10 10 0 010 14",
  play: "M7 4l12 8-12 8z",
  stop: "M5 5h14v14H5z",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  list: "M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11",
  world:
    "M2 12a10 10 0 1020 0 10 10 0 10-20 0M2 12h20M12 2a15 15 0 000 20 15 15 0 000-20",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  close: "M6 6l12 12M18 6L6 18",
};
function icon(name) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
    icons[name] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
const languages = {
  "pt-PT": "Português",
  "es-ES": "Español",
  "sq-AL": "Shqip",
  "sq-MK": "Shqip",
  "it-IT": "Italiano",
  "uk-UA": "Українська",
  "nl-NL": "Nederlands",
  "ja-JP": "日本語",
  "tr-TR": "Türkçe",
  "el-GR": "Ελληνικά",
  "fr-FR": "Français",
  "ro-RO": "Română",
  "nb-NO": "Norsk bokmål",
  "hi-IN": "हिन्दी",
};
for (const [code, name] of Object.entries(languages))
  $("language").add(new Option(name + " · " + code, code));
const revision = "ebd8663-1",
  storageKey = "cboard-listen-" + revision;
const synth = window.speechSynthesis;
const choices = {
  voteA: "Original",
  voteB: "Trial",
  same: "Same",
  neither: "Neither",
};
let records = new Map(),
  historyStack = [],
  persist = true;
try {
  const saved = JSON.parse(
    localStorage.getItem(storageKey + "-v2") ??
      localStorage.getItem(storageKey) ??
      "[]",
  );
  records = new Map(
    saved.filter(([, vote]) =>
      cards.some((x) => x.locale === vote.locale && x.key === vote.key),
    ),
  );
  const last = localStorage.getItem(storageKey + "-locale");
  if (Object.hasOwnProperty.call(languages, last)) $("language").value = last;
} catch {
  persist = false;
}
const requested = new URLSearchParams(location.search).get("lang");
if (Object.prototype.hasOwnProperty.call(languages, requested))
  $("language").value = requested;
const locale = () => $("language").value;
const preferred = () => (locale() === "sq-MK" ? "sq-AL" : locale());
const rate = () => Number($("speed").value);
const confirmed = new Set();
let group = [],
  at = 0,
  voices = [],
  speaking = null,
  timeout,
  heard = new Set();
const current = () => group[at];
const selected = () => voices[$("voice").selectedIndex];
const voiceId = () => selected()?.voiceURI || "";
const id = (x) => JSON.stringify([x.locale, x.key, voiceId(), rate()]);
const available = () => synth && window.SpeechSynthesisUtterance;
function save() {
  if (persist)
    try {
      localStorage.setItem(storageKey + "-v2", JSON.stringify([...records]));
      localStorage.setItem(storageKey + "-locale", locale());
    } catch {
      persist = false;
    }
  if (!persist)
    $("feedback").textContent =
      "Browser storage unavailable. Download your votes before leaving.";
}
function loadVoices() {
  const old = voiceId();
  const tag = preferred().toLowerCase();
  const rank = (v) =>
    Number(v.lang.replace("_", "-").toLowerCase() !== tag) * 2 +
    Number(!v.localService);
  voices = available()
    ? synth
        .getVoices()
        .filter((v) => {
          const code = v.lang.toLowerCase().split(/[-_]/)[0];
          return (
            code === tag.split("-")[0] || (tag === "nb-no" && code === "no")
          );
        })
        .sort((a, b) => rank(a) - rank(b))
    : [];
  if (!voices.length && confirmed.has(locale()))
    voices = [
      {
        name: "Device voice",
        voiceURI: "device-" + preferred(),
        lang: preferred(),
        device: true,
      },
    ];
  $("voice").replaceChildren(
    ...voices.map(
      (v) =>
        new Option(
          v.name +
            " · " +
            v.lang +
            (v.device ? "" : v.localService ? " · local" : " · online"),
          v.voiceURI,
        ),
    ),
  );
  if (voices.some((v) => v.voiceURI === old)) $("voice").value = old;
  $("voice").disabled = !voices.length;
  $("noVoice").textContent = voices.length
    ? ""
    : "No matching voice is listed. Install a voice for this language or try another device.";
  $("test").hidden = !!voices.length || !available();
  $("confirm").hidden = true;
  if (!group.length || old !== voiceId()) startGroup();
}
function startGroup() {
  group = cards.filter((x) => x.locale === locale());
  const next = group.findIndex((x) => !records.has(id(x)));
  at = Math.max(0, next);
  historyStack = [];
  $("feedback").textContent = "";
  render();
}
function playbackLabel() {
  $("both").innerHTML =
    icon(speaking ? "stop" : "play") +
    (speaking ? "Stop" : selected() ? "Play both" : "Voice settings");
}
function stop() {
  clearTimeout(timeout);
  const busy = speaking;
  speaking = null;
  if (busy && synth) synth.cancel();
  for (const q of ["a", "b"]) $(q).classList.remove("active");
  playbackLabel();
}
function votes() {
  for (const action of Object.keys(choices)) {
    $(action).disabled = heard.size !== 2;
    $(action).setAttribute(
      "aria-pressed",
      String(records.get(id(current()))?.choice === action),
    );
  }
  $("hint").textContent =
    heard.size === 2
      ? "Choose the reading that fits the picture."
      : "Listen to both readings before choosing.";
}
function render() {
  stop();
  heard.clear();
  const x = current(),
    v = selected();
  $("picture").src = x.image;
  $("meaning").textContent = x.en;
  $("position").textContent =
    at +
    1 +
    " of " +
    group.length +
    " · " +
    x.locale +
    " · " +
    { spelling: "Spelling", spoken: "Spoken form", review: "Check meaning" }[
      x.kind
    ];
  if (x.contrast)
    $("position").textContent += " · Difference heard on " + x.contrast;
  for (const q of ["a", "b"]) {
    const txt = $(q).querySelector("strong");
    txt.textContent = x[q];
    txt.lang = x.locale;
    $(q).disabled = !v;
  }
  $("notice").textContent = v
    ? ""
    : "No " +
      languages[locale()] +
      " voice found. Open voice settings to check your device.";
  $("voiceName").textContent = v ? v.name + " · " + rate() + "×" : "Voice";
  $("voiceButton").setAttribute(
    "aria-label",
    "Voice settings, " + $("voiceName").textContent,
  );
  const count = group.filter((x) => records.has(id(x))).length;
  $("reviewed").textContent = count + " of " + group.length + " reviewed";
  $("progress").max = group.length;
  $("progress").value = count;
  $("back").disabled = $("forward").disabled = group.length === 1;
  $("total").textContent = records.size ? "(" + records.size + ")" : "";
  $("save").disabled = !records.size;
  $("undo").hidden = historyStack.length === 0;
  votes();
}
function move(step) {
  at = (at + step + group.length) % group.length;
  $("feedback").textContent = "";
  render();
}
function speak(queue, probe = false) {
  stop();
  const v = selected();
  if (!v && !probe) {
    $("options").showModal();
    return;
  }
  const error = () => {
    stop();
    $(probe ? "noVoice" : "notice").textContent =
      "Playback failed. Try a different voice or device.";
  };
  function play(q) {
    try {
      const u = new SpeechSynthesisUtterance(current()[q]);
      u.lang = v ? v.lang.replace("_", "-") : preferred();
      if (v && !v.device) u.voice = v;
      u.rate = rate();
      speaking = u;
      playbackLabel();
      $(q).classList.add("active");
      timeout = setTimeout(error, 20000);
      u.onerror = () => {
        if (speaking === u) error();
      };
      u.onend = () => {
        if (speaking !== u) return;
        clearTimeout(timeout);
        $(q).classList.remove("active");
        if (probe) {
          $("confirm").hidden = false;
        } else {
          heard.add(q);
          votes();
        }
        if (queue.length) {
          timeout = setTimeout(() => play(queue.shift()), 400);
        } else {
          speaking = null;
          playbackLabel();
        }
      };
      synth.speak(u);
    } catch {
      error();
    }
  }
  if (!probe) $("notice").textContent = "";
  play(queue.shift());
}
$("both").onclick = () => (speaking ? stop() : speak(["a", "b"]));
for (const q of ["a", "b"]) $(q).onclick = () => speak([q]);
$("back").onclick = () => move(-1);
$("forward").onclick = () => move(1);
$("language").onchange = () => {
  stop();
  group = [];
  loadVoices();
  save();
};
$("speed").onchange = $("voice").onchange = startGroup;
$("voiceButton").onclick = () => {
  stop();
  $("options").showModal();
};
$("options").onclose = stop;
$("test").onclick = () => speak(["a"], true);
$("confirm").onclick = () => {
  confirmed.add(locale());
  loadVoices();
  $("options").close();
};
for (const action of Object.keys(choices))
  $(action).onclick = () => {
    if (heard.size !== 2 || !selected()) return;
    const x = current(),
      k = id(x),
      v = selected();
    historyStack.push({ at, k, old: records.get(k) });
    records.set(k, {
      locale: x.locale,
      key: x.key,
      meaning: x.en,
      original: x.a,
      trial: x.b,
      choice: action,
      voice: v.name,
      voiceURI: v.voiceURI,
      language: v.lang,
      speed: rate(),
    });
    let next = -1;
    for (let i = 1; i <= group.length; i++) {
      const j = (at + i) % group.length;
      if (!records.has(id(group[j]))) {
        next = j;
        break;
      }
    }
    $("feedback").textContent =
      next < 0
        ? "Group complete. Download votes or switch languages."
        : "Saved · " + choices[action];
    if (next >= 0) at = next;
    save();
    render();
    $(next >= 0 ? "both" : "save").focus({ preventScroll: true });
  };
$("undo").onclick = () => {
  const last = historyStack.pop();
  if (!last) return;
  if (last.old) records.set(last.k, last.old);
  else records.delete(last.k);
  at = last.at;
  $("feedback").textContent = "Vote undone.";
  save();
  render();
  $("both").focus({ preventScroll: true });
};
$("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [JSON.stringify({ revision, decisions: [...records.values()] }, null, 2)],
      { type: "application/json" },
    ),
  );
  a.download = "Cboard-pronunciation-" + records.size + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};
const fold = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
function search() {
  const results = $("results");
  results.replaceChildren();
  group.forEach((x, i) => {
    if (!fold([x.en, x.a, x.b].join(" ")).includes(fold($("search").value)))
      return;
    const b = document.createElement("button"),
      s = document.createElement("span");
    b.textContent = (records.has(id(x)) ? "✓ " : "") + x.en;
    s.lang = x.locale;
    s.textContent = x.a;
    b.append(s);
    b.onclick = () => {
      at = i;
      move(0);
      $("catalog").close();
    };
    results.append(b);
  });
  if (!results.childElementCount) results.textContent = "No matching cards.";
}
$("browse").onclick = () => {
  stop();
  $("search").value = "";
  search();
  $("catalog").showModal();
  $("search").focus();
};
$("search").oninput = search;
loadVoices();
if (synth) synth.onvoiceschanged = loadVoices;
if (!persist) save();

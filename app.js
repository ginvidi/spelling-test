"use strict";

// ---------- Data ----------

const DEFAULT_WORDS = [
  "treasure", "measure", "leisure", "pleasure", "exposure",
  "enclosure", "closure", "disclosure", "composure",
];

// Weeks not listed yet show up on the page as disabled chips.
const TERMS = [
  {
    name: "Autumn term",
    halves: [
      {
        name: "Autumn 1",
        weeks: [
          {
            name: "Week 1 (test 14/09)",
            group: "Words where the digraph 'ou' makes an /ow/ sound",
            spelling: "mouth, sprout, around, sound, spout, ouch, hound, trout, found, proud",
            exception: "after, again, because, first, house",
          },
          {
            name: "Week 2 (test 21/09)",
            group: "Words where the digraph 'ou' makes an /u/ sound",
            spelling: "touch, double, country, trouble, young, cousin, enough, couple, encourage, flourish",
            exception: "laugh, little, night, there, their",
          },
          {
            name: "Week 3 (test 28/09)",
            group: "Words where 'y' makes an /i/ sound",
            spelling: "symbol, gym, myth, synonym, Egypt, lyrics, pyramid, system, mystery, gymnastics",
            exception: "these, three, water, where, would",
          },
          {
            name: "Week 4 (test 05/10)",
            group: "Words with the suffix '-ure'",
            spelling: "treasure, measure, leisure, pleasure, pressure, exposure, enclosure, closure, disclosure, composure",
            exception: "because, laugh, where, house, little",
          },
          {
            name: "Week 5 (test 12/10)",
            group: "Words ending in '-ure'",
            spelling: "adventure, future, picture, nature, creature, furniture, capture, sculpture, fracture, mixture",
            exception: "again, there, these, would, night",
          },
          {
            name: "Week 6 (test 19/10)",
            group: "Challenge Words 3.6",
            spelling: "actual, bicycle, answer, circle, earth, enough, island, fruit, often, popular",
            exception: "first, their, water, three, after",
          },
        ],
      },
      {
        name: "Autumn 2",
        weeks: [
          {
            name: "Week 1 (test 02/11)",
            group: "Words with the prefix 're-'",
            spelling: "reaction, reappear, rebound, redecorate, redo, refresh, replay, return, revenge, review",
            exception: "after, laugh, these, again, little",
          },
          {
            name: "Week 2 (test 09/11)",
            group: "Words with the prefix 'dis-'",
            spelling: "disappoint, disobey, disappear, disapprove, disable, dislike, dislocate, disadvantage, dislodge, disagree",
            exception: "three, because, night, water, first",
          },
          {
            name: "Week 3 (test 16/11)",
            group: "Words with the prefix 'mis-'",
            spelling: "mistake, mislead, misbehave, misspell, misplace, misread, mistrust, misunderstanding, misuse, mislaid",
            exception: "there, where, house, their, would",
          },
          {
            name: "Week 4 (test 23/11)",
            group: "Words where -ing, -er and -ed are added to multisyllabic words",
            spelling: "developing, developed, limiting, covering, limited, gardening, gardener, covered, listening, listened",
            exception: "after, again, because, first, house",
          },
          {
            name: "Week 5 (test 30/11)",
            group: "Words where -ing, -en and -ed are added to multisyllabic words",
            spelling: "forgetting, forgotten, beginning, propelled, preferred, permitted, regretting, committed, forbidden, equipped",
            exception: "laugh, little, night, there, their",
          },
          {
            name: "Week 6 (test 07/12)",
            group: "Challenge Words 3.12",
            spelling: "centre, disappear, heart, minute, regular, decide, early, learn, notice, therefore",
            exception: "first, their, water, three",
          },
        ],
      },
    ],
  },
  {
    name: "Spring term",
    halves: [
      {
        name: "Spring 1",
        weeks: [
          {
            name: "Week 1 (test 08/01)",
            group: "Words with the digraph 'ai' and the tetragraph 'aigh'",
            spelling: "straight, painter, fainted, waist, strainer, chained, claimed, failure, snail, waiter",
            exception: "",
          },
          {
            name: "Week 2 (test 15/01)",
            group: "Words with the digraph 'ei' and the tetragraph 'eigh'",
            spelling: "vein, weigh, eight, neighbour, sleigh, reign, freight, reins, veil, eighteen",
            exception: "",
          },
          {
            name: "Week 3 (test 22/01)",
            group: "Words where the digraph 'ey' makes an /ai/ sound",
            spelling: "obey, prey, convey, survey, grey, osprey, disobey, they, surveyor, conveyor",
            exception: "",
          },
          {
            name: "Week 4 (test 29/01)",
            group: "Words with the suffix '-ly'",
            spelling: "calmly, exactly, deadly, bravely, boldly, gladly, deeply, clearly, hourly, quickly",
            exception: "",
          },
          {
            name: "Week 5 (test 05/02)",
            group: "Words that are homophones",
            spelling: "grate, great, groan, grown, main, mane, meet, meat, missed, mist",
            exception: "",
          },
          {
            name: "Week 6 (test 12/02)",
            group: "Challenge Words 3.18",
            spelling: "build, describe, imagine, library, natural, ordinary, promise, recent, suppose, weight",
            exception: "",
          },
        ],
      },
      { name: "Spring 2", weeks: [] },
    ],
  },
  {
    name: "Summer term",
    halves: [
      { name: "Summer 1", weeks: [] },
      { name: "Summer 2", weeks: [] },
    ],
  },
];

const WEEKS_PER_HALF = 6;
const STORAGE_KEY = "spelling_words";
const MIN_GAP_SECONDS = 1;
const DEFAULT_GAP_SECONDS = 7;
const REPEAT_PAUSE_MS = 600;

// ---------- Helpers ----------

const $ = (id) => document.getElementById(id);

const splitList = (text) =>
  text.split(/[\n,]+/).map((w) => w.trim()).filter(Boolean);

function uniqueAppend(target, words) {
  const seen = new Set(target.map((w) => w.toLowerCase()));
  for (const w of words) {
    const key = w.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      target.push(w);
    }
  }
  return target;
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function setStatus(text) {
  $("status").textContent = text;
}

// ---------- Word list ----------

function getWords() {
  return splitList($("words").value);
}

function setWords(words) {
  $("words").value = words.join("\n");
  saveWords();
}

function saveWords() {
  try {
    localStorage.setItem(STORAGE_KEY, $("words").value);
  } catch (e) { /* storage unavailable */ }
}

function restoreWords() {
  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (e) { /* storage unavailable */ }
  $("words").value = saved && saved.trim() ? saved : DEFAULT_WORDS.join("\n");
}

// ---------- Preset weeks ----------

function makeAccordion(title, open) {
  const details = document.createElement("details");
  details.className = "accordion";
  details.open = open;

  const summary = document.createElement("summary");
  const name = document.createElement("span");
  name.textContent = title;
  const count = document.createElement("span");
  count.className = "count";
  summary.append(name, count);

  details.appendChild(summary);
  return details;
}

function makeWeekChip(week, value, number, halfName) {
  const label = document.createElement("label");
  label.title = week ? week.name : "No words yet";

  const input = document.createElement("input");
  input.type = "checkbox";
  input.value = value;
  input.disabled = !week;

  const span = document.createElement("span");
  span.textContent = `Week ${number}`;

  label.append(input, span);
  if (!week || !week.group) return label;

  // The info button sits outside the label so tapping it doesn't tick the week.
  const chip = document.createElement("div");
  chip.className = "chip";
  const info = document.createElement("button");
  info.type = "button";
  info.className = "info";
  info.textContent = "i";
  info.dataset.week = `${halfName} · Week ${number}`;
  info.dataset.group = week.group;
  info.dataset.words = week.spelling;
  info.setAttribute("aria-label", `What week ${number} is about`);
  info.setAttribute("aria-expanded", "false");
  chip.append(label, info);
  return chip;
}

// ---------- Group tooltip ----------

// Phones get a pop-up over the whole screen; wider screens get a speech
// bubble under the button, with its arrow pointing at that week.
const phoneScreen = window.matchMedia("(max-width: 600px)");
let tipOwner = null;

function hideTip() {
  if (!tipOwner) return;
  const owner = tipOwner;
  owner.setAttribute("aria-expanded", "false");
  tipOwner = null;
  $("groupTip").hidden = true;
  document.documentElement.classList.remove("tip-open");
  if ($("groupTip").classList.contains("sheet")) owner.focus();
}

function showTip(button) {
  const tip = $("groupTip");
  const sheet = phoneScreen.matches;
  tipOwner = button;
  button.setAttribute("aria-expanded", "true");
  $("groupTipWeek").textContent = button.dataset.week;
  $("groupTipText").textContent = button.dataset.group;
  tip.classList.toggle("sheet", sheet);
  tip.setAttribute("role", sheet ? "dialog" : "tooltip");
  tip.style.left = tip.style.top = "";
  tip.hidden = false;

  if (sheet) {
    // The pop-up has room for the week's spelling words (not the exception words).
    const list = $("groupTipWords");
    list.innerHTML = "";
    splitList(button.dataset.words).forEach((w) => {
      const li = document.createElement("li");
      li.textContent = w;
      list.appendChild(li);
    });
    tip.querySelector(".group-tip-box").scrollTop = 0;
    // The page behind the pop-up shouldn't scroll.
    document.documentElement.classList.add("tip-open");
    $("groupTipX").focus({ preventScroll: true });
    return;
  }

  // Below the button, kept inside the screen edges.
  const rect = button.getBoundingClientRect();
  const centre = rect.left + rect.width / 2;
  const width = tip.offsetWidth;
  const left = Math.min(
    Math.max(8, centre - width / 2),
    document.documentElement.clientWidth - width - 8,
  );
  tip.style.left = `${left + window.scrollX}px`;
  tip.style.top = `${rect.bottom + window.scrollY + 12}px`;
  tip.style.setProperty("--arrow-x", `${centre - left}px`);
}

function toggleTip(button) {
  const same = tipOwner === button;
  hideTip();
  if (!same) showTip(button);
}

// The newest half term with words starts open.
function latestHalf() {
  return TERMS.flatMap((term) => term.halves).filter((half) => half.weeks.length).pop();
}

function renderWeeks() {
  const container = $("weeks");
  const latest = latestHalf();
  TERMS.forEach((term, t) => {
    const termBox = makeAccordion(term.name, term.halves.includes(latest));
    term.halves.forEach((half, h) => {
      const halfBox = makeAccordion(half.name, half === latest);
      const chips = document.createElement("div");
      chips.className = "chips";
      const total = Math.max(WEEKS_PER_HALF, half.weeks.length);
      for (let w = 0; w < total; w++) {
        chips.appendChild(makeWeekChip(half.weeks[w], `${t}.${h}.${w}`, w + 1, half.name));
      }
      halfBox.appendChild(chips);
      termBox.appendChild(halfBox);
    });
    container.appendChild(termBox);
  });
}

// Ticks stay active when an accordion is closed, so each heading shows its count.
function updateWeekCounts() {
  document.querySelectorAll("#weeks details").forEach((box) => {
    const n = box.querySelectorAll("input:checked").length;
    box.querySelector(":scope > summary .count").textContent = n ? `${n} ticked` : "";
  });
}

function setAllWeeks(checked) {
  document.querySelectorAll("#weeks input:not(:disabled)").forEach((c) => { c.checked = checked; });
  updateWeekCounts();
}

function pickedWords() {
  const useSpelling = $("typeSpelling").checked;
  const useException = $("typeException").checked;
  const out = [];
  document.querySelectorAll("#weeks input:checked").forEach((c) => {
    const [t, h, w] = c.value.split(".").map(Number);
    const week = TERMS[t].halves[h].weeks[w];
    if (useSpelling) uniqueAppend(out, splitList(week.spelling));
    if (useException) uniqueAppend(out, splitList(week.exception));
  });
  return out;
}

// ---------- Speech ----------

const VOICE_KEY = "spelling_voice";
const ONLINE_VOICE = "online-google";
const ONLINE_TIMEOUT_MS = 8000;

// Higher score = more natural sounding. Neural/premium voices first,
// robotic or novelty voices (eSpeak, Apple's Eloquence set) last.
function voiceScore(v) {
  const name = v.name;
  if (/natural|neural|premium/i.test(name)) return 5;
  if (/enhanced|siri/i.test(name)) return 4;
  if (/google/i.test(name)) return 3;
  if (/eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|espeak/i.test(name)) return 0;
  return v.localService === false ? 2 : 1;
}

let voices = [];

function addOption(parent, value, text) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  parent.appendChild(option);
}

function loadVoices() {
  voices = "speechSynthesis" in window ? speechSynthesis.getVoices() : [];
  const select = $("voice");
  let preferred = select.value;
  if (!preferred) {
    try { preferred = localStorage.getItem(VOICE_KEY); } catch (e) { /* storage unavailable */ }
  }
  select.innerHTML = "";

  addOption(select, ONLINE_VOICE, "★ Google British voice (online, same on every device)");

  const british = voices.filter((v) => /en[-_]GB/i.test(v.lang));
  const list = (british.length ? british : voices)
    .slice()
    .sort((a, b) => voiceScore(b) - voiceScore(a) || a.name.localeCompare(b.name));

  if (list.length) {
    const group = document.createElement("optgroup");
    group.label = "This device's voices (work offline)";
    list.forEach((v) => addOption(group, v.name, `${v.name} (${v.lang})`));
    select.appendChild(group);
  }

  select.value = preferred && (preferred === ONLINE_VOICE || list.some((v) => v.name === preferred))
    ? preferred
    : ONLINE_VOICE;
}

// The "Speed" values were tuned for device voices, where 0.85 is a clear pace.
// Google's audio is already clear at normal speed, so 0.85 maps to 1x playback.
const playbackRate = () => parseFloat($("rate").value) / 0.85;

// One shared element: iOS only allows audio that started from a tap,
// and reusing the element keeps that permission for the whole test.
const player = new Audio();
let stopPlayer = null;

function onlineUrl(text) {
  const params = new URLSearchParams({ ie: "UTF-8", client: "tw-ob", tl: "en-GB", q: text });
  return `https://translate.google.com/translate_tts?${params}`;
}

// Resolves true when the clip played, false if it failed (so we can fall back).
function sayOnline(text) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      player.onended = player.onerror = null;
      stopPlayer = null;
      resolve(ok);
    };
    const timeout = setTimeout(() => { player.pause(); finish(false); }, ONLINE_TIMEOUT_MS);

    stopPlayer = () => { player.pause(); finish(true); };
    player.onended = () => finish(true);
    player.onerror = () => finish(false);
    player.src = onlineUrl(text);
    player.playbackRate = playbackRate();
    player.play().then(() => clearTimeout(timeout), () => finish(false));
  });
}

function sayOnDevice(text, voiceName) {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    const voice = voices.find((v) => v.name === voiceName);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      u.lang = "en-GB";
    }
    u.rate = parseFloat($("rate").value);
    u.onend = resolve;
    u.onerror = resolve;
    speechSynthesis.speak(u);
  });
}

async function say(text) {
  const choice = $("voice").value;
  if (choice !== ONLINE_VOICE) return sayOnDevice(text, choice);

  const ok = await sayOnline(text);
  if (!ok) {
    $("voiceNote").hidden = false;
    await sayOnDevice(text, null);
  }
}

function stopSpeaking() {
  if (stopPlayer) stopPlayer();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

// ---------- Test runner ----------

let running = false;
let paused = false;
let timer = null;
let wakeUp = null; // ends the current wait early on pause or stop
let resume = null; // lets the test carry on after a pause
let progress = "";

const wait = (ms) => new Promise((resolve) => {
  wakeUp = resolve;
  timer = setTimeout(resolve, ms);
});

function interrupt() {
  clearTimeout(timer);
  if (wakeUp) wakeUp();
  stopSpeaking();
}

// If the test was paused, waits for Resume (or Stop) and returns true.
async function heldByPause() {
  if (!paused) return false;
  await new Promise((resolve) => { resume = resolve; });
  return true;
}

function syncButtons() {
  $("start").disabled = running;
  $("pause").disabled = !running;
  $("stop").disabled = !running;
  $("pause").textContent = paused ? "Resume" : "Pause";
}

function renderAnswers(order) {
  const list = $("answers");
  list.innerHTML = "";
  order.forEach((w) => {
    const li = document.createElement("li");
    li.textContent = w;
    list.appendChild(li);
  });
  $("answerCard").hidden = false;
}

async function runTest() {
  if (running) return;

  const words = getWords();
  if (!words.length) {
    setStatus("Please enter at least one word.");
    return;
  }

  running = true;
  paused = false;
  syncButtons();
  let order = shuffle(words);
  const count = parseInt($("count").value, 10);
  if (count > 0 && count < order.length) order = order.slice(0, count);

  renderAnswers(order);
  const gapMs = Math.max(MIN_GAP_SECONDS, parseInt($("gap").value, 10) || DEFAULT_GAP_SECONDS) * 1000;

  // A pause while a word is being read re-reads that word on Resume.
  // A pause during the writing gap moves on to the next word.
  let i = 0;
  while (running && i < order.length) {
    progress = `Word ${i + 1} of ${order.length}`;
    setStatus(`${progress}…`);
    await say(`Number ${i + 1}. ${order[i]}.`);
    if (await heldByPause()) continue;
    if (!running) break;
    await wait(REPEAT_PAUSE_MS);
    if (await heldByPause()) continue;
    if (!running) break;
    await say(`${order[i]}.`);
    if (await heldByPause()) continue;
    if (!running) break;
    setStatus(`${progress}: write it down`);
    if (i < order.length - 1) await wait(gapMs);
    i++;
    await heldByPause();
  }

  if (running) setStatus("Test finished. Check the answer key below.");
  running = false;
  paused = false;
  syncButtons();
}

function togglePause() {
  if (!running) return;
  if (paused) {
    paused = false;
    syncButtons();
    if (resume) resume();
    return;
  }
  paused = true;
  syncButtons();
  interrupt();
  setStatus(`Paused at ${progress.toLowerCase()}. Press Resume to carry on.`);
}

function stopTest() {
  running = false;
  paused = false;
  interrupt();
  if (resume) resume();
  syncButtons();
  setStatus("Stopped.");
}

// ---------- Wire up ----------

function init() {
  renderWeeks();
  restoreWords();

  $("words").addEventListener("input", saveWords);

  $("load").addEventListener("click", () => {
    const words = pickedWords();
    if (!words.length) {
      setStatus("No words to load. Tick a week and a word type it has words for.");
      return;
    }
    setWords(words);
  });

  $("add").addEventListener("click", () => {
    setWords(uniqueAppend(getWords(), pickedWords()));
  });

  $("weeks").addEventListener("change", updateWeekCounts);
  document.addEventListener("click", (e) => {
    const info = e.target.closest(".info");
    if (info) toggleTip(info);
    else if (!e.target.closest(".group-tip-box")) hideTip();
  });
  $("groupTipClose").addEventListener("click", hideTip);
  $("groupTipX").addEventListener("click", hideTip);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideTip(); });
  // The bubble's position goes stale on resize. The phone pop-up fits any size,
  // and phones resize whenever the address bar slides in or out.
  window.addEventListener("resize", () => {
    if (!$("groupTip").classList.contains("sheet")) hideTip();
  });
  $("allWeeks").addEventListener("click", () => setAllWeeks(true));
  $("noWeeks").addEventListener("click", () => setAllWeeks(false));
  $("clear").addEventListener("click", () => setWords([]));

  $("start").addEventListener("click", () => {
    stopSpeaking();
    runTest();
  });
  $("pause").addEventListener("click", togglePause);
  $("stop").addEventListener("click", stopTest);
  $("voice").addEventListener("change", () => {
    try { localStorage.setItem(VOICE_KEY, $("voice").value); } catch (e) { /* storage unavailable */ }
  });
  $("testVoice").addEventListener("click", () => {
    stopSpeaking();
    $("voiceNote").hidden = true;
    say("Number 1. Treasure.");
  });

  loadVoices();
  if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = loadVoices;
}

init();

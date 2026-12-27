import "@fontsource/cinzel/latin-400.css";
import "@fontsource/dm-sans/latin-400.css";
import "./style.css";
import { puzzles, solve } from "./puzzles";
import { draw } from "./art";
const $ = (id) => document.getElementById(id);
const dialog = document.querySelector("dialog");
let unlocked = Number(localStorage.diyaProgress) || 0;
let index = 0,
  p,
  path,
  used,
  oil,
  hint,
  playing = false,
  busy = false,
  audio,
  muted = false,
  frame = 0;
for (let n = 0; n < 64; n++) {
  const i = document.createElement("i");
  i.style.cssText =
    "left:" +
    Math.random() * 98 +
    "%;animation-duration:" +
    (6 + Math.random() * 14) +
    "s;animation-delay:-" +
    Math.random() * 18 +
    "s";
  $("embers").append(i);
}
function chime(freq) {
  if (muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  const o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = freq;
  g.gain.value = 0.09;
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.85);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + 0.9);
}
function speaker() {
  $("sound").innerHTML =
    '<svg width="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path d="' +
    (muted ? "M16 9l6 6m0-6-6 6" : "M16 8q4 4 0 8M19 5q7 7 0 14") +
    '"/></svg>';
}
speaker();
$("sound").onclick = () => {
  muted = !muted;
  speaker();
  chime(600);
};
function modal(label, title, text, actions) {
  $("eyebrow").textContent = label;
  $("heading").textContent = title;
  $("copy").textContent = text;
  $("actions").replaceChildren();
  for (const [title, fn, primary] of actions) {
    const b = document.createElement("button");
    b.textContent = title;
    b.disabled = !fn;
    b.className = primary ? "gold" : "";
    b.onclick = () => {
      dialog.close();
      fn();
    };
    $("actions").append(b);
  }
  dialog.showModal();
}
const memories = [
  "A wick catches. Across the lane, a child cups both hands around a second flame.",
  "Two doorways glow. The sisters who live across the lane meet halfway with a box of sweets.",
  "Light spills across the courtyard. In the coloured powder, a pink lotus opens. Its oil will carry you farther.",
  "The gate swings wide. Beyond it, the river is black except for a single drifting wick.",
  "A boatman follows your reflections home. He leaves a garland of marigolds on the steps.",
  "Petal by petal, the garden path appears. The peacock’s tail hides a second ring of lamps.",
  "The garden walls shine blue and gold. High above them, the palace windows are still dark.",
  "Every window holds a star. Only the last diya waits, empty, at the heart of the city.",
];
let clean = true,
  medals = Number(localStorage.diyaMedals) || 0;
function home() {
  if (busy) return;
  document.body.className = "";
  playing = false;
  $("intro").hidden = false;
  $("game").hidden = true;
  $("start").textContent =
    (unlocked === 9 ? "Play again" : unlocked ? "Continue" : "Begin journey") +
    "　 →";
}
$("home").onclick = home;
home();
$("levels").onclick = () =>
  modal(
    "THE CITY OF LIGHTS",
    "Chapters",
    "Earn a ✦ by finishing a chapter without undo or hints.",
    [
      ...puzzles.map((p, i) => [
        i +
          1 +
          " " +
          p.name +
          (medals & (1 << i) ? " ✦" : i < unlocked ? " ✓" : ""),
        i <= unlocked ? () => load(i) : null,
        i === unlocked,
      ]),
      ["Back", home],
    ],
  );
$("start").onclick = () => load(unlocked % 9);
function load(i) {
  if (busy) return;
  document.body.style.setProperty("--color", 0.08 + i * 0.15);
  index = i;
  p = puzzles[i];
  playing = true;
  document.body.className = "play";
  $("intro").hidden = true;
  $("game").hidden = false;
  $("chapter").textContent = "CHAPTER 0" + (i + 1) + "  /  09";
  $("name").textContent = p.name;
  clean = true;
  path = [0];
  chime(440);
  document.querySelectorAll("#board button").forEach((b) => b.remove());
  p.points.forEach(([x, y], v) => {
    const b = document.createElement("button");
    b.style.left = x + "%";
    b.style.top = y + "%";
    b.setAttribute("aria-label", "Diya " + (v + 1));
    b.onclick = (e) => {
      if (!e.detail || !traced) move(v);
    };
    $("board").append(b);
  });
  update();
}
function update() {
  hint = null;
  used = new Set();
  oil = p.fuel;
  path.slice(1).forEach((v, i) => {
    used.add(p.edges.findIndex((e) => e.includes(v) && e.includes(path[i])));
    oil = p.lotus.includes(v) && path.indexOf(v) === i + 1 ? p.fuel : oil - 1;
  });
  $("stats").textContent =
    used.size +
    " / " +
    p.edges.length +
    " THREADS" +
    (p.fuel ? "　 •　 OIL　" + "♦".repeat(oil) + "♢".repeat(p.fuel - oil) : "");
  $("undo").disabled = !used.size;
  $("tip").textContent = p.fuel
    ? "Each thread costs one drop. Pink lotuses refill oil once."
    : "Tap a connected lamp. Light every thread exactly once.";
  if (used.size === p.edges.length) finish();
  else if (!solve(p, path, used, oil))
    $("tip").textContent =
      "This trail cannot finish. Undo a move or ask for a hint.";
}
function move(v) {
  if (busy) return;
  const id = p.edges.findIndex((e) => e.includes(path.at(-1)) && e.includes(v));
  if (id < 0 || v === path.at(-1) || used.has(id) || (p.fuel && !oil)) {
    $("tip").textContent =
      p.fuel && !oil
        ? "Out of oil. Undo to find a lotus."
        : "Follow a dotted thread from the golden ring.";
    chime(130);
    return;
  }
  path.push(v);
  chime(p.lotus.includes(v) ? 880 : 520 + v * 24);
  update();
}
function undo() {
  if (!busy && path.length > 1) {
    clean = false;
    path.pop();
    update();
    chime(330);
  }
}
$("undo").onclick = undo;
$("reset").onclick = () => load(index);
$("hint").onclick = () => {
  if (busy) return;
  clean = false;
  let steps = 0,
    solution = solve(p, path, used, oil);
  while (!solution && path.length > 1) {
    clean = false;
    path.pop();
    steps++;
    update();
    solution = solve(p, path, used, oil);
  }
  hint = solution?.[0];
  $("tip").textContent =
    (steps ? "Rewound " + steps + " moves. " : "") +
    "Follow the turquoise ring.";
};
$("help").onclick = () =>
  modal(
    "HOW TO PLAY",
    "Pass the flame",
    "The gold ring holds your flame. Tap or drag to a lamp along a dotted line. You can revisit lamps but each thread burns only once. Pink lotuses refill your oil on first arrival. Hints rewind dead ends.",
    [
      ["Resume", () => {}, true],
      ["Main menu", home],
    ],
  );
function finish() {
  busy = true;
  if (clean) {
    medals |= 1 << index;
    localStorage.diyaMedals = medals;
  }
  for (const id of ["help", "hint", "reset"]) $(id).disabled = true;
  unlocked = Math.max(unlocked, index + 1);
  localStorage.diyaProgress = unlocked;
  const last = index === 8;
  celebrate(last);
  $("tip").textContent = last
    ? "The city returns your light."
    : "Rangoli complete";
  setTimeout(
    () => {
      busy = false;
      for (const id of ["help", "hint", "reset"]) $(id).disabled = false;
      chime(990);
      if (last) {
        home();
        $("intro").hidden = true;
      }
      modal(
        last ? "HAPPY DIWALI" : clean ? "✦ PERFECT TRAIL" : "CHAPTER COMPLETE",
        last ? "A city awake" : p.name,
        last
          ? "You gave away the last flame. From every doorstep, a thousand little lights answered."
          : memories[index],
        last
          ? [
              ["Play again", () => load(0), true],
              ["Home", home],
            ]
          : [
              ["Next chapter　 →", () => load(index + 1), true],
              ["Home", home],
            ],
      );
    },
    last ? 2550 : 950,
  );
}
dialog.oncancel = (e) => {
  if (busy || (playing && used.size === p.edges.length)) e.preventDefault();
  else if (!playing) home();
};
document.onkeydown = (e) => {
  if (!playing || dialog.open || busy) return;
  if (e.key === "Escape") $("help").click();
  if (e.key === "z") undo();
  if (e.key === "h") $("hint").click();
  if (e.key === "r") load(index);
};
let dragging = false,
  traced = false;
$("board").onpointerdown = (e) => {
  traced = false;
  dragging = true;
};
window.addEventListener("pointerup", () => (dragging = false));
window.addEventListener("pointercancel", () => (dragging = false));
$("board").onpointermove = (e) => {
  if (!dragging || busy) return;
  const r = $("board").getBoundingClientRect();
  const v = p.points.findIndex(
    ([x, y]) =>
      Math.hypot(
        x - ((e.clientX - r.left) * 100) / r.width,
        y - ((e.clientY - r.top) * 100) / r.height,
      ) < 5,
  );
  if (
    v >= 0 &&
    v !== path.at(-1) &&
    p.edges.some(
      (edge, i) =>
        !used.has(i) && edge.includes(v) && edge.includes(path.at(-1)),
    )
  ) {
    traced = true;
    move(v);
  }
};
function tick(t) {
  if (playing && t - frame > 32) {
    draw(p, path, used, hint, t / 1000);
    frame = t;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
function celebrate(last) {
  if (last) document.body.classList.add("celebrate");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = $("board").getBoundingClientRect();
  for (const [x, y] of p.points) {
    for (let j = 0; j < (last ? 14 : 5); j++) {
      const spark = document.createElement("div");
      spark.className = "spark";
      spark.style.left = r.left + (r.width * x) / 100 + "px";
      spark.style.top = r.top + (r.height * y) / 100 + "px";
      document.body.append(spark);
      const angle = Math.random() * Math.PI * 2;
      const distance = last ? 180 : 65;
      const burst =
        "translate(" +
        distance * Math.cos(angle) +
        "px," +
        distance * Math.sin(angle) +
        "px)";
      const center =
        "translate(" +
        ((50 - x) * r.width) / 100 +
        "px," +
        ((50 - y) * r.height) / 100 +
        "px)";
      const frames = last
        ? [
            {},
            { transform: center, offset: 0.52 },
            { transform: center + " " + burst, opacity: 0 },
          ]
        : [{}, { transform: burst, opacity: 0 }];
      spark.animate(frames, {
        duration: last ? 2200 : 720,
        delay: Math.random() * 150,
        fill: "both",
      }).onfinish = () => spark.remove();
    }
  }
}

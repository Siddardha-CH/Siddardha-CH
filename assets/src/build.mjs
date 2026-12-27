// Draws every picture on the profile. Change the words below, then run:  node assets/src/build.mjs
// New words in dots need  python3 assets/src/dots.py  first. The snow itself is in snow.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { NIGHT, random, dots, falling, dune, snowCss } from "./snow.mjs";
const here = new URL("./", import.meta.url);
const b64 = (f) => readFileSync(new URL(f, here)).toString("base64");
const save = (name, svg) => { writeFileSync(new URL("../" + name, here), svg); console.log(name, Math.round(svg.length / 1024) + " kB"); };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const letters = JSON.parse(readFileSync(new URL("dots.json", here)));

// The same screens, in the same order, as the portfolio.
const screens = [
  { name: "Achievements", bg: "#8fd0ff", ink: "#04192b", says: ["Hi, I'm Siddardha. I build", "backends that can explain", "themselves."] },
  { id: "creditsense", name: "CreditSense", bg: "#2438ff", ink: "#ffffff", go: "Open it live", says: ["I check the paperwork first,", "then score the loan, then show", "every point behind the score."], meta: "Java 21, Spring Boot, PostgreSQL, XGBoost" },
  { id: "budget", name: "Budget Desk", bg: "#ffc91f", ink: "#17130a", go: "Read the story", says: ["500 budget requests, 500 plans.", "The model reads the brief.", "Plain Python handles the money."], meta: "HackerRank Orchestrate. Rank 620 of 4,448" },
  { id: "ghost", name: "Ghost Data", bg: "#1b0f33", ink: "#d9ffe6", go: "Read the code", says: ["The dashboard says deleted.", "I go and look in the replicas,", "the logs and the backups."], meta: "Python. Built for HackerRank Orchestrate" },
  { id: "offerledger", name: "OfferLedger", bg: "#ff5533", ink: "#1c0602", go: "Read the code", says: ["Every figure in an IPO note", "points back to its page. When two", "sources disagree, I say so."], meta: "AUreka Hackathon. Python, FastAPI, React" },
  { id: "recoup", name: "Recoup", bg: "#00a372", ink: "#03150f", go: "Read the code", says: ["A payment failed. Five rules", "have to agree before anyone", "messages the customer."], meta: "Razorpay AI Buildathon. Java, Spring Boot" },
  { id: "smartattend", name: "SmartAttend", bg: "#ff9fd2", ink: "#2b0519", go: "Open it live", says: ["Point a webcam at the class.", "Faces are matched in the browser,", "and the video stays there."], meta: "Java 17, Spring Boot, React, face-api.js" },
  { id: "coderefine", name: "CodeRefine", bg: "#101010", ink: "#f5f5f5", go: "Read the code", says: ["Paste your code. You get a score", "and a list of what to fix,", "worst first."], meta: "Spring Boot, PostgreSQL, React, Groq" },
  { id: "designmate", name: "DesignMate", bg: "#8fd0ff", ink: "#04192b", go: "Open it live", says: ["A system design interviewer that", "pushes back. The answers stream", "in word by word."], meta: "React, TypeScript, Groq" },
];
const achievements = [
  ["Top 14%", "HackerRank Orchestrate", "Rank 620 of 4,448, with an agent that plans ad budgets."],
  ["Certified", "Salesforce Agentforce", "Certified Agentforce Specialist, Salesforce's certificate for building AI agents."],
  ["873", "TCS CodeVita global rank", "Season 13, and the best result in my college."],
  ["Runner-up", "AGENTX Hackathon", "Finance domain, with a loan status agent built on Salesforce."],
  ["933", "LeetCode problems", "Contest rating 1,698, and a longest streak of 299 days."],
  ["66 PRs", "Merged in open source", "In other people's repositories, from a Maven plugin to an operating system kernel."],
];

const font = `@font-face{font-family:F;src:url(data:font/woff2;base64,${b64("font.woff2")}) format("woff2");font-weight:300 800}
text{font-family:F,system-ui,sans-serif;font-weight:500}.h{font-weight:800;letter-spacing:-.05em}.b{font-weight:700}`;
const still = "@media(prefers-reduced-motion:reduce){*{animation:none!important}}";
const svg = (w, h, label, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}"><style>${font}${css}${still}</style>${body}</svg>`;
const frame = (n) => `data:image/webp;base64,${b64(`frames/${n}.webp`)}`;
const lines = (ls, x, y, step, size, fill, cls = "") => ls.map((l, i) => `<text x="${x}" y="${y + i * step}" font-size="${size}" fill="${fill}" class="${cls}">${esc(l)}</text>`).join("");
const p = (n) => +n.toFixed(3) + "%";

/* Turns a list of [from, to, frame] into one flip-book: each frame is shown only during its own times. */
function flipbook(cycle, plan, x, y, w, h, first, tag = "") {
  let css = "", body = "";
  for (const f of new Set(plan.map((s) => s[2]))) {
    const id = "f" + tag + f.replace("-", ""), mine = plan.filter((s) => s[2] === f);
    let keys = mine[0][0] > 0 ? "0%{opacity:0}" : "";
    for (const [a, b] of mine) keys += `${p((a / cycle) * 100)}{opacity:1}` + (b < cycle ? `${p((b / cycle) * 100)}{opacity:0}` : "");
    const ends = mine.some((s) => s[1] >= cycle);
    css += `@keyframes ${id}{${keys}100%{opacity:${ends ? 1 : 0}}}#${id}{opacity:${f === first ? 1 : 0};animation:${id} ${cycle}s step-end infinite}`;
    body += `<image id="${id}" href="${frame(f)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  }
  return { css, body };
}
const merge = (plan) => plan.sort((a, b) => a[0] - b[0]).filter((s) => s[1] - s[0] > 0.001);
function talk(plan, i, from, to, words) { // mouth open and shut, then rest
  let t = from, open = true;
  while (t < from + words) { plan.push([t, t + 0.17, `${i}-${open ? "talk" : "idle"}`]); t += 0.17; open = !open; }
  plan.push([t, to, `${i}-idle`]);
}

/* A word in dots. With snow, flakes settle on every ledge of the letters: first one row, then a second. */
function word(text, x, y, step, r, fill, snow, topOnly) {
  const rows = letters[text], on = (a, b) => rows[b]?.[a] === "1", body = [], cap = [[], [], []];
  rows.forEach((row, b) => [...row].forEach((c, a) => {
    if (c !== "1") return;
    body.push([x + a * step, y + b * step]);
    if (!snow || on(a, b - 1) || on(a, b - 2) || on(a, b - 3)) return;
    if (topOnly && rows.slice(0, b).some((above) => above[a] === "1")) return;
    cap[(a * 7 + b * 3) % 2].push([x + a * step, y + (b - 1) * step]);
    if ([-2, -1, 1, 2].every((d) => on(a + d, b) && !on(a + d, b - 1))) cap[2].push([x + a * step, y + (b - 2) * step]);
  }));
  return dots(body, r, fill) + (snow ? cap.map((c, i) => dots(c, r * 1.12, "#fff", `class="cap" style="animation-delay:${1.5 + i * 2.2}s"`)).join("") : "");
}
const capCss = "@keyframes cap{from{opacity:0;transform:translateY(-26px)}}.cap{animation:cap 2.4s cubic-bezier(.3,.7,.4,1) both}";
const accent = (s) => ({ "#2438ff": "#8c98ff", "#1b0f33": "#8dffb8", "#101010": "#ff7a45", "#00a372": "#2fe0a6" })[s.bg] ?? s.bg;

/* ---- the header: a snowy night, his name, and him on the hill ---- */
{
  // Every 2 seconds he changes clothes, and his name takes the colour of the new hoodie.
  // Blue and purple are lighter than the cloth, to be easy to read at night.
  const hoodie = ["#f4f6fa", "#ffd21f", "#5468ff", "#7dffb0", "#f4f6fa", "#ff9fd2", "#a05cff", "#ff7a42", "#ff5038"];
  const T = 2, N = screens.length, C = T * N, W = 1280, H = 700, rnd = random(7);
  const plan = [];
  let css = snowCss + capCss, says = "";
  screens.forEach((s, i) => {
    const t0 = i * T, end = t0 + T - 0.16;
    if (!i) plan.push([0, 0.9, "0-wave"]);
    talk(plan, i, t0 + (i ? 0 : 0.9), end, i ? 1.2 : 0.6);
    plan.push([end, t0 + T, `${i}-spin1`]);
    const a = p((t0 / C) * 100), b = p(((t0 + T) / C) * 100);
    css += `@keyframes s${i}{${i ? "0%{opacity:0}" : ""}${a}{opacity:1}${i < N - 1 ? `${b}{opacity:0}100%{opacity:0}` : "100%{opacity:1}"}}#s${i}{opacity:${i ? 0 : 1};animation:s${i} ${C}s step-end infinite}`;
    says += `<g id="s${i}"><text x="482" y="466" font-size="33" fill="currentColor" class="h" style="letter-spacing:-.03em">${i ? s.name : "Hello!"}</text>${lines(s.says, 482, 506, 33, 26, "#f2f2f2")}</g>`;
  });
  const him = flipbook(C, merge(plan), 926, 262, 338, 367, "0-idle");
  css += him.css + `@keyframes dress{${hoodie.map((c, i) => `${p(((i * T) / C) * 100)},${p((((i + 1) * T - 0.18) / C) * 100)}{color:${c}}`).join("")}100%{color:${hoodie[0]}}}.dress{color:${hoodie[0]};animation:dress ${C}s linear infinite}`;
  const box = [];
  for (let x = 458; x <= 922; x += 8) box.push([x, 426], [x, 594]);
  for (let y = 434; y < 594; y += 8) box.push([458, y], ...(y > 482 && y < 522 ? [] : [[922, y]]));
  for (let i = 1; i < 5; i++) box.push([922 + i * 8, 482 + i * 4 + 0], [922 + i * 8, 522 - i * 4]);
  const back = (x) => 598 + 30 * Math.sin(x / 170 + 0.7) + 12 * Math.sin(x / 61), front = (x) => 640 - 46 * Math.exp(-(((x - 1100) / 210) ** 2)) + 13 * Math.sin(x / 120 + 1);
  save("header.svg", svg(W, H, "Siddardha Chiluveru. Backend engineer, open to SDE internships and entry-level roles.", css,
    `<rect width="${W}" height="${H}" fill="${NIGHT}"/>${falling(W, H, rnd, [[110, 1, 0.35, 46], [70, 1.7, 0.6, 30]])}
${dune(W, H, back, rnd, { fill: "#6f7687", big: 1.9, small: 1 })}
<g class="dress">${word("Siddardha", 44, 82, 6, 2.8, "currentColor", true)}${word("Chiluveru", 44, 252, 6, 2.8, "currentColor", true)}</g>
${him.body}${dune(W, H, front, rnd, { fill: "#ffffff", big: 2.7, small: 1.1 })}${falling(W, H, rnd, [[24, 2.6, 0.85, 17]])}
<text x="1240" y="58" font-size="25" fill="#f2f2f2" class="b" text-anchor="end">Open to SDE internships</text><text x="1240" y="90" font-size="25" fill="#f2f2f2" class="b" text-anchor="end">and entry-level roles</text>
<text x="44" y="466" font-size="33" fill="currentColor" class="h dress" style="letter-spacing:-.03em">Backend engineer</text>${lines(["Java and Spring Boot,", "Python for data and AI.", "Hyderabad, India"], 44, 506, 33, 26, "#f2f2f2")}
<rect x="458" y="426" width="464" height="168" fill="${NIGHT}"/>${dots(box, 1.7, "#c9ced8")}<g class="dress">${says}</g>`));
}

/* ---- achievements: the big numbers are made of dots, and they light up in turn ---- */
{
  const T = 3, N = achievements.length, C = T * N, W = 1280, H = 580, rnd = random(3);
  const x = (i) => [44, 492, 862][i % 3], y = (i) => 122 + Math.floor(i / 3) * 172;
  let css = snowCss + capCss, body = `<rect width="${W}" height="${H}" fill="${NIGHT}"/>${falling(W, H, rnd, [[90, 1, 0.3, 44], [40, 1.7, 0.5, 28]])}<text x="44" y="78" font-size="46" fill="#f2f2f2" class="h" style="letter-spacing:-.035em">What I've won and earned</text>`;
  const tile = ([big, small], i, fill) => `${word(big, x(i), y(i), 3.3, 1.42, fill, true, true)}<text x="${x(i) - 2}" y="${y(i) + 98}" font-size="25" fill="#f2f2f2" class="b">${small}</text>`;
  achievements.forEach((a, i) => (body += tile(a, i, "#8fd0ff")));
  body += dune(W, H, (v) => 535 + 16 * Math.sin(v / 140) + 7 * Math.sin(v / 47), rnd, { fill: "#8fd0ff", big: 2.4, small: 1.1 });
  body += `<rect x="36" y="446" width="1208" height="50" fill="${NIGHT}"/>`;
  achievements.forEach((a, i) => {
    const from = p((i / N) * 100), to = p(((i + 1) / N) * 100);
    css += `@keyframes a${i}{${i ? `0%{opacity:0}` : ""}${from}{opacity:1}${i < N - 1 ? `${to}{opacity:0}100%{opacity:0}` : "100%{opacity:1}"}}#a${i}{opacity:${i ? 0 : 1};animation:a${i} ${C}s step-end infinite}`;
    body += `<g id="a${i}">${word(a[0], x(i), y(i), 3.3, 1.5, "#ffc91f")}<text x="44" y="480" font-size="28" fill="#ffc91f" class="b">${esc(a[2])}</text></g>`;
  });
  save("achievements.svg", svg(W, H, "Achievements. " + achievements.map((a) => `${a[0]}, ${a[1]}`).join(". "), css, body));
}

/* ---- one strip per project, each with snow in its own colour ---- */
screens.slice(1).forEach((s, n) => {
  const i = n + 1, W = 1280, H = 312, C = 6, plan = [], c = accent(s), rnd = random(20 + n);
  talk(plan, i, 0, 4.4, 2);
  plan.push([4.4, 4.53, `${i}-spin0`], [4.53, 4.66, `${i}-spin1`], [4.66, 4.79, `${i}-spin2`], [4.79, 4.94, `${i}-spin3`], [4.94, C, `${i}-idle`]);
  const him = flipbook(C, merge(plan), 34, 6, 258, 280, `${i}-idle`);
  const delay = `;animation-delay:${(-5.6 + n * 0.45).toFixed(2)}s`; // the jump runs down the page like a wave
  const css = snowCss + him.css.replace(/step-end infinite/g, "step-end infinite" + delay)
    + `@keyframes hop{0%,73%{transform:none;animation-timing-function:ease-out}78%{transform:translateY(-22px);animation-timing-function:ease-in}82.5%,100%{transform:none}}#hop{animation:hop ${C}s infinite${delay}}`;
  const wide = s.go.length * 14.5 + 88, bx = 1244 - wide, hill = (x) => 288 - 24 * Math.exp(-(((x - 160) / 120) ** 2)) + (7 * Math.sin(x / 110 + n) + 4 * Math.sin(x / 41 + n * 2)) * (1 - Math.exp(-(((x - 160) / 120) ** 2)));
  save(`world-${s.id}.svg`, svg(W, H, `${s.name}. ${s.says.join(" ")}`, css, `<rect width="${W}" height="${H}" fill="${NIGHT}"/>${falling(W, H, rnd, [[46, 1, 0.35, 34], [24, 1.7, 0.6, 22]], c)}
<g id="hop">${him.body}</g>${dune(W, H, hill, rnd, { fill: c, big: 2.6, small: 1.1 })}
<text x="322" y="88" font-size="80" fill="${c}" class="h">${s.name}</text>${lines(s.says, 326, 134, 36, 29, "#f2f2f2")}<text x="326" y="248" font-size="22" fill="#b9bec9">${esc(s.meta)}</text>
<rect x="${bx}" y="186" width="${wide}" height="62" fill="${c}"/><text x="${bx + 24}" y="226" font-size="27" fill="#111" class="b">${s.go}</text><path d="M${bx + wide - 42} 226l17-17m-13 0h13v13" stroke="#111" stroke-width="4" fill="none"/>`));
});

/* ---- buttons ---- */
for (const [file, label, c] of [["site", "Open my portfolio", "#ffc91f"], ["email", "Email me", "#8fd0ff"], ["linkedin", "LinkedIn", "#8c98ff"], ["leetcode", "LeetCode", "#2fe0a6"]]) {
  const w = Math.round(label.length * 12.2 + 48), edge = [], rnd = random(label.length);
  for (let x = 4; x < w; x += 7) { edge.push([x, 5]); if (rnd() > 0.45) edge.push([x, 11]); }
  save(`button-${file}.svg`, svg(w, 56, label, "", `<rect y="4" width="${w}" height="52" fill="${c}"/>${dots(edge, 2.6, "#fff")}<text x="${w / 2}" y="40" font-size="22" fill="#111" class="b" text-anchor="middle">${label}</text>`));
}

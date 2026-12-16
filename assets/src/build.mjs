// Draws every picture on the profile. Change the words below, then run:  node assets/src/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
const here = new URL("./", import.meta.url);
const b64 = (f) => readFileSync(new URL(f, here)).toString("base64");
const save = (name, svg) => { writeFileSync(new URL("../" + name, here), svg); console.log(name, Math.round(svg.length / 1024) + " kB"); };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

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
  ["CCNA 1-3", "Cisco certificates", "All three CCNA courses, plus Machine Learning from NPTEL."],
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

/* ---- the header: the portfolio's opening, playing by itself ---- */
{
  const T = 4, N = screens.length, C = T * N, W = 1280, H = 640;
  const sheet = (s, i) => `<rect width="${W}" height="${H}" fill="${s.bg}"/>
<text x="30" y="142" font-size="156" fill="${s.ink}" class="h">Siddardha</text><text x="1244" y="602" font-size="156" fill="${s.ink}" class="h" text-anchor="end">Chiluveru</text>
<text x="1244" y="62" font-size="25" fill="${s.ink}" class="b" text-anchor="end">Open to SDE internships</text><text x="1244" y="94" font-size="25" fill="${s.ink}" class="b" text-anchor="end">and entry-level roles</text>
<path d="M356 206h560v222H392v22h-18v-22h-18z" fill="${s.ink}"/>
<text x="384" y="258" font-size="36" fill="${s.bg}" class="h" style="letter-spacing:-.03em">${i ? s.name : "Hello!"}</text>${lines(s.says, 384, 308, 40, 31, s.bg)}
${screens.map((q, n) => `${n === i ? `<rect x="1002" y="${186 + n * 32}" width="13" height="13" fill="${s.ink}"/>` : ""}<text x="1030" y="${200 + n * 32}" font-size="24" fill="${s.ink}" ${n === i ? 'class="h" style="letter-spacing:-.02em"' : ""}>${q.name}</text>`).join("")}`;
  let css = "", defs = "", body = "";
  [...screens, screens[0]].forEach((s, n) => {
    const i = n % N;
    if (!n) { body += `<g>${sheet(s, i)}</g>`; return; }
    const at = n * T, a = p(((at - 0.65) / C) * 100), b = p((at / C) * 100);
    css += `@keyframes w${n}{0%,${a}{transform:translateY(${H}px);animation-timing-function:cubic-bezier(.5,0,.2,1)}${b},100%{transform:none}}#w${n}{transform:translateY(${H}px);animation:w${n} ${C}s infinite}`;
    defs += `<clipPath id="c${n}"><rect id="w${n}" width="${W}" height="${H}"/></clipPath>`;
    body += `<g clip-path="url(#c${n})">${sheet(s, i)}</g>`;
  });
  // He jumps as each colour arrives, and lands in the next hoodie.
  const plan = [];
  for (let i = 0; i < N; i++) {
    const t0 = i * T, next = (i + 1) % N, jump = t0 + T - 0.55;
    if (i) plan.push([t0, t0 + 0.14, `${i}-spin3`]);
    else plan.push([0, 0.14, "0-spin3"], [0.14, 0.9, "0-wave"]);
    talk(plan, i, t0 + (i ? 0.14 : 0.9), jump, i ? 1.9 : 1.5);
    plan.push([jump, jump + 0.2, `${i}-spin0`], [jump + 0.2, jump + 0.38, `${i}-spin1`], [jump + 0.38, t0 + T, `${next}-spin2`]);
  }
  const him = flipbook(C, merge(plan), 34, 226, 332, 361, "0-idle");
  css += him.css + `@keyframes hop{0%,86%{transform:none;animation-timing-function:ease-out}94%{transform:translateY(-74px);animation-timing-function:ease-in}100%{transform:none}}#hop{animation:hop ${T}s .14s infinite}
@keyframes sh{0%,86%{transform:none}94%{transform:scale(.55)}100%{transform:none}}#sh{transform-origin:200px 574px;animation:sh ${T}s .14s infinite}`;
  save("header.svg", svg(W, H, "Siddardha Chiluveru. Backend engineer, open to SDE internships and entry-level roles.", css,
    `<defs>${defs}</defs>${body}<ellipse id="sh" cx="200" cy="574" rx="86" ry="13" opacity=".28"/><g id="hop">${him.body}</g>`));
}

/* ---- achievements: the tiles light up in turn ---- */
{
  const T = 3, N = achievements.length, C = T * N, W = 1280, H = 560, [bg, ink, card] = ["#8fd0ff", "#04192b", "#ffffff"];
  const x = (i) => 72 + (i % 3) * 384, y = (i) => 132 + Math.floor(i / 3) * 152;
  let css = "", body = `<rect width="${W}" height="${H}" fill="${bg}"/><rect x="36" y="36" width="1208" height="488" rx="8" fill="${card}"/><text x="70" y="98" font-size="46" fill="${ink}" class="h" style="letter-spacing:-.035em">What I've won and earned</text>`;
  const tile = ([big, small], i, fill, text) => `<rect x="${x(i)}" y="${y(i)}" width="368" height="138" fill="${fill}"/><text x="${x(i) + 20}" y="${y(i) + 59}" font-size="56" fill="${text}" class="h">${big}</text><text x="${x(i) + 22}" y="${y(i) + 114}" font-size="25" fill="${text}" class="b">${small}</text>`;
  achievements.forEach((a, i) => (body += tile(a, i, "#e1e4e7", ink)));
  achievements.forEach((a, i) => {
    const from = p((i / N) * 100), to = p(((i + 1) / N) * 100);
    css += `@keyframes a${i}{${i ? `0%{opacity:0}` : ""}${from}{opacity:1}${i < N - 1 ? `${to}{opacity:0}100%{opacity:0}` : "100%{opacity:1}"}}#a${i}{opacity:${i ? 0 : 1};animation:a${i} ${C}s step-end infinite}`;
    body += `<g id="a${i}">${tile(a, i, ink, "#ffffff")}<text x="72" y="484" font-size="30" fill="${ink}" class="b">${esc(a[2])}</text></g>`;
  });
  save("achievements.svg", svg(W, H, "Achievements. " + achievements.map((a) => `${a[0]}, ${a[1]}`).join(". "), css, body));
}

/* ---- one strip per project ---- */
screens.slice(1).forEach((s, n) => {
  const i = n + 1, W = 1280, H = 300, C = 6, plan = [];
  talk(plan, i, 0, 4.4, 2);
  plan.push([4.4, 4.53, `${i}-spin0`], [4.53, 4.66, `${i}-spin1`], [4.66, 4.79, `${i}-spin2`], [4.79, 4.94, `${i}-spin3`], [4.94, C, `${i}-idle`]);
  const him = flipbook(C, merge(plan), 34, 14, 258, 280, `${i}-idle`);
  const delay = `;animation-delay:${(-5.6 + n * 0.45).toFixed(2)}s`; // the jump runs down the page like a wave
  const css = him.css.replace(/step-end infinite/g, "step-end infinite" + delay)
    + `@keyframes hop{0%,73%{transform:none;animation-timing-function:ease-out}78%{transform:translateY(-26px);animation-timing-function:ease-in}82.5%,100%{transform:none}}#hop{animation:hop ${C}s infinite${delay}}`;
  const wide = s.go.length * 14.5 + 88, bx = 1244 - wide;
  save(`world-${s.id}.svg`, svg(W, H, `${s.name}. ${s.says.join(" ")}`, css, `<rect width="${W}" height="${H}" fill="${s.bg}"/>
<ellipse cx="163" cy="283" rx="67" ry="9" opacity=".28"/><g id="hop">${him.body}</g>
<text x="322" y="98" font-size="84" fill="${s.ink}" class="h">${s.name}</text>${lines(s.says, 326, 146, 38, 30, s.ink)}<text x="326" y="266" font-size="22" fill="${s.ink}" opacity=".85">${esc(s.meta)}</text>
<rect x="${bx}" y="208" width="${wide}" height="62" fill="${s.ink}"/><text x="${bx + 24}" y="248" font-size="27" fill="${s.bg}" class="b">${s.go}</text><path d="M${bx + wide - 42} 248l17-17m-13 0h13v13" stroke="${s.bg}" stroke-width="4" fill="none"/>`));
});

/* ---- buttons ---- */
for (const [file, label, bg, ink] of [["site", "Open my portfolio", "#2438ff", "#ffffff"], ["email", "Email me", "#ffc91f", "#17130a"], ["linkedin", "LinkedIn", "#ff5533", "#1c0602"], ["leetcode", "LeetCode", "#00a372", "#03150f"]]) {
  const w = Math.round(label.length * 12.2 + 48);
  save(`button-${file}.svg`, svg(w, 52, label, "", `<rect width="${w}" height="52" fill="${bg}"/><text x="${w / 2}" y="34" font-size="22" fill="${ink}" class="b" text-anchor="middle">${label}</text>`));
}

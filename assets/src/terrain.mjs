// Draws the last year of contributions as a snowy hill. The workflow runs it every day:  node assets/src/terrain.mjs out.svg
import { readFileSync, writeFileSync } from "node:fs";
import { NIGHT, random, dots, falling, dune, snowCss } from "./snow.mjs";
const user = process.env.GITHUB_REPOSITORY_OWNER, token = process.env.GITHUB_TOKEN;
const query = "query($user:String!){user(login:$user){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount date}}}}}}";
const answer = await fetch("https://api.github.com/graphql", { method: "POST", headers: { authorization: `bearer ${token}`, "content-type": "application/json", "user-agent": user }, body: JSON.stringify({ query, variables: { user } }) });
const result = await answer.json();
const calendar = result.data?.user?.contributionsCollection?.contributionCalendar;
if (!calendar) throw new Error("GitHub sent no contributions: " + JSON.stringify(result));
writeFileSync(process.argv[2], draw(calendar));

function draw({ totalContributions, weeks }) {
  const W = 1280, H = 430, ground = 372, left = 44, right = 1236, rnd = random(11);
  const counts = weeks.map((w) => w.contributionDays.reduce((sum, d) => sum + d.contributionCount, 0)), most = Math.max(...counts, 1), best = counts.indexOf(most);
  const at = (i) => left + ((right - left) * (i + 0.5)) / counts.length;
  // The square root keeps quiet weeks visible next to a very busy one.
  const height = (i) => Math.sqrt(Math.max(0, counts[Math.min(counts.length - 1, Math.max(0, i))]) / most) * 214;
  const crest = (x) => { const f = ((x - left) / (right - left)) * counts.length - 0.5, i = Math.floor(f), t = (1 - Math.cos((f - i) * Math.PI)) / 2; return ground - 10 - height(i) * (1 - t) - height(i + 1) * t; };
  const day = (date, options) => new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
  const font = `@font-face{font-family:F;src:url(data:font/woff2;base64,${readFileSync(new URL("font.woff2", import.meta.url)).toString("base64")}) format("woff2");font-weight:300 800}text{font-family:F,system-ui,sans-serif;font-weight:500}`;
  let months = "", last = -9;
  weeks.forEach((w, i) => {
    const first = w.contributionDays.find((d) => d.date.endsWith("-01"));
    if (first && i - last > 2 && i < weeks.length - 1) { months += `<text x="${at(i).toFixed()}" y="410" font-size="20" fill="#b9bec9" text-anchor="middle">${day(first.date, { month: "short" })}</text>`; last = i; }
  });
  const flag = Math.min(crest(at(best)), ground) - 12, end = best > counts.length / 2, x = at(best), pole = [];
  for (let y = flag; y > flag - 34; y -= 7) pole.push([x, y]);
  const total = totalContributions.toLocaleString("en-US"), label = `${total} contributions in the last year. The busiest week had ${most}.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}"><style>${font}${snowCss}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect width="${W}" height="${H}" fill="${NIGHT}"/>${falling(W, H, rnd, [[80, 1, 0.4, 38], [40, 1.8, 0.7, 24]])}
${dune(W, ground + 8, crest, rnd, { fill: "#ffffff", big: 2.8, small: 1.3 })}<rect y="${ground + 6}" width="${W}" height="${H - ground - 6}" fill="${NIGHT}"/>
<text x="44" y="70" font-size="44" fill="#ffc91f" style="font-weight:800;letter-spacing:-.035em">${total} contributions</text><text x="44" y="106" font-size="25" fill="#f2f2f2">fell in the last year. Every hill is a busy week.</text>
${dots(pole, 1.8, "#ffc91f")}<text x="${x + (end ? -12 : 12)}" y="${flag - 20}" font-size="21" fill="#ffc91f" text-anchor="${end ? "end" : "start"}" style="font-weight:700">Busiest week: ${most}</text>${months}</svg>`;
}

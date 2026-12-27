// The snow: dots, falling flakes and dunes. Used by build.mjs and by terrain.mjs.
export const NIGHT = "#161719";

/** The same numbers on every run, so that a rebuild changes only what you changed. */
export function random(seed) {
  let a = seed * 7919;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const n = (v) => +v.toFixed(1);

/** Round dots as one path: a line of length 0 with round ends is a dot, and takes few bytes. */
export function dots(points, r, fill, more = "") {
  let d = "", x = 0, y = 0;
  for (const [a, b] of points) { d += d ? `m${n(a - x)} ${n(b - y)}h0` : `M${n(a)} ${n(b)}h0`; x += n(a - x); y += n(b - y); }
  return points.length ? `<path d="${d.replace(/ -/g, "-")}" fill="none" stroke="${fill}" stroke-width="${n(r * 2)}" stroke-linecap="round" ${more}/>` : "";
}

export const snowCss = "@keyframes fall{to{transform:translateY(var(--h))}}@keyframes sway{to{transform:translateX(14px)}}@keyframes wind{0%,100%{opacity:1}50%{opacity:.5}}.fall{animation:fall linear infinite}.sway{animation:sway 5s ease-in-out infinite alternate}.wind path{animation:wind 5s ease-in-out infinite}";

let layer = 0;
/** Layers of [how many, radius, opacity, seconds]. Each is drawn twice, one above the other, and moves down by one height. */
export function falling(w, h, rnd, layers, fill = "#fff") {
  return layers.map(([count, r, opacity, seconds], i) => {
    const id = "l" + layer++, points = Array.from({ length: count }, () => [Math.round((rnd() * w) / 8) * 8, Math.round((rnd() * h) / 8) * 8]);
    return `<g class="sway" style="animation-delay:-${i * 2}s" opacity="${opacity}"><g class="fall" style="--h:${h}px;animation-duration:${seconds}s">${dots(points, r, fill, `id="${id}"`)}<use href="#${id}" y="${-h}"/></g></g>`;
  }).join("");
}

/** A hill of dots below crest(x). Large dots at the top edge, small ones deeper, and the wind runs over it. */
export function dune(w, h, crest, rnd, { fill, big, small, step = 8 }) {
  const groups = {};
  for (let x = step / 2; x < w; x += step) for (let y = step / 2; y < h; y += step) {
    const deep = (y - crest(x)) / step;
    if (deep < 0 || (deep < 1 && rnd() > 0.72)) continue;
    const size = deep < 1.5 ? 0 : deep < 4 ? 1 : 2, gust = Math.floor((x + y * 1.4) / 110 + rnd() * 0.8) % 5;
    ((groups[gust] ??= [[], [], []])[size]).push([x, y]);
  }
  return `<g class="wind">` + Object.entries(groups).map(([g, s]) => s.map((list, i) => dots(list, big + ((small - big) * i) / 2, fill, `style="animation-delay:-${5 - g}s"`)).join("")).join("") + "</g>";
}

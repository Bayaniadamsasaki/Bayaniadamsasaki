import { text, label, anim, sq, delayed, shapes, deco, id } from "../render/svg.mjs";
import { width, fit } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";

const C = LOUD.languages;
const SER = [PAL.lime, PAL.teal, PAL.coral, PAL.amber, PAL.paper, PAL.cyan];

export function tiles({ stats, profile }) {
  const langs = stats.languages.filter((l) => l.pct > 0).slice(0, 6);
  if (!langs.length) return [];
  return [
    {
      key: "languages",
      slot: "half",
      group: "languages",
      href: `https://github.com/${profile.handle}?tab=repositories`,
      alt: `Top language: ${langs[0].name}`,
      draw: () => draw(langs),
    },
  ];
}

function draw(langs) {
  const w = W.half;
  const h = 400;
  const P = R.pad + 8;
  let b = anim(label(P, P + 14, "Top languages · last 12 months", { fill: C.accent }), "rise");
  const top = langs[0];
  const size = fit(top.name, "display", 72, w - P * 2 - 90);
  const ty = P + 30 + size * 0.8;
  b += anim(text(P - 3, ty, top.name, { f: "display", size, fill: C.fg }), "rise");
  const tw = width(top.name, "display", size);
  b += anim(text(P + tw + 10, ty, `${top.pct}%`, { f: "display", size: 32, fill: C.accent }), "pop");

  const by = ty + 32;
  const bw = w - P * 2;
  const bh = 18;
  const cid = id("lb");
  let x = 0;
  let segs = "";
  langs.forEach((l, i) => {
    const sw = (l.pct / 100) * bw;
    segs += delayed(
      `<rect x="${x.toFixed(1)}" y="0" width="${Math.max(sw - 3, 0).toFixed(1)}" height="${bh}" fill="${SER[i]}"/>`,
      "sweep",
      0.45 + i * 0.1
    );
    x += sw;
  });
  b +=
    `<clipPath id="${cid}"><path d="${sq(0, 0, bw, bh, { r: "pill" }).match(/d="([^"]+)"/)[1]}"/></clipPath>` +
    `<g transform="translate(${P} ${by})">${sq(0, 0, bw, bh, { r: "pill", fill: PAL.paper, opacity: 0.16 })}<g clip-path="url(#${cid})">${segs}</g></g>`;

  const G = 10;
  const cols = 2;
  const twTile = (w - R.pad * 2 - G) / cols;
  const thTile = 54;
  const gy = by + bh + 28;
  langs.forEach((l, i) => {
    const cx = R.pad + (i % cols) * (twTile + G);
    const cy = gy + Math.floor(i / cols) * (thTile + G);
    let c = sq(0, 0, twTile, thTile, { fill: PAL.paper, opacity: 0.14 });
    c += sq(14, 21, 12, 12, { r: 4, fill: SER[i] });
    c += text(34, 32, l.name, { f: "semibold", size: 14, fill: C.fg });
    c += text(twTile - 14, 32, `${l.pct}%`, { f: "mono", size: 12, fill: C.sub, anchor: "end" });
    b += anim(c, "rise", cx, cy);
  });

  const decor =
    deco(shapes.blob(w - 40, 45, 130, PAL.cobalt, 0.7), "fade", 0) +
    deco(shapes.block(w - 52, 48, 56, 18, PAL.coral, R.tile), "spin", 0.25, true) +
    deco(shapes.dots(w - 130, 26, 5, 3, 12, PAL.lime, 1.8, 0.45), "fade", 0.25) +
    shapes.grain(w, h, 0.06);
  return {
    w,
    h,
    body: b,
    decor,
    bg: C.bg,
    title: `Top languages: ${langs.map((l) => l.name).join(", ")}`,
  };
}

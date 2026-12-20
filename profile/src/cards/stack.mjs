import { text, label, anim, delayed, shapes, deco } from "../render/svg.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";

const C = LOUD.stack;

const TITLES = {
  dev: "Languages & Dev",
  infra: "Infra & Data",
  tools: "Tools",
};

export function tiles({ profile, icons }) {
  const groups = Object.entries(profile.skillicons || {}).map(([k, v]) => [
    k,
    v
      .split(",")
      .map((s) => s.trim())
      .filter((id) => icons[id]),
  ]);
  if (!groups.some(([, ids]) => ids.length)) return [];
  return [
    {
      key: "stack",
      slot: "full",
      alt: "Tech stack: " + groups.flatMap(([, ids]) => ids).join(", "),
      draw: () => draw(groups, icons),
    },
  ];
}

function draw(groups, icons) {
  const w = W.full;
  const P = R.pad + 12;
  const S = 40;
  const G = 10;
  const labelW = 148;
  const perRow = Math.floor((w - P * 2 - labelW + G) / (S + G));
  let y = P + 58;
  let b = "";
  let k = 0;
  b += anim(text(P, P + 30, "Tech stack", { f: "display", size: 30, fill: C.fg }), "rise");
  b += anim(
    text(w - P, P + 28, `${groups.reduce((a, [, ids]) => a + ids.length, 0)} tools, daily drivers`, {
      f: "mono",
      size: 11.5,
      fill: C.sub,
      anchor: "end",
    }),
    "fade"
  );
  for (const [g, ids] of groups) {
    if (!ids.length) continue;
    b += anim(label(P, y + 18, TITLES[g] || g, { fill: C.accent, size: 10.5 }), "rise");
    b += anim(text(P, y + 34, `${ids.length}`, { f: "display", size: 14, fill: C.sub }), "fade");
    ids.forEach((id, i) => {
      const x = P + labelW + (i % perRow) * (S + G);
      const yy = y + Math.floor(i / perRow) * (S + G);
      b += `<g transform="translate(${x} ${yy}) scale(${S / 256})">${delayed(
        icons[id].dark || icons[id].light,
        "pop",
        0.25 + k++ * 0.025
      )}</g>`;
    });
    y += Math.ceil(ids.length / perRow) * (S + G) + 14;
  }
  const h = y + P - 14 - 10;
  const decor =
    deco(shapes.blob(w - 50, 30, 140, PAL.violet, 0.7), "fade", 0) +
    deco(shapes.blob(80, h - 20, 120, PAL.cobalt, 0.55), "fade", 0.15) +
    deco(shapes.dots(w - 130, h - 66, 6, 3, 14, PAL.lime, 1.8, 0.45), "fade", 0.35) +
    shapes.grain(w, h, 0.06);
  return { w, h, body: b, decor, bg: C.bg, title: "Tech stack" };
}

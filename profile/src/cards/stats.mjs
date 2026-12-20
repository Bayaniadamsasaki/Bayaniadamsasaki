import { text, label, anim, sq, rollNumber, delayed, shapes, deco, fmt } from "../render/svg.mjs";
import { fit } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";

const C = LOUD.stats;
export const ROW_H = 540;

export function tiles({ stats, profile }) {
  return [
    {
      key: "stats",
      slot: "half",
      group: "stats",
      href: `https://github.com/${profile.handle}`,
      alt: `GitHub stats: ${fmt(stats.allTime.contributions)} contributions all time`,
      draw: () => draw(stats),
    },
  ];
}

function draw(stats) {
  const w = W.half;
  const h = ROW_H;
  const P = R.pad + 8;
  const a = stats.allTime;
  const r = stats.recent;
  const since = stats.createdAt.slice(0, 4);
  let b = anim(label(P, P + 14, `GitHub · since ${since}`, { fill: C.accent }), "rise");

  const n = fmt(a.contributions);
  const size = fit(n, "display", 112, w - P * 2);
  b += anim(rollNumber(P - 4, P + 28 + size * 0.8, n, { size, fill: C.fg, delay: 0.25 }), "rise");
  let y = P + 28 + size * 0.8 + 30;
  b += anim(text(P, y, "contributions, all time", { f: "displaySemi", size: 22, fill: C.fg }), "rise");
  y += 24;
  b += anim(text(P, y, `+${fmt(r.contributions)} in the last 12 months`, { f: "mono", size: 12, fill: C.sub }), "rise");

  const months = stats.activity.monthly.slice(-12);
  if (months.length > 0) {
    const mMax = Math.max(...months.map(([, v]) => v), 1);
    const cy0 = y + 22;
    const chH = h - R.pad - 92 * 2 - 10 - 26 - cy0 - 18;
    const bw = (w - P * 2 - Math.max(0, months.length - 1) * 6) / months.length;
    months.forEach(([m, v], i) => {
      const bh = Math.max(4, (v / mMax) * chH);
      const isMax = v === mMax;
      b += delayed(
        sq(P + i * (bw + 6), cy0 + chH - bh, bw, bh, {
          r: Math.min(R.chip, bw / 2),
          fill: isMax ? PAL.orange : PAL.paper,
          opacity: isMax ? 1 : 0.28,
        }),
        "grow",
        0.55 + i * 0.04
      );
      b += text(
        P + i * (bw + 6) + bw / 2,
        cy0 + chH + 15,
        "JFMAMJJASOND"[Number(m.slice(5, 7)) - 1],
        { f: "mono", size: 9, fill: isMax ? C.accent : C.sub, anchor: "middle" }
      );
    });
  }

  const items = [
    ["Commits", a.commits],
    ["Pull requests", a.prs],
    ["Public repos", stats.repos.public],
    ["Issues", a.issues],
    ["Stars earned", stats.repos.stars],
    ["Followers", stats.followers],
  ];
  const G = 10;
  const cols = 3;
  const tw = (w - R.pad * 2 - G * (cols - 1)) / cols;
  const th = 92;
  const gy = h - R.pad - th * 2 - G;
  items.forEach(([lab, v], i) => {
    const cx = R.pad + (i % cols) * (tw + G);
    const cy = gy + Math.floor(i / cols) * (th + G);
    let c = sq(0, 0, tw, th, { fill: PAL.paper, opacity: 0.12 });
    c += label(14, 26, lab, { fill: C.sub, size: 9.5 });
    c += rollNumber(13, 70, fmt(v), {
      size: fit(fmt(v), "display", 32, tw - 26),
      fill: C.fg,
      delay: 0.5 + i * 0.06,
    });
    b += anim(c, "rise", cx, cy);
  });

  const decor =
    deco(shapes.blob(w - 30, 50, 130, PAL.cyan, 0.28), "fade", 0) +
    deco(shapes.dots(w - 135, 32, 7, 5, 16, PAL.amber, 1.8, 0.35), "fade", 0.2) +
    deco(shapes.block(w - 58, 120, 62, 18, PAL.orange, R.tile), "spin", 0.35) +
    shapes.grain(w, h, 0.05);

  return { w, h, body: b, decor, bg: C.bg, title: `GitHub stats: ${n} contributions all time` };
}

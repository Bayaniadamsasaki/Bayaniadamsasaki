import { text, label, anim, sq, rollNumber, shapes, deco } from "../render/svg.mjs";
import { truncate } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";
import { ROW_H } from "./experience.mjs";

const C = LOUD.education;

export function tiles({ profile }) {
  const shown = (profile.achievements || profile.certifications || []).slice(0, 2);
  return [
    {
      key: "education",
      slot: "half",
      group: "career",
      href: profile.linkedin?.certifications,
      alt: `Education and ${shown.length} latest achievements`,
      draw: () => draw(profile),
    },
  ];
}

function draw(profile) {
  const w = W.half;
  const h = ROW_H;
  const P = R.pad + 8;
  let b = anim(label(P, P + 14, "Education", { fill: C.sub }), "rise");
  let y = P + 30;
  const tw = w - R.pad * 2;
  profile.education.slice(0, 2).forEach((e) => {
    let c = sq(0, 0, tw, 64, { fill: PAL.paper, opacity: 0.42 });
    c += text(16, 26, truncate(e.school, "semibold", 14, tw - 110), {
      f: "semibold",
      size: 14,
      fill: C.fg,
    });
    c += text(tw - 16, 26, e.year, { f: "mono", size: 10.5, fill: C.sub, anchor: "end" });
    c += text(16, 48, truncate(e.degree, "regular", 12, tw - 32), {
      f: "regular",
      size: 12,
      fill: C.sub,
    });
    b += anim(c, "rise", R.pad, y);
    y += 64 + 12;
  });

  y += 22;
  const allAch = profile.achievements || profile.certifications || [];
  const shown = allAch.slice(0, 2);
  b += anim(label(P, y + 12, "Achievements", { fill: C.sub }), "rise");
  b += anim(label(P + 106, y + 12, "· latest 2", { fill: C.sub, size: 9.5 }), "fade");
  const n = String(allAch.length);
  b += anim(rollNumber(w - P, y + 26, n, { size: 48, fill: C.accent, anchor: "end", delay: 0.4 }), "rise");
  y += 42;

  shown.forEach((a) => {
    const right = [a.issuer, a.date || a.year].filter(Boolean).join(" · ");
    const right_ = truncate(right, "mono", 9.5, 185);
    let c = sq(0, 0, tw, 88, { fill: PAL.paper, opacity: 0.42 });
    c += `<circle cx="20" cy="25" r="4.5" fill="${C.accent}"/>`;
    c += text(32, 29, truncate(a.name, "semibold", 14, tw - 48), {
      f: "semibold",
      size: 14,
      fill: C.fg,
    });
    c += text(16, 51, truncate(right_, "mono", 10, tw - 32), {
      f: "mono",
      size: 10,
      fill: C.accent,
    });
    if (a.detail) {
      c += text(16, 72, truncate(a.detail, "regular", 12, tw - 32), {
        f: "regular",
        size: 12,
        fill: C.sub,
      });
    }
    b += anim(c, "rise", R.pad, y);
    y += 88 + 12;
  });

  const decor =
    deco(shapes.blob(w - 30, 30, 110, PAL.teal, 0.45), "fade", 0) +
    deco(shapes.rings(w + 6, -6, 34, PAL.paper, 3, 12, 1.4, 0.45), "spin", 0.35) +
    shapes.grain(w, h, 0.06);
  return { w, h, body: b, decor, bg: C.bg, title: "Education and Achievements" };
}

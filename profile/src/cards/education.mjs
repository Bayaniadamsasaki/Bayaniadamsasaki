import { text, label, anim, tile, rollNumber, shapes, deco } from "../render/svg.mjs";
import { truncate, width } from "../render/fonts.mjs";
import { GROUP, accentText, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";
import { ROW_H } from "./experience.mjs";

export function tiles({ profile }) {
  const shown = (profile.achievements || profile.certifications || []).slice(0, 2);
  return [
    {
      key: "education",
      slot: "half",
      group: "career",
      href: profile.linkedin?.certifications,
      alt: `Education and ${shown.length} latest achievements`,
      draw: (t) => draw(profile, t),
    },
  ];
}

function draw(profile, t) {
  const w = W.half;
  const h = ROW_H;
  const P = R.pad + 8;
  const acc = accentText("education", t);
  let b = anim(label(P, P + 14, "Education", { fill: t.muted }), "rise");
  let y = P + 30;
  const tw = w - R.pad * 2;
  profile.education.slice(0, 2).forEach((e) => {
    let c = tile(0, 0, tw, 64, t);
    c += text(16, 26, truncate(e.school, "semibold", 14, tw - 110), {
      f: "semibold",
      size: 14,
      fill: t.text,
    });
    c += text(tw - 16, 26, e.year, { f: "mono", size: 10.5, fill: t.faint, anchor: "end" });
    c += text(16, 48, truncate(e.degree, "regular", 12, tw - 32), {
      f: "regular",
      size: 12,
      fill: t.muted,
    });
    b += anim(c, "rise", R.pad, y);
    y += 64 + 12;
  });

  y += 22;
  const allAch = profile.achievements || profile.certifications || [];
  const shown = allAch.slice(0, 2);
  b += anim(label(P, y + 12, "Achievements", { fill: t.muted }), "rise");
  b += anim(label(P + 106, y + 12, "· latest 2", { fill: t.faint, size: 9.5 }), "fade");
  const n = String(allAch.length);
  b += anim(rollNumber(w - P, y + 26, n, { size: 48, fill: acc, anchor: "end", delay: 0.4 }), "rise");
  y += 42;

  shown.forEach((a) => {
    const right = [a.issuer, a.date || a.year].filter(Boolean).join(" · ");
    const right_ = truncate(right, "mono", 9.5, 165);
    const rw = width(right_, "mono", 9.5) + 12;
    let c = tile(0, 0, tw, 88, t);
    c += `<circle cx="20" cy="25" r="4" fill="${GROUP.education.shape}"/>`;
    c += text(32, 29, truncate(a.name, "semibold", 14, tw - 48), {
      f: "semibold",
      size: 14,
      fill: t.text,
    });
    c += text(16, 51, truncate(right_, "mono", 10, tw - 32), {
      f: "mono",
      size: 10,
      fill: acc,
    });
    if (a.detail) {
      c += text(16, 72, truncate(a.detail, "regular", 12, tw - 32), {
        f: "regular",
        size: 12,
        fill: t.muted,
      });
    } else {
      c += text(16, 72, truncate(right, "regular", 12, tw - rw), {
        f: "regular",
        size: 12,
        fill: t.muted,
      });
    }
    b += anim(c, "rise", R.pad, y);
    y += 88 + 12;
  });

  const decor = deco(shapes.rings(w + 6, -6, 34, GROUP.education.shape, 3, 12, 1.4, 0.7), "spin", 0.35);
  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: "Education and Achievements" };
}

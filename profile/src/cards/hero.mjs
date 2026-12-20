import { text, label, anim, sq, pill, shapes, deco, id, delayed } from "../render/svg.mjs";
import { width, fit, truncate } from "../render/fonts.mjs";
import { LOUD, PAL } from "../render/theme.mjs";
import { W } from "./kit.mjs";

const C = LOUD.hero;

export function tiles({ profile }) {
  return [
    {
      key: "hero",
      slot: "full",
      href: profile.website,
      alt: `${profile.name}, ${profile.headline}`,
      draw: () => draw(profile),
    },
  ];
}

function draw(profile) {
  const w = W.full;
  const h = 420;
  const P = 40;
  const textW = 520;
  let b = "";

  b += anim(
    sq(P, P + 3, 24, 10, { r: "pill", fill: PAL.orange }) +
      label(P + 34, P + 12, `github.com/${profile.handle}`, { fill: C.sub }),
    "rise"
  );

  const parts = profile.name.split(" ");
  const first = parts.slice(0, -1).join(" ") || parts[0];
  const lastWord = parts.length > 1 ? parts[parts.length - 1] : "";
  const size = Math.min(fit(first, "display", 82, textW), fit(lastWord || first, "display", 82, textW));
  const y1 = P + 34 + size * 0.82;
  const y2 = y1 + size * 0.92;
  b += anim(text(P - 3, y1, first, { f: "display", size, fill: C.fg }), "rise");

  if (lastWord) {
    const cid = id("nm");
    const last = text(P - 3, y2, lastWord, { f: "display", size, fill: PAL.orange });
    const lw = width(lastWord, "display", size);
    b += anim(
      last +
        `<linearGradient id="${cid}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
        `<clipPath id="${cid}">${last}</clipPath><g clip-path="url(#${cid})"><rect class="shine" style="--to:${(lw + 260).toFixed(0)}px;animation-delay:.9s" x="${P - 180}" y="${y2 - size}" width="140" height="${size * 1.2}" fill="url(#${cid}g)" transform="skewX(-18)"/></g>`,
      "rise"
    );
  }

  let y = (lastWord ? y2 : y1) + 42;
  b += anim(text(P, y, profile.headline, { f: "displaySemi", size: 23, fill: C.fg }), "rise");
  y += 26;
  b += anim(text(P, y, truncate(profile.tagline, "regular", 15, textW), { size: 15, fill: C.sub }), "rise");

  y += 22;
  const roles = (profile.experience || [])
    .filter((e) => !e.end)
    .map((e) => `${e.role} · ${e.company.replace(/\s*\(.*\)$/, "")}`);
  let px = P;
  for (const r of roles) {
    const p = pill(0, 0, r, {
      f: "semibold",
      size: 12,
      h: 30,
      upper: false,
      padX: 14,
      fill: PAL.slate,
      color: C.fg,
      stroke: "#2F2F3B",
    });
    if (px + p.w > w - P - 310) break;
    b += anim(p.markup, "rise", px, y);
    px += p.w + 8;
  }

  const metaY = h - P + 4;
  let x = P;
  [profile.location, profile.website.replace(/^https?:\/\//, ""), profile.email].forEach((it, i) => {
    if (i) {
      b += anim(`<circle cx="${x + 7}" cy="${metaY - 4}" r="2" fill="${PAL.orange}"/>`, "fade");
      x += 22;
    }
    b += anim(text(x, metaY, it, { f: "mono", size: 12, fill: C.sub }), "fade");
    x += width(it, "mono", 12) + 6;
  });

  // Top-right availability pill
  const av = pill(0, 0, profile.availability, {
    size: 10.5,
    h: 28,
    fill: PAL.slate,
    color: PAL.paper,
    stroke: "#2E2E3A",
    padX: 14,
  });
  const avW = av.w + 14;
  const avMarkup =
    sq(0, 0, avW, 28, { r: "pill", fill: PAL.slate, stroke: "#2E2E3A" }) +
    `<circle cx="16" cy="14" r="4" fill="${PAL.emerald}"/><circle class="pulse" style="animation-delay:1.2s" cx="16" cy="14" r="4" fill="${PAL.emerald}"/>` +
    label(28, 18, profile.availability, { fill: PAL.paper, size: 10.5 });
  b += anim(avMarkup, "pop", w - P - avW, P - 4, 0.3);

  // Right-side layered UI / Code Studio card composition
  const gx = w - 296;
  const gy = 104;
  const gradA = id("hgA");
  const gradB = id("hgB");

  const backCard =
    `<g transform="rotate(6 ${gx + 135} ${gy + 125})">` +
    sq(gx + 18, gy + 12, 232, 232, { r: 24, fill: "#131520", stroke: "#282C3F", sw: 1.5 }) +
    sq(gx + 36, gy + 32, 86, 18, { r: "pill", fill: "#1E2233" }) +
    `<path d="M${gx + 42} ${gy + 206} C${gx + 76} ${gy + 182}, ${gx + 104} ${gy + 216}, ${gx + 140} ${gy + 174} S${gx + 196} ${gy + 186}, ${gx + 226} ${gy + 150}" fill="none" stroke="${PAL.cyan}" stroke-width="2.5" stroke-linecap="round"/>` +
    `</g>`;

  const frontCard =
    `<g transform="rotate(-4 ${gx + 120} ${gy + 130})">` +
    sq(gx, gy + 24, 248, 224, { r: 24, fill: "#161722", stroke: "#323447", sw: 1.5 }) +
    // Top window dots + mono tag
    `<circle cx="${gx + 22}" cy="${gy + 46}" r="3.5" fill="${PAL.orange}"/>` +
    `<circle cx="${gx + 34}" cy="${gy + 46}" r="3.5" fill="${PAL.amber}"/>` +
    `<circle cx="${gx + 46}" cy="${gy + 46}" r="3.5" fill="${PAL.emerald}"/>` +
    sq(gx + 162, gy + 36, 68, 20, { r: "pill", fill: "#232536", stroke: "#383A52" }) +
    label(gx + 196, gy + 50, "UI × CODE", { fill: PAL.paper, size: 8.5, anchor: "middle" }) +
    // Featured gradient emblem tile
    sq(gx + 18, gy + 70, 96, 96, { r: 18, fill: `url(#${gradA})` }) +
    // Clean vector < /> icon inside emblem
    `<path d="M${gx + 50} ${gy + 108} L${gx + 38} ${gy + 118} L${gx + 50} ${gy + 128} M${gx + 82} ${gy + 108} L${gx + 94} ${gy + 118} L${gx + 82} ${gy + 128} M${gx + 70} ${gy + 104} L${gx + 62} ${gy + 132}" fill="none" stroke="${PAL.paper}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    // Right-side design-system bars & color tokens
    sq(gx + 128, gy + 72, 102, 12, { r: "pill", fill: "#252738" }) +
    sq(gx + 128, gy + 72, 74, 12, { r: "pill", fill: PAL.orange }) +
    sq(gx + 128, gy + 94, 102, 12, { r: "pill", fill: "#252738" }) +
    sq(gx + 128, gy + 94, 88, 12, { r: "pill", fill: PAL.cobalt }) +
    sq(gx + 128, gy + 116, 102, 12, { r: "pill", fill: "#252738" }) +
    sq(gx + 128, gy + 116, 56, 12, { r: "pill", fill: PAL.cyan }) +
    // Mini palette swatches
    sq(gx + 128, gy + 142, 20, 20, { r: 6, fill: PAL.orange }) +
    sq(gx + 154, gy + 142, 20, 20, { r: 6, fill: PAL.cobalt }) +
    sq(gx + 180, gy + 142, 20, 20, { r: 6, fill: PAL.cyan }) +
    sq(gx + 206, gy + 142, 20, 20, { r: 6, fill: PAL.paper }) +
    // Bottom code/component strip
    sq(gx + 18, gy + 180, 212, 48, { r: 14, fill: `url(#${gradB})`, stroke: "#2D3044" }) +
    label(gx + 34, gy + 201, "DESIGN SYSTEM", { fill: PAL.cyan, size: 9 }) +
    text(gx + 34, gy + 217, "React · Next.js · Flutter", { f: "mono", size: 10.5, fill: C.sub }) +
    `</g>`;

  const defs =
    `<linearGradient id="${gradA}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${PAL.orange}"/><stop offset="100%" stop-color="${PAL.cobalt}"/></linearGradient>` +
    `<linearGradient id="${gradB}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#1B1D2C"/><stop offset="100%" stop-color="#141622"/></linearGradient>`;

  const decor =
    defs +
    deco(shapes.blob(gx + 130, gy + 120, 155, PAL.cobalt, 0.36), "fade", 0) +
    deco(shapes.blob(gx + 60, gy + 210, 115, PAL.orange, 0.28), "fade", 0.15) +
    deco(shapes.dots(gx - 24, gy - 8, 9, 8, 22, PAL.paper, 1.5, 0.14), "fade", 0.15) +
    deco(backCard, "drift", 0.2) +
    deco(frontCard, "pop", 0.3, true) +
    deco(shapes.sparkle(gx - 12, gy + 30, 14, PAL.orange), "spin", 0.55, true) +
    deco(shapes.sparkle(gx + 244, gy + 252, 11, PAL.cyan), "spin", 0.65) +
    shapes.grain(w, h, 0.05);

  return { w, h, body: b, decor, bg: C.bg, stroke: "#22222A", title: `${profile.name}, ${profile.headline}` };
}

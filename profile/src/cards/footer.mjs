import { readFileSync } from "node:fs";
import { text, label, anim, shapes, deco, sq, id } from "../render/svg.mjs";
import { fit } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W, arrow, icon } from "./kit.mjs";

const C = LOUD.footer;
const SOCIAL = JSON.parse(readFileSync(new URL("../../assets/icons/socials.json", import.meta.url), "utf8"));

export function tiles({ profile }) {
  const li = profile.socials.find((s) => s.icon === "linkedin")?.url;
  const buttons = [
    ["email", "Email me", `mailto:${profile.email}`, true],
    ["website", "Website", profile.website],
    ["linkedin", "LinkedIn", li],
    profile.cv && ["cv", "Download CV", profile.cv],
  ].filter((b) => b && b[2]);
  const slot = buttons.length === 4 ? "quarter" : "third";
  return [
    {
      key: "footer",
      slot: "full",
      href: `mailto:${profile.email}`,
      alt: "Let's build what's next",
      draw: () => draw(profile),
    },
    ...buttons.map(([ic, lab, href, primary]) => ({
      key: `cta-${ic}`,
      slot,
      group: "cta",
      href,
      alt: lab,
      draw: (t) => button(ic, lab, primary, slot, t),
    })),
  ];
}

function draw(profile) {
  const w = W.full;
  const h = 280;
  const P = R.pad + 20;
  let b = anim(
    sq(P, P + 3, 22, 10, { r: "pill", fill: PAL.orange }) +
      label(P + 32, P + 12, "Available for projects", { fill: C.sub }),
    "rise"
  );
  const s = fit("Let's build", "display", 72, 560);
  b += anim(text(P - 4, P + 34 + s * 0.8, "Let's build", { f: "display", size: s, fill: C.fg }), "rise");
  b += anim(
    text(P - 4, P + 34 + s * 0.8 + s * 0.92, "what's next.", { f: "display", size: s, fill: PAL.orange }),
    "rise"
  );
  b += anim(
    text(P, h - P + 4, `${profile.email}  ·  ${profile.website.replace(/^https?:\/\//, "")}`, {
      f: "mono",
      size: 12.5,
      fill: C.sub,
    }),
    "fade"
  );
  b += anim(
    text(w - P, h - P + 4, "Auto-updated daily via GitHub Actions", {
      f: "mono",
      size: 10.5,
      fill: "#7D7B88",
      anchor: "end",
    }),
    "fade"
  );

  // Matching layered glass studio card on the right
  const gx = w - 270;
  const gy = 54;
  const gradF = id("fgA");
  const card =
    `<g transform="rotate(5 ${gx + 100} ${gy + 85})">` +
    sq(gx + 16, gy + 12, 196, 152, { r: 22, fill: "#131520", stroke: "#282C3F", sw: 1.5 }) +
    `</g>` +
    `<g transform="rotate(-4 ${gx + 100} ${gy + 85})">` +
    sq(gx, gy + 16, 204, 150, { r: 22, fill: "#161722", stroke: "#323447", sw: 1.5 }) +
    sq(gx + 18, gy + 36, 70, 70, { r: 16, fill: `url(#${gradF})` }) +
    `<path d="M${gx + 43} ${gy + 63} L${gx + 34} ${gy + 71} L${gx + 43} ${gy + 79} M${gx + 63} ${gy + 63} L${gx + 72} ${gy + 71} L${gx + 63} ${gy + 79} M${gx + 56} ${gy + 59} L${gx + 50} ${gy + 83}" fill="none" stroke="${PAL.paper}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` +
    sq(gx + 102, gy + 40, 84, 10, { r: "pill", fill: PAL.orange }) +
    sq(gx + 102, gy + 58, 66, 10, { r: "pill", fill: PAL.cobalt }) +
    sq(gx + 102, gy + 76, 52, 10, { r: "pill", fill: PAL.cyan }) +
    sq(gx + 18, gy + 120, 168, 28, { r: 10, fill: "#1E2030", stroke: "#2D3044" }) +
    label(gx + 102, gy + 138, "SAY HELLO ->", { fill: PAL.paper, size: 9.5, anchor: "middle" }) +
    `</g>`;

  const decor =
    `<linearGradient id="${gradF}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${PAL.orange}"/><stop offset="100%" stop-color="${PAL.cobalt}"/></linearGradient>` +
    deco(shapes.blob(gx + 100, gy + 90, 145, PAL.cobalt, 0.35), "fade", 0) +
    deco(shapes.blob(gx + 40, gy + 140, 100, PAL.orange, 0.24), "fade", 0.15) +
    deco(shapes.dots(gx - 26, gy, 7, 5, 22, PAL.paper, 1.5, 0.14), "fade", 0.15) +
    deco(card, "pop", 0.25, true) +
    deco(shapes.sparkle(gx - 12, gy + 150, 13, PAL.orange), "spin", 0.5, true) +
    shapes.grain(w, h, 0.05);
  return { w, h, body: b, decor, bg: C.bg, stroke: "#22222A", title: "Let's build what's next" };
}

function button(ic, lab, primary, slot, t) {
  const w = W[slot];
  const h = 60;
  const fill = primary ? PAL.orange : t.surface;
  const stroke = primary ? undefined : t.stroke;
  const fg = primary ? PAL.ink : t.text;
  const badgeFill = primary ? PAL.ink : PAL.orange;
  const badgeColor = primary ? PAL.orange : PAL.ink;
  let b = anim(icon(SOCIAL[ic] || SOCIAL.website, 24, 18, 24, fg), "pop");
  b += anim(text(58, 36.5, lab, { f: "display", size: 17, fill: fg }), "rise");
  b += anim(arrow(w - 16 - 30, 15, { fill: badgeFill, color: badgeColor, s: 30 }), "pop");
  return { w, h, body: b, bg: fill, stroke, r: h / 2, title: lab };
}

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
    ...buttons.map(([ic, lab, href, primary], idx) => ({
      key: `cta-${ic}`,
      slot,
      group: "cta",
      href,
      alt: lab,
      draw: () => button(ic, lab, primary, slot, idx),
    })),
  ];
}

function draw(profile) {
  const w = W.full;
  const h = 280;
  const P = R.pad + 20;
  let b = anim(
    sq(P, P + 3, 22, 10, { r: "pill", fill: PAL.lime }) +
      label(P + 32, P + 12, "Available for projects", { fill: C.sub }),
    "rise"
  );
  const s = fit("Let's build", "display", 72, 560);
  b += anim(text(P - 4, P + 34 + s * 0.8, "Let's build", { f: "display", size: s, fill: C.fg }), "rise");
  b += anim(
    text(P - 4, P + 34 + s * 0.8 + s * 0.92, "what's next.", { f: "display", size: s, fill: PAL.lime }),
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
      fill: "#C4B5FD",
      anchor: "end",
    }),
    "fade"
  );

  const gx = w - 270;
  const gy = 54;
  const fbg = id("fbg");
  const gradF = id("fgA");
  const card =
    `<g transform="rotate(5 ${gx + 100} ${gy + 85})">` +
    sq(gx + 16, gy + 12, 196, 152, { r: 22, fill: "#282366", stroke: "#4F46E5", sw: 1.5 }) +
    `</g>` +
    `<g transform="rotate(-4 ${gx + 100} ${gy + 85})">` +
    sq(gx, gy + 16, 204, 150, { r: 22, fill: "#241E5A", stroke: "#6366F1", sw: 1.5 }) +
    sq(gx + 18, gy + 36, 70, 70, { r: 16, fill: `url(#${gradF})` }) +
    `<path d="M${gx + 43} ${gy + 63} L${gx + 34} ${gy + 71} L${gx + 43} ${gy + 79} M${gx + 63} ${gy + 63} L${gx + 72} ${gy + 71} L${gx + 63} ${gy + 79} M${gx + 56} ${gy + 59} L${gx + 50} ${gy + 83}" fill="none" stroke="${PAL.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
    sq(gx + 102, gy + 40, 84, 10, { r: "pill", fill: PAL.lime }) +
    sq(gx + 102, gy + 58, 66, 10, { r: "pill", fill: PAL.cyan }) +
    sq(gx + 102, gy + 76, 52, 10, { r: "pill", fill: PAL.coral }) +
    sq(gx + 18, gy + 120, 168, 28, { r: 10, fill: PAL.paper, opacity: 0.14 }) +
    label(gx + 102, gy + 138, "SAY HELLO ->", { fill: PAL.paper, size: 9.5, anchor: "middle" }) +
    `</g>`;

  const decor =
    `<linearGradient id="${fbg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1E1B4B"/><stop offset="55%" stop-color="#312E81"/><stop offset="100%" stop-color="#5B21B6"/></linearGradient>` +
    `<linearGradient id="${gradF}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${PAL.lime}"/><stop offset="100%" stop-color="${PAL.teal}"/></linearGradient>` +
    deco(shapes.blob(gx + 100, gy + 90, 145, PAL.cobalt, 0.45), "fade", 0) +
    deco(shapes.blob(gx + 40, gy + 140, 100, PAL.lime, 0.28), "fade", 0.15) +
    deco(shapes.dots(gx - 26, gy, 7, 5, 22, PAL.paper, 1.5, 0.18), "fade", 0.15) +
    deco(card, "pop", 0.25, true) +
    deco(shapes.sparkle(gx - 12, gy + 150, 13, PAL.lime), "spin", 0.5, true) +
    shapes.grain(w, h, 0.05);
  return { w, h, body: b, decor, bg: `url(#${fbg})`, title: "Let's build what's next" };
}

function button(ic, lab, primary, slot, idx) {
  const w = W[slot];
  const h = 60;
  const palettes = [
    { fill: PAL.lime, fg: PAL.ink, badgeFill: PAL.ink, badgeColor: PAL.lime },
    { fill: PAL.cobalt, fg: PAL.paper, badgeFill: PAL.lime, badgeColor: PAL.ink },
    { fill: PAL.violet, fg: PAL.paper, badgeFill: PAL.paper, badgeColor: PAL.violet },
    { fill: PAL.teal, fg: PAL.ink, badgeFill: PAL.ink, badgeColor: PAL.teal },
  ];
  const p = primary ? palettes[0] : palettes[idx % palettes.length];
  let b = anim(icon(SOCIAL[ic] || SOCIAL.website, 24, 18, 24, p.fg), "pop");
  b += anim(text(58, 36.5, lab, { f: "display", size: 17, fill: p.fg }), "rise");
  b += anim(arrow(w - 16 - 30, 15, { fill: p.badgeFill, color: p.badgeColor, s: 30 }), "pop");
  return { w, h, body: b, bg: p.fill, r: h / 2, title: lab };
}

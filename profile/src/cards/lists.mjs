import { readFileSync } from "node:fs";
import { text, label, anim, sq, shapes, deco, fmt } from "../render/svg.mjs";
import { truncate, width, wrap } from "../render/fonts.mjs";
import { GROUP, PAL, R, WRAPPED_CARDS } from "../render/theme.mjs";
import { W, arrow, star, icon, fmtDate } from "./kit.mjs";

const SOCIAL = JSON.parse(readFileSync(new URL("../../assets/icons/socials.json", import.meta.url), "utf8"));
const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
const host = (u) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

export function posts({ profile, stats }) {
  const live = Array.isArray(stats.posts) && stats.posts.length ? stats.posts : null;
  return (live || profile.blog_posts || []).slice(0, 4);
}

const HEADER_PALETTES = {
  projects: { bg: PAL.lavender, fg: PAL.ink, sub: "#3B0764", bar: PAL.violet },
  shipped: { bg: PAL.mint, fg: PAL.ink, sub: "#064E3B", bar: "#059669" },
  writing: { bg: "#FDE68A", fg: PAL.ink, sub: "#78350F", bar: "#D97706" },
  connect: { bg: PAL.rose, fg: PAL.ink, sub: "#500724", bar: "#BE185D" },
};

export function header(key, title, note, group, href, indexLabel = "") {
  const hp = HEADER_PALETTES[group] || { bg: PAL.lavender, fg: PAL.ink, sub: "#3B0764", bar: PAL.violet };
  return {
    key: `h-${key}`,
    slot: "full",
    href,
    alt: title,
    header: true,
    draw: () => {
      const w = W.full;
      const h = 76;
      const P = R.pad + 12;
      let b = anim(sq(P, 22, 6, 32, { r: "pill", fill: hp.bar }), "grow");
      let x = P + 18;
      if (indexLabel) {
        b += anim(label(x, 43, indexLabel, { fill: hp.sub, size: 12 }), "fade");
        x += width(indexLabel, "mono", 12) + 14;
      }
      b += anim(text(x, 47, title, { f: "display", size: 28, fill: hp.fg }), "rise");
      if (note) b += anim(text(w - P, 45, note, { f: "mono", size: 11.5, fill: hp.sub, anchor: "end" }), "fade");
      const decor = deco(shapes.dots(w - 110, 16, 4, 3, 12, hp.bar, 1.5, 0.25), "fade", 0.2) + shapes.grain(w, h, 0.04);
      return { w, h, body: b, decor, bg: hp.bg, title };
    },
  };
}

// Full-color Wrapped project tile
function projectTile(p, i, live) {
  const w = W.third;
  const h = 236;
  const P = R.pad;
  const theme = WRAPPED_CARDS[i % WRAPPED_CARDS.length];
  const num = String(i + 1).padStart(2, "0");

  // Top translucent UI-window band inside the colored card
  let b = anim(sq(10, 10, w - 20, 92, { r: R.card - 10, fill: theme.tile, opacity: theme.tileOp }), "fade");
  b += `<g clip-path="url(#band${i})"><clipPath id="band${i}"><path d="${sq(10, 10, w - 20, 92, { r: R.card - 10 }).match(/d="([^"]+)"/)[1]}"/></clipPath>${deco(
    shapes.dots(w - 98, 52, 6, 3, 12, theme.fg, 1.8, 0.25),
    "fade",
    0.2
  )}</g>`;

  b += anim(
    `<circle cx="28" cy="28" r="3" fill="${theme.fg}" fill-opacity="0.45"/>` +
      `<circle cx="39" cy="28" r="3" fill="${theme.fg}" fill-opacity="0.45"/>` +
      `<circle cx="50" cy="28" r="3" fill="${theme.fg}" fill-opacity="0.45"/>`,
    "fade"
  );
  b += anim(text(26, 86, num, { f: "display", size: 40, fill: theme.fg }), "rise");
  b += anim(arrow(w - 10 - 14 - 28, 22, { fill: theme.band, color: theme.bandFg }), "pop");

  b += anim(text(P + 2, 136, truncate(p.name, "display", 20, w - P * 2), { f: "display", size: 20, fill: theme.fg }), "rise");
  wrap(p.description, "regular", 12.5, w - P * 2 - 4, 2).forEach(
    (l, j) => (b += anim(text(P + 2, 160 + j * 18, l, { size: 12.5, fill: theme.sub }), "rise"))
  );

  let mx = P + 2;
  const my = h - P - 2;
  let meta = "";
  if (live?.stars > 0) {
    meta += star(mx, my - 10, theme.fg);
    meta += text(mx + 15, my, fmt(live.stars), { f: "mono", size: 10.5, fill: theme.fg });
    mx += 15 + width(fmt(live.stars), "mono", 10.5) + 12;
  }
  const lang = live?.language || p.stack?.[0];
  if (lang) {
    meta += text(mx, my, lang, { f: "mono", size: 10.5, fill: theme.sub });
    mx += width(lang, "mono", 10.5) + 12;
  }
  if (p.url) {
    meta +=
      sq(w - P - 46, my - 13, 46, 18, { r: "pill", fill: theme.band }) +
      label(w - P - 23, my - 0.5, "Live", { fill: theme.bandFg, size: 9, anchor: "middle" });
  }
  b += anim(meta, "fade");
  const decor = shapes.grain(w, h, 0.05);
  return { w, h, body: b, decor, bg: theme.bg, title: `${p.name}: ${p.description}` };
}

const SHIPPED_CARDS = [
  { bg: PAL.sky, fg: PAL.ink, sub: "#082F49" },
  { bg: PAL.lime, fg: PAL.ink, sub: "#2B3A0B" },
  { bg: PAL.pink, fg: PAL.ink, sub: "#500724" },
  { bg: PAL.amber, fg: PAL.ink, sub: "#451A03" },
  { bg: PAL.lavender, fg: PAL.ink, sub: "#3B0764" },
  { bg: PAL.teal, fg: PAL.ink, sub: "#083344" },
];

function repoTile(r, i) {
  const w = W.third;
  const h = 108;
  const P = R.pad;
  const c = SHIPPED_CARDS[i % SHIPPED_CARDS.length];
  let b = anim(sq(P, P + 1, 20, 6, { r: "pill", fill: c.fg }), "pop");
  b += anim(label(P + 28, P + 8, fmtDate(r.pushedAt) || "recent", { fill: c.sub, size: 9.5 }), "fade");
  b += anim(arrow(w - P - 24, P - 6, { fill: c.fg, color: c.bg, s: 24 }), "pop");
  b += anim(text(P, 64, truncate(r.name, "display", 18, w - P * 2), { f: "display", size: 18, fill: c.fg }), "rise");
  const meta =
    [r.language, r.stars > 0 ? `★ ${fmt(r.stars)}` : null].filter(Boolean).join("  ·  ") || "repository";
  b += anim(
    text(P, 88, truncate(meta, "mono", 10.5, w - P * 2), {
      f: "mono",
      size: 10.5,
      fill: c.sub,
    }),
    "fade"
  );
  const decor = shapes.grain(w, h, 0.04);
  return {
    w,
    h,
    body: b,
    decor,
    bg: c.bg,
    title: `${r.name}${r.description ? `: ${r.description}` : ""}`,
  };
}

function postTile(p, i) {
  const w = W.half;
  const h = 150;
  const P = R.pad + 4;
  const c = WRAPPED_CARDS[i % WRAPPED_CARDS.length];
  let b = anim(label(P, P + 12, fmtDate(p.date?.slice(0, 10)) || "post", { fill: c.sub, size: 10 }), "rise");
  b += anim(arrow(w - P - 26, P - 4, { fill: c.band, color: c.bandFg, s: 26 }), "pop");
  wrap(p.title, "display", 19, w - P * 2 - 10, 2).forEach(
    (l, j) => (b += anim(text(P, P + 46 + j * 24, l, { f: "display", size: 19, fill: c.fg }), "rise"))
  );
  if (p.description) {
    b += anim(
      text(P, h - P + 2, truncate(p.description, "regular", 12, w - P * 2 - 44), {
        size: 12,
        fill: c.sub,
      }),
      "fade"
    );
  }
  const decor = deco(shapes.dots(w - 92, h - 52, 5, 3, 12, c.fg, 1.8, 0.25), "fade", 0.3) + shapes.grain(w, h, 0.04);
  return { w, h, body: b, decor, bg: c.bg, title: p.title };
}

const SOCIAL_CARDS = [
  { bg: PAL.cobalt, fg: PAL.paper, sub: "#DBE4FF", iconBg: PAL.paper, iconFg: PAL.cobalt },
  { bg: "#0284C7", fg: PAL.paper, sub: "#E0F2FE", iconBg: PAL.paper, iconFg: "#0284C7" },
  { bg: PAL.violet, fg: PAL.paper, sub: "#EDE9FE", iconBg: PAL.lime, iconFg: PAL.ink },
  { bg: PAL.coral, fg: PAL.ink, sub: "#4C0519", iconBg: PAL.ink, iconFg: PAL.coral },
  { bg: "#4F46E5", fg: PAL.paper, sub: "#E0E7FF", iconBg: PAL.paper, iconFg: "#4F46E5" },
  { bg: PAL.lime, fg: PAL.ink, sub: "#2B3A0B", iconBg: PAL.ink, iconFg: PAL.lime },
];

function socialTile(s, slot, idx) {
  const w = W[slot];
  const h = 72;
  const D = 40;
  const I = (h - D) / 2;
  const d = SOCIAL[s.icon];
  const c = SOCIAL_CARDS[idx % SOCIAL_CARDS.length];
  let b = anim(
    sq(I, I, D, D, { r: D / 2, fill: c.iconBg }) + (d ? icon(d, I + 8, I + 8, 24, c.iconFg) : ""),
    "pop"
  );
  b += anim(text(I + D + 14, h / 2 - 2, s.label, { f: "display", size: 16, fill: c.fg }), "rise");
  b += anim(
    text(I + D + 14, h / 2 + 14, truncate(s.handle || host(s.url), "mono", 10, w - I * 2 - D - 18), {
      f: "mono",
      size: 10,
      fill: c.sub,
    }),
    "fade"
  );
  const decor = shapes.grain(w, h, 0.04);
  return { w, h, body: b, decor, bg: c.bg, r: h / 2, title: s.label };
}

export function morePill(key, str, href, slot = "half", group = "more") {
  const isEdu = group === "education";
  const bg = isEdu ? PAL.cobalt : PAL.violet;
  const fg = PAL.paper;
  const badgeBg = PAL.lime;
  const badgeFg = PAL.ink;
  return {
    key: `more-${key}`,
    slot,
    href,
    alt: str,
    group: "more",
    draw: () => {
      const w = W[slot];
      const h = 56;
      const tw = width(str, "semibold", 14);
      const x = (w - tw - 34) / 2;
      let b = anim(text(x, 34, str, { f: "semibold", size: 14, fill: fg }), "rise");
      b += anim(arrow(x + tw + 10, 16, { fill: badgeBg, color: badgeFg, s: 24 }), "pop");
      return { w, h, body: b, bg, r: h / 2, title: str };
    },
  };
}

export function tiles(ctx) {
  const { profile, stats } = ctx;
  const out = [];

  const projects = profile.projects.slice(0, 9);
  out.push(
    header("projects", "Featured projects", `${projects.length} selected builds`, "projects", null, "01")
  );
  projects.forEach((p, i) => {
    const live = p.repo ? stats.projects?.[p.repo] : null;
    out.push({
      key: `project-${slug(p.name)}`,
      slot: "third",
      group: "projects",
      href: p.url || `https://github.com/${p.repo}`,
      alt: `${p.name}: ${p.description}`,
      draw: () => projectTile(p, i, live),
    });
  });

  const repos = (stats.recentRepos || []).slice(0, 6);
  if (repos.length) {
    out.push(
      header(
        "shipped",
        "Recently shipped",
        "latest pushes · public repos",
        "shipped",
        `https://github.com/${profile.handle}?tab=repositories&sort=updated`,
        "02"
      )
    );
    repos.forEach((r, i) =>
      out.push({
        key: `repo-${slug(r.name)}`,
        slot: "third",
        group: "shipped",
        href: r.url || `https://github.com/${profile.handle}/${r.name}`,
        alt: r.name,
        draw: () => repoTile(r, i),
      })
    );
  }

  const list = posts(ctx);
  if (list.length) {
    const blog = profile.blog?.url || `${profile.website}/blog`;
    out.push(header("writing", "Latest writing", host(blog), "writing", blog, "03"));
    list.forEach((p, i) =>
      out.push({
        key: `post-${slug(p.title)}`,
        slot: "half",
        group: "writing",
        href: p.url,
        alt: p.title,
        draw: () => postTile(p, i),
      })
    );
  }

  const achAll = profile.achievements || profile.certifications || [];
  const more = Math.max(0, achAll.length - 2);
  out.push(
    morePill(
      "certs",
      more > 0 ? `+${more} more achievements` : "LinkedIn profile",
      profile.linkedin?.certifications || profile.socials.find((s) => s.icon === "linkedin")?.url,
      "half",
      "education"
    )
  );
  out.push(
    morePill(
      "experience",
      "Full experience on LinkedIn",
      profile.linkedin?.experience || profile.socials.find((s) => s.icon === "linkedin")?.url,
      "half",
      "experience"
    )
  );

  out.push(header("connect", "Connect", "let's talk", "connect", null, repos.length ? "03" : "02"));
  const allSocials = [
    ...profile.socials,
    { label: "Email", icon: "email", handle: profile.email, url: `mailto:${profile.email}` },
  ];
  const socialSlot = allSocials.length % 4 === 0 ? "quarter" : "third";
  allSocials.forEach((s, idx) =>
    out.push({
      key: `social-${s.icon}`,
      slot: socialSlot,
      group: "socials",
      href: s.url,
      alt: s.label,
      draw: () => socialTile(s, socialSlot, idx),
    })
  );

  return out;
}

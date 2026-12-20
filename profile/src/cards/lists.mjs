import { readFileSync } from "node:fs";
import { text, label, anim, sq, shapes, deco, fmt } from "../render/svg.mjs";
import { truncate, width, wrap } from "../render/fonts.mjs";
import { GROUP, accentText, CYCLE, PAL, R } from "../render/theme.mjs";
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

export function header(key, title, note, group, href, indexLabel = "") {
  return {
    key: `h-${key}`,
    slot: "full",
    href,
    alt: title,
    header: true,
    draw: (t) => {
      const w = W.full;
      const h = 76;
      const P = R.pad + 12;
      const acc = accentText(group, t);
      let b = anim(sq(P, 22, 6, 32, { r: "pill", fill: GROUP[group].shape }), "grow");
      let x = P + 18;
      if (indexLabel) {
        b += anim(label(x, 43, indexLabel, { fill: acc, size: 12 }), "fade");
        x += width(indexLabel, "mono", 12) + 14;
      }
      b += anim(text(x, 47, title, { f: "display", size: 28, fill: t.text }), "rise");
      if (note) b += anim(text(w - P, 45, note, { f: "mono", size: 11.5, fill: t.faint, anchor: "end" }), "fade");
      return { w, h, body: b, bg: t.surface, stroke: t.stroke, title };
    },
  };
}

// Sleek dark-surface project tile with top accent bar and subtle numeric watermark
function projectTile(p, i, live, t) {
  const w = W.third;
  const h = 216;
  const P = R.pad;
  const color = CYCLE[i % CYCLE.length];
  const num = String(i + 1).padStart(2, "0");

  // Subtle top accent strip inside card padding
  let b = anim(sq(P, P, w - P * 2, 6, { r: "pill", fill: color }), "sweep");

  // Top-left stack tag + top-right watermark number & arrow capsule
  const lang = live?.language || p.stack?.[0] || "Project";
  const stackTag = sq(P, P + 18, width(lang, "mono", 10.5) + 20, 24, {
    r: "pill",
    fill: t.tile,
    stroke: t.stroke,
  });
  b += anim(
    stackTag + text(P + 10, P + 34, lang, { f: "mono", size: 10.5, fill: color }),
    "fade"
  );
  b += anim(text(w - P - 36, P + 36, num, { f: "mono", size: 12, fill: t.faint, anchor: "end" }), "fade");
  b += anim(arrow(w - P - 28, P + 16, { fill: t.tile, color: t.text, s: 28 }), "pop");

  // Title & description
  b += anim(
    text(P, P + 72, truncate(p.name, "display", 21, w - P * 2), { f: "display", size: 21, fill: t.text }),
    "rise"
  );
  wrap(p.description, "regular", 13, w - P * 2 - 4, 2).forEach(
    (l, j) => (b += anim(text(P, P + 98 + j * 19, l, { size: 13, fill: t.muted }), "rise"))
  );

  // Footer metadata
  let mx = P;
  const my = h - P - 2;
  let meta = "";
  if (live?.stars > 0) {
    meta += star(mx, my - 10, PAL.amber);
    meta += text(mx + 15, my, fmt(live.stars), { f: "mono", size: 11, fill: t.text });
    mx += 15 + width(fmt(live.stars), "mono", 11) + 12;
  }
  const secondary = p.stack?.[1];
  if (secondary) {
    meta += text(mx, my, secondary, { f: "mono", size: 10.5, fill: t.faint });
  }
  if (p.url) {
    meta +=
      sq(w - P - 46, my - 13, 46, 18, { r: "pill", fill: color }) +
      label(w - P - 23, my - 0.5, "Live", { fill: PAL.ink, size: 9, anchor: "middle" });
  }
  b += anim(meta, "fade");
  return { w, h, body: b, bg: t.surface, stroke: t.stroke, title: `${p.name}: ${p.description}` };
}

function repoTile(r, i, t) {
  const w = W.third;
  const h = 108;
  const P = R.pad;
  const acc = GROUP.shipped.shape;
  let b = anim(sq(P, P, 8, 8, { r: "pill", fill: acc }), "pop");
  b += anim(label(P + 16, P + 8, fmtDate(r.pushedAt) || "recent", { fill: t.faint, size: 9.5 }), "fade");
  b += anim(arrow(w - P - 24, P - 6, { fill: t.tile, color: t.text, s: 24 }), "pop");
  b += anim(text(P, 64, truncate(r.name, "display", 18, w - P * 2), { f: "display", size: 18, fill: t.text }), "rise");
  const meta =
    [r.language, r.stars > 0 ? `★ ${fmt(r.stars)}` : null].filter(Boolean).join("  ·  ") || "repository";
  b += anim(
    text(P, 88, truncate(meta, "mono", 10.5, w - P * 2), {
      f: "mono",
      size: 10.5,
      fill: accentText("shipped", t),
    }),
    "fade"
  );
  return {
    w,
    h,
    body: b,
    bg: t.surface,
    stroke: t.stroke,
    title: `${r.name}${r.description ? `: ${r.description}` : ""}`,
  };
}

function postTile(p, i, t) {
  const w = W.half;
  const h = 150;
  const P = R.pad + 4;
  const acc = accentText("writing", t);
  let b = anim(label(P, P + 12, fmtDate(p.date?.slice(0, 10)) || "post", { fill: acc, size: 10 }), "rise");
  b += anim(arrow(w - P - 26, P - 4, { fill: t.tile, color: t.text, s: 26 }), "pop");
  wrap(p.title, "display", 19, w - P * 2 - 10, 2).forEach(
    (l, j) => (b += anim(text(P, P + 46 + j * 24, l, { f: "display", size: 19, fill: t.text }), "rise"))
  );
  if (p.description) {
    b += anim(
      text(P, h - P + 2, truncate(p.description, "regular", 12, w - P * 2 - 44), {
        size: 12,
        fill: t.muted,
      }),
      "fade"
    );
  }
  const decor = deco(shapes.dots(w - 92, h - 52, 5, 3, 12, GROUP.writing.shape, 1.8, 0.35), "fade", 0.3);
  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: p.title };
}

function socialTile(s, slot, idx, t) {
  const w = W[slot];
  const h = 72;
  const D = 40;
  const I = (h - D) / 2;
  const d = SOCIAL[s.icon];
  const glyphColor = CYCLE[idx % CYCLE.length];
  let b = anim(
    sq(I, I, D, D, { r: 12, fill: t.tile, stroke: t.stroke }) + (d ? icon(d, I + 8, I + 8, 24, glyphColor) : ""),
    "pop"
  );
  b += anim(text(I + D + 14, h / 2 - 2, s.label, { f: "display", size: 16, fill: t.text }), "rise");
  b += anim(
    text(I + D + 14, h / 2 + 14, truncate(s.handle || host(s.url), "mono", 10, w - I * 2 - D - 18), {
      f: "mono",
      size: 10,
      fill: t.faint,
    }),
    "fade"
  );
  return { w, h, body: b, bg: t.surface, stroke: t.stroke, r: 22, title: s.label };
}

export function morePill(key, str, href, slot = "half", group = "more") {
  return {
    key: `more-${key}`,
    slot,
    href,
    alt: str,
    group: "more",
    draw: (t) => {
      const w = W[slot];
      const h = 56;
      const acc = accentText(group, t);
      const tw = width(str, "semibold", 14);
      const x = (w - tw - 34) / 2;
      let b = anim(text(x, 34, str, { f: "semibold", size: 14, fill: t.text }), "rise");
      b += anim(arrow(x + tw + 10, 16, { fill: acc, color: t.surface, s: 24 }), "pop");
      return { w, h, body: b, bg: t.surface, stroke: t.stroke, r: h / 2, title: str };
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
      draw: (t) => projectTile(p, i, live, t),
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
        draw: (t) => repoTile(r, i, t),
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
        draw: (t) => postTile(p, i, t),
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
      draw: (t) => socialTile(s, socialSlot, idx, t),
    })
  );

  return out;
}

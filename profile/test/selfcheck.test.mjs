import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { sanitizeIcon } from "../src/icons.mjs";
import { renderReadme } from "../src/readme.mjs";
import { loadFonts } from "../src/render/fonts.mjs";
import { resetAnim, rollNumber, sqPath } from "../src/render/svg.mjs";
import { R } from "../src/render/theme.mjs";
import { capCertifications } from "../src/stats/derive.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

test("digit-roll: one 0-9 strip per digit, final value at rest, separators static", async () => {
  await loadFonts();
  resetAnim();
  const out = rollNumber(0, 100, "10,086", { size: 40, fill: "#000" });
  const strips = out.match(/<g class="roll" style="--from:([\d.]+)px/g);
  assert.equal(strips.length, 5, "five digits, comma is not rolled");
  for (const [i, d] of [..."10086"].entries()) {
    const strip = out.split('<g class="roll"')[i + 1].split("</g>")[0];
    assert.equal((strip.match(/<text /g) || []).length, 10);
    assert.match(strip, new RegExp(`y="100"[^>]*>${d}<`));
  }
  assert.match(out, />,</);
  assert.match(out, /clip-path="url\(#dr\d+\)"/);
});

test("certifications: max 2 per issuer, newest first, overflow counted", () => {
  const certs = [
    ...Array.from({ length: 4 }, (_, i) => ({ name: `A${i}`, issuer: "Dicoding", year: "2025" })),
    { name: "B0", issuer: "Other", year: "2024" },
  ];
  const { shown, more } = capCertifications(certs, 2, 8);
  assert.deepEqual(
    shown.map((c) => c.name),
    ["A0", "A1", "B0"]
  );
  assert.equal(more, certs.length - shown.length);
});

test("squircle: concentric radius tokens and a closed continuous path", () => {
  assert.equal(R.tile, R.card - R.pad);
  assert.equal(R.chip, R.tile - R.inset);
  const d = sqPath(0, 0, 100, 60, 16);
  assert.match(d, /^M20 0H80C98.2 0 100 1.8 100 20/);
  assert.ok(d.endsWith("Z"));
  assert.match(sqPath(0, 0, 100, 20, 10), /A10 10/);
});

test("cards never set corner radii by hand (all go through sq()/R tokens)", async () => {
  const dir = path.join(ROOT, "src", "cards");
  for (const f of await readdir(dir)) {
    const src = await readFile(path.join(dir, f), "utf8");
    assert.doesNotMatch(src, /\brx=|\bry=/, `${f} uses a raw rx/ry`);
  }
});

test("icon sanitizer strips images, scripts, external refs and namespaces ids", () => {
  const raw = `<svg width="48" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg"><g transform="translate(0,0)"><svg viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
    <script>alert(1)</script><image href="https://evil.test/x.png"/><a href="https://x"><path d="M0"/></a>
    <defs><linearGradient id="g1"/></defs><rect fill="url(#g1)" onload="x()" style="a" width="9"/></svg></g></svg>`;
  const s = sanitizeIcon(raw, "i-test");
  assert.doesNotMatch(s, /<image|<script|<a\b|https?:|onload|style=|<svg/i);
  assert.match(s, /id="i-test-g1"/);
  assert.match(s, /url\(#i-test-g1\)/);
  assert.equal((s.match(/<g[\s>]/g) || []).length, (s.match(/<\/g>/g) || []).length);
  assert.throws(() => sanitizeIcon('<svg><path d="x" fill="url(http://a)"/></svg>', "n"), /external/);
});

test("generated SVG cards satisfy GitHub safety, size, and structure rules", async () => {
  const dir = path.join(ROOT, "dist", "cards");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".svg"));
  assert.ok(files.length > 0, "Expected generated SVG files");
  for (const f of files) {
    const p = path.join(dir, f);
    const st = await stat(p);
    assert.ok(st.size <= 150 * 1024, `${f} exceeds 150 KB (${st.size} bytes)`);
    const svg = await readFile(p, "utf8");
    assert.match(svg, /^<svg\b/, `${f} must start with <svg`);
    assert.match(svg, /<title>[\s\S]+?<\/title>/, `${f} must have a <title>`);
    assert.doesNotMatch(svg, /<script\b|<foreignObject\b|<image\b/i, `${f} contains unsafe tag`);
    assert.doesNotMatch(svg, /\b(?:href|xlink:href)\s*=\s*["']https?:\/\//i, `${f} has external href`);
  }
});

test("README generator: every tile linked, no emoji, no target=", () => {
  const tiles = [
    { key: "a", slot: "full", href: "https://x.test/?a=1&b=2", alt: "A <b>", themed: true },
    { key: "b", slot: "third", group: "g", href: "https://y.test", alt: "B" },
    { key: "c", slot: "third", group: "g", href: "mailto:me@x.test", alt: "C" },
  ];
  const md = renderReadme(
    { profile: { handle: "me" } },
    tiles,
    "<!-- tiles: a -->\n<div><!-- tiles: g --></div> {{handle}}"
  );
  assert.match(
    md,
    /<a href="https:\/\/x\.test\/\?a=1&amp;b=2"><picture><source media="\(prefers-color-scheme: dark\)" srcset="profile\/dist\/cards\/a-dark\.svg"><img src="profile\/dist\/cards\/a-light\.svg" width="100%" alt="A &lt;b>"><\/picture><\/a>/
  );
  assert.match(md, /<\/a><a href="mailto:/, "no whitespace between inline tiles");
  assert.match(md, /width="33\.33%"/);
  assert.match(md, / me$/);
  assert.throws(() => renderReadme({ profile: { handle: "me" } }, tiles, "<!-- tiles: a -->"), /not placed/);
});

test("generated README.md: all local tiles exist, links everywhere, no emoji, no target=", async () => {
  const md = await readFile(path.join(ROOT, "..", "README.md"), "utf8");
  const files = new Set(await readdir(path.join(ROOT, "dist", "cards")));
  for (const [, f] of md.matchAll(/profile\/dist\/cards\/([^"]+\.svg)/g)) {
    assert.ok(files.has(f), `README references missing ${f}`);
  }
  assert.doesNotMatch(md, /target=|\sstyle=|\sclass=|readme-typing-svg/);
  assert.doesNotMatch(md, /\p{Extended_Pictographic}/u, "README contains an emoji");
  for (const k of ["project-", "social-", "more-certs", "cta-"]) {
    const imgs = [
      ...md.matchAll(
        new RegExp(`(<a href="[^"]+">)?(<picture>[^]*?)?<img src="profile/dist/cards/${k}[^"]*"`, "g")
      ),
    ];
    assert.ok(imgs.length, `no ${k} tiles`);
    for (const m of imgs) assert.ok(m[0].includes("<a href="), `${k} tile not linked`);
  }
});

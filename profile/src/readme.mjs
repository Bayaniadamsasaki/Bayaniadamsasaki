import { readFileSync } from "node:fs";
import { SLOT } from "./cards/kit.mjs";

const TEMPLATE = new URL("../templates/README.md", import.meta.url);
const BASE = "profile/dist/cards";
const attr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const pct = (slot) => `${+((SLOT[slot] / SLOT.full) * 100).toFixed(2)}%`;

export function tileHtml(tile) {
  const w = pct(tile.slot);
  const alt = attr(tile.alt);
  const img = tile.themed
    ? `<picture><source media="(prefers-color-scheme: dark)" srcset="${BASE}/${tile.key}-dark.svg"><img src="${BASE}/${tile.key}-light.svg" width="${w}" alt="${alt}"></picture>`
    : `<img src="${BASE}/${tile.key}.svg" width="${w}" alt="${alt}">`;
  return tile.href ? `<a href="${attr(tile.href)}">${img}</a>` : img;
}

export function renderReadme(ctx, tiles, templateSrc = null) {
  const src = templateSrc ?? readFileSync(TEMPLATE, "utf8");
  const groups = new Map();
  for (const tile of tiles) {
    const g = tile.group || tile.key;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(tile);
  }

  const placed = new Set();
  const out = src
    .replace(/\{\{handle\}\}/g, ctx.profile.handle)
    .replace(/<!--\s*tiles:\s*([a-zA-Z0-9_-]+)\s*-->/g, (_, g) => {
      const list = groups.get(g) || [];
      placed.add(g);
      return list.map(tileHtml).join("");
    });

  for (const g of groups.keys()) {
    if (!placed.has(g)) {
      throw new Error(`Tile group "${g}" is not placed in profile/templates/README.md`);
    }
  }
  return out;
}

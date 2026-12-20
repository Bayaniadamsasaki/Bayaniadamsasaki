import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CACHE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "icons", "skillicons");

export function sanitizeIcon(rawSvg, prefix) {
  let s = String(rawSvg)
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<image[\s\S]*?(\/>|<\/image>)/gi, "")
    .replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, "$1")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, "")
    .replace(/\sstyle\s*=\s*("[^"]*"|'[^']*')/gi, "");

  if (/url\(\s*['"]?https?:/i.test(s) || /(?:xlink:)?href\s*=\s*['"]https?:/i.test(s)) {
    throw new Error("Icon contains external URL reference");
  }

  // Unwrap all outer/nested <svg> tags so only inner vector nodes remain
  s = s.replace(/<\/?svg\b[^>]*>/gi, "").trim();

  const ids = new Set();
  s.replace(/\bid\s*=\s*["']([^"']+)["']/g, (_, id) => {
    ids.add(id);
    return "";
  });

  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const next = `${prefix}-${id}`;
    s = s
      .replace(new RegExp(`\\bid=(["'])${escaped}\\1`, "g"), `id="${next}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, "g"), `url(#${next})`)
      .replace(new RegExp(`(xlink:)?href=(["'])#${escaped}\\2`, "g"), `href="#${next}"`);
  }

  return s;
}

async function fetchOne(id, theme, offline) {
  await mkdir(CACHE_DIR, { recursive: true });
  const file = path.join(CACHE_DIR, `${id}-${theme}.svg`);
  try {
    const cached = await readFile(file, "utf8");
    return sanitizeIcon(cached, `si-${id}-${theme}`);
  } catch {
    if (offline) return null;
  }

  try {
    const res = await fetch(`https://skillicons.dev/icons?i=${encodeURIComponent(id)}&theme=${theme}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const raw = await res.text();
    if (!raw.includes("<svg")) return null;
    await writeFile(file, raw, "utf8");
    return sanitizeIcon(raw, `si-${id}-${theme}`);
  } catch {
    return null;
  }
}

export async function loadStackIcons(profile, { offline = false } = {}) {
  const groups = profile.skillicons || {};
  const allIds = [...new Set(Object.values(groups).flatMap((v) => v.split(",").map((s) => s.trim()).filter(Boolean)))];

  const out = {};
  await Promise.all(
    allIds.map(async (id) => {
      const [light, dark] = await Promise.all([
        fetchOne(id, "light", offline),
        fetchOne(id, "dark", offline),
      ]);
      if (light || dark) {
        out[id] = { light: light || dark, dark: dark || light };
      }
    })
  );
  return out;
}

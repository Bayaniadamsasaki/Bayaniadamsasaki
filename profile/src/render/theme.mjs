// Design tokens: Swiss Studio Dark — Carbon ink, Warm Chalk, Signal Orange, Cobalt, and Cyan.

export const R = { card: 36, pad: 20, tile: 16, inset: 10, chip: 6, cell: 2 };
R.tile = R.card - R.pad;
R.chip = R.tile - R.inset;

export const GUTTER = 8;
export const GUTTER_Y = 8;
export const ROW = 900;

export const PAL = {
  ink: "#0B0B0E",
  paper: "#F4F1EA",
  orange: "#FF521B",
  cobalt: "#2952FF",
  cyan: "#22D3EE",
  amber: "#F59E0B",
  emerald: "#10B981",
  slate: "#1D1D24",
};

export const LOUD = {
  hero: { bg: PAL.ink, fg: PAL.paper, sub: "#B8B5C0", accent: PAL.orange },
  stats: { bg: PAL.cobalt, fg: PAL.paper, sub: "#DBE4FF", accent: PAL.amber },
  activity: { bg: PAL.orange, fg: PAL.ink, sub: "#3F1204", accent: PAL.paper },
  languages: { bg: "#14161F", fg: PAL.paper, sub: "#9CA3AF", accent: PAL.cyan },
  wakatime: { bg: PAL.amber, fg: PAL.ink, sub: "#451A03", accent: PAL.paper },
  history: { bg: "#16141C", fg: PAL.paper, sub: "#A1A1AA", accent: PAL.orange },
  oss: { bg: PAL.cyan, fg: PAL.ink, sub: "#083344", accent: PAL.cobalt },
  footer: { bg: PAL.ink, fg: PAL.paper, sub: "#B8B5C0", accent: PAL.orange },
};

export const THEMES = {
  light: {
    name: "light",
    surface: "#F5F3EE",
    stroke: "#E2DFD7",
    tile: "#FFFFFF",
    text: PAL.ink,
    muted: "#57555F",
    faint: "#878490",
    track: "#E2DFD7",
  },
  dark: {
    name: "dark",
    surface: "#131318",
    stroke: "#262630",
    tile: "#1B1B22",
    text: PAL.paper,
    muted: "#A4A2B0",
    faint: "#716F7E",
    track: "#262632",
  },
};

export const GROUP = {
  experience: { shape: PAL.orange, light: "#C2410C", dark: PAL.orange },
  education: { shape: PAL.cyan, light: "#0E7490", dark: PAL.cyan },
  stack: { shape: PAL.amber, light: "#B45309", dark: PAL.amber },
  projects: { shape: PAL.orange, light: "#C2410C", dark: PAL.orange },
  shipped: { shape: PAL.emerald, light: "#047857", dark: PAL.emerald },
  writing: { shape: PAL.cobalt, light: PAL.cobalt, dark: PAL.cyan },
  connect: { shape: PAL.orange, light: "#C2410C", dark: PAL.orange },
  now: { shape: PAL.emerald, light: "#047857", dark: PAL.emerald },
  more: { shape: PAL.cyan, light: PAL.cobalt, dark: PAL.cyan },
};
export const accentText = (group, t) => GROUP[group][t.name];

export const CYCLE = [PAL.orange, PAL.cobalt, PAL.cyan, PAL.amber, PAL.emerald, "#E11D48"];

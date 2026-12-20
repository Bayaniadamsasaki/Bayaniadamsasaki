// Design tokens: Dark Studio — Carbon ink, Warm Chalk, #CBF363 Lime, Cobalt, and Cyan.

export const R = { card: 36, pad: 20, tile: 16, inset: 10, chip: 6, cell: 2 };
R.tile = R.card - R.pad;
R.chip = R.tile - R.inset;

export const GUTTER = 8;
export const GUTTER_Y = 8;
export const ROW = 900;

export const PAL = {
  ink: "#0B0B0E",
  paper: "#F4F1EA",
  lime: "#CBF363",
  cobalt: "#2952FF",
  cyan: "#22D3EE",
  amber: "#F59E0B",
  emerald: "#10B981",
  slate: "#1D1D24",
};

export const LOUD = {
  hero: { bg: PAL.ink, fg: PAL.paper, sub: "#B8B5C0", accent: PAL.lime },
  stats: { bg: PAL.cobalt, fg: PAL.paper, sub: "#DBE4FF", accent: PAL.lime },
  activity: { bg: PAL.lime, fg: PAL.ink, sub: "#2B3A0B", accent: PAL.cobalt },
  languages: { bg: "#14161F", fg: PAL.paper, sub: "#9CA3AF", accent: PAL.lime },
  wakatime: { bg: PAL.amber, fg: PAL.ink, sub: "#451A03", accent: PAL.paper },
  history: { bg: "#16141C", fg: PAL.paper, sub: "#A1A1AA", accent: PAL.lime },
  footer: { bg: PAL.ink, fg: PAL.paper, sub: "#B8B5C0", accent: PAL.lime },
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
  experience: { shape: PAL.lime, light: "#4D7C0F", dark: PAL.lime },
  education: { shape: PAL.cyan, light: "#0E7490", dark: PAL.cyan },
  stack: { shape: PAL.lime, light: "#4D7C0F", dark: PAL.lime },
  projects: { shape: PAL.lime, light: "#4D7C0F", dark: PAL.lime },
  shipped: { shape: PAL.emerald, light: "#047857", dark: PAL.emerald },
  writing: { shape: PAL.cobalt, light: PAL.cobalt, dark: PAL.cyan },
  connect: { shape: PAL.lime, light: "#4D7C0F", dark: PAL.lime },
  now: { shape: PAL.lime, light: "#4D7C0F", dark: PAL.lime },
  more: { shape: PAL.cyan, light: PAL.cobalt, dark: PAL.cyan },
};
export const accentText = (group, t) => GROUP[group][t.name];

export const CYCLE = [PAL.lime, PAL.cyan, PAL.cobalt, PAL.emerald, PAL.amber, "#FB7185"];

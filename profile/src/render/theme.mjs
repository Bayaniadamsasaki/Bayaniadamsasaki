// Design tokens: Full Apple Music Replay x Spotify Wrapped colorful cards on GitHub Dark Mode.

export const R = { card: 36, pad: 20, tile: 16, inset: 10, chip: 6, cell: 2 };
R.tile = R.card - R.pad;
R.chip = R.tile - R.inset;

export const GUTTER = 8;
export const GUTTER_Y = 8;
export const ROW = 900;

export const PAL = {
  ink: "#0B0B0E",
  paper: "#F6F5FA",
  lime: "#CBF363",
  cobalt: "#2952FF",
  violet: "#6D28D9",
  indigo: "#3730A3",
  deepIndigo: "#1E1B4B",
  cyan: "#22D3EE",
  sky: "#38BDF8",
  teal: "#2DD4BF",
  mint: "#6EE7B7",
  coral: "#FB7185",
  tangerine: "#FF6B3D",
  amber: "#FBBF24",
  lavender: "#C4B5FD",
  pink: "#F472B6",
  rose: "#F9A8D4",
  emerald: "#10B981",
  slate: "#2A275C",
};

export const LOUD = {
  hero: { bg: PAL.deepIndigo, fg: PAL.paper, sub: "#DDD6FE", accent: PAL.lime },
  stats: { bg: PAL.cobalt, fg: PAL.paper, sub: "#DBE4FF", accent: PAL.lime },
  activity: { bg: PAL.lime, fg: PAL.ink, sub: "#2B3A0B", accent: PAL.cobalt },
  languages: { bg: PAL.violet, fg: PAL.paper, sub: "#EDE9FE", accent: PAL.lime },
  wakatime: { bg: PAL.amber, fg: PAL.ink, sub: "#451A03", accent: PAL.paper },
  history: { bg: PAL.teal, fg: PAL.ink, sub: "#083344", accent: PAL.cobalt },
  experience: { bg: PAL.tangerine, fg: PAL.ink, sub: "#3D1304", accent: PAL.ink },
  education: { bg: PAL.sky, fg: PAL.ink, sub: "#082F49", accent: PAL.cobalt },
  stack: { bg: PAL.indigo, fg: PAL.paper, sub: "#C7D2FE", accent: PAL.lime },
  footer: { bg: PAL.deepIndigo, fg: PAL.paper, sub: "#DDD6FE", accent: PAL.lime },
};

// Wrapped card themes for item grids (bg, foreground text, muted subtext, inner tile fill/opacity, accent)
export const WRAPPED_CARDS = [
  { bg: PAL.lime, fg: PAL.ink, sub: "#2B3A0B", tile: PAL.ink, tileOp: 0.09, band: PAL.ink, bandFg: PAL.lime, accent: PAL.cobalt },
  { bg: PAL.cobalt, fg: PAL.paper, sub: "#DBE4FF", tile: PAL.paper, tileOp: 0.14, band: PAL.ink, bandFg: PAL.lime, accent: PAL.lime },
  { bg: PAL.teal, fg: PAL.ink, sub: "#083344", tile: PAL.ink, tileOp: 0.09, band: PAL.ink, bandFg: PAL.teal, accent: PAL.cobalt },
  { bg: PAL.coral, fg: PAL.ink, sub: "#4C0519", tile: PAL.ink, tileOp: 0.09, band: PAL.ink, bandFg: PAL.coral, accent: PAL.ink },
  { bg: PAL.violet, fg: PAL.paper, sub: "#EDE9FE", tile: PAL.paper, tileOp: 0.14, band: PAL.ink, bandFg: PAL.lime, accent: PAL.lime },
  { bg: PAL.amber, fg: PAL.ink, sub: "#451A03", tile: PAL.ink, tileOp: 0.09, band: PAL.ink, bandFg: PAL.amber, accent: PAL.cobalt },
];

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
    surface: "#1E1B4B",
    stroke: "#3730A3",
    tile: "#2E296E",
    text: PAL.paper,
    muted: "#DDD6FE",
    faint: "#A5B4FC",
    track: "#312E81",
  },
};

export const GROUP = {
  experience: { shape: PAL.tangerine, light: "#C2410C", dark: PAL.tangerine },
  education: { shape: PAL.sky, light: "#0284C7", dark: PAL.sky },
  stack: { shape: PAL.lime, light: "#4D7C0F", dark: PAL.lime },
  projects: { shape: PAL.lavender, light: PAL.violet, dark: PAL.lavender },
  shipped: { shape: PAL.mint, light: "#047857", dark: PAL.mint },
  writing: { shape: PAL.coral, light: "#BE123C", dark: PAL.coral },
  connect: { shape: PAL.rose, light: "#BE185D", dark: PAL.rose },
  more: { shape: PAL.lime, light: PAL.cobalt, dark: PAL.lime },
};
export const accentText = (group, t) => GROUP[group][t.name];

export const CYCLE = [PAL.lime, PAL.cobalt, PAL.teal, PAL.coral, PAL.violet, PAL.amber];

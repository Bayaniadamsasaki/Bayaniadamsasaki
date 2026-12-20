import { tiles as activity } from "./activity.mjs";
import { tiles as education } from "./education.mjs";
import { tiles as experience } from "./experience.mjs";
import { tiles as footer } from "./footer.mjs";
import { tiles as hero } from "./hero.mjs";
import { tiles as history } from "./history.mjs";
import { tiles as languages } from "./languages.mjs";
import { tiles as lists } from "./lists.mjs";
import { tiles as now } from "./now.mjs";
import { tiles as oss } from "./oss.mjs";
import { tiles as stack } from "./stack.mjs";
import { tiles as stats } from "./stats.mjs";

export function allTiles(ctx) {
  return [
    ...hero(ctx),
    ...stats(ctx),
    ...activity(ctx),
    ...languages(ctx),
    ...history(ctx),
    ...oss(ctx),
    ...now(ctx),
    ...experience(ctx),
    ...education(ctx),
    ...lists(ctx),
    ...stack(ctx),
    ...footer(ctx),
  ];
}

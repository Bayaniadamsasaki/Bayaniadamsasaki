import { fetchWithRetry, graphql } from "./client.mjs";
import {
  CONTRIB_RECENT,
  CONTRIB_TOTAL,
  CONTRIB_YEAR,
  OSS_PRS,
  REPO_META,
  REPOS_PAGE,
  USER_META,
} from "./queries.mjs";

const iso = (d) => d.toISOString();

function parseContributionsHtml(html) {
  const tips = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g)) {
    const id = m[1];
    const txt = m[2].trim();
    const numMatch = txt.match(/^(\d[\d,]*)\s+contribution/i);
    tips.set(id, numMatch ? Number(numMatch[1].replace(/,/g, "")) : 0);
  }

  const days = [];
  for (const m of html.matchAll(/<td\b([^>]*)data-date="(\d{4}-\d{2}-\d{2})"([^>]*)>/g)) {
    const attrs = `${m[1]} ${m[3]}`;
    const date = m[2];
    const idMatch = attrs.match(/\bid="([^"]+)"/);
    const levelMatch = attrs.match(/\bdata-level="(\d)"/);
    let count = idMatch && tips.has(idMatch[1]) ? tips.get(idMatch[1]) : 0;
    if (!tips.size && levelMatch) {
      const lvl = Number(levelMatch[1]);
      count = [0, 1, 3, 6, 10][lvl] || 0;
    }
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    days.push({ date, contributionCount: count, weekday });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+(?:the\s+last\s+year|\d{4})/i);
  const total = totalMatch
    ? Number(totalMatch[1].replace(/,/g, ""))
    : days.reduce((a, d) => a + d.contributionCount, 0);

  return { total, days };
}

async function fetchPublicJson(url) {
  const res = await fetchWithRetry(url, {
    headers: { "User-Agent": "profile-cards", Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function collectPublicFallback(profile) {
  const login = profile.handle;
  const [user, repoNodes] = await Promise.all([
    fetchPublicJson(`https://api.github.com/users/${login}`),
    fetchPublicJson(`https://api.github.com/users/${login}/repos?type=owner&per_page=100`),
  ]);

  const createdAt = new Date(user.created_at);
  const now = new Date();
  const auto = profile.projects_auto;
  const featured = new Set((profile.projects || []).map((p) => p.repo?.split("/")[1]).filter(Boolean));
  const excluded = new Set(auto?.exclude || []);

  const publicOwn = repoNodes.filter((r) => !r.fork);
  const repos = {
    total: user.public_repos ?? repoNodes.length,
    public: repoNodes.length,
    private: 0,
    stars: repoNodes.reduce((a, r) => a + (r.stargazers_count || 0), 0),
    forks: repoNodes.reduce((a, r) => a + (r.forks_count || 0), 0),
    publicLanguages: publicOwn
      .filter((r) => !excluded.has(r.name) && r.language)
      .map((r) => ({
        weight: Math.max(1, r.size || 1),
        edges: [{ size: Math.max(1, r.size || 1), node: { name: r.language } }],
      })),
  };

  const recentRepos = auto?.enabled
    ? publicOwn
        .filter((r) => !featured.has(r.name) && !excluded.has(r.name))
        .sort((a, b) => String(b.pushed_at).localeCompare(String(a.pushed_at)))
        .slice(0, auto.limit || 6)
        .map((r) => ({
          name: r.name,
          url: r.html_url,
          description: r.description || null,
          language: r.language || null,
          stars: r.stargazers_count || 0,
          pushedAt: r.pushed_at?.slice(0, 10) || null,
        }))
    : [];

  const latest = publicOwn
    .filter((r) => !excluded.has(r.name))
    .sort((a, b) => String(b.pushed_at).localeCompare(String(a.pushed_at)))[0];
  const latestRepo = latest
    ? {
        name: latest.name,
        url: latest.html_url,
        description: latest.description || null,
        pushedAt: latest.pushed_at?.slice(0, 10),
      }
    : null;

  const projects = {};
  for (const p of profile.projects || []) {
    if (!p.repo) continue;
    const match = repoNodes.find((r) => `${login}/${r.name}`.toLowerCase() === p.repo.toLowerCase());
    if (match) {
      projects[p.repo] = {
        stars: match.stargazers_count || 0,
        forks: match.forks_count || 0,
        language: match.language || null,
        pushedAt: match.pushed_at,
      };
    }
  }

  // Recent 365 days & yearly totals from public contributions calendar
  let recentDays = [];
  let recentTotal = 0;
  try {
    const res = await fetchWithRetry(`https://github.com/users/${login}/contributions`, {
      headers: { "User-Agent": "profile-cards" },
    });
    if (res.ok) {
      const parsed = parseContributionsHtml(await res.text());
      recentDays = parsed.days;
      recentTotal = parsed.total;
    }
  } catch {
    // non-fatal
  }

  const yearly = [];
  for (let y = createdAt.getUTCFullYear(); y <= now.getUTCFullYear(); y++) {
    try {
      const res = await fetchWithRetry(
        `https://github.com/users/${login}/contributions?from=${y}-01-01&to=${y}-12-31`,
        { headers: { "User-Agent": "profile-cards" } }
      );
      if (res.ok) {
        const parsed = parseContributionsHtml(await res.text());
        yearly.push({ year: y, count: parsed.total });
      }
    } catch {
      // non-fatal
    }
  }

  const allTimeContribs =
    yearly.reduce((a, y) => a + y.count, 0) || recentTotal;

  // Estimate commits/PRs if only public calendar is available
  let prsOpened = 0;
  try {
    const searchRes = await fetchPublicJson(
      `https://api.github.com/search/issues?q=${encodeURIComponent(`is:pr author:${login} is:public`)}&per_page=1`
    );
    prsOpened = searchRes.total_count || 0;
  } catch {
    prsOpened = 0;
  }

  return {
    login,
    yearly,
    oss: null,
    wakatime: null,
    latestRepo,
    createdAt: user.created_at,
    followers: user.followers || 0,
    following: user.following || 0,
    allTime: {
      contributions: allTimeContribs,
      commits: Math.max(0, allTimeContribs - prsOpened),
      prs: prsOpened,
      issues: 0,
      reviews: 0,
      restricted: 0,
    },
    recent: {
      contributions: recentTotal,
      commits: recentTotal,
      prs: 0,
      issues: 0,
      reviews: 0,
      restricted: 0,
      days: recentDays,
      languageWeights: [],
    },
    repos,
    recentRepos,
    projects,
    posts: [],
  };
}

export async function collectYearly(login, createdAt, now) {
  const out = [];
  for (let y = createdAt.getUTCFullYear(); y <= now.getUTCFullYear(); y++) {
    const from = new Date(Math.max(Date.UTC(y, 0, 1), createdAt.getTime()));
    const to = new Date(Math.min(Date.UTC(y, 11, 31, 23, 59, 59), now.getTime()));
    const cc = (await graphql(CONTRIB_TOTAL, { login, from: iso(from), to: iso(to) })).user
      .contributionsCollection;
    out.push({ year: y, count: cc.contributionCalendar.totalContributions });
  }
  return out;
}

export async function collectOss(login) {
  const q = `is:pr author:${login} -user:${login} is:public`;
  let cursor = null;
  let opened = 0;
  let merged = 0;
  const repos = new Map();
  for (let page = 0; page < 10; page++) {
    const s = (await graphql(OSS_PRS, { q, cursor })).search;
    for (const n of s.nodes) {
      if (!n?.repository || n.repository.isPrivate) continue;
      opened++;
      if (n.merged) merged++;
      const k = n.repository.nameWithOwner;
      const r = repos.get(k) || {
        name: k,
        url: n.repository.url,
        owner: n.repository.owner.login,
        prs: 0,
        merged: 0,
      };
      r.prs++;
      if (n.merged) r.merged++;
      repos.set(k, r);
    }
    if (!s.pageInfo.hasNextPage) break;
    cursor = s.pageInfo.endCursor;
  }
  const top = [...repos.values()].sort((a, b) => b.prs - a.prs || a.name.localeCompare(b.name));
  const orgs = [...new Set(top.map((r) => r.owner))];
  return { opened, merged, repoCount: repos.size, top: top.slice(0, 8), orgs: orgs.slice(0, 6) };
}

export async function collectWakatime(user) {
  const res = await fetchWithRetry(`https://wakatime.com/api/v1/users/@${user}/stats/all_time`, {
    headers: { "User-Agent": "profile-cards" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const d = (await res.json()).data;
  if (!d?.total_seconds) throw new Error("no data");
  const top = (arr, n) =>
    (arr || []).slice(0, n).map((x) => ({
      name: x.name,
      pct: Math.round(x.percent),
      hours: Math.round(x.total_seconds / 3600),
    }));
  return {
    hours: Math.round(d.total_seconds / 3600),
    dailyAvg: d.human_readable_daily_average || null,
    since: d.human_readable_range || null,
    languages: top(d.languages, 4),
    editors: top(d.editors, 3),
    os: top(d.operating_systems, 3),
  };
}

async function nonFatal(what, fn) {
  try {
    return await fn();
  } catch (err) {
    console.error(`${what} failed (non-fatal): ${err.message}`);
    return null;
  }
}

export async function collect(profile) {
  if (!(process.env.GH_TOKEN || process.env.GITHUB_TOKEN)) {
    return collectPublicFallback(profile);
  }

  const login = profile.handle;
  const meta = (await graphql(USER_META, { login })).user;
  const createdAt = new Date(meta.createdAt);
  const now = new Date();

  const allTime = {
    contributions: 0,
    commits: 0,
    prs: 0,
    issues: 0,
    reviews: 0,
    restricted: 0,
  };
  let recentCC = null;
  for (let from = new Date(createdAt); from < now; ) {
    const to = new Date(Math.min(from.getTime() + 365 * 86400000, now.getTime()));
    const isLast = to.getTime() >= now.getTime();
    const q = isLast ? CONTRIB_RECENT : CONTRIB_YEAR;
    const f = isLast ? new Date(now.getTime() - 365 * 86400000) : from;
    const cc = (await graphql(q, { login, from: iso(f), to: iso(to) })).user.contributionsCollection;
    if (isLast) {
      recentCC = cc;
      const overlapDays = cc.contributionCalendar.weeks
        .flatMap((w) => w.contributionDays)
        .filter((d) => new Date(`${d.date}T00:00:00Z`) < from);
      allTime.contributions -= overlapDays.reduce((a, d) => a + d.contributionCount, 0);
    }
    allTime.contributions += cc.contributionCalendar.totalContributions;
    allTime.commits += cc.totalCommitContributions;
    allTime.prs += cc.totalPullRequestContributions;
    allTime.issues += cc.totalIssueContributions;
    allTime.reviews += cc.totalPullRequestReviewContributions;
    allTime.restricted += cc.restrictedContributionsCount;
    from = to;
  }
  allTime.commits += allTime.restricted;

  let cursor = null;
  let repoNodes = [];
  let repoTotal = 0;
  do {
    const page = (await graphql(REPOS_PAGE, { login, cursor })).user.repositories;
    repoTotal = page.totalCount;
    repoNodes = repoNodes.concat(page.nodes);
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);

  const publicRepos = repoNodes.filter((r) => !r.isPrivate);
  const repos = {
    total: repoTotal,
    public: publicRepos.length,
    private: repoTotal - publicRepos.length,
    stars: publicRepos.reduce((a, r) => a + r.stargazerCount, 0),
    forks: publicRepos.reduce((a, r) => a + r.forkCount, 0),
    publicLanguages: publicRepos
      .filter((r) => !r.isFork)
      .map((r) => ({ weight: 1, edges: r.languages.edges })),
  };

  let recentRepos = [];
  const auto = profile.projects_auto;
  if (auto?.enabled) {
    const featured = new Set(
      (profile.projects || []).map((p) => p.repo?.split("/")[1]).filter(Boolean)
    );
    const excluded = new Set(auto.exclude || []);
    recentRepos = publicRepos
      .filter((r) => !r.isFork && !featured.has(r.name) && !excluded.has(r.name))
      .sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)))
      .slice(0, auto.limit || 6)
      .map((r) => ({
        name: r.name,
        url: r.url,
        description: r.description || null,
        language: r.primaryLanguage?.name || null,
        stars: r.stargazerCount,
        pushedAt: r.pushedAt?.slice(0, 10) || null,
      }));
  }

  const latest = publicRepos
    .filter((r) => !r.isFork && !(auto?.exclude || []).includes(r.name))
    .sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)))[0];
  const latestRepo = latest
    ? {
        name: latest.name,
        url: latest.url,
        description: latest.description || null,
        pushedAt: latest.pushedAt?.slice(0, 10),
      }
    : null;

  const cal = recentCC.contributionCalendar;
  const recent = {
    contributions: cal.totalContributions,
    commits: recentCC.totalCommitContributions + recentCC.restrictedContributionsCount,
    prs: recentCC.totalPullRequestContributions,
    issues: recentCC.totalIssueContributions,
    reviews: recentCC.totalPullRequestReviewContributions,
    restricted: recentCC.restrictedContributionsCount,
    days: cal.weeks.flatMap((w) => w.contributionDays),
    languageWeights: (recentCC.commitContributionsByRepository || []).map((r) => ({
      weight: r.contributions.totalCount,
      edges: r.repository.languages.edges,
    })),
  };

  const projects = {};
  for (const p of profile.projects || []) {
    if (!p.repo) continue;
    const [owner, name] = p.repo.split("/");
    try {
      const r = (await graphql(REPO_META, { owner, name })).repository;
      if (r) {
        projects[p.repo] = {
          stars: r.stargazerCount,
          forks: r.forkCount,
          language: r.primaryLanguage?.name || null,
          pushedAt: r.pushedAt,
        };
      }
    } catch (err) {
      console.error(`repo meta failed for ${p.repo}: ${err.message}`);
    }
  }

  const yearly = await nonFatal("yearly totals", () => collectYearly(login, createdAt, now));
  const oss = await nonFatal("open source PRs", () => collectOss(login));
  const wakatime = profile.wakatime?.user
    ? await nonFatal("wakatime", () => collectWakatime(profile.wakatime.user))
    : null;

  return {
    login,
    yearly,
    oss,
    wakatime,
    latestRepo,
    createdAt: meta.createdAt,
    followers: meta.followers.totalCount,
    following: meta.following.totalCount,
    allTime,
    recent,
    repos,
    recentRepos,
    projects,
    posts: [],
  };
}

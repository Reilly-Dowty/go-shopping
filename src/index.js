// go-shopping: research GitHub for the best open-source tool for a task.
//
// Pipeline: search -> filter -> score -> rank.
// No API key needed for basic use (GitHub search API allows 10 req/min unauthenticated).

const API = "https://api.github.com/search/repositories";

/**
 * Search GitHub for repositories matching a task description.
 * @param {string} task - e.g. "raycasting engine for a game"
 * @param {object} opts - { limit, minStars, language, token }
 * @returns {Promise<Array>} scored candidates, best first
 */
export async function shop(task, opts = {}) {
  const { limit = 10, minStars = 0, language = "", token = "" } = opts;

  const q = [task, language ? `language:${language}` : "", `stars:>=${minStars}`]
    .filter(Boolean)
    .join(" ");

  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "go-shopping/0.1",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=${limit}`, { headers });
  if (!res.ok) throw new Error(`GitHub search failed: ${res.status} ${res.statusText}`);
  const data = await res.json();

  return (data.items || []).map(score).sort((a, b) => b.score - a.score);
}

/** Score a repo 0-100 for "should an agent use this tool". */
function score(repo) {
  const stars = Math.min(repo.stargazers_count, 100000);
  const starScore = Math.log10(stars + 1) / 5 * 40; // up to 40 pts

  const pushed = new Date(repo.pushed_at);
  const daysOld = (Date.now() - pushed.getTime()) / 86400000;
  const recencyScore = daysOld < 30 ? 30 : daysOld < 180 ? 25 : daysOld < 365 ? 15 : 5; // up to 30 pts

  const licenseScore = repo.license && isPermissive(repo.license.spdx_id) ? 20 : repo.license ? 10 : 0; // up to 20 pts

  const openIssues = repo.open_issues_count;
  const issueScore = openIssues < 100 ? 10 : openIssues < 500 ? 5 : 0; // up to 10 pts

  return {
    repo: repo.full_name,
    url: repo.html_url,
    description: repo.description,
    stars,
    license: repo.license?.spdx_id || null,
    lastPush: repo.pushed_at,
    language: repo.language,
    score: Math.round(starScore + recencyScore + licenseScore + issueScore),
  };
}

const PERMISSIVE = new Set(["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "Unlicense", "0BSD", "MPL-2.0"]);
function isPermissive(id) {
  return PERMISSIVE.has(id);
}

/** Format candidates as markdown table for agent consumption. */
export function toMarkdown(candidates) {
  const rows = candidates.map(c =>
    `| ${c.repo} | ${c.stars} | ${c.license ?? "—"} | ${c.lastPush?.slice(0, 10) ?? "—"} | ${c.score} | ${c.description?.slice(0, 60) ?? ""} |`
  );
  return ["| Repo | Stars | License | Last push | Score | Description |", "|---|---|---|---|---|---|", ...rows].join("\n");
}
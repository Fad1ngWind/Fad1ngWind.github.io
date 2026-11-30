import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ABOUT_PATH = path.join(SITE_ROOT, "about", "index.html");
const DEFAULT_USER = "Fad1ngWind";

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatDate(date, withYear = true) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "Asia/Shanghai",
  }).format(date);
}

function formatIsoDate(date) {
  return new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Shanghai",
  }).format(date);
}

export function buildActivitySection(repos, username = DEFAULT_USER, now = new Date()) {
  const publicRepos = repos.filter((repo) => !repo.fork && !repo.private);
  const stars = publicRepos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);

  const languageCounts = new Map();
  for (const repo of publicRepos) {
    if (!repo.language) continue;
    languageCounts.set(repo.language, (languageCounts.get(repo.language) || 0) + 1);
  }
  const sortedLangs = [...languageCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const topLangs = sortedLangs.slice(0, 3);
  if (sortedLangs.length > 3) {
    const otherCount = sortedLangs.slice(3).reduce((sum, [, count]) => sum + count, 0);
    topLangs[2] = ["Other", topLangs[2][1] + otherCount];
  }

  const pushTimestamps = publicRepos
    .map((repo) => repo.pushed_at)
    .filter(Boolean)
    .map((ts) => new Date(ts))
    .filter((d) => !Number.isNaN(d.getTime()))
    .sort((a, b) => b.getTime() - a.getTime());
  const latestPush = pushTimestamps[0] || now;

  const barSpans = topLangs
    .map(([, count], idx) => `<span class="lang-${idx + 1}" style="flex: ${count}"></span>`)
    .join("");
  const langItems = topLangs
    .map(([lang, count], idx) => `          <li class="lang-${idx + 1}">${escapeHtml(lang)} · ${count}</li>`)
    .join("\n");

  return `<section class="readme-section" aria-labelledby="activity-title">
      <h2 id="activity-title">Telemetry &amp; Activity</h2>
      <div class="activity">
        <div class="activity-head">
          <a href="https://github.com/${escapeHtml(username)}">github://${escapeHtml(username)}</a>
          <span>Public snapshot · <time datetime="${formatIsoDate(now)}">${formatDate(now, true)}</time></span>
        </div>
        <dl>
          <div class="activity-metric"><dt>Public repositories</dt><dd>${publicRepos.length}</dd></div>
          <div class="activity-metric"><dt>Repository stars</dt><dd>${stars}</dd></div>
          <div class="activity-metric"><dt>Primary languages</dt><dd>${sortedLangs.length}</dd></div>
          <div class="activity-metric"><dt>Latest public push</dt><dd><time datetime="${formatIsoDate(latestPush)}">${formatDate(latestPush, false)}</time></dd></div>
        </dl>
        <div class="activity-bar" aria-hidden="true">${barSpans}</div>
        <ul class="activity-languages" aria-label="Repositories by primary language">
${langItems}
        </ul>
        <div class="activity-links">
          <a href="https://github.com/${escapeHtml(username)}">Latest activity on GitHub <span aria-hidden="true">↗</span></a>
          <a href="https://github.com/${escapeHtml(username)}?tab=repositories">All public repositories <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const userIndex = args.indexOf("--username");
  const username = userIndex !== -1 && args[userIndex + 1] ? args[userIndex + 1] : DEFAULT_USER;

  const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&type=owner`, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "fadingwind-site-maintenance",
    },
  });
  if (!response.ok) {
    throw new Error(`GitHub API 请求失败：HTTP ${response.status}`);
  }
  const repos = await response.json();
  const nextSection = buildActivitySection(repos, username);
  const original = await fs.readFile(ABOUT_PATH, "utf8");
  const sectionPattern = /<section class="readme-section" aria-labelledby="activity-title">[\s\S]*?<\/section>/;
  if (!sectionPattern.test(original)) {
    throw new Error("未在 about/index.html 中找到 Telemetry & Activity 区块。");
  }
  const updated = original.replace(sectionPattern, nextSection);

  if (dryRun) {
    console.log(nextSection);
  } else {
    await fs.writeFile(ABOUT_PATH, updated, "utf8");
    console.log(`已刷新 GitHub 活跃度快照：${ABOUT_PATH}`);
  }
}

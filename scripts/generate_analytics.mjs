import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__dirname, "..", "assets");
fs.mkdirSync(ASSETS_DIR, { recursive: true });

const USERNAME = "Saivi-9";
const SANS = `'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif`;
const MONO = `'Cascadia Code', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
  } catch (err) {
    throw new Error("Missing GITHUB_TOKEN and failed to read token from `gh auth token`.");
  }
}

async function fetchStats(token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          totalRepositoryContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
          totalCount
          nodes {
            name
            stargazerCount
            languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "Saivi-9-Profile-Analytics",
    },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub GraphQL error ${res.status}: ${body.slice(0, 300)}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
  }
  return json.data.user;
}

function formatShortDate(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

function computeMetrics(user) {
  const cc = user.contributionsCollection;
  const weeks = cc.contributionCalendar.weeks;
  const days = weeks.flatMap((w) => w.contributionDays);

  let longestStreak = 0;
  let running = 0;
  let activeDays = 0;
  let bestDay = { date: days[0]?.date ?? "", contributionCount: 0 };

  for (const d of days) {
    if (d.contributionCount > 0) {
      activeDays += 1;
      running += 1;
      if (running > longestStreak) longestStreak = running;
      if (d.contributionCount > bestDay.contributionCount) bestDay = d;
    } else {
      running = 0;
    }
  }

  // Current streak (allow today to be 0 if yesterday was active)
  let currentStreak = 0;
  const rev = [...days].reverse();
  const startIdx = rev[0]?.contributionCount === 0 ? 1 : 0;
  for (let i = startIdx; i < rev.length; i += 1) {
    if (rev[i].contributionCount > 0) currentStreak += 1;
    else break;
  }

  // Last 20 weeks velocity
  const last20Weeks = weeks.slice(-20).map((w) => ({
    startDate: w.contributionDays[0]?.date ?? "",
    total: w.contributionDays.reduce((acc, d) => acc + d.contributionCount, 0),
  }));
  const peakWeek = last20Weeks.reduce((best, w) => (w.total > best.total ? w : best), last20Weeks[0] ?? { startDate: "", total: 0 });

  // Last 14 weeks heatmap matrix
  const heatmapWeeks = weeks.slice(-14).map((w) => w.contributionDays);

  // Public repo languages
  const langMap = new Map();
  for (const repo of user.repositories.nodes) {
    for (const edge of repo.languages.edges) {
      const name = edge.node.name;
      const cur = langMap.get(name) ?? { name, size: 0, color: edge.node.color || "#64748B" };
      cur.size += edge.size;
      langMap.set(name, cur);
    }
  }
  const totalBytes = [...langMap.values()].reduce((acc, l) => acc + l.size, 0) || 1;
  const topLangs = [...langMap.values()]
    .sort((a, b) => b.size - a.size)
    .slice(0, 6)
    .map((l) => ({ ...l, pct: (l.size * 100) / totalBytes }));

  const updatedUtc = new Date().toISOString().slice(0, 10);

  return {
    totalContributions: cc.contributionCalendar.totalContributions,
    totalCommits: cc.totalCommitContributions,
    totalPRs: cc.totalPullRequestContributions,
    publicRepos: user.repositories.totalCount,
    activeDays,
    longestStreak,
    currentStreak,
    bestDay,
    last20Weeks,
    peakWeek,
    heatmapWeeks,
    topLangs,
    updatedUtc,
  };
}

function buildSmoothPath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const mx = (p0.x + p1.x) / 2;
    d += ` C ${mx.toFixed(1)} ${p0.y.toFixed(1)}, ${mx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function renderDashboard(m, mode) {
  const isDark = mode === "dark";
  const bgA = isDark ? "#060A14" : "#FFFFFF";
  const bgB = isDark ? "#0D1117" : "#F8FAFC";
  const card = isDark ? "#0F172A" : "#FFFFFF";
  const cardAlt = isDark ? "#111827" : "#F8FAFC";
  const border = isDark ? "#1E293B" : "#CBD5E1";
  const borderSub = isDark ? "#1E293B" : "#E2E8F0";
  const text = isDark ? "#F8FAFC" : "#0A1628";
  const textSub = isDark ? "#CBD5E1" : "#334155";
  const muted = isDark ? "#94A3B8" : "#475569";
  const dim = isDark ? "#64748B" : "#64748B";
  const cyan = isDark ? "#12E6F8" : "#0284C7";
  const violet = isDark ? "#A855F7" : "#7C3AED";
  const emerald = isDark ? "#10B981" : "#059669";
  const amber = isDark ? "#F59E0B" : "#D97706";
  const track = isDark ? "#172033" : "#E2E8F0";
  const heatColors = isDark
    ? ["#161F30", "#0E4A66", "#0284C7", "#0EA5E9", "#12E6F8"]
    : ["#E2E8F0", "#BAE6FD", "#38BDF8", "#0284C7", "#0369A1"];

  const kpis = [
    { label: "CONTRIBUTIONS (12M)", value: m.totalContributions.toLocaleString("en-US"), color: cyan },
    { label: "COMMITS", value: m.totalCommits.toLocaleString("en-US"), color: violet },
    { label: "PULL REQUESTS", value: m.totalPRs.toLocaleString("en-US"), color: emerald },
    { label: "PUBLIC REPOS", value: m.publicRepos.toLocaleString("en-US"), color: amber },
  ];

  const kpiSvg = kpis
    .map((k, i) => {
      const x = 24 + i * 176;
      return `<g>
        <rect x="${x}" y="58" width="162" height="72" rx="10" fill="${card}" stroke="${border}" stroke-width="1.1"/>
        <rect x="${x + 14}" y="58" width="38" height="3" rx="1.5" fill="${k.color}"/>
        <text x="${x + 14}" y="82" class="mono" font-size="9.2" font-weight="600" letter-spacing="0.4" fill="${muted}">${esc(k.label)}</text>
        <text x="${x + 14}" y="114" class="sans" font-size="27" font-weight="800" letter-spacing="-0.8" fill="${text}">${esc(k.value)}</text>
      </g>`;
    })
    .join("");

  // 20-week velocity chart
  const chartX = 48;
  const chartY = 192;
  const chartW = 640;
  const chartH = 112;
  const maxVal = Math.max(10, m.peakWeek.total);
  const yCeiling = Math.ceil(maxVal / 50) * 50 || maxVal;
  const points = m.last20Weeks.map((w, idx) => ({
    x: chartX + (idx / Math.max(1, m.last20Weeks.length - 1)) * chartW,
    y: chartY + chartH - (w.total / yCeiling) * chartH,
    total: w.total,
    date: w.startDate,
  }));
  const linePath = buildSmoothPath(points);
  const areaPath = `${linePath} L ${(chartX + chartW).toFixed(1)} ${(chartY + chartH).toFixed(1)} L ${chartX.toFixed(1)} ${(chartY + chartH).toFixed(1)} Z`;
  const peakIdx = m.last20Weeks.findIndex((w) => w.total === m.peakWeek.total);
  const peakPt = points[peakIdx] ?? points[points.length - 1];
  const gridTicks = [0, 0.5, 1];
  const gridSvg = gridTicks
    .map((frac) => {
      const y = chartY + chartH - frac * chartH;
      const val = Math.round(frac * yCeiling);
      return `<line x1="${chartX}" y1="${y.toFixed(1)}" x2="${chartX + chartW}" y2="${y.toFixed(1)}" stroke="${borderSub}" stroke-width="0.9" stroke-dasharray="${frac === 0 ? "none" : "4 4"}"/>
      <text x="${chartX - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="mono" font-size="8.8" fill="${dim}">${val}</text>`;
    })
    .join("");

  const startLbl = m.last20Weeks[0]?.startDate ? formatShortDate(m.last20Weeks[0].startDate) : "";
  const midLbl = m.last20Weeks[10]?.startDate ? formatShortDate(m.last20Weeks[10].startDate) : "";
  const endLbl = m.last20Weeks[m.last20Weeks.length - 1]?.startDate
    ? formatShortDate(m.last20Weeks[m.last20Weeks.length - 1].startDate)
    : "";

  // Top languages segmented bar & rows
  const barX = 752;
  const barY = 92;
  const barW = 406;
  const topSum = m.topLangs.reduce((acc, l) => acc + l.pct, 0) || 1;
  let segX = barX;
  const segSvg = m.topLangs
    .map((l, idx) => {
      const w = idx === m.topLangs.length - 1 ? barX + barW - segX : Math.max(4, (l.pct / topSum) * barW);
      const s = `<rect x="${segX.toFixed(1)}" y="${barY}" width="${Math.max(1, w - 1.5).toFixed(1)}" height="9" fill="${esc(l.color)}"/>`;
      segX += w;
      return s;
    })
    .join("");

  const langRowsSvg = m.topLangs
    .map((l, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const rx = 752 + col * 208;
      const ry = 122 + row * 28;
      const fillW = Math.max(4, (Math.min(100, l.pct) / 100) * 62);
      return `<g>
        <circle cx="${rx + 4}" cy="${ry}" r="4" fill="${esc(l.color)}"/>
        <text x="${rx + 14}" y="${ry + 3.5}" class="sans" font-size="11.2" font-weight="600" fill="${textSub}">${esc(l.name)}</text>
        <rect x="${rx + 100}" y="${ry - 3}" width="62" height="6" rx="3" fill="${track}"/>
        <rect x="${rx + 100}" y="${ry - 3}" width="${fillW.toFixed(1)}" height="6" rx="3" fill="${esc(l.color)}"/>
        <text x="${rx + 196}" y="${ry + 3.5}" text-anchor="end" class="mono" font-size="9.8" font-weight="600" fill="${muted}">${l.pct.toFixed(1)}%</text>
      </g>`;
    })
    .join("");

  // Heatmap (14 weeks x 7 days)
  const cellSize = 11.5;
  const cellGap = 3.2;
  const hmX = 958;
  const hmY = 236;
  const maxDayCount = Math.max(1, ...m.heatmapWeeks.flatMap((w) => w.map((d) => d.contributionCount)));
  const hmSvg = m.heatmapWeeks
    .map((week, wi) =>
      week
        .map((day, di) => {
          const cnt = day.contributionCount;
          let level = 0;
          if (cnt > 0) {
            const ratio = cnt / maxDayCount;
            if (ratio >= 0.72) level = 4;
            else if (ratio >= 0.44) level = 3;
            else if (ratio >= 0.2) level = 2;
            else level = 1;
          }
          const x = hmX + wi * (cellSize + cellGap);
          const y = hmY + di * (cellSize + cellGap);
          return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cellSize}" height="${cellSize}" rx="2.6" fill="${heatColors[level]}"/>`;
        })
        .join("")
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 364" width="1200" height="364" role="img" aria-label="GitHub Analytics Dashboard for @${USERNAME}">
  <defs>
    <linearGradient id="an-bg-${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgA}"/>
      <stop offset="100%" stop-color="${bgB}"/>
    </linearGradient>
    <linearGradient id="an-rail-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${cyan}"/>
      <stop offset="50%" stop-color="${violet}"/>
      <stop offset="100%" stop-color="${emerald}"/>
    </linearGradient>
    <linearGradient id="an-area-${mode}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${cyan}" stop-opacity="${isDark ? "0.34" : "0.22"}"/>
      <stop offset="100%" stop-color="${cyan}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="an-stroke-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${violet}"/>
      <stop offset="55%" stop-color="${cyan}"/>
      <stop offset="100%" stop-color="${emerald}"/>
    </linearGradient>
    <clipPath id="an-outer-${mode}">
      <rect x="1" y="1" width="1198" height="362" rx="16"/>
    </clipPath>
    <clipPath id="an-seg-${mode}">
      <rect x="${barX}" y="${barY}" width="${barW}" height="9" rx="4.5"/>
    </clipPath>
    <style>
      .sans { font-family: ${SANS}; }
      .mono { font-family: ${MONO}; }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
      @keyframes draw { from { stroke-dashoffset: 1000; } to { stroke-dashoffset: 0; } }
      .live-dot { animation: pulse 2.2s ease-in-out infinite; }
      .spark-anim { stroke-dasharray: 1000; stroke-dashoffset: 0; animation: draw 2.2s ease-out 1; }
    </style>
  </defs>

  <g clip-path="url(#an-outer-${mode})">
    <rect x="0" y="0" width="1200" height="364" fill="url(#an-bg-${mode})"/>
    <rect x="0" y="0" width="1200" height="3.5" fill="url(#an-rail-${mode})"/>

    <!-- Top header bar -->
    <text x="24" y="34" class="mono" font-size="11.5" font-weight="700" letter-spacing="1.1" fill="${textSub}">GITHUB TELEMETRY  ·  <tspan fill="${cyan}">@${USERNAME.toUpperCase()}</tspan></text>
    <circle cx="964" cy="30" r="3.8" fill="${emerald}" class="live-dot"/>
    <text x="1176" y="34" text-anchor="end" class="mono" font-size="10" font-weight="600" letter-spacing="0.6" fill="${muted}">LIVE · UPDATED ${esc(m.updatedUtc)} UTC</text>
    <line x1="24" y1="46" x2="1176" y2="46" stroke="${borderSub}" stroke-width="1"/>

    <!-- Left KPI tiles -->
    ${kpiSvg}

    <!-- Left bottom: 20-Week Contribution Velocity Chart -->
    <g>
      <rect x="24" y="144" width="690" height="198" rx="12" fill="${card}" stroke="${border}" stroke-width="1.1"/>
      <text x="42" y="168" class="sans" font-size="13.5" font-weight="700" fill="${text}">20-Week Contribution Velocity</text>
      <rect x="572" y="154" width="124" height="22" rx="11" fill="${cardAlt}" stroke="${border}" stroke-width="0.9"/>
      <text x="634" y="168.5" text-anchor="middle" class="mono" font-size="9.5" font-weight="700" fill="${cyan}">Peak: ${m.peakWeek.total}/wk</text>

      ${gridSvg}
      <path d="${areaPath}" fill="url(#an-area-${mode})"/>
      <path d="${linePath}" fill="none" stroke="url(#an-stroke-${mode})" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="spark-anim"/>
      <circle cx="${peakPt.x.toFixed(1)}" cy="${peakPt.y.toFixed(1)}" r="4.8" fill="${card}" stroke="${cyan}" stroke-width="2.4"/>

      <!-- X-axis labels -->
      <text x="${chartX}" y="325" class="mono" font-size="9.2" fill="${dim}">${esc(startLbl)}</text>
      <text x="${(chartX + chartW / 2).toFixed(1)}" y="325" text-anchor="middle" class="mono" font-size="9.2" fill="${dim}">${esc(midLbl)}</text>
      <text x="${chartX + chartW}" y="325" text-anchor="end" class="mono" font-size="9.2" fill="${dim}">${esc(endLbl)}</text>
    </g>

    <!-- Right top: Top Languages (Public Repos) -->
    <g>
      <rect x="734" y="58" width="442" height="154" rx="12" fill="${card}" stroke="${border}" stroke-width="1.1"/>
      <text x="752" y="80" class="sans" font-size="13.5" font-weight="700" fill="${text}">Top Languages</text>
      <text x="1158" y="80" text-anchor="end" class="mono" font-size="9.2" font-weight="600" fill="${dim}">PUBLIC REPOS</text>

      <rect x="${barX}" y="${barY}" width="${barW}" height="9" rx="4.5" fill="${track}"/>
      <g clip-path="url(#an-seg-${mode})">${segSvg}</g>

      ${langRowsSvg}
      <text x="752" y="199" class="mono" font-size="8.9" fill="${dim}">Private R&amp;D also spans C# / Unity 6, HLSL &amp; C++20.</text>
    </g>

    <!-- Right bottom: Contribution Rhythm & Heatmap -->
    <g>
      <rect x="734" y="222" width="442" height="120" rx="12" fill="${card}" stroke="${border}" stroke-width="1.1"/>
      <text x="752" y="242" class="sans" font-size="12.8" font-weight="700" fill="${text}">Activity Rhythm</text>

      <text x="752" y="268" class="mono" font-size="9.2" fill="${muted}">Longest Streak</text>
      <text x="938" y="268" text-anchor="end" class="mono" font-size="11.5" font-weight="700" fill="${cyan}">${m.longestStreak} days</text>

      <text x="752" y="294" class="mono" font-size="9.2" fill="${muted}">Active Days (12m)</text>
      <text x="938" y="294" text-anchor="end" class="mono" font-size="11.5" font-weight="700" fill="${emerald}">${m.activeDays} days</text>

      <text x="752" y="320" class="mono" font-size="9.2" fill="${muted}">Best Day</text>
      <text x="938" y="320" text-anchor="end" class="mono" font-size="11" font-weight="700" fill="${violet}">${m.bestDay.contributionCount} (${esc(formatShortDate(m.bestDay.date))})</text>

      ${hmSvg}
    </g>
  </g>

  <rect x="1" y="1" width="1198" height="362" rx="16" fill="none" stroke="${border}" stroke-width="1.4"/>
</svg>`;
}

const token = getToken();
const user = await fetchStats(token);
const metrics = computeMetrics(user);

fs.writeFileSync(path.join(ASSETS_DIR, "analytics-dark.svg"), renderDashboard(metrics, "dark") + "\n", "utf8");
fs.writeFileSync(path.join(ASSETS_DIR, "analytics-light.svg"), renderDashboard(metrics, "light") + "\n", "utf8");

console.log(
  `Analytics updated (${metrics.updatedUtc}): ${metrics.totalContributions} contribs, ${metrics.totalCommits} commits, ${metrics.totalPRs} PRs, ${metrics.publicRepos} public repos, streak ${metrics.longestStreak}d, peak ${metrics.peakWeek.total}/wk.`
);

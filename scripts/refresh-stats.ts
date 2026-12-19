const PERSONAL_LOGIN = "ethanokamura";
const WORK_LOGIN = "ethaninfluur";
const ORG = "influur-corp";
const OUT_FILE = "stats-cache.json";

type Repo = { full_name: string };
type Commit = { commit: { author: { date: string } } };

const personalToken = process.env.GITHUB_TOKEN_PERSONAL;
const workToken = process.env.GITHUB_TOKEN_WORK;
if (!personalToken || !workToken) {
  console.error("Set GITHUB_TOKEN_PERSONAL and GITHUB_TOKEN_WORK in .env first.");
  process.exit(1);
}

async function gh<T>(token: string, path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${path}`);
  return (await res.json()) as T;
}

async function listAll<T>(token: string, path: string): Promise<T[]> {
  const out: T[] = [];
  let page = 1;
  for (;;) {
    const sep = path.includes("?") ? "&" : "?";
    const batch = await gh<T[]>(token, `${path}${sep}per_page=100&page=${page}`);
    out.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return out;
}

async function commitMonths(token: string, repo: string, author: string): Promise<string[]> {
  const months: string[] = [];
  let page = 1;
  for (;;) {
    const batch = await gh<Commit[]>(
      token,
      `/repos/${repo}/commits?per_page=100&author=${encodeURIComponent(author)}&page=${page}`,
    );
    for (const commit of batch) months.push(commit.commit.author.date.slice(0, 7));
    if (batch.length < 100) break;
    page += 1;
  }
  return months;
}

const personalRepos = await listAll<Repo>(personalToken, "/user/repos");
const workRepos = await listAll<Repo>(workToken, `/orgs/${ORG}/repos`);

const months: string[] = [];
for (const repo of personalRepos) months.push(...(await commitMonths(personalToken, repo.full_name, PERSONAL_LOGIN)));

let workTouched = 0;
for (const repo of workRepos) {
  const repoMonths = await commitMonths(workToken, repo.full_name, WORK_LOGIN);
  if (repoMonths.length > 0) workTouched += 1;
  months.push(...repoMonths);
}

const cutoff = new Date();
cutoff.setMonth(cutoff.getMonth() - 12);
const cutoffMonth = cutoff.toISOString().slice(0, 7);

const byMonth = new Map<string, number>();
for (const month of months) byMonth.set(month, (byMonth.get(month) ?? 0) + 1);

const stats = {
  generatedAt: new Date().toISOString(),
  repos: personalRepos.length + workTouched,
  commits: months.length,
  last12: months.filter((month) => month >= cutoffMonth).length,
  busiest: Math.max(0, ...byMonth.values()),
};

await Bun.write(OUT_FILE, JSON.stringify(stats, null, 2) + "\n");
console.log(`${OUT_FILE}: ${JSON.stringify(stats)}`);
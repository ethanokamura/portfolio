const PERSONAL_LOGIN = "ethanokamura";
const WORK_LOGIN = "ethaninfluur";
const ORG = "influur-corp";
const CACHE_TTL_SECONDS = 60 * 60;
const REPO_CONCURRENCY = 5;

type Env = {
  GITHUB_TOKEN_PERSONAL: string;
  GITHUB_TOKEN_WORK: string;
};

type Repo = { full_name: string };
type Commit = { commit: { author: { date: string } } };

declare const caches: {
  default: {
    match(request: Request): Promise<Response | undefined>;
    put(request: Request, response: Response): Promise<void>;
  };
};

async function gh<T>(token: string, path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "ethanokamura-portfolio-stats",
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

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += limit) {
    out.push(...(await Promise.all(items.slice(i, i + limit).map(fn))));
  }
  return out;
}

async function collectStats(env: Env) {
  const personalRepos = await listAll<Repo>(env.GITHUB_TOKEN_PERSONAL, "/user/repos");
  const workRepos = await listAll<Repo>(env.GITHUB_TOKEN_WORK, `/orgs/${ORG}/repos`);

  const personalMonths = await mapLimit(personalRepos, REPO_CONCURRENCY, (repo) =>
    commitMonths(env.GITHUB_TOKEN_PERSONAL, repo.full_name, PERSONAL_LOGIN),
  );
  const workMonths = await mapLimit(workRepos, REPO_CONCURRENCY, (repo) =>
    commitMonths(env.GITHUB_TOKEN_WORK, repo.full_name, WORK_LOGIN),
  );

  const months: string[] = [];
  let workTouched = 0;
  for (const repoMonths of personalMonths) months.push(...repoMonths);
  for (const repoMonths of workMonths) {
    if (repoMonths.length > 0) workTouched += 1;
    months.push(...repoMonths);
  }

  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 12);
  const cutoffMonth = cutoff.toISOString().slice(0, 7);

  const byMonth = new Map<string, number>();
  for (const month of months) byMonth.set(month, (byMonth.get(month) ?? 0) + 1);

  return {
    generatedAt: new Date().toISOString(),
    repos: personalRepos.length + workTouched,
    commits: months.length,
    last12: months.filter((month) => month >= cutoffMonth).length,
    busiest: Math.max(0, ...byMonth.values()),
  };
}

export async function onRequest(context: { request: Request; env: Env }): Promise<Response> {
  const cached = await caches.default.match(context.request);
  if (cached) return cached;

  let body: string;
  try {
    body = JSON.stringify(await collectStats(context.env));
  } catch (err) {
    console.error(
      "stats collect failed:",
      err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    );
    return new Response(JSON.stringify({ error: "stats unavailable" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }

  const response = new Response(body, {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": `max-age=${CACHE_TTL_SECONDS}`,
    },
  });
  await caches.default.put(context.request, response.clone());
  return response;
}
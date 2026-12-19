import index from "./index.html";

const statsFile = Bun.file("stats-cache.json");
const STALE_AFTER = 24 * 60 * 60 * 1000;
let lastRefreshSpawn = 0;

function spawnRefresh() {
  const now = Date.now();
  if (now - lastRefreshSpawn < 60_000) return;
  lastRefreshSpawn = now;
  Bun.spawn(["bun", "scripts/refresh-stats.ts"], { stdout: "ignore", stderr: "ignore" });
}

async function statsResponse(): Promise<Response> {
  if (await statsFile.exists()) {
    const { mtimeMs } = await statsFile.stat();
    if (Date.now() - mtimeMs > STALE_AFTER) spawnRefresh();
    return new Response(statsFile);
  }
  spawnRefresh();
  return new Response(JSON.stringify({ error: "stats unavailable" }), {
    status: 503,
    headers: { "Content-Type": "application/json" },
  });
}

Bun.serve({
  port: Number(process.env.PORT) || 3000,
  routes: { "/": index },
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (path === "/api/stats") return statsResponse();
    if (path.split("/").some((part) => part.startsWith("."))) {
      return new Response("Not found", { status: 404 });
    }
    const file = Bun.file("." + path);
    if (await file.exists()) return new Response(file);
    return new Response("Not found", { status: 404 });
  },
  development: { hmr: true, console: true },
});
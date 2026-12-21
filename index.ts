import index from "./index.html";

Bun.serve({
  port: Number(process.env.PORT) || 3000,
  routes: { "/": index },
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (path.split("/").some((part) => part.startsWith("."))) {
      return new Response("Not found", { status: 404 });
    }
    const file = Bun.file("." + path);
    if (await file.exists()) return new Response(file);
    return new Response("Not found", { status: 404 });
  },
  development: { hmr: true, console: true },
});
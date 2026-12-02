import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { access, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("./dist/public/", import.meta.url)));
const index = path.join(root, "index.html");
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
};

export function createProductionServer() {
  return createServer(async (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    } catch {
      res.writeHead(400).end("Bad request");
      return;
    }
    // Preserve the approved storefront's image URLs without depending on the
    // development-only canvas service. Both URLs use the same deployed files.
    if (pathname.startsWith("/__mockup/images/")) {
      pathname = pathname.slice("/__mockup".length);
    }
    if (pathname.split("/").some((part) => part.startsWith(".")) || pathname.includes("\0")) {
      res.writeHead(404).end("Not found");
      return;
    }
    let filename = path.resolve(root, `.${pathname}`);
    if (filename !== root && !filename.startsWith(root + path.sep)) {
      res.writeHead(404).end("Not found");
      return;
    }
    try {
      const info = await stat(filename);
      if (info.isDirectory()) filename = path.join(filename, "index.html");
      await access(filename);
    } catch {
      // SPA document routes fall back to the homepage. Missing assets/API paths
      // must remain real 404s instead of receiving HTML as JavaScript or images.
      if (path.extname(pathname) || /^\/(?:api|assets|images|__mockup)(?:\/|$)/.test(pathname)) {
        res.writeHead(404).end("Not found");
        return;
      }
      filename = index;
    }
    try {
      const info = await stat(filename);
      if (!info.isFile()) throw new Error("Not a file");
      res.writeHead(200, {
        "Content-Type": mimeTypes[path.extname(filename)] || "application/octet-stream",
        "Content-Length": info.size,
        "Cache-Control": filename === index ? "no-cache" : pathname.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      });
      if (req.method === "HEAD") res.end();
      else createReadStream(filename).on("error", () => res.destroy()).pipe(res);
    } catch {
      res.writeHead(500).end("Production build is unavailable");
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }
  await access(index); // Fail at startup rather than silently serving a missing build.
  const server = createProductionServer();
  server.listen(port, "0.0.0.0", () => {
    process.stdout.write(`LUNA production server listening on 0.0.0.0:${port}\n`);
  });
  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.on(signal, () => server.close(() => process.exit(0)));
  }
}

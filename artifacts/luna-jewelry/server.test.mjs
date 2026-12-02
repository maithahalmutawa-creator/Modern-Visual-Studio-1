import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { once } from "node:events";
import { createProductionServer } from "./server.mjs";

let server;
let origin;
before(async () => {
  server = createProductionServer();
  server.listen(0, "0.0.0.0");
  await once(server, "listening");
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise((resolve) => server.close(resolve)));

test("root and SPA routes return the built React document", async () => {
  const expected = await readFile(new URL("./dist/public/index.html", import.meta.url), "utf8");
  for (const route of ["/", "/shop", "/collections/rings", "/about"]) {
    const response = await fetch(`${origin}${route}`);
    assert.equal(response.status, 200, route);
    assert.match(response.headers.get("content-type"), /text\/html/);
    assert.equal(await response.text(), expected);
  }
  assert.match(expected, /<title>LUNA Jewelry<\/title>/);
  assert.doesNotMatch(expected, /\/src\/main\.tsx|@vite\/client/);
});

test("all built JavaScript, CSS, and jewelry images are served with correct types", async () => {
  const assets = await readdir(new URL("./dist/public/assets/", import.meta.url));
  assert.ok(assets.some((name) => name.endsWith(".js")));
  assert.ok(assets.some((name) => name.endsWith(".css")));
  for (const name of assets) {
    const response = await fetch(`${origin}/assets/${name}`);
    assert.equal(response.status, 200, name);
    const body = new Uint8Array(await response.arrayBuffer());
    assert.ok(body.length > 0);
    if (name.endsWith(".js")) assert.match(response.headers.get("content-type"), /javascript/);
    if (name.endsWith(".css")) assert.match(response.headers.get("content-type"), /text\/css/);
  }
  const images = await readdir(new URL("./dist/public/images/", import.meta.url));
  assert.equal(images.length, 5);
  for (const name of images) {
    const expected = await readFile(new URL(`./dist/public/images/${name}`, import.meta.url));
    for (const prefix of ["/images/", "/__mockup/images/"]) {
      const response = await fetch(`${origin}${prefix}${name}`);
      assert.equal(response.status, 200, prefix + name);
      assert.match(response.headers.get("content-type"), /image\/png/);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), expected);
    }
  }
});

test("missing assets, API requests, hidden files, and non-GET methods do not get SPA HTML", async () => {
  for (const route of ["/images/missing.png", "/assets/missing.js", "/api/not-a-route", "/.env", "/images/.hidden"]) {
    const response = await fetch(`${origin}${route}`);
    assert.equal(response.status, 404, route);
    assert.doesNotMatch(await response.text(), /<!doctype html>/i);
  }
  const response = await fetch(origin, { method: "POST" });
  assert.equal(response.status, 405);
  const head = await fetch(origin, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
});

test("published component remains identical to the approved canvas component", async () => {
  const original = await readFile(new URL("../mockup-sandbox/src/components/mockups/luna-storefront/Storefront.tsx", import.meta.url), "utf8");
  const production = await readFile(new URL("./src/Storefront.tsx", import.meta.url), "utf8");
  assert.equal(production, original);
  const originalStyles = await readFile(new URL("../mockup-sandbox/src/components/mockups/luna-storefront/_group.css", import.meta.url), "utf8");
  const productionStyles = await readFile(new URL("./src/_group.css", import.meta.url), "utf8");
  assert.equal(productionStyles, originalStyles);
});

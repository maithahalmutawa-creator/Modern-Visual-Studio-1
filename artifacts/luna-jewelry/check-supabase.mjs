// Read-only catalog/permission checks. Configuration is read from Replit Secrets
// and deliberately never included in test output.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const url = process.env.VITE_SUPABASE_URL?.trim();
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
assert.ok(url && key, "Supabase Secrets must be configured");
assert.equal(new URL(url).protocol, "https:");
assert.ok(
  key.startsWith("sb_publishable_") ||
  JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role === "anon",
  "Only a publishable or anon key is supported",
);
const headers = { apikey: key, "Content-Type": "application/json" };
const response = await fetch(`${url}/rest/v1/products?select=id,name,category,price,image,description,note&order=id`, { headers });
assert.equal(response.status, 200, "Public product reads must succeed");
const products = await response.json();
const original = await readFile(new URL("../mockup-sandbox/src/components/mockups/luna-storefront/Storefront.tsx", import.meta.url), "utf8");
const source = original.match(/const products: Product\[\] = (\[[\s\S]*?\n\]);/);
assert.ok(source, "The original canvas catalog must be available for comparison");
const expected = JSON.parse(JSON.stringify(vm.runInNewContext(source[1])));
assert.deepEqual(products, expected, "The live catalog must preserve all original products");
console.log("PASS: live catalog matches all 8 original products exactly.");

// The sentinel does not exist: this never changes or deletes a real product,
// even if permissions have accidentally become too broad.
assert.ok(products.every((product) => product.id !== -2147483648));
for (const method of ["PATCH", "DELETE"]) {
  const result = await fetch(`${url}/rest/v1/products?id=eq.-2147483648`, {
    method, headers,
    ...(method === "PATCH" ? { body: JSON.stringify({ note: "Read-only permission probe" }) } : {}),
  });
  assert.ok([401, 403].includes(result.status), `Anonymous ${method} must be denied`);
  console.log(`PASS: public ${method} access is blocked.`);
}
const auth = await fetch(`${url}/auth/v1/settings`, { headers });
assert.equal(auth.status, 200, "Supabase Auth must be reachable");
const settings = await auth.json();
assert.equal(settings.external?.email, true, "Email login must be enabled");
assert.notEqual(settings.disable_signup, true, "Registration must be enabled");
console.log(`PASS: email registration/login enabled; email confirmation ${settings.mailer_autoconfirm ? "not required" : "required"}.`);

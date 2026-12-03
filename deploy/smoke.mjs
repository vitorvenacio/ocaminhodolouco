import assert from "node:assert/strict";

const origin = process.argv[2] ?? "http://127.0.0.1:18080";
const paths = ["/", "/arcanos", "/arcano-pessoal", "/arcano-anual",
  "/arcano-de-sombra", "/jornada", "/grimorio", "/api/", "/api/health", "/health",
  ...Array.from({ length: 22 }, (_, i) => "/arcanos/" + i)];
for (const path of paths) {
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(10000) });
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff", path);
  assert.equal(response.headers.get("x-frame-options"), "DENY", path);
  assert.equal(response.headers.get("referrer-policy"), "no-referrer", path);
  assert.ok(response.headers.get("content-security-policy")?.includes("frame-ancestors 'none'"), path);
  assert.equal(response.headers.get("x-powered-by"), null, path);
  if (path.startsWith("/arcanos/")) {
    assert.ok((await response.text()).includes("arcana-section-6"), path);
  }
}
for (const path of ["/api/openapi/v1.json", "/api/openapi", "/api/private",
  "/arcanos/22", "/arcanos/-1", "/arcanos/abc"]) {
  assert.equal((await fetch(origin + path)).status, 404, path);
}
const image = await fetch(origin + "/_next/image?url=%2Fimages%2Fmascote-louco.png&w=256&q=75");
assert.equal(image.status, 200, "original mascot optimization");
assert.ok(image.headers.get("content-type")?.startsWith("image/"));
console.log("PASS: 33 routes, 22 complete arcana, headers, 6 blocked/invalid paths, original mascot image.");

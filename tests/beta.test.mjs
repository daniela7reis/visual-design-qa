import test from "node:test";
import assert from "node:assert/strict";
import { gate, reserve, deadline } from "../poc/beta.mjs";
const ctx = { geo: { country: { code: "BR" } }, ip: "192.0.2.7" };
const req = new Request("https://visual-design-qa.netlify.app/");
process.env.GEMINI_API_KEY = "test".repeat(8);
test("Brasília, geolocalização e chave", () => {
  assert.equal(deadline, Date.parse("2026-12-21T03:00:00Z"));
  assert.equal(gate(req, ctx, deadline - 1), 200);
  assert.equal(gate(req, ctx, deadline), 410);
  assert.equal(gate(req, {}, deadline - 1), 403);
  assert.equal(
    gate(req, { ...ctx, geo: { country: { code: "GB" } } }, deadline - 1),
    403,
  );
  process.env.GEMINI_API_KEY = "placeholder";
  assert.equal(gate(req, ctx, deadline - 1), 503);
  process.env.GEMINI_API_KEY = "test".repeat(8);
});
function memory() {
  let row;
  return {
    getWithMetadata: async () => structuredClone(row),
    setJSON: async (k, data, opts) => {
      if (row ? opts.onlyIfMatch !== row.etag : !opts.onlyIfNew)
        return { modified: false };
      row = { data, etag: String(data.total) };
      return { modified: true };
    },
  };
}
test("Cinco avaliações, cinco lotes e virada do dia", async () => {
  const store = memory(),
    call = (run, now = deadline - 86400001) =>
      reserve(ctx, { visitor: "A", run }, now, store);
  for (let i = 0; i < 5; i++) assert.equal(await call("a"), null);
  assert.equal(await call("a"), "batch");
  for (let i = 1; i < 5; i++) assert.equal(await call(i), null);
  assert.equal(await call("extra"), "visitor");
  assert.equal(await call("extra", deadline - 86400000), null);
});
test("Limite global, rede e concorrência", async () => {
  const store = memory(),
    call = (i, ip) =>
      reserve(
        { ...ctx, ip },
        { visitor: String(i), run: String(i) },
        deadline - 1,
        store,
      );
  for (let i = 0; i < 15; i++) assert.equal(await call(i, "ip"), null);
  assert.equal(await call(16, "ip"), "network");
  for (let i = 15; i < 99; i++) assert.equal(await call(i, String(i)), null);
  assert.deepEqual(
    (await Promise.all([call(99, "x"), call(100, "y")])).sort(),
    ["global", null],
  );
});

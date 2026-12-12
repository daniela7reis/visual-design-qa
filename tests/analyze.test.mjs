import test from "node:test";
import assert from "node:assert/strict";
import { processRequest } from "../poc/analyze.mjs";

const realNow = Date.now;
test.before(() => (Date.now = () => Date.parse("2026-12-19T00:00:00Z")));
test.after(() => (Date.now = realNow));
const origin = "https://deploy-preview-2--visual-design-qa.netlify.app";
const image =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
function send(fields = {}, url = origin) {
  return processRequest(
    new Request(url + "/.netlify/functions/analyze", {
      method: "POST",
      headers: { origin: url, "content-type": "application/json" },
      body: JSON.stringify({
        images: [image],
        consent: true,
        adultProfessional: true,
        visitor: "a".repeat(36),
        run: "b".repeat(36),
        ...fields,
      }),
    }),
    { geo: { country: { code: "BR" } }, ip: "127.0.0.1" },
    async () => null,
  );
}
test("Acesso, consentimento e limites", async () => {
  delete process.env.GEMINI_API_KEY;
  assert.equal((await send()).status, 503);
  process.env.GEMINI_API_KEY = "test".repeat(8);
  assert.equal((await send({}, "https://unrelated.example")).status, 403);
  assert.equal((await send({ consent: false })).status, 400);
  assert.equal((await send({ images: ["invalid"] })).status, 400);
  assert.equal((await send({ images: ["x".repeat(3200001)] })).status, 413);
});
test("Encaminha somente o recorte e valida o retorno", async (t) => {
  process.env.GEMINI_API_KEY = "test".repeat(8);
  const api = t.mock.method(globalThis, "fetch", async (_, init) => {
    assert.equal(JSON.stringify(init.body).includes("privado"), false);
    assert.equal(
      JSON.parse(init.body).contents[0].parts[2].inlineData.data,
      image,
    );
    return Response.json({
      candidates: [
        {
          finishReason: "STOP",
          content: {
            parts: [
              {
                text: '[{"id":0,"sugestao":"Ajuste o botão.","componente":"Botão","prioridade":"Baixa"}]',
              },
            ],
          },
        },
      ],
    });
  });
  assert.deepEqual(await (await send({ note: "privado" })).json(), {
    results: [
      {
        suggestion: "Ajuste o botão.",
        component: "Botão",
        priority: "Baixa",
      },
    ],
  });
  api.mock.mockImplementation(async () => Response.json({}));
  assert.equal((await send()).status, 502);
  api.mock.mockImplementation(async () => new Response(null, { status: 429 }));
  assert.equal((await send()).status, 429);
  api.mock.mockImplementation(async () => {
    throw new DOMException("", "TimeoutError");
  });
  assert.equal((await send()).status, 504);
});

test("Lotes respeitam limites, ordem e IDs únicos", async (t) => {
  process.env.GEMINI_API_KEY = "test".repeat(8);
  assert.equal((await send({ images: [] })).status, 400);
  assert.equal((await send({ images: Array(5).fill(image) })).status, 400);
  const row = (id) => ({
    id,
    componente: "Item " + id,
    prioridade: "Alta",
    sugestao: "Ajustar",
  });
  let rows = [row(1), row(0)];
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      candidates: [
        {
          finishReason: "STOP",
          content: { parts: [{ text: JSON.stringify(rows) }] },
        },
      ],
    }),
  );
  const batch = () => send({ images: [image, image] });
  assert.deepEqual(
    (await (await batch()).json()).results.map((r) => r.component),
    ["Item 0", "Item 1"],
  );
  rows = [row(0), row(0)];
  assert.equal((await batch()).status, 502);
});

test("Usa medições conhecidas sem encaminhar notas livres", async (t) => {
  process.env.GEMINI_API_KEY = "test".repeat(8);
  let sent;
  t.mock.method(globalThis, "fetch", async (_, init) => {
    sent = JSON.parse(init.body).contents[0].parts[1].text;
    return Response.json({}, { status: 429 });
  });
  await send({
    hints: [
      {
        text: "Cor · Transição frequente de #6853D9 em A para #0D9185 em B. privado",
        corners: "menos",
      },
    ],
  });
  assert.match(sent, /#6853D9.*#0D9185.*menos arredondado/);
  assert.doesNotMatch(sent, /privado/);
  await send({ hints: [{ text: "nota privada" }] });
  assert.equal(sent, "Recorte id 0. ");
});

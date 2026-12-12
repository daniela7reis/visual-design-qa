import test from "node:test";
import assert from "node:assert/strict";
import analyze from "../poc/analyze.mjs";

const origin = "https://deploy-preview-2--visual-design-qa.netlify.app";
const image =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
function send(fields = {}, url = origin) {
  return analyze(
    new Request(url + "/.netlify/functions/analyze", {
      method: "POST",
      headers: { origin: url, "content-type": "application/json" },
      body: JSON.stringify({ image, consent: true, ...fields }),
    }),
  );
}
test("Acesso, consentimento e limites", async () => {
  delete process.env.GEMINI_API_KEY;
  assert.equal((await send()).status, 503);
  process.env.GEMINI_API_KEY = "test";
  assert.equal(
    (await send({}, "https://visual-design-qa.netlify.app")).status,
    403,
  );
  assert.equal((await send({ consent: false })).status, 400);
  assert.equal((await send({ image: "invalid" })).status, 400);
  assert.equal((await send({ image: "x".repeat(900001) })).status, 413);
});
test("Encaminha somente o recorte e valida o retorno", async (t) => {
  process.env.GEMINI_API_KEY = "test";
  const api = t.mock.method(globalThis, "fetch", async (_, init) => {
    assert.equal(JSON.stringify(init.body).includes("privado"), false);
    assert.equal(
      JSON.parse(init.body).contents[0].parts[1].inlineData.data,
      image,
    );
    return Response.json({
      candidates: [
        {
          finishReason: "STOP",
          content: {
            parts: [
              {
                text: '{"sugestao":"Ajuste o botão.","componente":"Botão","prioridade":"Baixa"}',
              },
            ],
          },
        },
      ],
    });
  });
  assert.deepEqual(await (await send({ note: "privado" })).json(), {
    suggestion: "Ajuste o botão.",
    component: "Botão",
    priority: "Baixa",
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

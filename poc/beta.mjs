import { createHmac } from "node:crypto";
import { getStore } from "@netlify/blobs";

export const deadline = Date.parse("2026-12-21T00:00:00-03:00");
export function gate(req, context, now = Date.now()) {
  const host = new URL(req.url).origin;
  if (
    ![
      "https://visual-design-qa.netlify.app",
      "https://deploy-preview-2--visual-design-qa.netlify.app",
    ].includes(host)
  )
    return 403;
  if (now >= deadline) return 410;
  if (context?.geo?.country?.code !== "BR" || !context.ip) return 403;
  const key = process.env.GEMINI_API_KEY?.trim();
  return key && key !== "DISABLED" ? 200 : 503;
}
// One daily atomic ledger. No screenshots, prompts, IPs or browser IDs are persisted.
export async function reserve(
  context,
  body,
  now = Date.now(),
  store = getStore({ name: "qa-beta-202612", consistency: "strong" }),
) {
  const day = new Date(now - 3 * 3600e3).toISOString().slice(0, 10);
  const id = (v) =>
    createHmac("sha256", process.env.GEMINI_API_KEY)
      .update(day + "|" + v)
      .digest("hex")
      .slice(0, 32);
  const user = id("visitor" + body.visitor),
    address = id("ip" + context.ip),
    run = id(user + body.run);
  for (let retry = 0; retry < 5; retry++) {
    const prev = await store.getWithMetadata("quota", { type: "json" });
    if (prev?.data?.day > day) return "expired";
    const data =
      prev?.data?.day === day
        ? prev.data
        : { day, total: 0, users: {}, networks: {}, runs: {} };

    const n = data.runs[run] || 0;
    if (data.total >= 100) return "global";
    if (n >= 5) return "batch";
    if (!n && data.users[user] >= 5) return "visitor";
    if (!n && data.networks[address] >= 15) return "network";
    if (!n) {
      data.users[user] = (data.users[user] || 0) + 1;
      data.networks[address] = (data.networks[address] || 0) + 1;
    }
    data.total++;
    data.runs[run] = n + 1;
    const out = await store.setJSON(
      "quota",
      data,
      prev ? { onlyIfMatch: prev.etag } : { onlyIfNew: true },
    );
    if (out.modified) return null;
  }
  return "busy";
}

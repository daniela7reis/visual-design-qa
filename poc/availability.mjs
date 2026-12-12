import { gate, deadline } from "../poc/beta.mjs";
export default function availability(req, context) {
  const state = gate(req, context);
  return Response.json(
    { state, remaining: Math.max(0, deadline - Date.now()) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

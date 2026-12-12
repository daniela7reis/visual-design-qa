(async () => {
  // The default app stays local unless the server explicitly allows the beta.

  const sampleButton = document.querySelector(".hero button");
  const sampleLabel = sampleButton.textContent;
  const compareLabel = compare.textContent;
  const started = performance.now();
  let interacted = false;
  for (const el of [sampleButton, compare])
    el.addEventListener(
      "click",
      () => {
        interacted = true;
      },
      { once: true, capture: true },
    );
  let visitor, run, remaining;
  try {
    const check = await fetch("/.netlify/functions/availability", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    const data = await check.json();
    if (
      interacted ||
      !check.ok ||
      data.state !== 200 ||
      !(data.remaining > 0) ||
      page !== 0 ||
      ready ||
      document.querySelector("dialog[open]")
    )
      return;
    remaining = data.remaining;
    visitor = localStorage.getItem("qa-visitor") || crypto.randomUUID();
    localStorage.setItem("qa-visitor", visitor);
  } catch {
    return;
  }
  const badge = document.createElement("strong");
  badge.textContent = "Beta com IA · até 20/12/2026";
  badge.style.cssText =
    "display:inline-block;font-size:13px;border-radius:18px;background:#e9e3ff;color:#48379a;padding:5px 13px;margin-bottom:12px";
  document.querySelector(".hero h1").before(badge);
  let consent = false;
  const expired = () => performance.now() - started >= remaining;
  function local(reason) {
    pause();
    window.reviewAI = undefined;
    sampleButton.textContent = sampleLabel;
    compare.textContent = compareLabel;
    badge.remove();
    note.textContent = reason + " Novas comparações são locais, sem IA.";
    status.remove();
    for (const a of tasks) if (!a[0] && a[3]?.hint) a[0] = a[3].hint;
    if (page === 2) {
      render();
      toast(reason + " Revisão local disponível.");
    }
  }
  function expire() {
    if (window.reviewAI) local("Beta com IA encerrado.");
  }
  setTimeout(expire, Math.max(0, remaining - (performance.now() - started)));
  document.addEventListener("visibilitychange", () => {
    if (expired()) expire();
  });
  async function authorize() {
    if (expired()) {
      expire();
      return true;
    }
    if (!consent)
      consent = await ask(
        "Participar do Beta com IA?",
        "Confirmo que tenho 18 anos ou mais e uso a ferramenta para fins profissionais no Brasil. Autorizo o envio de recortes e medições ao Google Gemini via Netlify. O Google pode usá-los para melhoria e revisão humana. Não envie dados pessoais ou confidenciais. Usamos um identificador no navegador e contadores por rede para limitar o uso.",
        "Confirmar e comparar",
      );
    return consent;
  }

  const cache = new Map(),
    attempts = [];
  const usable = (a) =>
    a[3]?.rect && !a[5] && a[2] !== "Descartado" && (!a[4] || !a[6]);
  const result = (proof) => cache.get(proof?.img);
  const make = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const note = document.querySelector(".privacy");
  note.id = "aiPrivacy";
  note.style.cssText =
    "max-width:650px;margin:12px auto;font-size:13px;line-height:1.5;color:#483d68";
  note.textContent =
    "Ao comparar, você autoriza o envio automático de recortes e medições visuais ao Google Gemini, inclusive após ajustes e novos recortes. O Google pode usar as imagens para melhoria e revisão humana. Use apenas imagens autorizadas, sem dados pessoais ou confidenciais. Até 5 avaliações diárias por navegador, sujeitas à cota compartilhada.";
  compare.parentElement.before(note);
  compare.textContent = "Comparar e enviar recortes ao Gemini →";
  compare.setAttribute("aria-describedby", note.id);
  const sample = document.querySelector(".hero button");
  sample.textContent = "Explorar demonstração com Gemini →";
  sample.setAttribute("aria-describedby", note.id);
  const status = make("div", "");
  status.setAttribute("role", "status");
  status.style.cssText =
    "padding:9px 14px;font-size:13px;color:#4b3895;background:#f5f2ff;flex:none";
  progress.parentElement.after(status);
  let activeSession = false,
    job,
    timer,
    delayUntil = 0;
  function pause() {
    activeSession = false;
    clearTimeout(timer);
    job?.abort();
    job = null;
  }
  function start(fresh) {
    pause();
    if (fresh) {
      cache.clear();
      run = crypto.randomUUID();
    } else for (const [k, v] of cache) if (v.error) cache.delete(k);
    activeSession = true;
    timer = setTimeout(refresh, 30);
  }
  function refresh() {
    clearTimeout(timer);
    if (!activeSession) return;
    const all = tasks.filter(usable);
    const waiting = all.filter((a) => !result(a[3]));
    const failed = all.filter((a) => result(a[3])?.error).length;
    const done = all.length - waiting.length - failed;
    const wait = Math.max(
      0,
      (attempts.at(-5) || 0) + 61000 - Date.now(),
      delayUntil - Date.now(),
    );
    status.hidden = !all.length;
    status.textContent =
      "✦ Gemini · " +
      done +
      " de " +
      all.length +
      " analisados" +
      (waiting.length
        ? wait && !job
          ? " · Aguardando cota"
          : " · Analisando…"
        : "") +
      (failed
        ? " · " +
          failed +
          " sem análise. " +
          all.map((a) => result(a[3])?.error).find(Boolean)
        : "");
    if (!waiting.length || job) return;
    timer = setTimeout(processNext, Math.max(300, wait));
  }
  function state(a) {
    const r = result(a[3]);
    if (a[5]) return "Evidência alterada. Confira o recorte.";
    if (a[2] === "Descartado" && !r) return "Descartado";
    if (!r) return "Analisando com Gemini…";
    return r.error
      ? "Análise indisponível"
      : "Sem conclusão · Confira o recorte";
  }
  function syncResults() {
    for (const a of tasks) {
      if (!usable(a) || !a[4]) continue;
      const r = result(a[3]);
      if (!r?.suggestion) continue;
      a[0] = (r.component ? r.component + " · " : "") + r.suggestion;
      a[8] = a[0];
      a[1] = r.priority;
    }
  }
  function decorate(a, el) {
    const origin = el.querySelector(".origin");
    if (a[6] || !a[4]) {
      origin.textContent = a[8] ? "✦ Gemini · Editado" : "Registro manual";
      if (!a[4] && usable(a)) {
        const r = result(a[3]);
        el.querySelector("p").textContent =
          a[0] + (r?.suggestion ? " — ✦ Gemini: " + r.suggestion : "");
      }
      return;
    }
    origin.textContent = a[0] ? "✦ Gemini · Prioridade sugerida" : "✦ Gemini";
    el.querySelector("p").textContent = a[0] || state(a);
    const badge = el.querySelector(".badge");
    badge.className = "badge push";
    if (a[1] !== "Sem prioridade") badge.classList.add(a[1]);
    badge.textContent = a[1];
    el.querySelector(".actions button").disabled =
      !a[0] && !result(a[3]) && !a[5] && a[2] !== "Descartado";
  }
  async function processNext() {
    if (job || !activeSession) return;
    const keys = [];
    let length = 0;
    for (const a of tasks.filter(usable)) {
      const img = a[3].img;
      if (cache.has(img) || keys.includes(img)) continue;
      if (keys.length === 4 || length + img.length > 3100000) break;
      keys.push(img);
      length += img.length;
    }
    if (!keys.length) return;
    if (!consent || expired()) {
      expire();
      return;
    }
    const request = (job = new AbortController());
    attempts.push(Date.now());
    try {
      const res = await fetch("/.netlify/functions/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consent,
          adultProfessional: consent,
          visitor,
          run,
          hints: keys.map((k) => {
            const proof = tasks.find((a) => a[3]?.img === k)[3];
            return { text: proof.hint || "", corners: proof.corners || "" };
          }),
          images: keys.map((k) => k.split(",")[1]),
        }),
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(25000)]),
      });
      if (job !== request) return;
      if (res.status === 410) {
        expire();
        return;
      }
      if ([403, 503].includes(res.status)) {
        local("Gemini indisponível.");
        return;
      }
      if (res.status === 429) {
        const { limit } = await res.json().catch(() => ({}));
        if (job !== request) return;
        if (["visitor", "network", "global"].includes(limit)) {
          local(
            limit === "visitor"
              ? "Você atingiu o limite diário de IA."
              : "Cota diária de IA esgotada.",
          );
          return;
        }
      }
      if (!res.ok) throw Error(String(res.status));
      const { results } = await res.json();
      if (
        !Array.isArray(results) ||
        results.length !== keys.length ||
        results.some(
          (r) =>
            typeof r?.suggestion !== "string" ||
            typeof r.component !== "string" ||
            !["Alta", "Média", "Baixa"].includes(r.priority),
        )
      )
        throw Error();
      if (job !== request) return;
      keys.forEach((k, i) => cache.set(k, results[i]));
    } catch (e) {
      if (job !== request) return;
      const limited = e.message === "429";
      const error = limited ? "Cota atingida." : "Gemini indisponível.";
      if (limited) delayUntil = Date.now() + 61000;
      for (const k of keys) cache.set(k, { error });
      if (limited || ["403", "503"].includes(e.message))
        for (const a of tasks.filter(usable))
          if (!result(a[3])) cache.set(a[3].img, { error });
    } finally {
      if (job === request) {
        job = null;
        syncResults();
        if (pf.value) render();
        tasks.forEach((a, i) => {
          const el = $("row" + i);
          if (el && (keys.includes(a[3]?.img) || result(a[3])?.error))
            decorate(a, el, i);
        });

        refresh();
      }
    }
  }
  function saved(a) {
    if (a[8] && a[8] !== a[0]) a[8] = "";
  }
  function report(a) {
    const r = result(a[3]);
    if (!a[4] && usable(a) && r?.suggestion) {
      a[0] += " — Gemini: " + r.suggestion;
      a[8] = r.suggestion;
    }
  }
  window.reviewAI = {
    authorize,
    state,
    syncResults,
    decorate,
    refresh,
    saved,
    start,
    pause,
    report,
  };
})();

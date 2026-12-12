(() => {
  const cache = new Map(),
    dismissed = new WeakSet(),
    attempts = [];
  const usable = (a) =>
    a[3]?.rect &&
    !a[5] &&
    a[2] !== "Descartado" &&
    !a[8] &&
    !dismissed.has(a[3]);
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
    "Ao comparar, você autoriza o envio automático de recortes ao Google Gemini, inclusive após ajustes e novos recortes. O Google pode usar as imagens para melhoria e revisão humana. Use apenas telas fictícias, sem dados pessoais ou confidenciais.";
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
    draft,
    delayUntil = 0;
  function pause() {
    activeSession = false;
    clearTimeout(timer);
    job?.abort();
    job = null;
  }
  function start(fresh) {
    pause();
    if (fresh) cache.clear();
    else for (const [k, v] of cache) if (v.error) cache.delete(k);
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
  function decorate(a, el, i) {
    el.querySelector(".ai-card")?.remove();
    if (a[8]) el.querySelector(".origin").textContent = "✦ Revisado com IA";
    if (!usable(a)) return;
    const r = result(a[3]);
    const card = make(r?.suggestion ? "button" : "small", "");
    card.className = "ai-card";
    card.style.cssText =
      "display:block;width:100%;white-space:normal;height:auto;padding:10px;text-align:left;color:#5034b1;background:#f0edff;border:0;border-radius:10px;overflow-wrap:anywhere;line-height:1.5";
    if (r?.suggestion) {
      card.append(
        make(
          "strong",
          "✦ " +
            (r.component || "Gemini") +
            " · Prioridade sugerida: " +
            r.priority,
        ),
        make("div", r.suggestion),
        make("strong", "Revisar sugestão →"),
      );
      card.onclick = () => edit(i);
    } else
      card.textContent = !r
        ? "✦ Aguardando Gemini…"
        : r.error
          ? "IA indisponível · Análise local preservada"
          : "Gemini · Sem diferença conclusiva";
    el.querySelector(".actions").before(card);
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
    const request = (job = new AbortController());
    attempts.push(Date.now());
    try {
      const res = await fetch("/.netlify/functions/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consent: true,
          images: keys.map((k) => k.split(",")[1]),
        }),
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(25000)]),
      });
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
        tasks.forEach((a, i) => {
          const el = $("row" + i);
          if (el && (keys.includes(a[3]?.img) || result(a[3])?.error))
            decorate(a, el, i);
        });
        if (editor.open && keys.includes(pending?.img)) open();
        refresh();
      }
    }
  }
  const box = make("section");
  box.style.cssText =
    "background:#f4f2ff;padding:12px;border-radius:12px;margin:12px 0";
  box.innerHTML =
    '<small>Gemini · A à esquerda e B à direita</small><p role="status"></p><div class="row" style="flex-wrap:wrap"><button type="button">Adicionar ao texto</button><button type="button">Usar prioridade</button><button type="button">Dispensar</button></div>';
  locationText.after(box);
  const [apply, rank, dismiss] = box.querySelectorAll("button");
  const message = box.querySelector("p");

  const line = (r) => (r.component ? r.component + " · " : "") + r.suggestion;
  function open() {
    draft = tasks[index]?.[8] || "";
    box.hidden = !pending?.rect || (index >= 0 && !usable(tasks[index]));
    if (box.hidden) return;
    const r = result(pending);
    message.textContent = r
      ? r.suggestion
        ? line(r) + " · Prioridade sugerida: " + r.priority
        : "Sem diferença clara para a IA. Confira o recorte."
      : "";
    box.hidden = !r?.suggestion;
    apply.hidden = rank.hidden = dismiss.hidden = !r?.suggestion;
    if (r?.suggestion) rank.hidden = priority.value === r.priority;
  }
  apply.onclick = () => {
    const text = line(result(pending));
    if (desc.value.includes(text)) {
      message.textContent = "Essa sugestão já está no texto.";
      return;
    }
    const next = desc.value ? desc.value + "\n" + text : text;
    if (next.length > desc.maxLength) {
      message.textContent =
        "Faltam " +
        (next.length - desc.maxLength) +
        " caracteres de espaço. Encurte o texto antes de adicionar. " +
        text;
      return;
    }
    desc.value = next;
    draft = text;
    apply.hidden = dismiss.hidden = true;
    validateEdit();
    desc.focus();
  };
  rank.onclick = () => {
    priority.value = result(pending).priority;
    rank.hidden = true;
    validateEdit();
    priority.focus();
  };
  dismiss.onclick = () => {
    dismissed.add(pending);
    open();
    render();
    desc.focus();
  };
  function saved(a) {
    a[8] = draft && a[0].includes(draft) ? draft : "";
  }
  window.reviewAI = { open, decorate, refresh, saved, start, pause };
  refresh();
})();

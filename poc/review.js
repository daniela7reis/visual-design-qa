(() => {
  const consent =
    "A Netlify enviará ao Google apenas os recortes exibidos, sem suas anotações. O plano gratuito permite uso para melhoria e revisão humana. Use apenas telas fictícias, sem dados pessoais ou confidenciais.";
  const cache = new WeakMap();
  const attempts = [];
  const usable = (a) => a[3]?.rect && !a[5] && a[2] !== "Descartado" && !a[8];
  const queue = () => tasks.filter((a) => usable(a) && !cache.has(a[3]));
  const make = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  const batch = make("button");
  batch.className = "primary";
  batch.style.cssText = "margin:4px 12px 8px;flex:none";
  progress.parentElement.after(batch);
  document.querySelector(".privacy").textContent =
    "Comparação local. O envio de recortes ao Gemini exige sua autorização.";
  const modal = make("dialog");
  modal.setAttribute("aria-labelledby", "aiTitle");
  modal.style.width = "min(580px,94vw)";
  modal.innerHTML =
    '<h2 id="aiTitle">Revisar com Gemini</h2><p></p><div style="max-height:34vh;overflow:auto;background:#f6f6fc;border-radius:12px;padding:12px"></div><p role="status"></p><footer class="row"><button>Cancelar</button><button class="primary push">Enviar recortes</button></footer>';
  document.body.append(modal);
  const [notice, feedback] = modal.querySelectorAll("p");
  const [close, send] = modal.querySelectorAll("button");
  const preview = modal.querySelector("div");
  const box = make("section");
  box.style.cssText =
    "background:#f4f2ff;padding:12px;border-radius:12px;margin:12px 0";
  box.innerHTML =
    '<small>Gemini · A à esquerda e B à direita</small><p role="status"></p><div class="row" style="flex-wrap:wrap"><button type="button" class="primary">Revisar com Gemini</button><button type="button">Adicionar ao texto</button><button type="button">Usar prioridade</button><button type="button">Dispensar</button></div>';
  locationText.after(box);
  const [review, apply, rank, dismiss] = box.querySelectorAll("button");
  const message = box.querySelector("p");
  let current, draft, list;
  const line = (r) => (r.component ? r.component + " · " : "") + r.suggestion;
  function refresh() {
    const n = queue().length;
    batch.textContent = n
      ? "Revisar com IA · " + n + (n === 1 ? " recorte" : " recortes")
      : "Sem novos recortes para IA";
    batch.disabled = !n;
  }
  function decorate(a, el, i) {
    const origin = el.querySelector(".origin");
    if (a[8]) origin.textContent = "✦ Revisado com IA";
    const r = cache.get(a[3]);
    if (!usable(a) || !r) return;
    if (!r.suggestion) {
      origin.textContent += " · IA sem conclusão";
      return;
    }
    const card = make(
      "button",
      "✦ " +
        (r.component || "Sugestão da IA") +
        " · " +
        r.priority +
        " · Revisar",
    );
    card.style.cssText =
      "width:100%;white-space:normal;height:auto;padding:10px;text-align:left;color:#5034b1;background:#f0edff;border:0;overflow-wrap:anywhere";
    card.onclick = () => edit(i);
    el.querySelector(".actions").before(card);
  }
  function reset() {
    current?.abort();
    current = null;
  }
  const cooldown = () =>
    Math.max(0, (attempts.at(-5) || 0) + 61000 - Date.now());
  async function analyze(proof, signal) {
    attempts.push(Date.now());
    const res = await fetch("/.netlify/functions/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consent: true, image: proof.img.split(",")[1] }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(25000)]),
    });
    if (!res.ok) throw Error(String(res.status));
    const r = await res.json();
    if (
      typeof r.suggestion !== "string" ||
      typeof r.component !== "string" ||
      !["Alta", "Média", "Baixa"].includes(r.priority)
    )
      throw Error();
    if (!signal.aborted) cache.set(proof, r);
  }
  const errorText = (e) =>
    e.message === "429"
      ? "Limite atingido. Tente novamente mais tarde."
      : e.message === "503"
        ? "Gemini sem chave ativa."
        : "Falha na análise. Tente novamente ou continue manualmente.";
  batch.onclick = () => {
    list = queue();
    if (!list.length) return;
    preview.replaceChildren();
    for (const a of list) {
      const img = make("img");
      img.src = a[3].img;
      img.alt = "Referência à esquerda e implementação à direita";
      img.style.cssText = "display:block;max-width:100%;margin:6px auto 12px";
      preview.append(make("small", "Item " + (tasks.indexOf(a) + 1)), img);
    }
    notice.textContent = consent;
    feedback.textContent =
      "Lista completa, inclusive itens filtrados. Até 5 recortes por minuto. A à esquerda e B à direita.";
    send.hidden = false;
    send.textContent =
      "Enviar " + list.length + (list.length === 1 ? " recorte" : " recortes");
    close.textContent = "Cancelar";
    modal.showModal();
    close.focus();
  };
  close.onclick = () => modal.close();
  modal.onclose = () => {
    reset();
    preview.replaceChildren();
    list = [];
    refresh();
  };
  send.onclick = async () => {
    const job = (current = new AbortController());
    send.hidden = true;
    close.textContent = "Interromper";
    close.focus();
    let count = 0,
      failure = "";
    try {
      for (const a of list) {
        const delay = cooldown();
        if (delay) {
          feedback.textContent =
            count +
            " de " +
            list.length +
            " · Retomando em até " +
            Math.ceil(delay / 1000) +
            " s para respeitar a cota.";
          await new Promise((resolve) => {
            const timer = setTimeout(resolve, delay);
            job.signal.addEventListener(
              "abort",
              () => {
                clearTimeout(timer);
                resolve();
              },
              { once: true },
            );
          });
        }
        if (job.signal.aborted) return;
        feedback.textContent =
          "Analisando " + (count + 1) + " de " + list.length + "…";
        await analyze(a[3], job.signal);
        if (job.signal.aborted) return;
        count++;
        const el = $("row" + tasks.indexOf(a));
        if (el) decorate(a, el, tasks.indexOf(a));
      }
    } catch (e) {
      failure = errorText(e);
    }
    if (job.signal.aborted) return;
    current = null;
    const total = list.filter((a) => cache.get(a[3])?.suggestion).length;
    feedback.textContent =
      count +
      " de " +
      list.length +
      " analisados · Sugestões: " +
      total +
      ". " +
      failure +
      " Seus textos foram preservados.";
    close.textContent = "Voltar ao checklist";
    refresh();
  };
  function open() {
    draft = tasks[index]?.[8] || "";
    box.hidden = !pending?.rect || (index >= 0 && !usable(tasks[index]));
    if (box.hidden) return;
    const r = cache.get(pending);
    message.textContent = r
      ? r.suggestion
        ? line(r) + " · Prioridade sugerida: " + r.priority
        : "Sem diferença clara para a IA. Confira o recorte."
      : "";
    review.hidden = !!r?.suggestion;
    review.disabled = false;
    apply.hidden = rank.hidden = dismiss.hidden = !r?.suggestion;
    if (r?.suggestion) rank.hidden = priority.value === r.priority;
  }
  editor.addEventListener("close", reset);
  review.onclick = async () => {
    const proof = pending;
    if (cooldown()) {
      message.textContent =
        "Aguarde " +
        Math.ceil(cooldown() / 1000) +
        " s antes de tentar novamente.";
      return;
    }
    if (
      !(await ask("Enviar este recorte ao Gemini?", consent, "Enviar recorte"))
    )
      return;
    if (!editor.open || pending !== proof) return;
    const job = (current = new AbortController());
    review.disabled = true;
    message.textContent = "Analisando o recorte…";
    try {
      await analyze(proof, job.signal);
      if (job.signal.aborted) return;
      open();
      const el = $("row" + index);
      if (el && cache.get(proof).suggestion) decorate(tasks[index], el, index);
      refresh();
    } catch (e) {
      if (!job.signal.aborted) message.textContent = errorText(e);
    } finally {
      if (current === job) {
        current = null;
        review.disabled = false;
      }
    }
  };
  apply.onclick = () => {
    const text = line(cache.get(pending));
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
    priority.value = cache.get(pending).priority;
    rank.hidden = true;
    validateEdit();
    priority.focus();
  };
  dismiss.onclick = () => {
    cache.delete(pending);
    open();
    render();
    review.focus();
  };
  function saved(a) {
    a[8] = draft && a[0].includes(draft) ? draft : "";
  }
  window.reviewAI = { open, decorate, refresh, saved };
  refresh();
})();

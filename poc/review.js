(() => {
  const box = document.createElement("section");
  box.style.cssText = "background:#f4f2ff;padding:12px;border-radius:12px;margin:12px 0";
  box.innerHTML = '<button type="button" class="primary">Revisar com Gemini</button> <small>Experimental · A à esquerda e B à direita</small><p role="status" aria-live="polite"></p><button type="button" hidden>Usar sugestão no lugar do texto atual</button>';
  locationText.after(box);
  const [review, apply] = box.querySelectorAll("button");
  const status = box.querySelector("p");
  document.querySelector(".privacy").textContent = "A comparação é local. Só enviamos recortes ao Gemini com sua autorização.";
  let request;
  function reset() {
    request?.abort();
    request = null;
    review.disabled = false;
    status.textContent = "";
    apply.hidden = true;
    box.hidden = !editor.open || !pending?.rect || !!tasks[index]?.[5];
  }
  new MutationObserver(reset).observe(editor,{attributes:true,attributeFilter:["open"]});
  review.onclick = async () => {
    const proof = pending;
    if (!proof?.img || request) return;
    if (!await ask("Enviar este recorte ao Gemini?", "A Netlify encaminhará ao Google apenas o recorte A/B exibido. No plano gratuito, o Google pode usar o conteúdo para melhoria e revisão humana. Use somente telas fictícias, sem dados pessoais ou confidenciais.", "Enviar recorte")) return;
    if (!editor.open || pending !== proof) return;
    const current = request = new AbortController();
    const timer = setTimeout(()=>current.abort(),25000);
    review.disabled = true;
    apply.hidden = true;
    status.textContent = "Analisando o recorte…";
    try {
      const response = await fetch("/.netlify/functions/analyze", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({consent:true,image:proof.img.split(",")[1]}),signal:current.signal
      });
      if (request !== current) return;
      if (!response.ok) {
        status.textContent = response.status === 429 ? "Limite atingido. Tente mais tarde ou continue manualmente." :
          response.status === 503 ? "Gemini ainda não configurado. Continue a revisão local." :
          "Não foi possível analisar. Continue manualmente ou tente novamente.";
        return;
      }
      const {suggestion} = await response.json();
      if (request !== current) return;
      if (typeof suggestion !== "string" || suggestion.length > 400) throw Error();
      status.textContent = suggestion || "O Gemini não identificou uma diferença clara. Confira o recorte.";
      apply.hidden = !suggestion;
    } catch {
      if (request === current) status.textContent = "Gemini indisponível. Seu texto foi preservado.";
    } finally {
      clearTimeout(timer);
      if (request === current) { request = null; review.disabled = false; }
    }
  };
  apply.onclick = () => {
    desc.value = status.textContent;
    validateEdit();
    desc.focus();
    apply.hidden = true;
    status.textContent = "Revise o texto antes de salvar.";
  };
})();

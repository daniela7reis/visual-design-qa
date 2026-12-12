function ask(title, reason, action) {
  question.textContent = title;
  consequence.textContent = reason;
  accept.textContent = action;
  decision.returnValue = "cancel";
  return new Promise((resolve) => {
    decision.addEventListener(
      "close",
      () => resolve(decision.returnValue === "yes"),
      { once: true },
    );
    decision.showModal();
  });
}
async function leaveEditor() {
  const dirty =
    desc.value !== (tasks[index]?.[0] || "") ||
    priority.value !== (tasks[index]?.[1] || "Sem prioridade");
  if (
    !dirty ||
    (await ask(
      "Descartar alterações?",
      "As alterações feitas neste apontamento não serão salvas.",
      "Descartar",
    ))
  )
    editor.close();
}
editor.oncancel = (e) => {
  e.preventDefault();
  leaveEditor();
};
async function endSession() {
  if (
    await ask(
      "Encerrar avaliação?",
      "As imagens, os ajustes e o checklist serão apagados desta sessão. Salve seu relatório antes de sair.",
      "Encerrar",
    )
  ) {
    dirty = false;
    location.reload();
  }
}
async function pdfReport() {
  exportBtn.disabled = true;
  pdfError.textContent = "";
  try {
    if (timer) {
      clearTimeout(timer);
      measure();
    }
    let pdf = new window.jspdf.jsPDF({
        unit: "mm",
        format: "a4",
        compress: true,
      }),
      y;
    const label = (
      text,
      x,
      line,
      size = 10,
      color = "#26253c",
      bold = false,
    ) => {
      pdf.setFont("helvetica", bold ? "bold" : "normal");
      pdf.setFontSize(size);
      pdf.setTextColor(color);
      pdf.text(text, x, line);
    };
    function beginPage() {
      pdf.setFillColor("#19192f");
      pdf.rect(0, 0, 210, 22, "F");
      label("Visual Design QA", 16, 14, 15, "#ffffff", true);
      label("DESIGN REVIEW", 158, 14, 10, "#91efda", true);
      y = 34;
    }
    function room(h) {
      if (y + h > 277) {
        pdf.addPage();
        beginPage();
      }
    }
    function lines(text, size = 10, color = "#383752", bold = false) {
      pdf.setFontSize(size);
      pdf.setFont("helvetica", bold ? "bold" : "normal");
      for (let line of pdf.splitTextToSize(text, 176)) {
        room(6);
        label(line, 16, y, size, color, bold);
        y += size * 0.48;
      }
    }
    beginPage();
    lines(
      demo.hidden
        ? "Checklist Design Review"
        : "Checklist Design Review • Demonstração",
      18,
      "#292746",
      true,
    );
    lines(
      "Similaridade por pixels: " + matchScore.textContent,
      14,
      "#285b56",
      true,
    );
    lines(matchDetail.textContent);
    lines(info.textContent);
    lines(progress.textContent + " • Lista completa, sem filtros.");
    lines(
      "A: referência à esquerda. B: implementação à direita. Os recortes refletem o momento do registro. A métrica considera somente a área comum e não mede a qualidade geral da interface.",
      9,
    );
    lines(message, 9);
    y += 5;
    let snapshot = tasks.map(reportItem);
    if (!snapshot.length) lines("Nenhum apontamento registrado.");
    for (let [i, [text, priority, done, proof, key]] of snapshot.entries()) {
      let im,
        hh = 0,
        ww;
      if (proof) {
        im = new Image();
        im.src = proof.img;
        await im.decode();
        ww = Math.min(155, im.width * 0.3, (56 * im.width) / im.height);
        hh = (ww * im.height) / im.width;
      }
      room(32 + hh);
      pdf.setDrawColor("#dddbee");
      pdf.line(16, y - 3, 194, y - 3);
      y += 4;
      lines(
        i +
          1 +
          ".  " +
          priority +
          "   /   " +
          (done + (snapshot[i][5] ? " / Reconferir" : "")) +
          "   /   " +
          (snapshot[i][8]
            ? "Com IA"
            : key
              ? snapshot[i][6]
                ? "Editado"
                : window.reviewAI
                  ? "Revisão"
                  : "Hipótese automática"
              : "Manual"),
        10,
        "#5642c4",
        true,
      );
      lines(text, 11);
      if (proof) {
        room(hh + 15);
        lines(proof.label, 9, "#585774");
        room(hh + 5);
        pdf.addImage(proof.img, "PNG", 16, y, ww, hh);
        y += hh + 3;
      }
      y += 6;
    }
    let n = pdf.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      pdf.setPage(i);
      label(
        "Visual Design QA    /    " + i + " de " + n,
        16,
        288,
        9,
        "#65647c",
      );
    }
    pdf.save("Design-Review.pdf");
  } catch (e) {
    console.error(e);
    pdfError.textContent =
      "Não foi possível gerar o PDF. Tente novamente ou exporte em Markdown.";
  } finally {
    exportBtn.disabled = false;
  }
}

const paths = {
  focus: "M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12",
  logo: "M3 4H14V15H3Z M10 9H21V20H10Z",
  pair: "M3 4H10V20H3ZM14 4H21V20H14Z",
  split: "M12 2V22M8 5H3V19H8M16 5H21V19H16",
  layers: "M2 8L12 3L22 8L12 13ZM2 13L12 18L22 13M2 17L12 22L22 17",
  plus: "M5 12H19M12 5V19",
  minus: "M5 12H19",
  list: "M3 6L5 8L9 3M12 6H21M3 16L5 18L9 13M12 16H21",
  grid: "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
  fit: "M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15",
  down: "M12 3V15M7 10L12 15L17 10M4 16V21H20V16",
  upload: "M12 16V3M7 8L12 3L17 8M4 16V21H20V16",
  lock: "M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10",
  help: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9A3 3 0 1 1 13 12L12 14M12 18V18.1",
  edit: "M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10",
  trash: "M3 6H21M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17",
};
function icon(k) {
  return (
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    paths[k] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("[data-i]")
  .forEach((e) => e.insertAdjacentHTML("afterbegin", icon(e.dataset.i)));
let tasks = [],
  m = 0,
  z = 100,
  index,
  urls = [];
function mock(v) {
  let c = document.createElement("canvas");
  c.width = 1120;
  c.height = 730;
  let g = c.getContext("2d");
  g.scale(2, 2);
  function box(x, y, w, h, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }
  function t(s, x, y, size = 10, color = "#202039", weight = 500) {
    g.fillStyle = color;
    g.font = weight + " " + size + "px Arial";
    g.fillText(s, x, y);
  }
  box(0, 0, 560, 365, 0, "#f6f7fc");
  box(0, 0, 560, 46, 0, "white");
  box(20, 14, 18, 18, 6, "#6955df");
  t("↗", 23, 28, 15, "white");
  t("Orbit", 44, 29, 16, "#1c1934", 700);
  ["Visão geral", "Campanhas", "Público"].forEach((s, i) =>
    t(s, 165 + i * 79, 27, 10, i ? "#67677c" : "#6450d4"),
  );
  box(162, 43, 57, 3, 1, "#6955df");
  box(510, 10, 26, 26, 13, "#f5d2ba");
  t("AM", 515, 27, 10);
  t("Visão geral", 22, 84, 19, "#191928", 700);
  box(427, 62, 111, 29, v ? 3 : 8, v ? "#0d9185" : "#6853d9");
  t("+  Nova campanha", 437, 80, 10, "white", 600);
  ["Visitantes", "Conversões", "Taxa de conversão"].forEach((s, i) => {
    let x = 22 + i * 175,
      y = v && i === 1 ? 116 : 106;
    box(x, y, 165, 75, 10, "white");
    t(s, x + 13, y + 21, 10, "#66667a");
    t(["24.860", "1.248", "5,02%"][i], x + 13, y + 53, 21, "#242339", 700);
    box(x + 102, y + 36, 51, 19, 6, "#d7f7ee");
    t(["↗ 12,4%", "↗ 8,2%", "↗ 4,1%"][i], x + 106, y + 49, 10, "#097362");
  });
  box(22, 201, 516, 146, 11, "white");
  t("Tráfego do site", 37, 225, v ? 16 : 13, "#252439", 700);
  t("Últimos 7 dias ⌄", 446, 225, 10);
  for (let i = 0; i < 4; i++) {
    box(66, 245 + i * 23, 450, 1, 0, "#eeeef8");
    t(["6 mil", "4 mil", "2 mil", "0"][i], 37, 248 + i * 23, 9, "#757588");
  }
  ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].forEach((s, i) =>
    t(s, 66 + i * 71, 334, 9, "#737389"),
  );
  let p = new Path2D(
    "M67 298 C95 299 104 271 138 273 S186 297 213 283 S256 241 287 251 S334 286 360 272 S402 245 432 257 S480 272 515 240",
  );
  g.strokeStyle = "#7560ee";
  g.lineWidth = 2.6;
  g.stroke(p);
  p.lineTo(515, 315);
  p.lineTo(67, 315);
  let grad = g.createLinearGradient(0, 242, 0, 315);
  grad.addColorStop(0, "#ae9bff88");
  grad.addColorStop(1, "#f8f6ff55");
  g.fillStyle = grad;
  g.fill(p);
  return c.toDataURL();
}
async function read(src) {
  let im = new Image();
  im.src = src;
  await im.decode();
  if (im.width * im.height > 12000000 || Math.max(im.width, im.height) > 16000)
    throw Error();
  let c = cv();
  c.width = im.width;
  c.height = im.height;
  let g = ctx(c);
  g.fillStyle = "white";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(im, 0, 0);
  return c;
}
function generate(blocks, q, w, h, t) {
  let sig = [dx.value, dy.value, ratio.value, t].join("/"),
    regions = [];
  for (let [key, d] of blocks) {
    let todo = [key];
    blocks.delete(key);
    while (todo.length) {
      let k = todo.pop();
      for (let off of [-2049, -2048, -2047, -1, 1, 2047, 2048, 2049]) {
        let v = blocks.get(k + off);
        if (!v) continue;
        blocks.delete(k + off);
        todo.push(k + off);
        d.x = Math.min(d.x, v.x);
        d.y = Math.min(d.y, v.y);
        d.u = Math.max(d.u, v.u);
        d.v = Math.max(d.v, v.v);
        d.n += v.n;
      }
    }
    regions.push(d);
  }
  let manual = tasks.filter((a) => !a[4]),
    found = [],
    g = ctx(A),
    pixels = g.getImageData(0, 0, w, h).data;
  regions.sort((a, b) => b.n - a.n);
  for (let { x, y, u, v, n } of regions.slice(0, 60)) {
    let key = sig + "/" + x + "-" + y;
    let ww = u - x + 1,
      hh = v - y + 1,
      colors = new Map(),
      samples = [],
      step = Math.max(1, Math.floor(Math.sqrt((ww * hh) / 5000)));
    for (let j = y; j <= v; j += step)
      for (let i = x; i <= u; i += step) {
        let k = (j * w + i) * 4;
        if (
          Math.max(
            ...[0, 1, 2].map((l) => Math.abs(pixels[k + l] - q[k + l])),
          ) <= t
        )
          continue;
        let a = pixels[k] * 65536 + pixels[k + 1] * 256 + pixels[k + 2],
          b = q[k] * 65536 + q[k + 1] * 256 + q[k + 2],
          c = a + "/" + b;
        colors.set(c, (colors.get(c) || 0) + 1);
        samples.push(k);
      }
    let [pair, freq] = [...colors].sort((a, b) => b[1] - a[1])[0] || ["", 0],
      hex = (c) => "#" + Number(c).toString(16).padStart(6, "0").toUpperCase();
    let best = 0,
      shift = "",
      stride = Math.max(1, Math.floor(samples.length / 500));
    if (samples.length > 15)
      for (let off of [1, w])
        for (let d = -48; d <= 48; d++) {
          if (!d) continue;
          let hits = 0,
            num = 0;
          for (let i = 0; i < samples.length; i += stride) {
            let k = samples[i],
              l = k + d * off * 4,
              col = (l / 4) % w,
              row = Math.floor(l / 4 / w);
            num++;
            if (
              col < left ||
              col >= right ||
              row < topX ||
              row >= bottom ||
              (off === 1 && Math.floor(k / 4 / w) !== row)
            )
              continue;
            if (
              Math.abs(pixels[k] - q[l]) +
                Math.abs(pixels[k + 1] - q[l + 1]) +
                Math.abs(pixels[k + 2] - q[l + 2]) <=
              9
            )
              hits++;
          }
          if (hits / num > best) {
            best = hits / num;
            shift =
              Math.abs(d) +
              " px " +
              (off === 1
                ? d > 0
                  ? "à direita"
                  : "à esquerda"
                : d > 0
                  ? "abaixo"
                  : "acima");
          }
        }
    let text =
      best > 0.88
        ? "Alinhamento e margens · Possível deslocamento de " +
          shift +
          " em B. Confira o espaçamento em relação aos elementos próximos."
        : freq > samples.length * 0.35 && freq > 0
          ? "Cor · Transição frequente de " +
            pair.split("/").map(hex).join(" em A para ") +
            " em B. Confira preenchimento, bordas e cantos."
          : hh < 66 && ww > hh * 1.6
            ? "Tipografia ou conteúdo · Confira o texto, a fonte, o peso, o tamanho e a linha de base."
            : "Forma e espaçamento · Confira dimensões, margens, alinhamento e elementos ausentes ou adicionais.";
    let sx = Math.max(left, x - 18),
      sy = Math.max(topX, y - 18),
      cw = Math.min(right, u + 19) - sx,
      ch = Math.min(bottom, v + 19) - sy;
    let f = Math.min(1, 280 / cw, 155 / ch),
      pw = Math.max(1, Math.round(cw * f)),
      ph = Math.max(1, Math.round(ch * f)),
      c = cv();
    c.width = 2 * pw + 4;
    c.height = ph;
    [A, aligned].forEach((im, i) =>
      ctx(c).drawImage(im, sx, sy, cw, ch, i * (pw + 4), 0, pw, ph),
    );
    let proof = {
      img: c.toDataURL(),
      label:
        "A / B · X " +
        x +
        ", Y " +
        y +
        " · região " +
        ww +
        " × " +
        hh +
        " px · " +
        n.toLocaleString("pt-BR") +
        " pixels diferentes",
    };
    if (
      window.reviewAI &&
      freq > samples.length * 0.35 &&
      freq > 0 &&
      best <= 0.88
    )
      proof.corners = cornerHint(pixels, q, w, x, y, u, v, pair);
    let group =
      best > 0.88 &&
      found.find(
        (a) =>
          a[0] === text &&
          a[3].rect &&
          !a[3].merged &&
          Math.min(v, a[3].rect.v) >= Math.max(y, a[3].rect.y) &&
          Math.max(x - a[3].rect.u, a[3].rect.x - u) < 100,
      );
    if (group) {
      let prev = group[3],
        both = cv();
      both.width = Math.max(c.width, prev.canvas.width);
      both.height = c.height + prev.canvas.height + 4;
      let gc = ctx(both);
      gc.drawImage(prev.canvas, (both.width - prev.canvas.width) / 2, 0);
      gc.drawImage(c, (both.width - c.width) / 2, prev.canvas.height + 4);
      prev.img = both.toDataURL();
      prev.label += " • " + proof.label;
      prev.merged = true;
      prev.rect = {
        x: Math.min(prev.rect.x, x),
        y: Math.min(prev.rect.y, y),
        u: Math.max(prev.rect.u, u),
        v: Math.max(prev.rect.v, v),
      };
      continue;
    }
    proof.canvas = c;
    proof.rect = { x, y, u, v };
    let item = [
      text,
      "Sem prioridade",
      "A revisar",
      proof,
      key,
      false,
      false,
      true,
    ];
    found.push(item);
  }
  for (let a of found) delete a[3].canvas;
  regionCount = regions.length;
  if (window.reviewAI)
    for (const a of found) {
      a[3].hint = a[0];
      a[0] = "";
    }
  merge(found);
}
function measure() {
  if (page !== 2) return;
  clearTimeout(timer);
  limit.textContent = tol.value;
  let blocks = new Map(),
    w = A.width,
    h = A.height,
    n = 0,
    total = (right - left) * (bottom - topX),
    t = +tol.value;
  heat.width = w;
  heat.height = h;
  let data = ctx(A).getImageData(0, 0, w, h),
    r = data.data,
    q = ctx(aligned).getImageData(0, 0, w, h).data;
  for (let y = 0, j = 0; y < h; y++)
    for (let x = 0; x < w; x++, j += 4) {
      if (x < left || x >= right || y < topX || y >= bottom) {
        r[j] = r[j + 1] = 218;
        r[j + 2] = 232;
      } else if (
        Math.max(
          Math.abs(r[j] - q[j]),
          Math.abs(r[j + 1] - q[j + 1]),
          Math.abs(r[j + 2] - q[j + 2]),
        ) > t
      ) {
        n++;
        let key = (y >> 4) * 2048 + (x >> 4),
          d = blocks.get(key);
        if (!d) {
          d = { x, y, u: x, v: y, n: 0 };
          blocks.set(key, d);
        }
        d.x = Math.min(d.x, x);
        d.u = Math.max(d.u, x);
        d.v = y;
        d.n++;
        r[j] = 228;
        r[j + 1] = 26;
        r[j + 2] = 109;
      } else {
        let v = (r[j] + r[j + 1] + r[j + 2]) / 6 + 119;
        r[j] = r[j + 1] = v;
        r[j + 2] = v + 6;
      }
    }
  ctx(heat).putImageData(data, 0, 0);
  let pct = (v) =>
    v === total
      ? "100%"
      : v === 0
        ? "0%"
        : v / total > 0.9999
          ? "> 99,99%"
          : v / total < 0.0001
            ? "< 0,01%"
            : ((100 * v) / total).toFixed(2).replace(".", ",") + "%";
  matchScore.textContent = pct(total - n);
  matchDetail.textContent =
    n.toLocaleString("pt-BR") +
    " de " +
    total.toLocaleString("pt-BR") +
    " pixels divergentes · Cobertura de A: " +
    ((100 * total) / (w * h)).toFixed(1).replace(".", ",") +
    "% · Tolerância RGB " +
    t;
  changed = n;
  measurement = matchScore.textContent;
  generate(blocks, q, w, h, t);
}
const cv = () => document.createElement("canvas"),
  ctx = (c) => c.getContext("2d", { willReadFrequently: true }),
  $ = (id) => document.getElementById(id);
const narrow = matchMedia("(max-width:1199px)"),
  fields = [dx, dy, ratio],
  states = ["A revisar", "Confirmado", "Descartado"],
  slotsData = [null, null],
  seq = [0, 0];
let page = 0,
  ready = false,
  panelOpen = false,
  pins = true,
  active = -1,
  drag,
  adjusting = false,
  clipping = false,
  oldMode = 0,
  A = ref,
  B,
  left,
  topX,
  right,
  bottom,
  message = "",
  timer,
  toastTimer,
  selected = new Set(),
  past = [],
  future = [],
  pending,
  config = [0, 0, 100, 20],
  removed = [],
  dirty = false,
  updates = 0;
function toast(s) {
  clearTimeout(toastTimer);
  toastBox(s);
  toastTimer = setTimeout(() => ($("toast").hidden = true), 3800);
}
function toastBox(s) {
  $("toast").textContent = s;
  $("toast").hidden = false;
}
const waitPaint = () =>
  new Promise((r) => requestAnimationFrame(() => setTimeout(r, 15)));
busy.oncancel = (e) => e.preventDefault();
async function run(msg, fn) {
  if (busy.open) return;
  busyText.textContent = msg;
  busy.showModal();
  await waitPaint();
  try {
    await fn();
  } catch (e) {
    console.error(e);
    toast("Falha ao processar. Confira o formato e tente capturas menores.");
  } finally {
    busy.close();
  }
}
function home() {
  window.reviewAI?.pause();
  if (adjusting) {
    setFields(config);
    sync();
    exitAlign();
  }
  if (document.body.classList.contains("focus")) focusView();
  panel(false);
  page = 0;
  start.hidden = false;
  work.hidden = true;
  resume.hidden = !ready;
  document.querySelector("nav .primary").hidden = true;
  window.scrollTo(0, 0);
}
function enter(fresh = false) {
  window.reviewAI?.start(fresh);
  page = 2;
  start.hidden = true;
  work.hidden = false;
  document.querySelector("nav .primary").hidden = false;
  panel(!narrow.matches);
  titleText.focus();
  window.scrollTo(0, 0);
  if (!fresh && !measurement) alignment();
}
function panel(open) {
  panelOpen = open;
  grid.classList.toggle("closed", !open);
  toggle.setAttribute("aria-expanded", open);
  let drawer = open && narrow.matches;
  workspace.inert = drawer;
  document.querySelector("header").inert = drawer;
  document.querySelector("nav").inert = drawer;
  if (drawer) hidePanel.focus();
  else if (!open && review.contains(document.activeElement)) toggle.focus();
}
narrow.onchange = () => panel(!narrow.matches && page === 2 && !adjusting);
let panelWidth = 395;
function resize(v) {
  panelWidth = Math.min(innerWidth * 0.4, Math.max(345, v));
  grid.style.setProperty("--panel", panelWidth + "px");
  grip.setAttribute("aria-valuenow", Math.round(panelWidth));
  grip.setAttribute("aria-valuemin", 345);
  grip.setAttribute("aria-valuemax", Math.floor(innerWidth * 0.4));
}
grip.onpointerdown = (e) => grip.setPointerCapture(e.pointerId);
grip.onpointermove = (e) => {
  if (grip.hasPointerCapture(e.pointerId))
    resize(grid.getBoundingClientRect().right - e.clientX);
};
grip.onkeydown = (e) => {
  if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
    e.preventDefault();
    resize(panelWidth + (e.key === "ArrowLeft" ? 15 : -15));
  }
};
function focusView() {
  let on = document.body.classList.toggle("focus");
  focusBtn.textContent = on ? "Sair do foco" : "Foco";
  toggle.hidden = on || adjusting;
}
previewA.src = mock(false);
previewB.src = mock(true);
let target = 0;
for (let i of [0, 1]) {
  let box = document.createElement("div");
  box.className = "slot";
  box.tabIndex = 0;
  box.innerHTML =
    "<b>" +
    (i ? "B · Implementação" : "A · Referência") +
    '</b><img hidden alt=""><small role="status">Arraste ou cole a imagem aqui</small><div class="row"><button data-i="upload">' +
    icon("upload") +
    ' Selecionar arquivo</button><button hidden>Remover</button></div><input type="file" accept="image/png,image/jpeg,image/webp">';
  box.insertAdjacentHTML(
    "afterbegin",
    '<span class="art" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      (i
        ? '<path d="M11 10l-6 6 6 6m10-12 6 6-6 6M18 5l-4 22"/>'
        : '<rect x="4" y="4" width="24" height="24" rx="5"/><circle cx="12" cy="12" r="2"/><path d="M5 23l6-5 4 3 7-8 6 7"/>') +
      "</svg></span>",
  );
  box.addEventListener("click", (e) => {
    if (!e.target.closest("button,input")) input.click();
  });
  slots.append(box);
  let input = box.querySelector("input");
  box.onfocusin = box.onclick = () => {
    target = i;
    [...slots.children].forEach((el, j) =>
      el.classList.toggle("active", i === j),
    );
  };
  box.onkeydown = (e) => {
    if (e.target === box && e.key === "Enter") input.click();
  };
  box.querySelector("button").onclick = () => input.click();
  box.querySelectorAll("button")[1].onclick = () => {
    seq[i]++;
    slotsData[i] = null;
    showFiles();
    box.focus();
  };
  input.onchange = () => {
    if (input.files.length) attach(i, input.files[0]);
    input.value = "";
  };
  box.ondragover = (e) => {
    e.preventDefault();
    box.focus();
  };
  box.ondrop = (e) => {
    e.preventDefault();
    attach(i, e.dataTransfer.files[0]);
    if (e.dataTransfer.files[1]) attach(1 - i, e.dataTransfer.files[1]);
  };
}
document.onpaste = (e) => {
  if (page || document.querySelector("dialog[open]")) return;
  let f = e.clipboardData.files[0];
  if (!f) return;
  e.preventDefault();
  attach(target, f);
  target = 1 - target;
  slots.children[target].focus();
};
async function attach(i, f) {
  let id = ++seq[i];
  slotsData[i] = { error: "Abrindo imagem…" };
  showFiles();
  let url;
  try {
    if (!f || !["image/png", "image/jpeg", "image/webp"].includes(f.type))
      throw "Formato inválido. Use PNG, JPEG ou WebP.";
    url = URL.createObjectURL(f);
    let im = new Image();
    im.src = url;
    await im.decode();
    if (
      im.width * im.height > 12000000 ||
      Math.max(im.width, im.height) > 16000
    )
      throw "Arquivo grande demais. Recorte para até 12 MP e 16.000 px por lado.";
    let c = await read(url);
    if (seq[i] === id) slotsData[i] = { c, name: f.name };
  } catch (e) {
    if (seq[i] === id)
      slotsData[i] = {
        error:
          typeof e === "string"
            ? e
            : "Imagem ilegível. Exporte uma nova captura.",
      };
  } finally {
    if (url) URL.revokeObjectURL(url);
    showFiles();
  }
}
function showFiles() {
  slotsData.forEach((obj, i) => {
    let el = slots.children[i],
      pic = el.querySelector("img"),
      c = obj?.c;
    el.classList.toggle("loaded", !!c);
    pic.hidden = !c;
    el.querySelectorAll("button")[1].hidden = !obj;
    if (c) {
      let thumb = cv();
      thumb.width = 200;
      thumb.height = 90;
      let f = Math.min(200 / c.width, 90 / c.height);
      ctx(thumb).drawImage(
        c,
        (200 - c.width * f) / 2,
        0,
        c.width * f,
        c.height * f,
      );
      pic.src = thumb.toDataURL();
    } else pic.removeAttribute("src");
    el.querySelector("small").textContent = c
      ? "✓ " + obj.name + " · " + c.width + " × " + c.height
      : obj?.error || "Arraste ou cole a imagem aqui";
    el.querySelector("button").lastChild.textContent = c
      ? " Trocar imagem"
      : " Selecionar arquivo";
  });
  let [a, b] = slotsData.map((x) => x?.c);
  compare.disabled = !(a && b);
  swap.disabled =
    (!a && !b) || slotsData.some((f) => f?.error === "Abrindo imagem…");
  fileNote.textContent =
    a && b && (a.width !== b.width || a.height !== b.height)
      ? "Dimensões diferentes. Confira o alinhamento e as áreas que ficarão de fora."
      : "";
}
function invert() {
  seq[0]++;
  seq[1]++;
  slotsData.reverse();
  showFiles();
}
let detection = null,
  originNote = "Originais",
  proposal = null;
const orig = [0, 0, 100],
  equiv = (a, b) => a.slice(0, 3).every((v, i) => v === b[i]);
const fmt = (n) => (Number(n.toFixed(1)) || 0).toLocaleString("pt-BR");
function coverageOf(a, b, [x, y, p]) {
  const k = p / 100,
    h = Math.max(0, Math.min(a.height, y + b.height * k) - Math.max(0, y)),
    w = Math.max(0, Math.min(a.width, x + b.width * k) - Math.max(0, x));
  return Math.min(
    (w * h) / (a.width * a.height),
    (w * h) / (b.width * b.height * k * k),
  );
}
function detectPair(a, b) {
  return new Promise((resolve) => {
    let worker,
      done = false,
      timeout,
      tick,
      start = performance.now();
    function finish(data) {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      clearInterval(tick);
      worker?.terminate();
      detectBox.close();
      resolve(data);
    }
    detectBox.oncancel = (e) => {
      e.preventDefault();
      finish({ cancel: true });
    };
    $("stop").onclick = () => finish({ cancel: true });
    skip.onclick = () => finish({ skip: true });
    elapsed.textContent = "";
    phase.textContent = "Carregando o detector local…";
    detectBox.showModal();
    tick = setInterval(() => {
      let n = Math.floor((performance.now() - start) / 1000);
      elapsed.textContent = n + " s";
      if (n > 4)
        phase.textContent =
          "A análise continua. Você pode cancelar ou usar o ajuste manual.";
    }, 500);
    timeout = setTimeout(() => finish({ failure: true }), 30000);
    try {
      worker = new Worker("js/alignment.js");
      worker.onerror = (e) => {
        e.preventDefault();
        finish({ failure: true });
      };
      worker.onmessage = ({ data }) => {
        if (data.phase) {
          phase.textContent = data.phase;
          return;
        }
        finish(data);
      };
      const first = ctx(a).getImageData(0, 0, a.width, a.height),
        second = ctx(b).getImageData(0, 0, b.width, b.height);
      worker.postMessage(
        [first, second],
        [first.data.buffer, second.data.buffer],
      );
    } catch (e) {
      finish({ failure: true });
    }
  });
}
function analyzeDecision(a, b, r) {
  let reason = "",
    title = "",
    ok = r.accepted,
    identity = false;
  const raw = [
    Math.round(r.tx || 0),
    Math.round(r.ty || 0),
    Math.round((r.s || 1) * 1000) / 10,
  ];
  if (Math.abs((r.s || 1) - 1) * Math.max(b.width, b.height) < 0.7)
    raw[2] = 100;
  if (r.skip) {
    title = "Detecção ignorada";
    reason = "Ajuste manual selecionado.";
  } else if (r.failure) {
    title = "Não foi possível concluir a análise";
    reason =
      "O detector não carregou ou excedeu 30 segundos. Tente novamente ou ajuste as imagens manualmente.";
  } else if (r.theme) {
    title = "As imagens têm luminosidades muito diferentes";
    reason =
      "Confira se ambas usam o mesmo tema. Diferenças entre os modos claro e escuro podem dominar o resultado.";
  } else if (r.repetition) {
    title = "Encontramos padrões repetidos";
    reason =
      "Linhas semelhantes podem coincidir na posição errada. Confira um elemento exclusivo de cada captura.";
  } else if (r.conflict) {
    title = "Algumas regiões se moveram e outras ficaram fixas";
    reason =
      "Pode haver uma mudança real de layout. Um ajuste global poderia ocultá-la.";
  } else if (!ok) {
    title = "Alinhamento inconclusivo";
    reason =
      Math.min(r.pointsA || 0, r.pointsB || 0) < 12
        ? "Poucos detalhes em comum. Confira se as capturas mostram a mesma interface."
        : "As correspondências não sustentam um ajuste global seguro. Confira a tela, o estado e o layout responsivo.";
  } else if (raw[2] < 5 || raw[2] > 500 || coverageOf(a, b, raw) < 0.5) {
    ok = false;
    title = "Cobertura insuficiente";
    reason = "Escolha capturas com maior área comum ou ajuste manualmente.";
  } else if (equiv(raw, orig)) {
    identity = true;
    title = "Nenhum ajuste necessário";
    reason =
      "Não detectamos deslocamento relevante. As imagens originais foram preservadas.";
  } else if (raw[2] !== 100) {
    title = "Confira a diferença de escala";
    reason =
      "A escala uniforme pode compensar a densidade da captura ou esconder um erro real. Confira se as duas telas têm o mesmo viewport.";
  } else {
    title = "Confira o deslocamento sugerido";
    reason =
      "Compare a prévia com a posição original. Aplique apenas se a diferença vier da captura.";
  }
  return { title, reason, ok, identity, raw };
}
async function promptPair(a, b, r, again = false) {
  let d = analyzeDecision(a, b, r),
    can = coverageOf(a, b, orig) >= 0.5;
  if (d.identity && !again) return "original";
  let offer = d.ok && !d.identity,
    scale = offer && d.raw[2] !== 100;
  kindTag.textContent = offer
    ? "Ajuste sugerido"
    : d.identity
      ? "Alinhamento verificado"
      : "Revisão manual";
  reasonTitle.textContent = d.title;
  reasonText.textContent = d.reason;
  estimate.hidden = !offer;
  estimate.textContent =
    "Mover B em X " +
    fmt(d.raw[0]) +
    " px e Y " +
    fmt(d.raw[1]) +
    " px · Escala " +
    fmt(d.raw[2]) +
    "%";
  simulate.parentElement.hidden = !offer;
  simulate.checked = offer;
  blend.value = 50;
  ackScale.checked = false;
  scaleConfirm.hidden = !scale;
  confirmBtn.hidden = !offer;
  confirmBtn.disabled = scale;
  ackScale.onchange = () => (confirmBtn.disabled = !ackScale.checked);
  manualBtn.classList.toggle("primary", !offer && !d.identity);
  originalBtn.disabled = !can;
  originalBtn.title = can ? "" : "A área em comum é menor que 50%";
  originalBtn.textContent = again ? "Usar originais" : "Comparar originais";
  methodBox.open = false;
  methodBox.hidden = !!r.failure;
  methodInfo.textContent =
    "Pontos em A e B: " +
    r.pointsA +
    " e " +
    r.pointsB +
    ". Pares filtrados: " +
    r.matches +
    ". Pares consistentes: " +
    (r.inliers || 0) +
    ". A contagem não é uma nota de precisão.";
  const k = Math.min(1, 1200 / a.width, 1650 / a.height);
  illustration.width = Math.max(1, Math.round(a.width * k));
  illustration.height = Math.max(1, Math.round(a.height * k));
  function paint() {
    let g = ctx(illustration),
      v = simulate.checked ? d.raw : orig;
    g.setTransform(
      illustration.width / a.width,
      0,
      0,
      illustration.height / a.height,
      0,
      0,
    );
    g.globalAlpha = 1;
    g.drawImage(a, 0, 0);
    g.globalAlpha = blend.value / 100;
    g.drawImage(b, v[0], v[1], (b.width * v[2]) / 100, (b.height * v[2]) / 100);
    blendValue.textContent = blend.value + "%";
    dimensions.textContent =
      "A " +
      a.width +
      " × " +
      a.height +
      " · B " +
      b.width +
      " × " +
      b.height +
      " · Cobertura mínima da prévia: " +
      fmt(100 * coverageOf(a, b, v)) +
      "%." +
      (can ? "" : " Originais abaixo de 50% de cobertura.");
    confirmBtn.disabled = !simulate.checked || (scale && !ackScale.checked);
  }
  simulate.onchange = blend.oninput = paint;
  paint();
  suggest.returnValue = "cancel";
  suggest.showModal();
  inspect.scrollTop = 0;
  return new Promise((resolve) =>
    suggest.addEventListener("close", () => resolve(suggest.returnValue), {
      once: true,
    }),
  );
}
function statusNote() {
  assistStrip.hidden =
    !!detection &&
    analyzeDecision(A, B, detection).identity &&
    equiv(config, orig);
  if (!detection) return;
  let d = analyzeDecision(A, B, detection),
    unchanged = equiv(config, orig);
  assistNote.textContent = unchanged
    ? d.identity
      ? "Originais · sem ajuste detectado"
      : d.ok
        ? "Originais · sugestão disponível"
        : d.title
    : "Ajuste em B · X " +
      config[0] +
      " px · Y " +
      config[1] +
      " px · " +
      fmt(config[2]) +
      "%";
  recheck.textContent = detection.failure ? "Tentar novamente" : "Ver detecção";
}
async function seeDetection() {
  let result = detection;
  if (!result || result.failure || result.skip) result = await detectPair(A, B);
  if (result.cancel) return;
  if (result.skip) {
    alignment();
    return;
  }
  detection = result;
  statusNote();
  let action = await promptPair(A, B, result, true);
  if (action === "cancel") return;
  if (action === "manual") {
    alignment();
    return;
  }
  let to = action === "apply" ? analyzeDecision(A, B, result).raw : orig;
  if (equiv(config, to)) return toast("Esta posição já está em uso.");
  checkpoint();
  config = [...to, config[3]];
  setFields(config);
  await run("Atualizando a comparação…", calculate);
}
async function begin(isDemo) {
  if(window.reviewAI && !(await window.reviewAI.authorize())) return;
  if (
    ready &&
    !(await ask(
      "Substituir avaliação?",
      "O checklist atual será substituído quando você iniciar a nova comparação. Exporte antes para guardar a revisão.",
      "Continuar",
    ))
  )
    return;
  let first, second;
  try {
    [first, second] = isDemo
      ? await Promise.all([read(previewA.src), read(previewB.src)])
      : slotsData.map((o) => o.c);
  } catch (e) {
    toast(
      "Não foi possível preparar as imagens. Selecione os arquivos de novo.",
    );
    return;
  }
  let result = await detectPair(first, second);
  if (result.cancel)
    return toast("Detecção cancelada. Suas imagens foram preservadas.");
  let action = result.skip ? "manual" : await promptPair(first, second, result);
  if (action === "cancel") return;
  detection = result;
  let to =
    action === "apply" ? analyzeDecision(first, second, result).raw : orig;
  await run("Preparando a revisão…", async () => {
    for (let c of [A, aligned, over, heat]) {
      c.width = first.width;
      c.height = first.height;
    }
    ctx(A).drawImage(first, 0, 0);
    B = second;
    dirty = false;
    ready = true;
    warning.hidden = true;
    info.textContent = matchDetail.textContent = messageBox.textContent = "";
    demo.hidden = !isDemo;
    measurement = "";
    tasks = [];
    past = [];
    future = [];
    removed = [];
    active = -1;
    pf.value = sf.value = "";
    selected.clear();
    pins = true;
    config = [...to, 20];
    setFields(config);
    alpha.value = slide.value = 50;
    target = 0;
    slotsData.fill(null);
    seq[0]++;
    seq[1]++;
    showFiles();
    enter(true);
    mode(0);
    if (!sync() || action === "manual") {
      alignment();
      return;
    }
    calculate();
    if (action === "apply")
      toast("Ajuste aplicado. Para reverter, escolha Ver detecção ou Alinhar.");
  });
}
function setFields(c) {
  fields.forEach((e, i) => (e.value = c[i]));
  tol.value = c[3];
  limit.textContent = c[3];
}
function values() {
  return [...fields.map((e) => +e.value), +tol.value];
}
function sync() {
  let [x, y, s] = values(),
    k = s / 100,
    w = A.width,
    h = A.height;
  left = Math.max(0, x);
  topX = Math.max(0, y);
  right = Math.min(w, Math.floor(x + B.width * k));
  bottom = Math.min(h, Math.floor(y + B.height * k));
  let area = Math.max(0, right - left) * Math.max(0, bottom - topX),
    ca = area / (w * h),
    cb = area / (B.width * B.height * k * k),
    min = Math.min(ca, cb);
  let good = fields.every((el) => el.value !== "" && el.validity.valid),
    ok = good && min >= 0.5;
  let report = good
    ? "Cobertura de A " +
      (100 * ca).toFixed(1).replace(".", ",") +
      "% e de B " +
      (100 * cb).toFixed(1).replace(".", ",") +
      "%. "
    : "";
  coverage.textContent = !good
    ? "Confira X e Y inteiros e a escala de 5% a 500%."
    : report +
      (!ok
        ? "Sobreposição insuficiente. Ajuste ou use capturas mais próximas. Mínimo experimental de 50% de cada imagem."
        : min < 0.9
          ? "Comparação parcial. Confira as áreas excluídas."
          : "Confira se os elementos fixos coincidem.") +
      (s !== 100 ? " A escala pode mascarar diferenças reais." : "");
  coverage.classList.toggle("good", ok && min >= 0.9 && s === 100);
  applyBtn.disabled = !ok;
  if (!good) return false;
  let g = ctx(aligned);
  g.clearRect(0, 0, w, h);
  g.drawImage(B, x, y, B.width * k, B.height * k);
  let o = ctx(over);
  o.clearRect(0, 0, w, h);
  o.drawImage(aligned, 0, 0);
  info.textContent =
    "A " +
    w +
    " × " +
    h +
    " · B " +
    B.width +
    " × " +
    B.height +
    " · X " +
    x +
    " px · Y " +
    y +
    " px · Escala " +
    s +
    "% · " +
    report;
  return ok;
}
function alignment() {
  if (adjusting) return;
  oldMode = m;
  adjusting = true;
  document.body.classList.add("manual");
  window.scrollTo(0, 0);
  panel(false);
  controls.hidden = false;
  alignBtn.hidden =
    modes.hidden =
    tolBox.hidden =
    pinsBtn.hidden =
    toggle.hidden =
      true;
  warning.hidden = true;
  for (let el of [undoBtn, redoBtn, copyAll, exportBtn]) el.disabled = true;
  setFields(config);
  advanced.open = false;
  mode(2);
  boardA.classList.add("drag");
  boardA.tabIndex = 0;
  boardA.setAttribute("aria-label", "Mover B com as setas");
  alpha.value = 50;
  adjust();
  sync();
  boardA.focus({ preventScroll: true });
}
function exitAlign() {
  document.body.classList.remove("manual");
  adjusting = false;
  controls.hidden = true;
  alignBtn.hidden = modes.hidden = tolBox.hidden = pinsBtn.hidden = false;
  toggle.hidden = document.body.classList.contains("focus");
  boardA.classList.remove("drag", "guides");
  boardA.removeAttribute("tabindex");
  panel(!narrow.matches);
  mode(oldMode);
  alignBtn.focus();
}
function cancelAlign() {
  if (!adjusting) return;
  setFields(config);
  sync();
  exitAlign();
  if (!measurement) {
    home();
    toast("Envie capturas com maior área em comum.");
    return;
  }
  render();
  showMetrics();
}
async function applyAlign() {
  if (!sync()) return;
  if (
    +ratio.value !== config[2] &&
    !(await ask(
      "Aplicar mudança de escala?",
      "A escala uniforme pode ocultar alterações de tamanho reais. As imagens originais serão preservadas.",
      "Aplicar escala",
    ))
  )
    return;
  if (measurement && String(values()) !== String(config)) checkpoint();
  config = values();
  exitAlign();
  await run("Atualizando regiões…", calculate);
}
function restore() {
  setFields([0, 0, 100, config[3]]);
  alpha.value = 50;
  adjust();
  sync();
}
fields.forEach((e) => (e.oninput = sync));
guides.onchange = () => adjust();
function move(x, y) {
  dx.value = Math.round(x);
  dy.value = Math.round(y);
  sync();
}
boardA.onpointerdown = (e) => {
  if (!adjusting || e.button !== 0) return;
  e.preventDefault();
  boardA.focus({ preventScroll: true });
  drag = [
    e.clientX,
    e.clientY,
    +dx.value,
    +dy.value,
    A.width / boardA.getBoundingClientRect().width,
  ];
  boardA.setPointerCapture(e.pointerId);
};
boardA.onpointermove = (e) => {
  if (drag) {
    let [x, y, l, t, k] = drag;
    move(l + (e.clientX - x) * k, t + (e.clientY - y) * k);
  }
};
boardA.onlostpointercapture =
  boardA.onpointerup =
  boardA.onpointercancel =
    () => (drag = null);
boardA.onkeydown = (e) => {
  let d = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    }[e.key],
    k = e.shiftKey ? 10 : 1;
  if (d && adjusting) {
    e.preventDefault();
    move(+dx.value + d[0] * k, +dy.value + d[1] * k);
  }
};
let measurement = "",
  regionCount = 0,
  changed = 0,
  activeTimer,
  previousFocus;
function calculate() {
  sync();
  active = -1;
  measure();
  showMetrics();
  render();
}
function showMetrics() {
  statusNote();
  let [x, y, s, t] = config,
    area = (right - left) * (bottom - topX),
    min =
      area / Math.max(A.width * A.height, B.width * B.height * (s / 100) ** 2);
  numbers.textContent = regionCount
    ? regionCount +
      (regionCount === 1 ? " região diferente" : " regiões diferentes")
    : "Sem diferenças detectadas";
  let notes = [];
  if (min < 1 - 1e-8)
    notes.push(
      (min < 0.9 ? "Cobertura limitada" : "Área parcial") +
        " · " +
        coverage.textContent.split(". ")[0] +
        ". Só a parte comum foi medida.",
    );
  if (s !== 100) notes.push("B redimensionada a " + s + "%.");
  if (t > 35)
    notes.push("Tolerância alta. Diferenças sutis podem ficar ocultas.");
  if (!changed)
    notes.push(
      t
        ? "Nenhuma diferença acima do limite. Use tolerância 0 para conferir pixels exatos."
        : "Pixels idênticos na área comum.",
    );
  if (A.width !== B.width || A.height !== B.height)
    notes.push(
      "Dimensões diferentes. Verifique escala e viewport antes de validar.",
    );
  if (regionCount > 60)
    notes.push("Checklist automático limitado às 60 maiores regiões.");
  if (tasks.some((a) => a[5]))
    notes.push("Há decisões anteriores para reconferir.");
  if (changed / area > 0.5)
    notes.push(
      "Mais da metade da área diverge. Confira se as telas representam o mesmo estado.",
    );
  warning.hidden = !notes.length;
  warning.textContent = notes.join(" ");
  message =
    "Comparação local por canal RGB. " +
    regionCount +
    " regiões acima da tolerância. " +
    notes.join(" ") +
    " Categorias e deslocamentos são hipóteses. A similaridade não mede qualidade.";
  messageBox.textContent = message;
}
function near(a, b) {
  if (!a || !b) return false;
  let size = (r) => (r.u - r.x + 1) * (r.v - r.y + 1),
    intersection =
      Math.max(0, Math.min(a.u, b.u) - Math.max(a.x, b.x) + 1) *
      Math.max(0, Math.min(a.v, b.v) - Math.max(a.y, b.y) + 1);
  return intersection / (size(a) + size(b) - intersection) > 0.7;
}
function merge(found) {
  let remains = tasks.slice(),
    next = [];
  for (let a of found) {
    let r = a[3].rect;
    if (removed.some((b) => near(b, r))) continue;
    let candidates = remains.filter((b) => b[4] && near(b[3].rect, r));
    if (candidates.length === 1) {
      let b = candidates[0];
      remains.splice(remains.indexOf(b), 1);
      a[1] = b[1];
      a[2] = b[2];
      a[6] = b[6];
      if (b[6]) a[8] = b[8];
      else if (window.reviewAI) a[1] = "Sem prioridade"; // Texto aceito do Gemini, se houver.
      if (b[6]) a[0] = b[0];
      a[5] =
        !!b[5] ||
        ((b[2] !== "A revisar" || b[6]) &&
          (JSON.stringify(a[3].rect) !== JSON.stringify(b[3].rect) ||
            a[4].split("/").slice(0, 3).join() !=
              b[4].split("/").slice(0, 3).join()));
    }
    next.push(a);
  }
  for (let b of remains) {
    if (!b[4]) {
      let prev = b.slice();
      if (prev[3]?.rect && prev[3].origin !== config.slice(0, 3).join())
        prev[5] = true;
      next.push(prev);
    } else if (b[2] !== "A revisar" || b[6]) {
      let old = b.slice();
      old[5] = true;
      old[7] = false;
      next.push(old);
    }
  }
  tasks = next;
}
function snapshot() {
  return {
    tasks: tasks.map((a) => a.slice()),
    config: config.slice(),
    removed: removed.slice(),
  };
}
function checkpoint() {
  past.push(snapshot());
  if (past.length > 30) past.shift();
  future = [];
  dirty = true;
}
function undo(redo = false) {
  if (adjusting || page !== 2) return;
  let from = redo ? future : past,
    to = redo ? past : future;
  if (!from.length) return;
  to.push(snapshot());
  let old = from.pop();
  tasks = old.tasks;
  removed = old.removed;
  config = old.config;
  setFields(config);
  sync();
  measure();
  tasks = old.tasks;
  showMetrics();
  active = -1;
  resetFilters();
  toast(redo ? "Ação refeita" : "Ação desfeita");
}
tol.oninput = () => {
  limit.textContent = tol.value;
  limit.title = "Alteração pendente";
};
tol.onchange = () => {
  if (+tol.value === config[3]) return;
  checkpoint();
  config = values();
  run("Recalculando sem apagar decisões…", () => {
    calculate();
    toast("Medição atualizada. Decisões preservadas.");
  });
};
function mode(i) {
  m = i;
  clipping = false;
  [...modes.children].forEach((b, j) =>
    b.setAttribute("aria-pressed", i === j),
  );
  paneB.hidden = i !== 0;
  over.hidden = ![1, 2].includes(i);
  ref.hidden = i === 3;
  heat.hidden = i !== 3;
  slide.hidden = divider.hidden = i !== 1;
  opacityBox.hidden = i !== 2;
  clipBtn.hidden = adjusting;
  boardA.tabIndex = adjusting ? 0 : -1;
  hint.textContent = adjusting
    ? "A permanece fixa. Arraste B para ajustar."
    : [
        "Selecione um número para ver a diferença.",
        "A à esquerda e B à direita. Arraste o divisor ou use as setas.",
        "B sobre A. Ajuste a opacidade para inspecionar o alinhamento.",
        "Rosa indica diferenças. Cinza mostra áreas sem sobreposição.",
      ][i];
  adjust();
  zoom(100);
  mark();
}
[...modes.children].forEach((b, i) => (b.onclick = () => mode(i)));
function adjust() {
  over.style.clipPath = m === 1 ? "inset(0 0 0 " + slide.value + "%)" : "none";
  divider.style.left = slide.value + "%";
  over.style.opacity = m === 2 ? alpha.value / 100 : 1;
  opacityVal.textContent = alpha.value + "%";
  boardA.classList.toggle("guides", adjusting && guides.checked);
}
slide.oninput = alpha.oninput = adjust;
function fitManual() {
  if (!adjusting || !A.width) return;
  let f = Math.min(paneA.clientWidth / A.width, paneA.clientHeight / A.height);
  boardA.style.width = Math.max(1, Math.floor((A.width * f * z) / 100)) + "px";
}
new ResizeObserver(fitManual).observe(paneA);
function zoom(v) {
  z = Math.min(400, Math.max(50, v));
  boardA.style.width = boardB.style.width = percent.textContent = z + "%";
  fitManual();
  less.disabled = z === 50;
  plus.disabled = z === 400;
  percent.disabled = z === 100;
}
for (let [a, b] of [
  [paneA, paneB],
  [paneB, paneA],
])
  a.onscroll = () => {
    if (
      !m &&
      Math.abs(b.scrollLeft - a.scrollLeft) +
        Math.abs(b.scrollTop - a.scrollTop) >
        1
    )
      b.scrollTo(a.scrollLeft, a.scrollTop);
  };
function mark() {
  pinsBtn.setAttribute("aria-pressed", pins);
  boardA.classList.toggle("cross", clipping);
  for (let board of [boardA, boardB]) {
    let layer = board.querySelector(".pins");
    layer.replaceChildren();
    if (adjusting || !pins || clipping) continue;
    tasks.forEach((a, i) => {
      if ((a[5] && !a[7]) || !a[3]?.rect || (!matches(a) && i !== active))
        return;
      let { x, y, u, v } = a[3].rect,
        btn = document.createElement("button");
      btn.className = "marker" + (active === i ? " hot" : "");
      btn.style.cssText =
        "left:" +
        (100 * x) / A.width +
        "%;top:" +
        (100 * y) / A.height +
        "%;width:" +
        (100 * (u - x + 1)) / A.width +
        "%;height:" +
        (100 * (v - y + 1)) / A.height +
        "%";
      if (y / A.height < 0.09) btn.classList.add("edge");
      btn.innerHTML = "<span>" + (i + 1) + "</span>";
      btn.setAttribute("aria-label", "Revisar apontamento " + (i + 1));
      btn.onclick = () => locate(i, true);
      layer.append(btn);
    });
  }
}
function locate(i, fromImage = false) {
  active = i;
  pins = true;
  if (document.body.classList.contains("focus") && fromImage) focusView();
  if (fromImage) panel(true);
  else if (narrow.matches) panel(false);
  document
    .querySelectorAll(".item")
    .forEach((e) => e.classList.toggle("hot", +e.dataset.num === i));
  mark();
  let row = $("row" + i);
  if (fromImage && row) {
    row.scrollIntoView({ block: "nearest" });
    row.querySelector(".loc").focus({ preventScroll: true });
  } else {
    let r = tasks[i][3].rect;
    if (document.body.classList.contains("focus")) focusView();
    if (!panelOpen && !narrow.matches) panel(true);
    if (z === 100 && r.u - r.x < A.width * 0.45) zoom(150);
    for (let [board, pane] of [
      [boardA, paneA],
      [boardB, paneB],
    ])
      pane.scrollTo(
        ((r.x + r.u) * board.offsetWidth) / (2 * A.width) -
          pane.clientWidth / 2,
        ((r.y + r.v) * board.offsetHeight) / (2 * A.height) -
          pane.clientHeight / 2,
      );
    stage.scrollIntoView({ block: "nearest" });
  }
}
function clip() {
  mode(3);
  clipping = true;
  mark();
  hint.textContent =
    "Clique no mapa para recortar A/B ou pressione Enter no mapa para usar o centro. Esc cancela.";
  boardA.tabIndex = 0;
  boardA.focus();
}
function capture(x, y) {
  if (x < left || x >= right || y < topX || y >= bottom)
    return toast("Escolha um ponto da área comum.");
  let w = Math.min(300, right - left),
    h = Math.min(160, bottom - topX),
    sx = Math.min(right - w, Math.max(left, Math.floor(x - w / 2))),
    sy = Math.min(bottom - h, Math.max(topX, Math.floor(y - h / 2))),
    c = cv();
  c.width = w * 2 + 4;
  c.height = h;
  [A, aligned].forEach((im, i) =>
    ctx(c).drawImage(im, sx, sy, w, h, i * (w + 4), 0, w, h),
  );
  mode(3);
  edit(-1, {
    img: c.toDataURL(),
    origin: config.slice(0, 3).join(),
    label: "Recorte A/B · X " + sx + " Y " + sy + " · " + info.textContent,
    rect: { x: sx, y: sy, u: sx + w - 1, v: sy + h - 1 },
  });
}
heat.onclick = (e) => {
  let r = heat.getBoundingClientRect();
  capture(
    ((e.clientX - r.x) * A.width) / r.width,
    ((e.clientY - r.y) * A.height) / r.height,
  );
};
boardA.addEventListener("keydown", (e) => {
  if (clipping && e.key === "Enter")
    capture((left + right) / 2, (topX + bottom) / 2);
});
function matches(a) {
  return (!pf.value || a[1] === pf.value) && (!sf.value || a[2] === sf.value);
}
function resetFilters() {
  pf.value = sf.value = "";
  render();
}
pf.onchange = sf.onchange = () => {
  active = -1;
  render();
};
function selection() {
  let n = items.querySelectorAll(".pick").length;
  allItems.disabled = !n;
  allItems.indeterminate = selected.size > 0 && selected.size < n;
  allItems.checked = n > 0 && n === selected.size;
  removeMany.disabled = !selected.size;
  removeMany.textContent = selected.size
    ? "Excluir (" + selected.size + ")"
    : "Excluir";
}
allItems.onchange = () => {
  for (let b of items.querySelectorAll(".pick")) {
    b.checked = allItems.checked;
    if (b.checked) selected.add(+b.dataset.i);
    else selected.delete(+b.dataset.i);
  }
  selection();
};
async function removeSelected(ids = selected) {
  if (
    !ids.size ||
    !(await ask(
      "Excluir " +
        (ids.size === 1 ? "apontamento?" : ids.size + " apontamentos?"),
      "A exclusão remove as evidências da lista. Você poderá desfazer durante esta sessão.",
      "Excluir",
    ))
  )
    return;
  checkpoint();
  tasks = tasks.filter((a, i) => {
    if (!ids.has(i)) return true;
    if (a[4]) removed.push(a[3].rect);
    return false;
  });
  active = -1;
  render();
  toast("Exclusão realizada. Use Desfazer para recuperar.");
}
function preview(i) {
  let a = tasks[i];
  big.src = a[3].img;
  details.textContent =
    a[3].label + (a[5] ? " · Evidência anterior. Confira a nova medição." : "");
  detail.showModal();
}
function render() {
  window.reviewAI?.syncResults();
  active = -1;
  selected.clear();
  items.replaceChildren();
  undoBtn.disabled = !past.length;
  redoBtn.disabled = !future.length;
  copyAll.disabled = !tasks.length;
  exportBtn.disabled = false;
  clear.disabled = !pf.value && !sf.value;
  progress.textContent =
    tasks.filter((a) => a[2] === "A revisar" || a[5]).length +
    " a revisar · " +
    tasks.length +
    " itens";
  tasks.forEach((a, i) => {
    if (!matches(a)) return;
    let [s, p, status, proof, key, stale, edited] = a,
      el = document.createElement("article");
    el.className = "item";
    el.id = "row" + i;
    el.dataset.num = i;
    el.innerHTML =
      '<div class="row"><input type="checkbox" class="pick" data-i="' +
      i +
      '" aria-label="Selecionar item ' +
      (i + 1) +
      '"><button class="loc">#' +
      (i + 1) +
      ' · Localizar</button><span class="badge push"></span></div><small class="origin"></small><p></p><small class="measure"></small><div class="row actions"><select aria-label="Estado da revisão ' +
      (i + 1) +
      '">' +
      states.map((x) => "<option>" + x + "</option>").join("") +
      '</select><button class="push" onclick="edit(' +
      i +
      ')">Editar</button><button aria-label="Excluir item ' +
      (i + 1) +
      '" onclick="removeSelected(new Set([' +
      i +
      ']))">' +
      icon("trash") +
      "</button></div>";
    let pick = el.querySelector(".pick");
    pick.onchange = () => {
      if (pick.checked) selected.add(i);
      else selected.delete(i);
      selection();
    };
    let loc = el.querySelector(".loc");
    loc.onclick = () => locate(i);
    if (!proof?.rect || (stale && !a[7])) {
      loc.disabled = true;
      loc.textContent = "#" + (i + 1);
    }
    let badge = el.querySelector(".badge");
    badge.textContent = p;
    if (p !== "Sem prioridade") badge.classList.add(p);
    el.querySelector(".origin").textContent = key
      ? edited
        ? "Sugestão editada por você"
        : window.reviewAI
          ? "Revisão"
          : "Hipótese automática"
      : "Registro manual";
    el.querySelector("p").textContent = s;
    if (proof) {
      let btn = document.createElement("button");
      btn.className = "proof";
      btn.title = "Ampliar evidência · A à esquerda e B à direita";
      btn.innerHTML = '<img alt="Ampliar recorte A e B">';
      btn.firstChild.src = proof.img;
      btn.onclick = () => preview(i);
      el.querySelector(".measure").before(btn);
      el.querySelector(".measure").textContent = proof.label;
    }
    let sel = el.querySelector("select");
    sel.value = status;
    sel.onchange = () => {
      checkpoint();
      a[2] = sel.value;
      if (!stale) a[5] = false;
      render();
      ($("row" + i)?.querySelector("select") || sf).focus({
        preventScroll: true,
      });
      toast("Estado atualizado");
    };
    if (stale) {
      let note = document.createElement("small");
      note.className = "alert";
      note.textContent = "Medição anterior alterada. Decisão preservada.";
      el.prepend(note);
      let btn = document.createElement("button");
      btn.textContent = "Reconferi a evidência";
      btn.onclick = () => {
        checkpoint();
        a[5] = false;
        if (!a[7]) {
          a[4] = null;
          a[3] = { ...proof, rect: null, label: "Anterior · " + proof.label };
        }
        render();
      };
      el.append(btn);
    }
    if (key && !edited)
      el.querySelector(".origin").textContent = "Sugestão automática";
    window.reviewAI?.decorate(a, el, i);
    items.append(el);
  });
  let n = items.children.length;
  window.reviewAI?.refresh();
  results.textContent = n + " de " + tasks.length;
  if (!n)
    items.textContent = tasks.length
      ? "Nenhum item corresponde aos filtros. Limpe os filtros para ver todos."
      : changed
        ? "Sem itens na lista. Use Desfazer ou adicione um apontamento."
        : "Nenhuma divergência acima da tolerância. Você ainda pode registrar uma observação.";
  selection();
  mark();
  showMetrics();
}
function edit(i, proof = tasks[i]?.[3]) {
  index = i;
  pending = proof;
  evidence.hidden = !proof;
  if (proof) evidence.src = proof.img;
  locationText.textContent = proof?.label || "";
  desc.value = tasks[i]?.[0] || "";
  priority.value = tasks[i]?.[1] || "Sem prioridade";
  validateEdit();

  editor.showModal();
  desc.focus();
}
function validateEdit() {
  task.querySelector(".primary").disabled =
    !desc.value.trim() ||
    (index >= 0 &&
      desc.value.trim() === tasks[index][0] &&
      priority.value === tasks[index][1]);
}
desc.oninput = priority.onchange = validateEdit;
task.onsubmit = (e) => {
  e.preventDefault();
  checkpoint();
  if (index < 0)
    tasks.push([
      desc.value.trim(),
      priority.value,
      "Confirmado",
      pending,
      null,
    ]);
  else {
    let a = tasks[index];
    a[0] = desc.value.trim();
    a[1] = priority.value;
    a[6] = true;
  }
  window.reviewAI?.saved(index < 0 ? tasks.at(-1) : tasks[index]);
  editor.close();
  panel(true);
  resetFilters();
  items.children[index < 0 ? tasks.length - 1 : index].scrollIntoView({
    block: "nearest",
  });
  toast("Apontamento salvo");
};
function reportItem(a) {
  const row = a.slice();
  window.reviewAI?.report(row);
  if (window.reviewAI && !row[0]) row[0] = window.reviewAI.state(a);
  return row;
}
function listText(md = false) {
  return (
    "Checklist Design Review\n" +
    matchScore.textContent +
    " de similaridade por pixels · " +
    matchDetail.textContent +
    "\n" +
    info.textContent +
    "\n" +
    message +
    "\n\n" +
    tasks
      .map(reportItem)
      .map(
        ([s, p, state, proof, key, stale, edited], i) =>
          i +
          1 +
          ". [" +
          state +
          " / " +
          p +
          " / " +
          (tasks[i][8]
            ? "Com IA"
            : key
              ? edited
                ? "Editado"
                : window.reviewAI
                  ? "Revisão"
                  : "Hipótese automática"
              : "Manual") +
          (stale ? " / Reconferir" : "") +
          "] " +
          (md ? s.replace(/[<>&!*_\[\]\\]/g, (x) => "\\" + x) : s) +
          (proof
            ? "\n" +
              proof.label +
              (md ? "\n\n![Recorte A e B](" + proof.img + ")" : "")
            : ""),
      )
      .join("\n\n")
  );
}
async function copyList() {
  let text = listText();
  try {
    await navigator.clipboard.writeText(text);
    toast("Checklist completo copiado");
  } catch {
    plain.value = text;
    fallback.showModal();
    plain.select();
  }
}
function markdown() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["# " + listText(true)], { type: "text/markdown" }),
  );
  a.download = "Design-Review.md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  exportBox.close();
}
async function savePDF() {
  exportBox.close();
  await run("Preparando PDF…", pdfReport);
}
document.addEventListener("keydown", (e) => {
  if (
    document.querySelector("dialog[open]") ||
    !page ||
    (e.key !== "Escape" && e.target.matches("input,textarea,select"))
  )
    return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    undo(e.shiftKey);
  }
  if (e.key === "Escape") {
    if (clipping) mode(3);
    else if (narrow.matches && panelOpen) panel(false);
    else if (adjusting) cancelAlign();
    else if (document.body.classList.contains("focus")) focusView();
  }
});
window.onbeforeunload = (e) => {
  if (dirty || editor.open) {
    e.preventDefault();
    e.returnValue = "";
  }
};
showFiles();
home();

// Compare corner coverage only for two flat fills occupying the same rectangle.
function cornerHint(A, B, w, x, y, u, v, pair) {
  if ((u - x) * (v - y) > 300000) return "";
  const fills = pair.split("/").map(Number);
  const stats = [A, B].map((pixels, index) => {
    const has = (i, j) => {
      const k = 4 * (w * j + i);
      return (
        pixels[k] * 65536 + pixels[k + 1] * 256 + pixels[k + 2] === fills[index]
      );
    };
    let l = u,
      r = x,
      t = v,
      b = y,
      count = 0;
    for (let j = y; j <= v; j++)
      for (let i = x; i <= u; i++)
        if (has(i, j)) {
          count++;
          l = Math.min(l, i);
          r = Math.max(r, i);
          t = Math.min(t, j);
          b = Math.max(b, j);
        }
    if (count < (r - l + 1) * (b - t + 1) * 0.6 || Math.min(r - l, b - t) < 14)
      return;
    const d = Math.min(12, Math.floor(Math.min(r - l, b - t) / 3));
    const corners = [];
    for (const i of [l, r])
      for (const j of [t, b]) {
        let missing = 0;
        for (let a = 0; a < d; a++)
          for (let c = 0; c < d; c++)
            if (!has(i + (i === l ? a : -a), j + (j === t ? c : -c))) missing++;
        corners.push(missing);
      }
    return { bounds: [l, r, t, b].join(), corners };
  });
  const [a, b] = stats;
  if (!a || !b || a.bounds !== b.bounds) return "";
  const delta = a.corners.map((n, i) => n - b.corners[i]);
  if (delta.every((n) => n >= 5)) return "menos";
  if (delta.every((n) => n <= -5)) return "mais";
  return "";
}
